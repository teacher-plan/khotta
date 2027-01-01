import { useEffect, useSyncExternalStore } from 'react';
import { saySaved, useStore } from '../app/hooks.ts';
import { recital } from '../app/recital.ts';
import { go } from '../app/route.ts';
import { DhikrText } from '../components/DhikrText.tsx';
import { Button, Page, Switch } from '../components/ui.tsx';
import { ADHKAR_TITLE, adhkarOf, HEARD } from '../content/adhkar.ts';
import { worshipId } from '../data/ids.ts';
import type { CheckinKind } from '../data/schema.ts';
import { digits } from '../lib/days.ts';
import type { Preferences } from '../lib/preferences.ts';

const clock = (s: number) => `${digits(Math.floor(s / 60))}:${digits(Math.floor(s % 60)).padStart(2, '٠')}`;

export function Listen({ kind, today, prefs, onChange }: { kind: CheckinKind; today: string; prefs: Preferences; onChange: (p: Partial<Preferences>) => void }) {
  const store = useStore();
  const s = useSyncExternalStore(recital.subscribe, recital.read);
  const full = prefs.fullCount;
  useEffect(() => void recital.open(kind, full), [kind, full]);
  const items = adhkarOf(kind);
  const turn = s.turns[s.turn];
  const now = items[turn?.item ?? 0]!;
  const ready = s.status === 'ready';
  const side = 'min-h-16 min-w-0 flex-1 rounded-2xl text-lg underline underline-offset-4 disabled:opacity-40';

  const finish = async () => {
    saySaved(await store.put('worship', worshipId(today, kind), { day: today, item: kind, how: 'done' }));
    go('worship');
  };
  return (
    <Page title={`${ADHKAR_TITLE[kind]} بالصوت`} back={`worship/${kind}`}>
      <section aria-label="المشغّل" className="mt-2 rounded-3xl bg-line p-5">
        {s.status === 'failed' ? (
          <div className="text-center">
            <p role="alert">تعذّر تحميل التسجيل. تأكّد من الإنترنت، ثم أعد المحاولة.</p>
            <div className="mt-3"><Button onClick={() => void recital.open(kind, full)}>أعد المحاولة</Button></div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <button type="button" disabled={!ready} onClick={() => recital.step(-1)} className={side}>السابق</button>
              <button
                type="button" disabled={!ready} aria-label={s.playing ? 'أوقف' : 'شغّل'} onClick={() => (s.playing ? recital.pause() : recital.play())}
                className="grid size-[84px] shrink-0 place-items-center rounded-full bg-ridge text-on-ridge transition-transform active:scale-95 disabled:opacity-50"
              >
                <svg viewBox="0 0 24 24" className="size-11" fill="currentColor" aria-hidden="true">
                  {s.playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 4.5v15l12-7.5z" />}
                </svg>
              </button>
              <button type="button" disabled={!ready || turn?.item === items.length - 1} onClick={() => recital.step(1)} className={side}>التالي</button>
            </div>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-(--ridge-mid)/30" aria-hidden="true">
              <div className="h-full w-full origin-right rounded-full bg-ridge" style={{ transform: `scaleX(${s.ended ? 1 : s.seconds ? s.at / s.seconds : 0})` }} />
            </div>
            <p className="mt-2 flex justify-between">
              <span>{digits((turn?.item ?? 0) + 1)} من {digits(items.length)}{turn && turn.of > 1 && `، المرة ${digits(turn.time)} من ${digits(turn.of)}`}</span>
              <span>{ready ? `بقي ${clock(Math.max(0, s.seconds - (s.ended ? s.seconds : s.at)))}` : 'يجهز…'}</span>
            </p>
          </>
        )}
      </section>

      {s.ended ? (
        <div className="mt-6 text-center">
          <p className="mb-3 text-lg">انتهى المقطع. تقبّل الله منك.</p>
          <Button onClick={() => void finish()}>أتممت {ADHKAR_TITLE[kind]}</Button>
        </div>
      ) : (
        <div className="mt-6">
          <DhikrText item={now} />
          {HEARD[now.id] && <p className="mt-1 opacity-80">لفظ التسجيل: «{HEARD[now.id]}»</p>}
        </div>
      )}

      <div className="mt-8 border-y border-line">
        <Switch label="المئة كاملة" about="وإن أوقفته كُرّرت أذكار المئة عشر مرات فقط." on={full} onChange={(fullCount) => onChange({ fullCount })} />
      </div>
      <p className="mt-4 text-soft">يكمل الصوت والشاشة مطفأة. وأنت تقود، شغّله قبل أن تتحرّك، ثم ردّد معه دون أن تنظر إلى الهاتف.</p>

      <h2 className="mt-8 font-display text-2xl">انتقل إلى ذكر</h2>
      <ol className="mt-2 divide-y divide-line border-y border-line">
        {items.map((d, i) => (
          <li key={d.id}>
            <button
              type="button" disabled={!ready} aria-current={turn?.item === i || undefined} onClick={() => recital.seek(s.turns.find((t) => t.item === i)!.start)}
              className="flex min-h-14 w-full items-center gap-3 py-2 text-start aria-[current]:font-semibold"
            >
              <span className={`size-2.5 shrink-0 rounded-full ${turn?.item === i ? 'bg-ridge' : 'bg-line'}`} />
              <span className="min-w-0 truncate">{d.text}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-soft">القرآن بصوت مشاري العفاسي، والأذكار بصوت حمد الدريهم من «حصن المسلم»{kind === 'evening' && '، و«أمسينا وأمسى الملك لله» بصوت قارئ آخر'}.</p>
    </Page>
  );
}
