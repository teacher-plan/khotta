import { useEffect, useState } from 'react';
import { breathAt, type BreathState } from '../lib/breath.ts';

/** null = لم تبدأ. تبدأ وتتوقف بيد المستخدم، ولا يُسجَّل عنها شيء. */
export function useBreath(autoStart: boolean) {
  const [startedAt, setStartedAt] = useState<number | null>(() => (autoStart ? performance.now() : null));
  const [state, setState] = useState<BreathState | null>(null);

  useEffect(() => {
    if (startedAt === null) return;
    const tick = () => {
      const next = breathAt((performance.now() - startedAt) / 1000);
      setState((prev) => (prev?.phase === next.phase && prev.cycle === next.cycle ? prev : next));
      if (next.phase === 'done') setStartedAt(null);
    };
    tick();
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [startedAt]);

  return {
    state,
    running: startedAt !== null,
    start: () => setStartedAt(performance.now()),
    stop: () => {
      setStartedAt(null);
      setState(null);
    },
  };
}
