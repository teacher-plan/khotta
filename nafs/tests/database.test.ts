import type { PGlite } from '@electric-sql/pglite';
import { beforeAll, describe, expect, it } from 'vitest';
import { TABLES } from '../src/data/schema.ts';
import { as, freshDb, OWNER, STRANGER } from './db.ts';

let db: PGlite;
beforeAll(async () => {
  db = await freshDb();
});
const id = (n: number) => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
// أُضيفت بعد الانتقال إلى خزنة Cloudflare، فلا جداول لها هنا
const OLD = TABLES.filter((t) => !['plan', 'worship', 'duas'].includes(t) && !/^(money|move)_/.test(t));
const EVERY = [...OLD, 'technical_events', 'deletions'];

describe('الوصول', () => {
  it('RLS مفعّل على كل جدول في public وprivate', async () => {
    const { rows } = await db.query<{ relname: string }>(
      `select relname from pg_class c join pg_namespace n on n.oid = relnamespace
        where nspname in ('public','private') and relkind = 'r' and not relrowsecurity`);
    expect(rows).toEqual([]);
    const all = await db.query<{ relname: string }>(
      `select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'`);
    expect(all.rows.map((r) => r.relname).sort()).toEqual([...EVERY].sort());
  });

  it('الزائر لا يقرأ ولا يكتب في أي جدول', async () => {
    for (const t of EVERY) {
      await expect(as(db, null, `select * from public.${t}`), t).rejects.toThrow('permission denied');
      await expect(as(db, null, `delete from public.${t}`), t).rejects.toThrow('permission denied');
    }
    await expect(as(db, null, `select public.delete_my_data()`)).rejects.toThrow('permission denied');
  });

  it('حساب آخر مسجّل دخوله لا يرى شيئًا ولا يكتب باسمه ولا باسم المالك', async () => {
    await as(db, OWNER, `insert into public.goals (id, title) values ($1, 'هدف وهمي')`, [id(1)]);
    for (const t of EVERY) expect(await as(db, STRANGER, `select * from public.${t}`), t).toEqual([]);
    await expect(as(db, STRANGER, `insert into public.goals (id, title) values ($1, 'x')`, [id(2)])).rejects.toThrow('row-level security');
    await expect(as(db, STRANGER, `insert into public.goals (id, user_id, title) values ($1, $2, 'x')`, [id(2), OWNER])).rejects.toThrow('row-level security');
    expect(await as(db, STRANGER, `update public.goals set title = 'x' returning id`)).toEqual([]);
    expect(await as(db, STRANGER, `delete from public.goals returning id`)).toEqual([]);
    await expect(as(db, STRANGER, `select public.delete_my_data()`)).rejects.toThrow('not allowed');
    expect(await as(db, OWNER, `select title from public.goals`)).toEqual([{ title: 'هدف وهمي' }]);
  });

  it('المالك لا ينقل صفًّا إلى غيره، ولا يكتب في أثر الحذف', async () => {
    await expect(as(db, OWNER, `update public.goals set user_id = $1`, [STRANGER])).rejects.toThrow('row-level security');
    await expect(as(db, OWNER, `delete from public.deletions`)).rejects.toThrow('permission denied');
  });

  it('لا أحد يصل إلى جدول المالك، ولا يُضاف مالك ثانٍ', async () => {
    for (const u of [OWNER, STRANGER]) {
      await expect(as(db, u, `select * from private.app_owner`)).rejects.toThrow('permission denied');
      await expect(as(db, u, `insert into private.app_owner (user_id) values ('${u}')`)).rejects.toThrow('permission denied');
    }
    await expect(db.query(`insert into private.app_owner (user_id) values ('${STRANGER}')`)).rejects.toThrow('unique');
  });
});

describe('القيود', () => {
  const rejects = (sql: string, message: string) => expect(as(db, OWNER, sql)).rejects.toThrow(message);
  it('ترفض القيم خارج المدى والرموز المجهولة', async () => {
    await rejects(`insert into public.checkins (id, day, kind, mood) values ('${id(10)}', '2030-01-05', 'morning', 9)`, 'mood');
    await rejects(`insert into public.checkins (id, day, kind) values ('${id(10)}', '2030-01-05', 'noon')`, 'kind');
    await rejects(`insert into public.moments (id, day, kind, factors) values ('${id(10)}', '2030-01-05', 'lapse', '{xyz}')`, 'factors');
    await rejects(`insert into public.weekly_reviews (id, week_start) values ('${id(10)}', '2030-01-05')`, 'week_start');
    await rejects(`insert into public.checkins (id, day, kind, note) values ('${id(10)}', '2030-01-05', 'evening', repeat('x', 501))`, 'note');
    await rejects(`insert into public.technical_events (code) values ('نص حر')`, 'code');
  });
  it('تسجيل واحد لكل فترة في اليوم', async () => {
    await as(db, OWNER, `insert into public.checkins (id, day, kind) values ($1, '2030-01-05', 'morning')`, [id(11)]);
    await rejects(`insert into public.checkins (id, day, kind) values ('${id(12)}', '2030-01-05', 'morning')`, 'unique');
  });
  it('يوم البرنامج يحتاج برنامجًا، ويُحذف معه', async () => {
    await rejects(`insert into public.program_days (id, program_id, day_number, status, on_day) values ('${id(20)}', '${id(21)}', 1, 'done', '2030-01-05')`, 'foreign key');
    await as(db, OWNER, `insert into public.programs (id, started_on) values ($1, '2030-01-05')`, [id(21)]);
    await as(db, OWNER, `insert into public.program_days (id, program_id, day_number, status, on_day) values ($1, $2, 1, 'done', '2030-01-05')`, [id(20), id(21)]);
    await as(db, OWNER, `delete from public.programs where id = $1`, [id(21)]);
    expect(await as(db, OWNER, `select * from public.program_days`)).toEqual([]);
    const gone = await as<{ row_id: string }>(db, OWNER, `select row_id from public.deletions`);
    expect(gone.map((g) => g.row_id).sort()).toEqual([id(20), id(21)]);
  });
  it('رقم النسخة يتصاعد، ولا يُزوَّر من العميل', async () => {
    const [a] = await as<{ rev: number }>(db, OWNER, `insert into public.goals (id, title, rev) values ($1, 'أ', 999999) returning rev`, [id(30)]);
    const [b] = await as<{ rev: number }>(db, OWNER, `update public.goals set done = true, rev = 1 where id = $1 returning rev`, [id(30)]);
    expect(Number(a!.rev)).toBeLessThan(999999);
    expect(Number(b!.rev)).toBeGreaterThan(Number(a!.rev));
  });
  it('السجلّ التقني لا يتجاوز ٢٠٠ سطر', async () => {
    await as(db, OWNER, `insert into public.technical_events (code) select 'export' from generate_series(1, 230)`);
    expect(await as(db, OWNER, `select count(*)::int as n from public.technical_events`)).toEqual([{ n: 200 }]);
  });
});

describe('الحذف', () => {
  it('حذف كل البيانات يفرّغ الجداول، وحذف الحساب لا يترك أثرًا', async () => {
    await as(db, OWNER, `select public.delete_my_data()`);
    for (const t of OLD) expect(await as(db, OWNER, `select * from public.${t}`), t).toEqual([]);
    await as(db, OWNER, `insert into public.goals (id, title) values ($1, 'أ')`, [id(40)]);
    await db.query(`delete from auth.users where id = $1`, [OWNER]);
    for (const t of EVERY) expect((await db.query(`select * from public.${t}`)).rows, t).toEqual([]);
  });
});
