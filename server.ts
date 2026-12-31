import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  DEFAULT_TOUR_PACKAGES,
  type DestinationCountry,
  type ItineraryDay,
  type PackageTier,
  type TourPackage,
} from './shared/defaultPackages.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const PACKAGES_FILE = path.join(DATA_DIR, 'packages.json');
const ADMIN_AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const DEFAULT_ADMIN_EMAIL = 'hamsikainfinity@gmail.com';
const VALID_COUNTRIES: ReadonlySet<string> = new Set([
  'Thailand',
  'Bali',
  'Vietnam',
]);

interface StoredAdminAuth {
  email: string;
  salt: string;
  passwordHash: string;
  updatedAt: string;
}

interface SessionPayload {
  email: string;
  jti: string;
  exp: number;
}

// Track revoked token IDs in memory (logout invalidation)
const revokedJtis = new Map<string, number>();

// Lightweight failed login attempt throttle per IP
const failedAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_FAILED_ATTEMPTS = 10;
const LOCK_WINDOW_MS = 15 * 60 * 1000;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  ensureDataDir();
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
  fs.renameSync(tempPath, filePath);
}

function hashPassword(password: string, saltHex?: string): {
  salt: string;
  passwordHash: string;
} {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, Buffer.from(salt, 'hex'), 64);
  return { salt, passwordHash: derived.toString('hex') };
}

function verifyPasswordHash(
  password: string,
  saltHex: string,
  expectedHashHex: string
): boolean {
  try {
    const derived = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), 64);
    const expected = Buffer.from(expectedHashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function getEnvAdminCredential(): {
  email: string;
  salt: string;
  passwordHash: string;
} | null {
  const envPass = process.env.ADMIN_PASSWORD;
  if (!envPass || !envPass.trim()) return null;
  const email = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL)
    .trim()
    .toLowerCase();
  const { salt, passwordHash } = hashPassword(envPass);
  return { email, salt, passwordHash };
}

// Compute once at startup if env var is set
const ENV_ADMIN_CREDENTIAL = getEnvAdminCredential();

