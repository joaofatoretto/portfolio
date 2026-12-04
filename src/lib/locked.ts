/* Password-protected case studies. This repo is public, so a protected case is committed only as ciphertext:
   the text (problem, outcome, body) and every image are encrypted with a key derived from the password
   (PBKDF2-SHA-256 → AES-256-GCM). The plain sources live in the private resume repo and scripts/lock-case.ts
   writes the encrypted files. Import-free, so that script (plain Node) can load it too.
   File formats: the payload is salt (16) | iv (12) | ciphertext; an image is iv (12) | ciphertext, under the same key. */

export const SALT_BYTES = 16, IV_BYTES = 12, ITERATIONS = 600_000;

type Bytes = Uint8Array<ArrayBuffer>;
const bytes = (n: number): Bytes => crypto.getRandomValues(new Uint8Array(n));
const join = (...parts: Uint8Array[]): Bytes => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
};

export async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: new Uint8Array(salt), iterations: ITERATIONS }, material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/** iv | ciphertext */
export async function seal(key: CryptoKey, data: Uint8Array): Promise<Bytes> {
  const iv = bytes(IV_BYTES);
  return join(iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new Uint8Array(data))));
}

/** Rejects when the key is wrong or the bytes were changed. */
export async function unseal(key: CryptoKey, sealed: Uint8Array): Promise<Bytes> {
  const all = new Uint8Array(sealed);
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, IV_BYTES) }, key, all.slice(IV_BYTES)));
}

/** salt | iv | ciphertext, plus the key (to seal the case's images with). */
export async function sealPayload(password: string, data: Uint8Array): Promise<{ key: CryptoKey; sealed: Bytes }> {
  const salt = bytes(SALT_BYTES), key = await deriveKey(password, salt);
  return { key, sealed: join(salt, await seal(key, data)) };
}

export async function openPayload(password: string, sealed: Uint8Array): Promise<{ key: CryptoKey; data: Bytes }> {
  const key = await deriveKey(password, sealed.slice(0, SALT_BYTES));
  return { key, data: await unseal(key, sealed.slice(SALT_BYTES)) };
}

/** Fetches an encrypted file. Always revalidated with the server: every run of scripts/lock-case.ts makes a new key,
 *  so one stale file from the browser's cache next to fresh ones would fail to decrypt and look like a wrong password
 *  (/cases/ is cached for a week). */
export async function loadLocked(src: string): Promise<Bytes> {
  const r = await fetch(src, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${src}: ${r.status}`);
  return new Uint8Array(await r.arrayBuffer());
}

/** What a protected case keeps encrypted. Image `src`s point at encrypted files (…/01.lock). */
export type LockedContent<Body> = { problem: string; outcome: string; cover: { src: string; w: number; h: number }; body: Body };

type Img = { type: string; src?: string };

/** Opens a protected case: decrypts the payload at `src`, then every image it names, and returns the content with
 *  each image `src` replaced by `toUrl(bytes)` (the browser passes a blob URL maker). Rejects on a wrong password. */
export async function openCase<Body extends Img[]>(
  password: string, src: string,
  load: (src: string) => Promise<Uint8Array>,
  toUrl: (image: Uint8Array) => string,
): Promise<LockedContent<Body>> {
  const { key, data } = await openPayload(password, await load(src));
  const content = JSON.parse(new TextDecoder().decode(data)) as LockedContent<Body>;
  const image = async (s: string) => toUrl(await unseal(key, await load(s)));
  const [cover, ...body] = await Promise.all([
    image(content.cover.src),
    ...content.body.map(async b => (b.type === 'img' && b.src ? { ...b, src: await image(b.src) } : b)),
  ]);
  return { ...content, cover: { ...content.cover, src: cover }, body: body as Body };
}
