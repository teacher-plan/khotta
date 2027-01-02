// يختبر منطق «حذف كل بياناتي» (supabase/functions/c1-wipe/wipe.ts) على قاعدةٍ ومخزنٍ وهميين.
// التشغيل: node --experimental-strip-types tools/check-wipe.mjs
import assert from 'node:assert/strict';
import { wipe, libraryKey, TABLES } from '../supabase/functions/c1-wipe/wipe.ts';
const ME = '11111111-1111-4111-8111-111111111111', HER = '22222222-2222-4222-8222-222222222222';
const U = 'https://files.khotati.com/library-files/';
function world(fail = {}) {
  const db = {}, log = [];
  for (const t of [...TABLES, 'user_files']) db[t] = [{ user_id: ME }, { user_id: HER }];
  db.c1_library_items = [
    { id: 1, user_id: ME, file_url: U + 'c1-library/math/1700000000000_a.pdf' },
    { id: 2, user_id: ME, file_url: U + 'c1-library/math/1700000000000_hers%2Epdf' },   // رابطٌ يشير إلى ملف زميلة
    { id: 3, user_id: ME, file_url: U + 'books/g7/1.jpg' },
    { id: 4, user_id: HER, file_url: U + 'c1-library/math/1700000000000_hers.pdf' },
  ];
  const keys = new Set([`user-files/${ME}/x.pdf`, `user-files/${HER}/y.pdf`, `library-files/c1-preps/${ME}/free.jpg`,
    `library-files/c1-preps/${ME}/used.jpg`, `library-files/c1-preps/${HER}/z.jpg`, 'library-files/books/g7/1.jpg',
    'library-files/c1-library/math/1700000000000_a.pdf', 'library-files/c1-library/math/1700000000000_hers.pdf']);
  const store = { 'user-files': new Set([`${ME}/old.pdf`, `${HER}/old.pdf`]), 'library-files': new Set([`c1-preps/${ME}/used.jpg`, `c1-preps/${ME}/o.jpg`]) };
  const admin = {
    rpc: async () => fail.rpc ? { error: { code: 'x' } } : { data: [`c1-preps/${ME}/used.jpg`], error: null },
    from: (t) => ({
      select: () => ({ order: () => ({ range: async (a, b) => ({ data: db[t].slice(a, b + 1), error: null }) }) }),
      delete: () => ({ eq: async (c, v) => {
        if (fail.table === t) return { error: { code: fail.code } };
        assert.equal(c, 'user_id'); log.push(t); db[t] = db[t].filter((r) => r.user_id !== v); return { error: null }; } }),
    }),
    storage: { from: (b) => ({
      list: async (f) => ({ data: [...store[b]].filter((p) => p.startsWith(f + '/')).map((p) => ({ id: p, name: p.slice(f.length + 1) })), error: null }),
      remove: async (ps) => { ps.forEach((p) => store[b].delete(p)); return { error: null }; },
    }) },
  };
  const r2 = { list: async (p) => [...keys].filter((k) => k.startsWith(p)), del: async (k) => { if (fail.r2) throw new Error('r2'); keys.delete(k); } };
  return { db, keys, store, log, admin, r2 };
}
{ // الحذف الكامل: كل ما لي يزول، ولا يُمسّ شيءٌ لغيري
  const w = world(), out = await wipe(w.admin, w.r2, ME);
  for (const t of Object.keys(w.db)) { assert(!w.db[t].some((r) => r.user_id === ME), t); assert(w.db[t].some((r) => r.user_id === HER), t); }
  assert.deepEqual([...w.keys].sort(), [`user-files/${HER}/y.pdf`, `library-files/c1-preps/${ME}/used.jpg`, `library-files/c1-preps/${HER}/z.jpg`,
    'library-files/books/g7/1.jpg', 'library-files/c1-library/math/1700000000000_hers.pdf'].sort());
  assert.deepEqual([...w.store['user-files']], [`${HER}/old.pdf`]);
  assert.deepEqual([...w.store['library-files']], [`c1-preps/${ME}/used.jpg`]);
  assert.equal(out.files, 3); assert.equal(w.log[0], 'c1_noor_accounts');
  await wipe(w.admin, w.r2, ME);   // الإعادة لا تضرّ
}
{ // تعذّر معرفة الصور المستعملة: لا يُحذف شيء
  const w = world({ rpc: 1 }); await assert.rejects(wipe(w.admin, w.r2, ME)); assert.equal(w.log.length, 0); assert.equal(w.keys.size, 8); }
{ // تعذّر حذف الملفات: يفشل ويبقى سجلّها للمحاولة التالية
  const w = world({ r2: 1 }); await assert.rejects(wipe(w.admin, w.r2, ME)); assert(w.db.user_files.some((r) => r.user_id === ME)); }
await assert.rejects(wipe(world({ table: 'games', code: '42501' }).admin, world().r2, ME));
await wipe(...(({ admin, r2 }) => [admin, r2, ME])(world({ table: 'games', code: 'PGRST205' })));
{ const w = world(); await assert.rejects(wipe(w.admin, w.r2, '')); assert.equal(w.keys.size, 8); }
for (const bad of ['', null, U + 'books/a.jpg', U + 'c1-library/../books/a.jpg', U + 'c1-library/m/%2e%2e/a', U + 'c1-library/%zz/a']) assert.equal(libraryKey(bad), null, String(bad));
console.log('check-wipe: نجحت كل الحالات');
