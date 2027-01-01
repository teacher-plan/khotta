import { useState } from 'react';
import { saySaved, useDraft, useSettings, useStore } from '../app/hooks.ts';
import { go } from '../app/route.ts';
import { ReminderText } from '../components/ReminderText.tsx';
import { Button, ConfirmButton, Page, TextArea, TextInput, RowLink } from '../components/ui.tsx';
import { REMINDERS } from '../content/library.ts';
import { PHASES, phaseOf, PROGRAM } from '../content/program.ts';
import { newId, newProgramId, programDayId } from '../data/ids.ts';
import { LIMITS } from '../data/schema.ts';
import { digits } from '../lib/days.ts';
import { programState } from '../lib/program.ts';

export function Program({ today }: { today: string }) {
  const store = useStore();
  const p = programState(store);
  const start = async () => saySaved(await store.put('programs', newProgramId(), { started_on: today }));

  return (
    <Page title="البرنامج" back="more">
      {!p ? (
        <>
          <p className="mt-3">ثلاثون خطوة قصيرة، واحدة لكل يوم. إن فاتك يوم فالخطوة تنتظرك، ولا تعود إلى البداية.</p>
          <p className="mt-3 text-soft">هذا تدريب على مهارات وعادات. ليس علاجًا، ولا يضمن ألا تتعثّر.</p>
          <div className="mt-6"><Button onClick={() => void start()}>ابدأ البرنامج</Button></div>
        </>
      ) : p.current ? (
        <p className="mt-2 text-soft">
          {p.done ? `أكملت ${digits(p.done)} من ثلاثين خطوة.` : 'خطوتك الأولى تنتظرك.'}
        </p>
      ) : (
        <p className="mt-3">
          مررت بالخطوات الثلاثين، وأكملت منها {digits(p.done)}. هذه ليست نهاية الطريق ولا ضمانًا، لكن معك الآن أدوات تعرفها. ارجع إلى أي خطوة متى احتجت.
        </p>
      )}

      <ul className="mt-6 border-y border-line">
        <RowLink to="plan" title="خطتي" detail="سببك، وما ستفعله حين يصعب الأمر" />
      </ul>

      {PHASES.map((phase) => (
        <section key={phase.from} className="mt-9">
          <h2 className="font-display text-2xl">{phase.title}</h2>
          <p className="text-soft">{phase.about}</p>
          <ol className="mt-3 divide-y divide-line border-y border-line">
            {PROGRAM.slice(phase.from - 1, phase.to).map((d, i) => {
              const n = phase.from + i;
              const state = p?.days.get(n)?.status;
              const now = p?.current === n;
              return (
                <li key={n}>
                  <a href={`#/program/${n}`} aria-current={now ? 'step' : undefined} className="flex min-h-14 items-center gap-4 py-2 aria-[current]:font-semibold">
                    <span
                      aria-hidden="true"
                      className={`grid size-9 shrink-0 place-items-center rounded-full ${state === 'done' ? 'bg-ridge text-on-ridge' : now ? 'bg-(--disc) text-(--on-disc)' : 'bg-line'}`}
                    >
                      {digits(n)}
                    </span>
                    <span className="flex-1">{d.title}</span>
                    {state && <span className="text-sm font-normal text-soft">{state === 'done' ? 'اكتملت' : 'تخطّيتها'}</span>}
                    {now && <span className="text-sm text-soft">التالية</span>}
                  </a>
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      <Goals />
      {p && (
        <div className="mt-10 text-center">
          <ConfirmButton
            label="ابدأ البرنامج من جديد"
            yes="نعم، ابدأ"
            confirm="يبدأ برنامج جديد من الخطوة الأولى، ويبقى ما سجّلته سابقًا محفوظًا في بياناتك. هل تريد ذلك؟"
            onConfirm={() => void start()}
          />
        </div>
      )}
    </Page>
  );
}

function Goals() {
  const store = useStore();
  const [title, setTitle] = useState('');
  const goals = store.list('goals');
  const add = async () => {
    if (!title.trim()) return;
    saySaved(await store.put('goals', newId(), { title: title.trim(), done: false }));
    setTitle('');
  };
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl">أهدافي</h2>
      <p className="text-soft">ما تريد أن يتّسع له يومك، بكلماتك.</p>
      {goals.length > 0 && (
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {goals.map(({ id, ...g }) => (
            <li key={id} className="flex items-center gap-2">
              <button
                type="button" role="checkbox" aria-checked={g.done} onClick={() => void store.put('goals', id, { ...g, done: !g.done })}
                className="flex min-h-14 flex-1 items-center gap-3 text-start"
              >
                <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full border-2 border-ridge ${g.done ? 'bg-ridge text-on-ridge' : ''}`}>{g.done ? '✓' : ''}</span>
                <span className="min-w-0 break-words">{g.title}</span>
              </button>
              <button type="button" onClick={() => void store.remove('goals', id)} className="min-h-11 px-2 text-soft underline underline-offset-4">
                احذف<span className="sr-only"> {g.title}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <TextInput label="هدف جديد" value={title} max={LIMITS.goal} onChange={setTitle} />
      <div className="mt-3"><Button kind="plain" onClick={() => void add()}>أضف الهدف</Button></div>
    </section>
  );
}

export function ProgramDayPage({ day, today }: { day: number; today: string }) {
  const store = useStore();
  const [settings] = useSettings();
  const p = programState(store);
  const d = PROGRAM[day - 1]!;
  const saved = p?.days.get(day);
  const draft = useDraft(`${p?.id ?? 'none'}-day-${day}`, { reflection: saved?.reflection ?? '' });
  const reminder = settings.reminders_on && !settings.hidden_reminders.includes(d.reminder ?? '') ? REMINDERS.find((r) => r.id === d.reminder) : undefined;

  const record = async (status: 'done' | 'skipped') => {
    let program = p?.id;
    if (!program) {
      program = newProgramId();
      await store.put('programs', program, { started_on: today });
    }
    const ok = await store.put('program_days', programDayId(program, day), {
      program_id: program, day_number: day, status, on_day: saved?.on_day ?? today, reflection: draft.value.reflection.trim() || null,
    });
    saySaved(ok);
    draft.done();
    go(status === 'done' ? 'today' : 'program');
  };

  return (
    <Page title={d.title} back="program">
      <p className="text-soft">الخطوة {digits(day)}، {phaseOf(day).title}</p>
      <h2 className="mt-7 text-lg font-semibold">الهدف</h2>
      <p>{d.goal}</p>
      <h2 className="mt-6 text-lg font-semibold">النشاط</h2>
      <p>{d.task}</p>
      {reminder && <div className="mt-8 rounded-3xl bg-line p-5"><ReminderText item={reminder} /></div>}
      <TextArea label={d.question} hint="إن أردت أن تكتب." value={draft.value.reflection} max={LIMITS.note} onChange={(reflection) => draft.change({ reflection })} />
      <div className="mt-10 flex flex-col items-center gap-3">
        <Button onClick={() => void record('done')}>{saved?.status === 'done' ? 'احفظ التعديل' : 'أكملت الخطوة'}</Button>
        {saved ? (
          <Button kind="quiet" onClick={() => void store.remove('program_days', programDayId(p!.id, day)).then(() => { draft.done(); go('program'); })}>
            أعدها إلى غير مكتملة
          </Button>
        ) : (
          <Button kind="quiet" onClick={() => void record('skipped')}>لا تناسبني، أتخطّاها</Button>
        )}
      </div>
    </Page>
  );
}
