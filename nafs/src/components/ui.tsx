import { useId, useState, type ReactNode } from 'react';
import { goBack } from '../app/route.ts';

/** الشريط العلوي ثابت: زرّ الرجوع في متناول اليد دائمًا، والعنوان يظهر فيه بعد أن يغيب الكبير. */
export function Page({ title, back, children }: { title: string; back?: string; children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  return (
    <main onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 52)} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain bg-surface">
      <div data-scrolled={scrolled} className="group sticky top-0 z-10 bg-surface pt-[env(safe-area-inset-top)] data-[scrolled=true]:shadow-[0_1px_0_var(--line)]">
        <div className="mx-auto flex min-h-11 max-w-md items-center gap-2 px-6">
          {back && (
            <a href={`#/${back}`} onClick={goBack(back)} className="-ms-2 inline-flex min-h-11 shrink-0 items-center gap-1 pe-2 text-soft">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 5 7 7-7 7" />
              </svg>
              رجوع
            </a>
          )}
          <span aria-hidden="true" className="invisible min-w-0 truncate font-semibold opacity-0 transition-opacity duration-150 group-data-[scrolled=true]:visible group-data-[scrolled=true]:opacity-100">{title}</span>
        </div>
      </div>
      <div className="mx-auto max-w-md px-6 pb-12">
        <h1 className="font-display text-4xl leading-normal">{title}</h1>
        {children}
      </div>
    </main>
  );
}

type ButtonKind = 'main' | 'plain' | 'quiet';
const KINDS: Record<ButtonKind, string> = {
  main: 'min-h-14 w-full bg-ridge text-on-ridge text-lg font-semibold',
  plain: 'min-h-14 w-full bg-line text-ink text-lg',
  quiet: 'min-h-11 px-3 text-soft underline underline-offset-4 decoration-1',
};
const SHAPE = 'inline-flex items-center justify-center rounded-full px-6 text-center transition-transform active:scale-[0.98]';

export function Button({ kind = 'main', onClick, children }: { kind?: ButtonKind; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={`${SHAPE} ${KINDS[kind]}`}>
      {children}
    </button>
  );
}
export function ButtonLink({ kind = 'main', to, children }: { kind?: ButtonKind; to: string; children: ReactNode }) {
  return (
    <a href={to.includes(':') ? to : `#/${to}`} className={`${SHAPE} ${KINDS[kind]}`}>
      {children}
    </a>
  );
}

/** زرّ الحفظ يبقى ظاهرًا أسفل النموذج الطويل، فلا يُبحث عنه. */
export const SaveBar = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <div className="sticky bottom-0 z-10 -mx-6 mt-6 bg-surface px-6 py-3"><Button onClick={onClick}>{children}</Button></div>
);

/** حذف يحتاج ضغطتين، بلا نافذة منبثقة. */
export function ConfirmButton({ label, confirm, yes = 'نعم، احذف', onConfirm }: { label: string; confirm: string; yes?: string; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button kind="quiet" onClick={() => setAsking(true)}>{label}</Button>;
  return (
    <div role="group" aria-label={confirm} className="rounded-3xl border border-line p-5 text-center">
      <p className="mb-4">{confirm}</p>
      <div className="flex gap-3">
        <Button kind="plain" onClick={() => setAsking(false)}>تراجع</Button>
        <Button onClick={onConfirm}>{yes}</Button>
      </div>
    </div>
  );
}

const CHIP =
  'min-h-12 rounded-2xl border px-4 py-2 text-start transition-colors border-line aria-pressed:border-ridge aria-pressed:bg-ridge aria-pressed:text-on-ridge aria-pressed:font-semibold';

interface GroupProps {
  legend: string;
  hint?: string;
  /** خيارات قصيرة في صف واحد متساوٍ. */
  even?: boolean;
  children: ReactNode;
}
function Group({ legend, hint, even, children }: GroupProps) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="mt-8">
      <h2 id={id} className="text-lg font-semibold">{legend}</h2>
      {hint && <p className="text-soft">{hint}</p>}
      <div className={even ? 'mt-3 grid grid-cols-[repeat(auto-fit,minmax(3.6rem,1fr))] gap-2 *:px-1 *:text-center' : 'mt-3 flex flex-wrap gap-2'}>{children}</div>
    </div>
  );
}

