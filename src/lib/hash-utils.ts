import crypto from 'node:crypto';

/**
 * Returns SHA-256 hash of a string.
 * Used for constant-time storage and lookup of secure approval tokens.
 */
export function hashToken(token: string): string {
  if (!token) return '';
  return crypto.createHash('sha256').update(token.trim()).digest('hex');
}
