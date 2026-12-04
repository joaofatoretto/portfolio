/* Encrypts a password-protected case study into public/cases/<slug>/ (see src/lib/locked.ts).
   The plain text and images never enter this public repo: they are read from the private resume repo.

   CASE_PASSWORD='…' node scripts/lock-case.ts <slug> [source dir]

   Source dir (default ../resume/master/case-studies/locked/<slug>): en.json and pt.json, each
   { problem, outcome, cover: { src, w, h }, body: Block[] } with image `src`s as file names in that folder (01.webp).
   Writes en.lock, pt.lock and one <name>.lock per image. Every run re-encrypts everything (new salt and ivs).
   The public card image (public/cases/<slug>/card.webp) is not touched. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, parse } from 'node:path';
import { deriveKey, seal, SALT_BYTES } from '../src/lib/locked.ts';

const [slug, from = join('..', 'resume', 'master', 'case-studies', 'locked', slug ?? '')] = process.argv.slice(2);
const password = process.env.CASE_PASSWORD;
if (!slug || !password) { console.error("usage: CASE_PASSWORD='…' node scripts/lock-case.ts <slug> [source dir]"); process.exit(1); }

const out = join('public', 'cases', slug);
mkdirSync(out, { recursive: true });
const locked = (file: string) => `/cases/${slug}/${parse(file).name}.lock`;

// one key for the whole case, so a reader's browser derives it once
const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
const key = await deriveKey(password, salt);
const images = new Set<string>();

for (const locale of ['en', 'pt']) {
  const content = JSON.parse(readFileSync(join(from, `${locale}.json`), 'utf8'));
  const use = (file: string) => { images.add(file); return locked(file); };
  content.cover.src = use(content.cover.src);
  for (const b of content.body) if (b.type === 'img') b.src = use(b.src);
  const sealed = await seal(key, new TextEncoder().encode(JSON.stringify(content)));
  writeFileSync(join(out, `${locale}.lock`), Buffer.concat([salt, sealed]));
}
for (const file of images) writeFileSync(join(out, `${parse(file).name}.lock`), await seal(key, new Uint8Array(readFileSync(join(from, file)))));
console.log(`${slug}: 2 payloads and ${images.size} images encrypted into ${out}`);
