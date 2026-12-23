import type { PinMeta, VaultData } from '../types/vault';

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function generateSaltBase64(length = 16): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return toBase64(bytes);
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${pin}:formflow-local`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return toBase64(new Uint8Array(digest));
}

export async function createPinMeta(pin: string): Promise<PinMeta> {
  const salt = generateSaltBase64(16);
  const hash = await hashPin(pin, salt);
  return {
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };
}

export async function verifyPin(pin: string, meta: PinMeta): Promise<boolean> {
  const candidate = await hashPin(pin, meta.salt);
  return candidate === meta.hash;
}

async function deriveAesKey(passphrase: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt.buffer as ArrayBuffer,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptVaultBackup(vaultData: VaultData, passphrase: string): Promise<string> {
  if (!passphrase || passphrase.length < 4) {
    throw new Error('Passphrase must be at least 4 characters long.');
  }
  const iterations = 100000;
  const salt = new Uint8Array(16);
  const iv = new Uint8Array(12);
  crypto.getRandomValues(salt);
  crypto.getRandomValues(iv);

  const key = await deriveAesKey(passphrase, salt, iterations);
  const plaintext = new TextEncoder().encode(JSON.stringify(vaultData));
  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
    key,
    plaintext
  );

  const bundle = {
    format: 'formflow-local-encrypted-v1',
    kdf: 'PBKDF2-SHA256',
    iterations,
    cipher: 'AES-256-GCM',
    salt: toBase64(salt),
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(encryptedBuffer)),
    exportedAt: new Date().toISOString(),
  };

  return JSON.stringify(bundle, null, 2);
}

export async function decryptVaultBackup(jsonText: string, passphrase: string): Promise<VaultData> {
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(jsonText) as Record<string, unknown>;
  } catch {
    throw new Error('Invalid backup file: not valid JSON.');
  }

  if (parsed.format !== 'formflow-local-encrypted-v1') {
    throw new Error('Unsupported backup format. Please select a FormFlow Local encrypted .json file.');
  }

  if (
    typeof parsed.salt !== 'string' ||
    typeof parsed.iv !== 'string' ||
    typeof parsed.ciphertext !== 'string'
  ) {
    throw new Error('Backup file is missing cryptographic fields.');
  }

  const iterations = typeof parsed.iterations === 'number' ? parsed.iterations : 100000;
  const salt = fromBase64(parsed.salt);
  const iv = fromBase64(parsed.iv);
  const ciphertext = fromBase64(parsed.ciphertext);

  const key = await deriveAesKey(passphrase, salt, iterations);
  try {
    const decryptedBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      key,
      ciphertext.buffer as ArrayBuffer
    );
    const decoded = new TextDecoder().decode(decryptedBuffer);
    const data = JSON.parse(decoded) as VaultData;
    if (!data || typeof data !== 'object' || !data.profile || !data.documents) {
      throw new Error('Decrypted backup structure is invalid.');
    }
    return data;
  } catch {
    throw new Error('Incorrect passphrase or corrupted backup file.');
  }
}