/** اختيار واحد. الضغط على المختار يلغيه، فكل سؤال يمكن تركه. */
export function PickOne<T extends string | number | boolean>(p: {
  legend: string; hint?: string; options: readonly (readonly [T, string])[]; value: T | null; onChange: (v: T | null) => void;
}) {
  return (
    <Group legend={p.legend} {...(p.hint && { hint: p.hint })} even={p.options.length <= 5 && p.options.every(([, t]) => t.length <= 7)}>
      {p.options.map(([v, label]) => (
        <button key={String(v)} type="button" aria-pressed={p.value === v} onClick={() => p.onChange(p.value === v ? null : v)} className={CHIP}>
          {label}
        </button>
      ))}
    </Group>
  );
}
export function PickMany<T extends string | number>(p: {
  legend: string; hint?: string; options: readonly (readonly [T, string])[]; value: T[]; onChange: (v: T[]) => void;
}) {
  return (
    <Group legend={p.legend} {...(p.hint && { hint: p.hint })}>
      {p.options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={p.value.includes(v)}
          onClick={() => p.onChange(p.value.includes(v) ? p.value.filter((x) => x !== v) : [...p.value, v])}
          className={CHIP}
        >
          {label}
        </button>
      ))}
    </Group>
  );
}

const FIELD = 'mt-2 w-full rounded-2xl border border-ink/50 bg-surface/50 px-4 py-3 text-ink';
export function TextArea(p: { label: string; hint?: string; value: string; max: number; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="mt-8">
      <label htmlFor={id} className="text-lg font-semibold">{p.label}</label>
      {p.hint && <p id={`${id}h`} className="text-soft">{p.hint}</p>}
      <textarea
        id={id} rows={3} maxLength={p.max} value={p.value} autoComplete="off"
        aria-describedby={p.hint ? `${id}h` : undefined}
        onChange={(e) => p.onChange(e.target.value)} className={FIELD}
      />
    </div>
  );
}
export function TextInput(p: {
  label: string; value: string; max?: number; type?: string; ltr?: boolean; decimal?: boolean; focus?: boolean | undefined; hint?: string | undefined; autoComplete?: string; onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div className="mt-5">
      <label htmlFor={id} className="font-semibold">{p.label}</label>
      <input
        id={id} type={p.type ?? 'text'} value={p.value} maxLength={p.max} autoFocus={p.focus} dir={p.ltr ? 'ltr' : undefined}
        autoComplete={p.autoComplete ?? 'off'} onChange={(e) => p.onChange(e.target.value)} className={`${FIELD} min-h-12 ${p.decimal ? 'text-2xl' : ''}`}
        inputMode={p.decimal ? 'decimal' : undefined} aria-describedby={p.hint ? `${id}h` : undefined}
      />
      {p.hint && <p id={`${id}h`} className="mt-1 text-soft">{p.hint}</p>}
    </div>
  );
}

export function Switch({ label, about, on, onChange }: { label: string; about?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="group flex min-h-14 w-full items-center justify-between gap-4 py-3 text-start">
      <span>
        <span className="block font-semibold">{label}</span>
        {about && <span className="block text-soft">{about}</span>}
      </span>
      <span aria-hidden="true" className="flex h-8 w-13 shrink-0 items-center rounded-full border-2 border-ink/60 p-1 transition-colors group-aria-checked:justify-end group-aria-checked:border-ink group-aria-checked:bg-ink">
        <span className="size-5 rounded-full bg-ink/60 group-aria-checked:bg-surface" />
      </span>
    </button>
  );
}

/** سطر يفتح شاشة، داخل قائمة بخطوط فاصلة. */
export function RowLink({ to, title, detail }: { to: string; title: string; detail?: string | undefined }) {
  return (
    <li>
      <a href={`#/${to}`} className="press flex min-h-14 items-center justify-between gap-4 py-3">
        <span>
          <span className="block font-semibold">{title}</span>
          {detail && <span className="block opacity-80">{detail}</span>}
        </span>
        <svg viewBox="0 0 24 24" className="size-5 shrink-0 opacity-70" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m15 5-7 7 7 7" />
        </svg>
      </a>
    </li>
  );
}
