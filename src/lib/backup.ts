// Backup criptografado com Web Crypto: AES-GCM 256 + chave derivada por PBKDF2-SHA-256.
// Salt e IV aleatórios a cada exportação; parâmetros versionados no envelope. A senha nunca é guardada.

export const BACKUP_FORMAT = 'ancora-backup';
export const BACKUP_VERSION = 1;
export const PBKDF2_ITERATIONS = 600_000;
export const MIN_PASSWORD_LENGTH = 8;

export interface BackupEnvelope {
  format: typeof BACKUP_FORMAT;
  v: number;
  kdf: { name: 'PBKDF2'; hash: 'SHA-256'; iterations: number; salt: string };
  cipher: { name: 'AES-GCM'; iv: string };
  data: string;
}

const toB64 = (b: Uint8Array) => {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function deriveKey(password: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptBackup(plaintext: string, password: string, iterations = PBKDF2_ITERATIONS): Promise<BackupEnvelope> {
  if (password.length < MIN_PASSWORD_LENGTH) throw new Error('Senha curta demais.');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt, iterations);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, new TextEncoder().encode(plaintext));
  return {
    format: BACKUP_FORMAT,
    v: BACKUP_VERSION,
    kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations, salt: toB64(salt) },
    cipher: { name: 'AES-GCM', iv: toB64(iv) },
    data: toB64(new Uint8Array(data)),
  };
}

export function isBackupEnvelope(x: unknown): x is BackupEnvelope {
  const e = x as Partial<BackupEnvelope> | null;
  return !!e && e.format === BACKUP_FORMAT && typeof e.data === 'string' && !!e.kdf && !!e.cipher;
}

export async function decryptBackup(envelope: BackupEnvelope, password: string): Promise<string> {
  if (envelope.v !== BACKUP_VERSION || envelope.kdf.name !== 'PBKDF2' || envelope.kdf.hash !== 'SHA-256' || envelope.cipher.name !== 'AES-GCM') {
    throw new Error('Formato de backup não suportado por esta versão.');
  }
  const it = envelope.kdf.iterations;
  if (!Number.isInteger(it) || it < 100_000 || it > 5_000_000) throw new Error('Parâmetros de backup inválidos.');
  const key = await deriveKey(password, fromB64(envelope.kdf.salt), it);
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(envelope.cipher.iv) as BufferSource }, key, fromB64(envelope.data) as BufferSource);
    return new TextDecoder().decode(plain);
  } catch {
    throw new Error('Senha incorreta ou arquivo alterado.');
  }
}