function loadClaimedAdmin(): StoredAdminAuth | null {
  try {
    if (!fs.existsSync(ADMIN_AUTH_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminAuth>;
    if (
      typeof parsed.email === 'string' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.passwordHash === 'string'
    ) {
      return {
        email: parsed.email.toLowerCase(),
        salt: parsed.salt,
        passwordHash: parsed.passwordHash,
        updatedAt: parsed.updatedAt || '',
      };
    }
  } catch {
    return null;
  }
  return null;
}

function getActiveAdminCredential(): {
  source: 'env' | 'claimed' | 'none';
  email: string;
  salt?: string;
  passwordHash?: string;
} {
  if (ENV_ADMIN_CREDENTIAL) {
    return {
      source: 'env',
      email: ENV_ADMIN_CREDENTIAL.email,
      salt: ENV_ADMIN_CREDENTIAL.salt,
      passwordHash: ENV_ADMIN_CREDENTIAL.passwordHash,
    };
  }
  const claimed = loadClaimedAdmin();
  if (claimed) {
    return {
      source: 'claimed',
      email: claimed.email,
      salt: claimed.salt,
      passwordHash: claimed.passwordHash,
    };
  }
  return {
    source: 'none',
    email: (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase(),
  };
}

function createSessionToken(email: string): string {
  const payload: SessionPayload = {
    email,
    jti: crypto.randomBytes(16).toString('hex'),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  try {
    const dotIndex = token.indexOf('.');
    if (dotIndex <= 0) return null;
    const encoded = token.slice(0, dotIndex);
    const sig = token.slice(dotIndex + 1);
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(encoded)
      .digest('base64url');

    const sigBuf = Buffer.from(sig, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as Partial<SessionPayload>;
    if (
      typeof payload.email !== 'string' ||
      typeof payload.jti !== 'string' ||
      typeof payload.exp !== 'number'
    ) {
      return null;
    }
    if (payload.exp <= Date.now()) return null;
    if (revokedJtis.has(payload.jti)) return null;
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

function cleanupExpiredState(): void {
  const now = Date.now();
  for (const [jti, exp] of revokedJtis.entries()) {
    if (exp <= now) revokedJtis.delete(jti);
  }
  for (const [ip, record] of failedAttempts.entries()) {
    if (record.resetAt <= now) failedAttempts.delete(ip);
  }
}

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  cleanupExpiredState();
  const record = failedAttempts.get(ip);
  if (!record) return false;
  return record.count >= MAX_FAILED_ATTEMPTS && record.resetAt > Date.now();
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const existing = failedAttempts.get(ip);
  if (!existing || existing.resetAt <= now) {
    failedAttempts.set(ip, { count: 1, resetAt: now + LOCK_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

function clearFailedAttempts(ip: string): void {
  failedAttempts.delete(ip);
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') return null;
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token || null;
}

interface AuthenticatedRequest extends Request {
  adminSession?: SessionPayload;
}

function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.adminSession = session;
  next();
}

function sanitizeImageUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/images/') && !trimmed.includes('..')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeString(value: unknown, maxLen: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLen);
}

function sanitizeStringList(value: unknown, maxItems = 25, maxLen = 220): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => sanitizeString(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeTier(
  input: unknown,
  key: PackageTier['key'],
  fallbackLabel: string
): PackageTier | null {
  if (!input || typeof input !== 'object') return null;
  const obj = input as Record<string, unknown>;
  const price = Number(obj.pricePerPerson);
  if (!Number.isFinite(price) || price <= 0 || price > 10000000) return null;
  return {
    key,
    label: sanitizeString(obj.label, 60, fallbackLabel) || fallbackLabel,
    stayLabel: sanitizeString(obj.stayLabel, 100, 'Verified hotel stay'),
    pricePerPerson: Math.round(price),
    highlights: sanitizeStringList(obj.highlights, 10, 140),
  };
}

function sanitizePackage(input: unknown, forcedId?: string): TourPackage | null {
  if (!input || typeof input !== 'object') return null;
  const obj = input as Record<string, unknown>;

  const rawId = forcedId ?? obj.id;
  const id = sanitizeString(rawId, 80).replace(/[^a-zA-Z0-9_-]/g, '');
  if (!id) return null;

  const country = sanitizeString(obj.country, 20);
  if (!VALID_COUNTRIES.has(country)) return null;

  const title = sanitizeString(obj.title, 120);
  const duration = sanitizeString(obj.duration, 60);
  if (!title || !duration) return null;

  const tiersObj = obj.tiers as Record<string, unknown> | undefined;
  if (!tiersObj || typeof tiersObj !== 'object') return null;
  const valueTier = sanitizeTier(tiersObj.value, 'value', 'Smart Value');
  const comfortTier = sanitizeTier(tiersObj.comfort, 'comfort', 'Comfort Plus');
  const luxuryTier = sanitizeTier(tiersObj.luxury, 'luxury', 'Signature Luxury');
  if (!valueTier || !comfortTier || !luxuryTier) return null;

  const rawItinerary = Array.isArray(obj.itinerary) ? obj.itinerary : [];
  const itinerary: ItineraryDay[] = rawItinerary
    .slice(0, 30)
    .map((entry, idx) => {
      const dayObj =
        entry && typeof entry === 'object'
          ? (entry as Record<string, unknown>)
          : {};
      return {
        day: idx + 1,
        title: sanitizeString(dayObj.title, 140, `Day ${idx + 1}`),
        summary: sanitizeString(dayObj.summary, 600),
      };
    })
    .filter((day) => day.title || day.summary);

  const nightsNum = Number(obj.nights);
  const daysNum = Number(obj.days);
  const nights =
    Number.isFinite(nightsNum) && nightsNum >= 1 && nightsNum <= 30
      ? Math.round(nightsNum)
      : Math.max(1, itinerary.length - 1 || 1);
  const days =
    Number.isFinite(daysNum) && daysNum >= 1 && daysNum <= 31
      ? Math.round(daysNum)
      : nights + 1;

  const image = sanitizeImageUrl(obj.image);

  return {
    id,
    country: country as DestinationCountry,
    title,
    route: sanitizeString(obj.route, 140, country) || country,
    duration,
    nights,
    days,
    bestFor: sanitizeString(obj.bestFor, 80, 'All Travelers'),
    season: sanitizeString(obj.season, 60, 'Year-Round'),
    ...(image ? { image } : {}),
    imageAlt: sanitizeString(obj.imageAlt, 180, title),
    summary: sanitizeString(obj.summary, 600),
    inclusions: sanitizeStringList(obj.inclusions, 25, 220),
    exclusions: sanitizeStringList(obj.exclusions, 25, 220),
    itinerary:
      itinerary.length > 0
        ? itinerary
        : [{ day: 1, title: 'Arrival', summary: 'Check-in and leisure.' }],
    tiers: {
      value: valueTier,
      comfort: comfortTier,
      luxury: luxuryTier,
    },
  };
}

function loadPackages(): TourPackage[] {
  try {
    if (fs.existsSync(PACKAGES_FILE)) {
      const raw = fs.readFileSync(PACKAGES_FILE, 'utf8');
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const clean = parsed
          .map((item) => sanitizePackage(item))
          .filter((item): item is TourPackage => item !== null);
        if (clean.length > 0) return clean;
      }
    }
  } catch {
    // Seed defaults below
  }
  const defaults = DEFAULT_TOUR_PACKAGES;
  try {
    writeJsonAtomic(PACKAGES_FILE, defaults);
  } catch {
    // Continue serving defaults from memory if disk write fails
  }
  return defaults;
}

function savePackages(packages: TourPackage[]): void {
  writeJsonAtomic(PACKAGES_FILE, packages);
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Ensure packages file exists on startup
  loadPackages();

  // Security headers (no X-Frame-Options so AI Studio preview iframe works)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // --- Admin Auth Endpoints ---
  app.get('/api/admin/status', (req, res) => {
    const credential = getActiveAdminCredential();
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    res.json({
      configured: credential.source !== 'none',
      setupRequired: credential.source === 'none',
      authenticated: Boolean(session),
      email: session ? session.email : undefined,
      suggestedEmail: credential.email,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({
        error: 'Too many attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    const active = getActiveAdminCredential();
    if (active.source !== 'none') {
      res.status(409).json({
        error: 'Admin password is already configured. Please sign in.',
      });
      return;
    }

    const email = sanitizeString(req.body?.email, 160).toLowerCase();
    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      recordFailedAttempt(ip);
      res.status(400).json({ error: 'Please enter a valid admin email address.' });
      return;
    }

    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: 'Password must be between 8 and 128 characters.',
      });
      return;
    }

    const { salt, passwordHash } = hashPassword(password);
    const record: StoredAdminAuth = {
      email,
      salt,
      passwordHash,
      updatedAt: new Date().toISOString(),
    };
    writeJsonAtomic(ADMIN_AUTH_FILE, record);
    clearFailedAttempts(ip);

    const token = createSessionToken(email);
    res.status(201).json({ token, email });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({
        error: 'Too many failed sign-in attempts. Please try again in 15 minutes.',
      });
      return;
    }

    const active = getActiveAdminCredential();
    if (active.source === 'none' || !active.salt || !active.passwordHash) {
      res.status(409).json({
        error: 'Admin account needs initial setup before signing in.',
      });
      return;
    }

    const email = sanitizeString(req.body?.email, 160).toLowerCase();
    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';

    const emailMatches =
      email.length === active.email.length &&
      crypto.timingSafeEqual(
        Buffer.from(email, 'utf8'),
        Buffer.from(active.email, 'utf8')
      );
    const passwordMatches = verifyPasswordHash(
      password,
      active.salt,
      active.passwordHash
    );

    if (!emailMatches || !passwordMatches) {
      recordFailedAttempt(ip);
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }

    clearFailedAttempts(ip);
    const token = createSessionToken(active.email);
    res.json({ token, email: active.email });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      const session = verifySessionToken(token);
      if (session) {
        revokedJtis.set(session.jti, session.exp);
      }
    }
    res.json({ ok: true });
  });

  // --- Packages Endpoints ---
  app.get('/api/packages', (_req, res) => {
    res.json({ packages: loadPackages() });
  });

  app.post('/api/packages', requireAdminAuth, (req, res) => {
    const clean = sanitizePackage(req.body);
    if (!clean) {
      res.status(400).json({ error: 'Invalid package data. Check required fields and prices.' });
      return;
    }
    const current = loadPackages();
    if (current.some((p) => p.id === clean.id)) {
      res.status(409).json({ error: 'A package with this ID already exists.' });
      return;
    }
    const next = [...current, clean];
    savePackages(next);
    res.status(201).json({ package: clean, packages: next });
  });

  app.put('/api/packages/:id', requireAdminAuth, (req, res) => {
    const clean = sanitizePackage(req.body, req.params.id);
    if (!clean) {
      res.status(400).json({ error: 'Invalid package data. Check required fields and prices.' });
      return;
    }
    const current = loadPackages();
    const index = current.findIndex((p) => p.id === clean.id);
    const next =
      index === -1
        ? [...current, clean]
        : current.map((item, idx) => (idx === index ? clean : item));
    savePackages(next);
    res.json({ package: clean, packages: next });
  });

  app.delete('/api/packages/:id', requireAdminAuth, (req, res) => {
    const targetId = sanitizeString(req.params.id, 80);
    const current = loadPackages();
    if (current.length <= 1) {
      res.status(400).json({ error: 'Keep at least one package in the catalog.' });
      return;
    }
    const next = current.filter((p) => p.id !== targetId);
    if (next.length === current.length) {
      res.status(404).json({ error: 'Package not found.' });
      return;
    }
    savePackages(next);
    res.json({ packages: next });
  });

  app.post('/api/packages/reset', requireAdminAuth, (_req, res) => {
    savePackages(DEFAULT_TOUR_PACKAGES);
    res.json({ packages: DEFAULT_TOUR_PACKAGES });
  });

  app.post('/api/packages/import', requireAdminAuth, (req, res) => {
    const rawList = req.body?.packages;
    if (!Array.isArray(rawList) || rawList.length === 0 || rawList.length > 50) {
      res.status(400).json({ error: 'Provide between 1 and 50 valid packages to import.' });
      return;
    }
    const cleanList = rawList
      .map((item) => sanitizePackage(item))
      .filter((item): item is TourPackage => item !== null);
    if (cleanList.length !== rawList.length) {
      res.status(400).json({ error: 'One or more packages in the import file are invalid.' });
      return;
    }
    savePackages(cleanList);
    res.json({ packages: cleanList });
  });

  // Unknown API route 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Frontend middleware
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hamsika Tours & Travels server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
