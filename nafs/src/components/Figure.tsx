import type { Move } from '../content/moves.ts';

type Point = string;
/** أجزاء الجسم من النقاط: البعيد أولًا ليظهر خلف القريب. */
const LIMBS = [[1, 5, 6], [2, 9, 10], [1, 2], [2, 7, 8], [1, 3, 4]] as const;
const still = matchMedia('(prefers-reduced-motion: reduce)');

/** رسم يتحرّك بين وضعيتين. من يفضّل تقليل الحركة يرى الوضعيتين معًا ثابتتين. */
export function Figure({ move, moving = true, className = '' }: { move: Move; moving?: boolean; className?: string }) {
  const a: Point[] = move.a.split(' ');
  const b: Point[] = move.b.split(' ');
  const calm = still.matches;
  const line = (p: Point[], limb: readonly number[]) => limb.map((i) => p[i]).join(' ');
  const xy = (p: Point) => p.split(',') as [string, string];
  const spline = { dur: `${move.beat}s`, repeatCount: 'indefinite', calcMode: 'spline', keyTimes: '0;0.5;1', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1' } as const;
  const animate = moving && !calm;
  const body = (p: Point[], faint = false) => (
    <g opacity={faint ? 0.25 : 1}>
      {LIMBS.map((limb, i) => (
        <polyline key={i} points={line(p, limb)} opacity={i < 2 && !move.front ? 0.45 : 1}>
          {animate && <animate attributeName="points" values={`${line(a, limb)};${line(b, limb)};${line(a, limb)}`} {...spline} />}
        </polyline>
      ))}
      <circle cx={xy(p[0]!)[0]} cy={xy(p[0]!)[1]} r="6.5" fill="currentColor" stroke="none">
        {animate && ([['cx', 0], ['cy', 1]] as const).map(([name, k]) => <animate key={name} attributeName={name} values={`${xy(a[0]!)[k]};${xy(b[0]!)[k]};${xy(a[0]!)[k]}`} {...spline} />)}
      </circle>
    </g>
  );
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g strokeWidth="2" opacity="0.4">
        <path d="M4 96h92" />
        {move.prop === 'wall' && <path d="M87 6v90" />}
        {move.prop === 'chair' && <path d="M20 42v54M20 74h22v22" />}
      </g>
      {calm && body(a, true)}
      {body(animate ? a : b)}
    </svg>
  );
}
