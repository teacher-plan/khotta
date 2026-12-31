import { localVault } from '../cloudflare/local.mjs';
import { makeLock, newMaster, rowCipher } from '../src/data/crypto.ts';
import { vaultApi, vaultRemote } from '../src/data/vault.ts';

export const FAST = 100_000;
export const HOST = 'https://app.test';

/** جهاز وهمي له ملف ارتباط خاص به. */
export function browserOn(server: { fetch(r: Request): Promise<Response> }) {
  const jar = { cookie: '' };
  const send = async (path: string, init: RequestInit = {}) => {
    const headers = new Headers(init.headers);
    if (jar.cookie) headers.set('cookie', jar.cookie);
    const res = await server.fetch(new Request(`${HOST}/api/${path}`, { ...init, headers }));
    const set = res.headers.get('set-cookie');
    if (set) jar.cookie = set.split(';')[0]!;
    return res;
  };
  return { jar, send, api: vaultApi(send) };
}
export async function client(code = 'رمز-وهمي-1') {
  const { vault, db } = localVault();
  const b = browserOn(vault);
  const master = newMaster();
  const lock = await makeLock(code, master, FAST);
  await b.api.create(lock);
  return { ...b, vault, db, lock, master, remote: vaultRemote(b.api, await rowCipher(master)) };
}
