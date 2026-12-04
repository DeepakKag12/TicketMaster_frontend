import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrExactFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format minor units (paise) into INR currency display (e.g., ₹1,499). */
export function formatInr(minorUnits: number): string {
  const rupees = minorUnits / 100;
  return Number.isInteger(rupees) ? inrFormatter.format(rupees) : inrExactFormatter.format(rupees);
}

/** Format an ISO UTC timestamp into India-style short date like "Sat, 14 Dec". */
export function formatShowDate(isoString: string, timeZone = 'Asia/Kolkata'): string {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone,
  }).format(new Date(isoString));
}

/** Format an ISO UTC timestamp into 12-hour India time like "7:30 PM". */
export function formatShowTime(isoString: string, timeZone = 'Asia/Kolkata'): string {
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone,
  }).format(new Date(isoString));
}
