/** Postgres حقيقي داخل الاختبار (PGlite)، بأدوار Supabase ودالة auth.uid كما هي هناك. */
import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Remote, RemoteRow } from '../src/data/sync.ts';
import type { TableName, Tables } from '../src/data/schema.ts';

export const OWNER = '00000000-0000-4000-8000-00000000000a';
export const STRANGER = '00000000-0000-4000-8000-00000000000b';

let template: Promise<PGlite> | undefined;
/** نسخة نظيفة من قاعدة طُبّق عليها الترحيل مرة واحدة. */
export const freshDb = async () => (await (template ??= build())).clone() as Promise<PGlite>;

async function build(): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin;
    grant usage on schema public to anon, authenticated;
    -- Supabase يمنح الأدوار كل شيء افتراضيًا؛ نحاكيه لنثبت أن الترحيل يسحبه
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant all on functions to anon, authenticated;
    create schema auth;
    grant usage on schema auth to anon, authenticated;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claims', true)::json->>'sub', '')::uuid $$;`);
  const dir = new URL('../supabase/migrations/', import.meta.url);
  for (const f of readdirSync(dir).sort()) await db.exec(readFileSync(new URL(f, dir), 'utf8'));
  await db.exec(`insert into auth.users values ('${OWNER}'), ('${STRANGER}');
    insert into private.app_owner (user_id) values ('${OWNER}');`);
  return db;
}

/** ينفّذ استعلامًا كما ينفّذه PostgREST: بدور المتصل وهويته. */
export async function as<T = Record<string, unknown>>(
  db: PGlite, user: string | null, sql: string, params: unknown[] = [],
): Promise<T[]> {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: user ?? '' })]);
    await tx.exec(`set local role ${user ? 'authenticated' : 'anon'}`);
    return (await tx.query<T>(sql, params)).rows;
  });
}

export function remoteOn(db: PGlite, user: string): Remote {
  const q = (sql: string, p: unknown[] = []) => as<Record<string, unknown>>(db, user, sql, p);
  const toRow = ({ id, rev, user_id: _u, created_at: _c, updated_at: _d, ...data }: Record<string, unknown>): RemoteRow => ({
    id: id as string,
    rev: Number(rev),
    data: Object.fromEntries(
      Object.entries(data).map(([k, v]) => [k, v instanceof Date ? v.toISOString().slice(0, 10) : v]),
    ) as unknown as Tables[TableName],
  });
  return {
    async insert(table, id, data) {
      const e = Object.entries({ id, ...data });
      try {
        const r = await q(`insert into public.${table} (${e.map(([k]) => k)}) values (${e.map((_, i) => `$${i + 1}`)}) returning rev`, e.map(([, v]) => v));
        return Number(r[0]!.rev);
      } catch (err) {
        if ((err as { code?: string }).code === '23505') return null;
        throw err;
      }
    },
    async update(table, id, base, data) {
      const e = Object.entries(data);
      const r = await q(`update public.${table} set ${e.map(([k], i) => `${k} = $${i + 3}`)} where id = $1 and rev = $2 returning rev`, [id, base, ...e.map(([, v]) => v)]);
      return r[0] ? Number(r[0].rev) : null;
    },
    delete: async (table, id, base) => (await q(`delete from public.${table} where id = $1 and rev = $2 returning id`, [id, base])).length > 0,
    get: async (table, id) => (await q(`select * from public.${table} where id = $1`, [id])).map(toRow)[0] ?? null,
    changes: async (table, after) => (await q(`select * from public.${table} where rev > $1 order by rev`, [after])).map(toRow),
    deletions: async (after) => (await q(`select row_id, rev from public.deletions where rev > $1 order by rev`, [after])).map((r) => ({ row_id: r.row_id as string, rev: Number(r.rev) })),
    log: async (code) => void (await q(`insert into public.technical_events (code) values ($1)`, [code])),
  };
}
