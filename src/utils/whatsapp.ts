import { AGENCY_CONTACT } from '../data/travelData';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${AGENCY_CONTACT.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatForeignCurrency(amount: number, code: string): string {
  if (code === 'USD') {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: code === 'THB' ? 1 : 0,
  }).format(amount);
}
