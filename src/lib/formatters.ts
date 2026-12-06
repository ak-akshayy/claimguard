import { Variation, VariationFile } from '@/types/database';
import {
  calculatePreWorkReadinessScore,
  calculateCompletionReadinessScore,
} from './readiness';

export {
  calculatePreWorkReadinessScore,
  calculateCompletionReadinessScore,
};

export const calculatePreWorkReadiness = (
  variation: Partial<Variation>,
  files: VariationFile[] = []
) => calculatePreWorkReadinessScore(variation, files);

export const calculateCompletionReadiness = (
  variation: Partial<Variation>,
  files: VariationFile[] = []
) => calculateCompletionReadinessScore(variation, files);

/**
 * Formats a number to Indian Rupee (INR) currency style.
 * Example: 38000 -> ₹38,000 ; 125000 -> ₹1,25,000
 */
export function formatINR(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(Number(amount))) {
    return '₹0';
  }

  const num = Number(amount);
  const isNegative = num < 0;
  const absNum = Math.abs(num);

  // Split integer and decimal parts
  const [integerPart, decimalPart] = absNum.toFixed(2).split('.');

  // Format integer part using Indian numbering system (last 3 digits, then groups of 2)
  let lastThree = integerPart.substring(integerPart.length - 3);
  const otherNumbers = integerPart.substring(0, integerPart.length - 3);
  if (otherNumbers !== '') {
    lastThree = ',' + lastThree;
  }
  const formattedInteger =
    otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + lastThree;

  // If decimalPart is .00, omit it for cleaner Indian construction quotation display
  const result = decimalPart === '00' ? formattedInteger : `${formattedInteger}.${decimalPart}`;
  return `${isNegative ? '-' : ''}₹${result}`;
}

/**
 * Format date in standard Indian business format: "29 Nov 2026, 03:30 PM"
 */
export function formatIndianDateTime(dateStr?: string | null): string {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    return d.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return dateStr;
  }
}


