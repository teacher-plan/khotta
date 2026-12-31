/** الاتصال بـ Supabase. لا يُحمَّل هذا الملف إلا إذا ضُبط العنوان والمفتاح العام. */
import { createClient, type PostgrestError } from '@supabase/supabase-js';
import type { Remote, RemoteRow } from './sync.ts';
import type { TableName, Tables } from './schema.ts';

const PAGE = 500;
const SERVER_COLUMNS = ['id', 'rev', 'user_id', 'created_at', 'updated_at'];

/** رمز الخطأ فقط: رسالة Postgres قد تحمل قيمة من البيانات. */
export class RemoteError extends Error {
  constructor(code: string) {
    super(`remote:${code || 'unknown'}`);
  }
}
const check = (error: PostgrestError | null) => {
  if (error) throw new RemoteError(error.code);
};

export function connect(url: string, publishableKey: string, fetcher?: typeof fetch) {
  const client = createClient(url, publishableKey, {
    auth: { storageKey: 'nafs.session', detectSessionInUrl: false },
    ...(fetcher && { global: { fetch: fetcher } }),
  });

  const toRow = (r: Record<string, unknown>): RemoteRow => ({
    id: r.id as string,
    rev: Number(r.rev),
    data: Object.fromEntries(Object.entries(r).filter(([k]) => !SERVER_COLUMNS.includes(k))) as unknown as Tables[TableName],
  });

  const remote: Remote = {
    async insert(table, id, data) {
      const { data: rows, error } = await client.from(table).insert({ id, ...data }).select('rev');
      if (error?.code === '23505') return null;
      check(error);
      return Number(rows![0]!.rev);
    },
    async update(table, id, base, data) {
      const { data: rows, error } = await client.from(table).update(data).eq('id', id).eq('rev', base).select('rev');
      check(error);
      return rows?.[0] ? Number(rows[0].rev) : null;
    },
    async delete(table, id, base) {
      const { data: rows, error } = await client.from(table).delete().eq('id', id).eq('rev', base).select('id');
      check(error);
      return Boolean(rows?.length);
    },
    async get(table, id) {
      const { data: rows, error } = await client.from(table).select('*').eq('id', id);
      check(error);
      return rows?.[0] ? toRow(rows[0]) : null;
    },
    async changes(table, after) {
      const out: RemoteRow[] = [];
      for (let last = after; ; ) {
        const { data: rows, error } = await client.from(table).select('*').gt('rev', last).order('rev').limit(PAGE);
        check(error);
        out.push(...rows!.map(toRow));
        if (rows!.length < PAGE) return out;
        last = out.at(-1)!.rev;
      }
    },
    async deletions(after) {
      const out: { row_id: string; rev: number }[] = [];
      for (let last = after; ; ) {
        const { data: rows, error } = await client.from('deletions').select('row_id, rev').gt('rev', last).order('rev').limit(PAGE);
        check(error);
        out.push(...rows!.map((r) => ({ row_id: r.row_id as string, rev: Number(r.rev) })));
        if (rows!.length < PAGE) return out;
        last = out.at(-1)!.rev;
      }
    },
    async log(code) {
      check((await client.from('technical_events').insert({ code })).error);
    },
  };

  return {
    remote,
    signedIn: async () => Boolean((await client.auth.getSession()).data.session),
    /** false = البريد أو كلمة المرور غير صحيحة. يرمي خطأ عند تعذّر الاتصال. */
    async signIn(email: string, password: string): Promise<boolean> {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error && error.status !== 400) throw new RemoteError(String(error.status ?? ''));
      return !error;
    },
    signOut: async () => void (await client.auth.signOut({ scope: 'local' })),
    async deleteAll() {
      check((await client.rpc('delete_my_data')).error);
    },
  };
}
export type Connection = ReturnType<typeof connect>;
