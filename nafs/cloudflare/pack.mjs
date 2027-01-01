/** يقرأ ناتج البناء ليُضمَّن في العامل. */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2',
  '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.bin': 'application/octet-stream', '.txt': 'text/plain; charset=utf-8',
};
export function pack(dist) {
  const files = {};
  for (const entry of readdirSync(dist, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || entry.name === '_headers') continue;
    const full = join(entry.parentPath, entry.name);
    const type = TYPES[extname(entry.name)];
    if (!type) throw new Error(`نوع غير معروف: ${entry.name}`);
    const body = readFileSync(full);
    files[`/${relative(dist, full)}`] = [type, createHash('sha256').update(body).digest('hex').slice(0, 16), body.toString('base64')];
  }
  // public/_headers لا يُطبَّق على العامل، فتُقرأ منه الترويسات نفسها
  const headers = Object.fromEntries(
    readFileSync(join(dist, '_headers'), 'utf8').split('\n').filter((l) => l.startsWith('  ')).map((l) => l.trim().split(/:\s*/, 2)),
  );
  return { files, headers };
}
