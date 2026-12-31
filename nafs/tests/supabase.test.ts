import { describe, expect, it } from 'vitest';
import { connect, RemoteError } from '../src/data/supabase.ts';

/** يلتقط الطلبات دون شبكة، ويردّ بما نحدّده. */
function fake(...replies: [number, unknown][]) {
  const calls: { method: string; url: URL; body: unknown }[] = [];
  const c = connect('https://db.test', 'sb_publishable_test', async (input, init) => {
    const [status, body] = replies.shift() ?? [200, []];
    calls.push({ method: init?.method ?? 'GET', url: new URL(String(input)), body: init?.body ? JSON.parse(String(init.body)) : null });
    return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  });
  return { ...c, calls };
}

describe('طلبات Supabase', () => {
  it('التعديل والحذف مشروطان بالنسخة', async () => {
    const { remote, calls } = fake([200, [{ rev: 8 }]], [200, []], [200, [{ id: 'x' }]]);
    expect(await remote.update('goals', 'x', 7, { title: 'أ', done: true })).toBe(8);
    expect(await remote.update('goals', 'x', 7, { title: 'أ', done: true })).toBeNull();
    expect(await remote.delete('goals', 'x', 8)).toBe(true);
    expect(calls.map((c) => [c.method, c.url.searchParams.get('id'), c.url.searchParams.get('rev')])).toEqual([
      ['PATCH', 'eq.x', 'eq.7'], ['PATCH', 'eq.x', 'eq.7'], ['DELETE', 'eq.x', 'eq.8'],
    ]);
  });
  it('المكرّر يعود null، وبقية الأخطاء لا تحمل نصّها', async () => {
    const { remote } = fake([409, { code: '23505', message: 'm' }], [400, { code: '23514', message: 'نص وهمي خاص' }]);
    expect(await remote.insert('goals', 'x', { title: 'أ', done: false })).toBeNull();
    const err = await remote.insert('goals', 'x', { title: 'أ', done: false }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(RemoteError);
    expect(String(err)).not.toContain('خاص');
  });
  it('السحب يفصل أعمدة الخادم ويكمل الصفحات', async () => {
    const row = (rev: number) => ({ id: `i${rev}`, rev, user_id: 'u', created_at: 'c', updated_at: 'd', title: 'أ', done: false });
    const { remote, calls } = fake([200, Array.from({ length: 500 }, (_, i) => row(i + 1))], [200, [row(501)]]);
    const rows = await remote.changes('goals', 0);
    expect(rows).toHaveLength(501);
    expect(rows[500]).toEqual({ id: 'i501', rev: 501, data: { title: 'أ', done: false } });
    expect(calls[1]!.url.searchParams.get('rev')).toBe('gt.500');
  });
});
