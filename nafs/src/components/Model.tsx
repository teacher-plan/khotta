import { useEffect, useRef, useState } from 'react';
import type { Move } from '../content/moves.ts';
import type { Stage } from '../body/stage.ts';

export const Thumb = ({ move, className = '' }: { move: Move; className?: string }) => (
  <img src={`./moves/${move.id}.webp`} alt="" width="200" height="200" loading="lazy" decoding="async" className={`object-contain ${className}`} />
);

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * المجسّم المتحرّك. يُلفّ بالسحب يمينًا ويسارًا، ويقف بضغطة.
 * حتى يجهز، وإن تعذّر على الجهاز، تظهر صورة التمرين الثابتة.
 */
export function Model({ move, moving = true, className = '' }: { move: Move; moving?: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const drag = useRef<{ x: number; far: boolean } | null>(null);
  const [state, setState] = useState<'wait' | 'ready' | 'failed'>('wait');
  const [shown, setShown] = useState('');
  const [held, setHeld] = useState(calm);

  useEffect(() => {
    let gone = false;
    void import('../body/stage.ts')
      .then((m) => {
        if (gone) return;
        stage.current = new m.Stage(canvas.current!);
        setState('ready');
      })
      .catch(() => gone || setState('failed'));
    return () => {
      gone = true;
      stage.current?.dispose();
      stage.current = null;
    };
  }, []);
  useEffect(() => {
    const s = stage.current;
    if (state !== 'ready' || !s) return;
    setHeld(calm());
    s.speed = move.speed ?? 1;
    s.load(move.clip).then((ok) => {
      if (!ok) return;
      if (calm()) s.seek(move.at ?? 0.5);
      setShown(move.id);
    }, () => setState('failed'));
  }, [state, move]);
  useEffect(() => {
    if (stage.current) stage.current.running = moving && !held;
  }, [state, moving, held]);

  const visible = state === 'ready' && shown === move.id;
  return (
    <div className={`relative ${className}`} data-model={state === 'failed' ? 'failed' : visible ? 'ready' : 'wait'}>
      {!visible && <Thumb move={move} className="absolute inset-0 size-full" />}
      <canvas
        ref={canvas} role="img" aria-label={`مجسّم متحرّك: ${move.name}`} style={{ touchAction: 'pan-y', opacity: visible ? 1 : 0 }} className="absolute inset-0 size-full cursor-grab"
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, far: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || (!d.far && Math.abs(e.clientX - d.x) < 6)) return;
          d.far = true;
          stage.current?.turn(-(e.clientX - d.x) * 0.012);
          d.x = e.clientX;
        }}
        onPointerUp={() => {
          if (drag.current && !drag.current.far) setHeld(!held);
          drag.current = null;
        }}
        onPointerCancel={() => void (drag.current = null)}
      />
    </div>
  );
}
