import { saySaved, useDraft, useStore } from '../app/hooks.ts';
import { go } from '../app/route.ts';
import { Button, ButtonLink, ConfirmButton, Page, PickMany, PickOne, TextArea } from '../components/ui.tsx';
import { HELPED } from '../content/help.ts';
import { checkinId } from '../data/ids.ts';
import { LIMITS, type CheckinKind, type Tables } from '../data/schema.ts';
import { toDate } from '../lib/days.ts';
import { arabicDate } from '../lib/scene.ts';

export const MOODS = [[1, 'مثقل'], [2, 'متعب'], [3, 'عادي'], [4, 'جيد'], [5, 'مرتاح']] as const;
export const URGE = [[0, 'لا توجد'], [1, 'خفيفة'], [2, 'متوسطة'], [3, 'قوية']] as const;
export const STRESS = [[0, 'هادئ'], [1, 'قليل'], [2, 'متوسط'], [3, 'شديد']] as const;
const YES_NO = [[true, 'نعم'], [false, 'لا']] as const;
const INTENTIONS = ['أشحن الهاتف خارج الغرفة', 'أمشي قليلًا بعد العصر', 'أنام أبكر'];

type Data = Tables['checkins'];
const empty = (day: string, kind: CheckinKind): Data => ({
  day, kind, mood: null, urge: null, stress: null, expects_trigger: null, intention: null,
  strong_urge: null, exposed: null, helped: [], note: null,
});

export function CheckinForm({ kind, day, today }: { kind: CheckinKind; day: string; today: string }) {
  const store = useStore();
  const id = checkinId(day, kind);
  const saved = store.get('checkins', id);
  const draft = useDraft(id, saved ?? empty(day, kind));
  const v = draft.value;
  const leave = () => {
    draft.done();
    go(day === today ? 'today' : 'week/log');
  };
  const save = async () => {
    const text = (s: string | null) => s?.trim() || null;
    saySaved(await store.put('checkins', id, { ...v, intention: text(v.intention), note: text(v.note) }));
    leave();
  };

  return (
    <Page title={kind === 'morning' ? 'متابعة الصباح' : 'متابعة المساء'} back={day === today ? 'today' : 'week/log'}>
      <p className="text-soft">{day === today ? 'أجب عمّا يناسبك، واترك الباقي.' : arabicDate(toDate(day))}</p>

      {kind === 'morning' ? (
        <>
          <PickOne legend="كيف أنت الآن؟" options={MOODS} value={v.mood} onChange={(mood) => draft.change({ mood })} />
          <PickOne legend="هل توجد رغبة؟" hint="وجودها طبيعي، وتسجيلها للفهم فقط." options={URGE} value={v.urge} onChange={(urge) => draft.change({ urge })} />
          <PickOne legend="التوتر أو الضيق" options={STRESS} value={v.stress} onChange={(stress) => draft.change({ stress })} />
          <PickOne legend="هل تتوقّع موقفًا صعبًا اليوم؟" options={YES_NO} value={v.expects_trigger} onChange={(expects_trigger) => draft.change({ expects_trigger })} />
          <TextArea label="شيء صغير يحمي يومك" value={v.intention ?? ''} max={LIMITS.intention} onChange={(intention) => draft.change({ intention })} />
          <div className="mt-2 flex flex-wrap gap-2">
            {INTENTIONS.map((t) => (
              <button key={t} type="button" onClick={() => draft.change({ intention: t })} className="min-h-11 rounded-2xl bg-line px-4 text-start">
                {t}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <PickOne legend="كيف كان يومك؟" options={MOODS} value={v.mood} onChange={(mood) => draft.change({ mood })} />
          <PickOne legend="هل ظهرت رغبة قوية؟" options={YES_NO} value={v.strong_urge} onChange={(strong_urge) => draft.change({ strong_urge })} />
          <PickOne legend="هل ظهر أمامك شيء مثير؟" options={YES_NO} value={v.exposed} onChange={(exposed) => draft.change({ exposed })} />
          <PickMany legend="ما الذي ساعدك؟" options={HELPED} value={v.helped} onChange={(helped) => draft.change({ helped })} />
          <TextArea label="ملاحظة لك" hint="اختيارية. لا حاجة إلى أي تفاصيل." value={v.note ?? ''} max={LIMITS.note} onChange={(note) => draft.change({ note })} />
        </>
      )}

      {(v.stress === 3 || v.mood === 1) && (
        <p className="mt-8 rounded-3xl bg-line p-5">
          يبدو الوقت ثقيلًا. خذ الأمر على مهل، وإن طال الضيق فالحديث مع مختص يخفّف.{' '}
          <a href="#/support" className="underline underline-offset-4">متى أطلب مساعدة مختص؟</a>
        </p>
      )}

      <div className="mt-10 flex flex-col items-center gap-3">
        <Button onClick={() => void save()}>احفظ</Button>
        {saved ? (
          <ConfirmButton
            label="احذف هذا التسجيل"
            confirm="يُحذف التسجيل ولا يمكن استرجاعه. هل تريد ذلك؟"
            onConfirm={() => void store.remove('checkins', id).then(leave)}
          />
        ) : (
          <ButtonLink kind="quiet" to="today">أتخطّاها اليوم</ButtonLink>
        )}
      </div>
    </Page>
  );
}
