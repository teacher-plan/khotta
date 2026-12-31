import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, describe, expect, it } from 'vitest';
import { openDisk } from '../src/data/idb.ts';
import { checkinId, newId, newProgramId, programDayId, MONEY_ID, REASON_ID, SETTINGS_ID, worshipId } from '../src/data/ids.ts';
import { DEFAULT_SETTINGS, type Tables } from '../src/data/schema.ts';
import { Store } from '../src/data/store.ts';
import { syncOnce, type Remote } from '../src/data/sync.ts';
import { client } from './vault.ts';

let remote: Remote;
let phone: Store;
let tablet: Store;

/** كل جهاز له قاعدة IndexedDB مستقلة. */
async function device(factory = new IDBFactory()): Promise<Store> {
  globalThis.indexedDB = factory;
  const s = new Store();
  await s.open(openDisk);
  return s;
}
const checkin = (over: Partial<Tables['checkins']> = {}): Tables['checkins'] => ({
  day: '2030-01-05', kind: 'morning', mood: 3, urge: null, stress: 1, expects_trigger: null, intention: null,
  strong_urge: null, exposed: null, helped: [], note: null, ...over,
});
const ID = checkinId('2030-01-05', 'morning');

beforeEach(async () => {
  remote = (await client()).remote;
  phone = await device();
  tablet = await device();
});

describe('التخزين على الجهاز', () => {
  it('يبقى بعد إعادة الفتح', async () => {
    const f = new IDBFactory();
    const a = await device(f);
    expect(await a.put('checkins', ID, checkin())).toBe(true);
    expect((await device(f)).get('checkins', ID)).toEqual(checkin());
  });
  it('يقول الحقيقة إذا مُنع التخزين', async () => {
    const s = new Store();
    await s.open(() => Promise.reject(new Error()));
    expect(await s.put('goals', newId(), { title: 'أ', done: false })).toBe(false);
    expect(s.durable).toBe(false);
    expect(s.list('goals')).toHaveLength(1);
  });
  it('الحذف يمحو المحتوى فورًا والتصدير لا يحمله', async () => {
    await phone.put('checkins', ID, checkin({ note: 'نص وهمي' }));
    await syncOnce(phone, remote);
    await phone.remove('checkins', ID);
    expect(JSON.stringify(phone.rawAll())).not.toContain('نص وهمي');
    expect(phone.export()).not.toContain('checkins');
  });
});

