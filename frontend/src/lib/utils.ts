import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Consistent date format across the application
export const DATE_FORMAT = 'MMM d, yyyy';
export const DATETIME_FORMAT = 'MMM d, yyyy h:mm a';

export function formatDate(date: string | Date): string {
  return format(new Date(date), DATE_FORMAT);
}

export function formatDateTime(date: string | Date): string {
  return format(new Date(date), DATETIME_FORMAT);
}
