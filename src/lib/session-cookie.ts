/**
 * Edge- and Node-compatible HMAC-SHA256 cookie signing/verification
 * for local/demo session cookies so they cannot be forged by clients.
 */

const textEncoder = new TextEncoder();

function getSigningSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.GEMINI_API_KEY ||
    'claimguard-local-dev-hmac-secret-v1'
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array | null {
  try {
    const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function getHmacKey(usage: 'sign' | 'verify'): Promise<CryptoKey> {
  return globalThis.crypto.subtle.importKey(
    'raw',
    textEncoder.encode(getSigningSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    [usage]
  );
}

export async function signSessionCookie<T extends object>(payload: T): Promise<string> {
  const json = JSON.stringify(payload);
  const dataBytes = textEncoder.encode(json);
  const encodedPayload = toBase64Url(dataBytes);

  const key = await getHmacKey('sign');
  const sigBuffer = await globalThis.crypto.subtle.sign(
    'HMAC',
    key,
    textEncoder.encode(encodedPayload)
  );
  const encodedSig = toBase64Url(new Uint8Array(sigBuffer));
  return `${encodedPayload}.${encodedSig}`;
}

export async function verifySessionCookie<T>(cookieValue: string): Promise<T | null> {
  if (!cookieValue || typeof cookieValue !== 'string') return null;

  const parts = cookieValue.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, encodedSig] = parts;
  if (!encodedPayload || !encodedSig) return null;

  const sigBytes = fromBase64Url(encodedSig);
  if (!sigBytes) return null;

  try {
    const key = await getHmacKey('verify');
    const sigBuffer = new ArrayBuffer(sigBytes.byteLength);
    new Uint8Array(sigBuffer).set(sigBytes);

    const valid = await globalThis.crypto.subtle.verify(
      'HMAC',
      key,
      sigBuffer,
      textEncoder.encode(encodedPayload)
    );
    if (!valid) return null;

    const payloadBytes = fromBase64Url(encodedPayload);
    if (!payloadBytes) return null;

    const json = new TextDecoder().decode(payloadBytes);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}
