import { useNotice } from '../app/hooks.ts';

export function Notice() {
  const text = useNotice();
  return (
    <div role="status" className="pointer-events-none relative z-10 mx-auto h-0 w-full max-w-md px-6">
      {text && <p className="notice absolute inset-x-6 bottom-3 rounded-2xl bg-action px-5 py-3 text-center font-semibold text-on-action">{text}</p>}
    </div>
  );
}