describe('المزامنة', () => {
  it('ما سُجّل دون اتصال يصل إلى الجهاز الآخر، بكل الجداول', async () => {
    const p = newProgramId();
    await phone.put('program_days', programDayId(p, 1), { program_id: p, day_number: 1, status: 'done', on_day: '2030-01-05', reflection: null });
    await phone.put('programs', p, { started_on: '2030-01-05' });
    await phone.put('settings', SETTINGS_ID, { ...DEFAULT_SETTINGS, delay_minutes: 15 });
    await phone.put('checkins', ID, checkin({ helped: ['walk'] }));
    await phone.put('moments', newId(), { day: '2030-01-05', kind: 'lapse', situation: null, factors: ['late'], next_step: 'خطوة' });
    await phone.put('help_sessions', newId(), { day: '2030-01-05', situation: 'seen', tools: ['wave'], minutes: 12, outcome: 'lower' });
    await phone.put('goals', newId(), { title: 'هدف', done: false });
    await phone.put('activities', newId(), { title: 'مشي', weekday: 5, part: 'evening' });
    await phone.put('plan', REASON_ID, { when: null, text: 'سبب وهمي' });
    await phone.put('plan', newId(), { when: 'سهرت', text: 'أنام' });
    await phone.put('worship', worshipId('2030-01-05', 'fajr'), { day: '2030-01-05', item: 'fajr', how: 'group' });
    await phone.put('money_sections', newId(), { name: 'وهمي', icon: 'star', color: 'teal', shown: true, at: 1 });
    await phone.put('move_setup', newId(), { days: 3 });
    await phone.put('move_sessions', newId(), { title: 'وهمي', moves: ['squat'], work: 30, rest: 10, rounds: 1 });
    await phone.put('move_log', newId(), { day: '2030-01-05', title: 'مشي', minutes: 20, note: null });
    await phone.put('money_setup', MONEY_ID, { payday: 25 });
    await phone.put('money_entries', newId(), { day: '2030-01-05', kind: 'out', amount: 2500, category: 'food', note: null });
    await phone.put('money_fixed', newId(), { title: 'وهمي', kind: 'out', amount: 1000, from: '2030-01-01', until: null });
    await phone.put('money_goals', newId(), { title: 'وهمي', kind: 'save', total: 9000 });
    await phone.put('money_moves', newId(), { goal_id: newId(), kind: 'save', day: '2030-01-05', amount: 100, counted: true });
    await phone.put('duas', newId(), { text: 'دعاء وهمي' });
    await phone.put('weekly_reviews', newId(), { week_start: '2030-01-06', went_well: null, was_hard: null, next_focus: 'x' });
    await syncOnce(phone, remote);
    await syncOnce(tablet, remote);
    expect(phone.rawAll().filter((r) => r.dirty)).toEqual([]);
    expect(JSON.parse(tablet.export()).tables).toEqual(expect.objectContaining({ checkins: [{ id: ID, ...checkin({ helped: ['walk'] }) }] }));
    expect(tablet.rawAll()).toHaveLength(22);
    // مزامنة ثانية لا تغيّر شيئًا
    const v = tablet.export(new Date(0));
    await syncOnce(tablet, remote);
    expect(tablet.export(new Date(0))).toBe(v);
  });

  it('تعديلان مختلفان: تبقى النسختان حتى يختار المستخدم', async () => {
    await phone.put('checkins', ID, checkin({ mood: 2 }));
    await tablet.put('checkins', ID, checkin({ mood: 5 }));
    await syncOnce(phone, remote);
    expect(await syncOnce(tablet, remote)).toBe(1);
    expect(tablet.get('checkins', ID)?.mood).toBe(5);
    expect(tablet.raw('checkins', ID)?.conflict?.data.mood).toBe(2);
    await syncOnce(tablet, remote);
    expect((await remote.get('checkins', ID))?.data).toMatchObject({ mood: 2 });
    await tablet.resolve('checkins', ID, 'mine');
    await syncOnce(tablet, remote);
    await syncOnce(phone, remote);
    expect(phone.get('checkins', ID)?.mood).toBe(5);
  });
  it('اختيار النسخة الأخرى يأخذها كما هي', async () => {
    await phone.put('checkins', ID, checkin({ mood: 2 }));
    await syncOnce(phone, remote);
    await tablet.put('checkins', ID, checkin({ mood: 5 }));
    await syncOnce(tablet, remote);
    await tablet.resolve('checkins', ID, 'theirs');
    expect(tablet.raw('checkins', ID)).toMatchObject({ dirty: false, conflict: null, data: { mood: 2 } });
  });

  it('الحذف ينتقل، والمحذوف هناك المعدّل هنا لا يضيع', async () => {
    const g1 = newId(), g2 = newId();
    for (const g of [g1, g2]) await phone.put('goals', g, { title: 'هدف', done: false });
    await syncOnce(phone, remote);
    await syncOnce(tablet, remote);
    await phone.remove('goals', g1);
    await phone.remove('goals', g2);
    await tablet.put('goals', g2, { title: 'هدف معدّل', done: false });
    await syncOnce(phone, remote);
    await syncOnce(tablet, remote);
    expect(tablet.list('goals').map((g) => g.title)).toEqual(['هدف معدّل']);
    await syncOnce(phone, remote);
    expect(phone.list('goals').map((g) => g.title)).toEqual(['هدف معدّل']);
  });
  it('يُحذف ثم يُعاد إنشاؤه بالرقم نفسه', async () => {
    await phone.put('checkins', ID, checkin());
    await syncOnce(phone, remote);
    await syncOnce(tablet, remote);
    await phone.remove('checkins', ID);
    await syncOnce(phone, remote);
    await phone.put('checkins', ID, checkin({ mood: 4 }));
    await syncOnce(phone, remote);
    await syncOnce(tablet, remote);
    expect(tablet.get('checkins', ID)?.mood).toBe(4);
  });

  it('انقطاع في المنتصف لا يضيّع ولا يكرّر', async () => {
    for (let i = 0; i < 4; i++) await phone.put('goals', newId(), { title: `هدف ${i}`, done: false });
    let left = 2;
    const flaky: Remote = {
      ...remote,
      // الصف الثالث يُكتب على الخادم ثم ينقطع الاتصال قبل وصول الردّ
      insert: async (...a) => {
        const rev = await remote.insert(...a);
        if (left-- <= 0) throw new Error('offline');
        return rev;
      },
    };
    await expect(syncOnce(phone, flaky)).rejects.toThrow('offline');
    expect(phone.list('goals')).toHaveLength(4);
    expect(await syncOnce(phone, remote)).toBe(0);
    await syncOnce(tablet, remote);
    expect(tablet.list('goals')).toHaveLength(4);
    expect(phone.rawAll().some((r) => r.dirty)).toBe(false);
  });
  it('تعديل أثناء الإرسال يبقى منتظرًا', async () => {
    await phone.put('checkins', ID, checkin({ mood: 1 }));
    const slow: Remote = {
      ...remote,
      insert: async (...a) => {
        const rev = await remote.insert(...a);
        await phone.put('checkins', ID, checkin({ mood: 4 }));
        return rev;
      },
    };
    await syncOnce(phone, slow);
    expect(phone.raw('checkins', ID)).toMatchObject({ dirty: true, data: { mood: 4 } });
    await syncOnce(phone, remote);
    await syncOnce(tablet, remote);
    expect(tablet.get('checkins', ID)?.mood).toBe(4);
  });
  it('الإعدادات لا تسأل: آخر اختيار على الجهاز', async () => {
    await phone.put('settings', SETTINGS_ID, { ...DEFAULT_SETTINGS, delay_minutes: 5 });
    await syncOnce(phone, remote);
    await tablet.put('settings', SETTINGS_ID, { ...DEFAULT_SETTINGS, delay_minutes: 20 });
    expect(await syncOnce(tablet, remote)).toBe(0);
    await syncOnce(phone, remote);
    expect(phone.get('settings', SETTINGS_ID)?.delay_minutes).toBe(20);
  });
  it('بعد إضافة جدول يُقرأ كل شيء من جديد، فلا يضيع ما تجاهلته النسخة السابقة', async () => {
    globalThis.indexedDB = new IDBFactory();
    const disk = await openDisk();
    await disk.write([], [], 7);
    expect(await disk.getCursor()).toBe(7);
    const db = await new Promise<IDBDatabase>((ok) => {
      const r = indexedDB.open('nafs');
      r.onsuccess = () => ok(r.result);
    });
    await new Promise<void>((ok) => {
      const tx = db.transaction('meta', 'readwrite');
      tx.objectStore('meta').put(11, 'tables');
      tx.oncomplete = () => ok();
    });
    expect(await disk.getCursor()).toBe(0);
  });
});
