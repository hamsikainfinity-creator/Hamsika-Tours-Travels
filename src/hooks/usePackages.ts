import { useCallback, useEffect, useState } from 'react';
import { TOUR_PACKAGES, type TourPackage } from '../data/travelData';

export interface MutationResult {
  ok: boolean;
  message: string;
  unauthorized?: boolean;
}

export function usePackages(adminToken: string | null) {
  const [packages, setPackages] = useState<TourPackage[]>(TOUR_PACKAGES);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshPackages = useCallback(async () => {
    try {
      const response = await fetch('/api/packages');
      if (!response.ok) return;
      const data = (await response.json()) as { packages?: TourPackage[] };
      if (Array.isArray(data.packages) && data.packages.length > 0) {
        setPackages(data.packages);
      }
    } catch {
      // Keep current packages displayed on transient network errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPackages();
  }, [refreshPackages]);

  const buildAuthHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (adminToken) {
      headers.Authorization = `Bearer ${adminToken}`;
    }
    return headers;
  }, [adminToken]);

  const savePackage = useCallback(
    async (pkg: TourPackage, isNew: boolean): Promise<MutationResult> => {
      if (!adminToken) {
        return {
          ok: false,
          unauthorized: true,
          message: 'Please sign in as admin to save changes.',
        };
      }
      try {
        const endpoint = isNew
          ? '/api/packages'
          : `/api/packages/${encodeURIComponent(pkg.id)}`;
        const response = await fetch(endpoint, {
          method: isNew ? 'POST' : 'PUT',
          headers: buildAuthHeaders(),
          body: JSON.stringify(pkg),
        });
        const data = (await response.json()) as {
          packages?: TourPackage[];
          error?: string;
        };
        if (response.status === 401) {
          return {
            ok: false,
            unauthorized: true,
            message: data.error || 'Session expired. Please sign in again.',
          };
        }
        if (!response.ok || !Array.isArray(data.packages)) {
          return {
            ok: false,
            message: data.error || 'Could not save package.',
          };
        }
        setPackages(data.packages);
        return {
          ok: true,
          message: `Saved "${pkg.title}". Live packages updated.`,
        };
      } catch {
        return {
          ok: false,
          message: 'Network error while saving package.',
        };
      }
    },
    [adminToken, buildAuthHeaders]
  );

  const deletePackage = useCallback(
    async (id: string): Promise<MutationResult> => {
      if (!adminToken) {
        return {
          ok: false,
          unauthorized: true,
          message: 'Please sign in as admin to delete packages.',
        };
      }
      try {
        const response = await fetch(`/api/packages/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: buildAuthHeaders(),
        });
        const data = (await response.json()) as {
          packages?: TourPackage[];
          error?: string;
        };
        if (response.status === 401) {
          return {
            ok: false,
            unauthorized: true,
            message: data.error || 'Session expired. Please sign in again.',
          };
        }
        if (!response.ok || !Array.isArray(data.packages)) {
          return {
            ok: false,
            message: data.error || 'Could not delete package.',
          };
        }
        setPackages(data.packages);
        return { ok: true, message: 'Package removed from catalog.' };
      } catch {
        return { ok: false, message: 'Network error while deleting package.' };
      }
    },
    [adminToken, buildAuthHeaders]
  );

  const resetPackages = useCallback(async (): Promise<MutationResult> => {
    if (!adminToken) {
      return {
        ok: false,
        unauthorized: true,
        message: 'Please sign in as admin to reset packages.',
      };
    }
    try {
      const response = await fetch('/api/packages/reset', {
        method: 'POST',
        headers: buildAuthHeaders(),
      });
      const data = (await response.json()) as {
        packages?: TourPackage[];
        error?: string;
      };
      if (response.status === 401) {
        return {
          ok: false,
          unauthorized: true,
          message: data.error || 'Session expired. Please sign in again.',
        };
      }
      if (!response.ok || !Array.isArray(data.packages)) {
        return {
          ok: false,
          message: data.error || 'Could not reset packages.',
        };
      }
      setPackages(data.packages);
      return { ok: true, message: 'Restored original default packages.' };
    } catch {
      return { ok: false, message: 'Network error while resetting packages.' };
    }
  }, [adminToken, buildAuthHeaders]);

  const importPackages = useCallback(
    async (jsonText: string): Promise<MutationResult> => {
      if (!adminToken) {
        return {
          ok: false,
          unauthorized: true,
          message: 'Please sign in as admin to import packages.',
        };
      }
      let parsed: unknown;
      try {
        parsed = JSON.parse(jsonText);
      } catch {
        return {
          ok: false,
          message: 'Could not read JSON file. Please check the file contents.',
        };
      }
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return {
          ok: false,
          message: 'Invalid file format. Please upload a valid packages JSON export.',
        };
      }
      try {
        const response = await fetch('/api/packages/import', {
          method: 'POST',
          headers: buildAuthHeaders(),
          body: JSON.stringify({ packages: parsed }),
        });
        const data = (await response.json()) as {
          packages?: TourPackage[];
          error?: string;
        };
        if (response.status === 401) {
          return {
            ok: false,
            unauthorized: true,
            message: data.error || 'Session expired. Please sign in again.',
          };
        }
        if (!response.ok || !Array.isArray(data.packages)) {
          return {
            ok: false,
            message: data.error || 'Could not import packages.',
          };
        }
        setPackages(data.packages);
        return {
          ok: true,
          message: `Imported ${data.packages.length} packages.`,
        };
      } catch {
        return { ok: false, message: 'Network error while importing packages.' };
      }
    },
    [adminToken, buildAuthHeaders]
  );

  const exportPackages = useCallback(() => {
    const blob = new Blob([JSON.stringify(packages, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hamsika-packages.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [packages]);

  return {
    packages,
    loading,
    refreshPackages,
    savePackage,
    deletePackage,
    resetPackages,
    importPackages,
    exportPackages,
  };
}
