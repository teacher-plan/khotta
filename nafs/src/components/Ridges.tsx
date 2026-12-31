/** ثلاث طبقات من الجبال، الأقرب بلون شريط التنقّل فيبدو امتدادًا لها. */
export function Ridges() {
  return (
    <svg
      viewBox="0 0 400 260"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -bottom-px h-[42%] w-full"
    >
      <path
        className="fill-(--ridge-far)"
        d="M0 96C34 78 52 40 86 44c30 4 44 42 78 38 36-4 50-56 92-52 38 4 48 50 82 52 26 2 42-20 62-26v204H0Z"
      />
      <path
        className="fill-(--ridge-mid)"
        d="M0 128c40-8 58 18 96 22 44 4 66-48 112-46 42 2 58 46 98 44 38-2 58-34 94-38v150H0Z"
      />
      <path
        className="fill-(--ridge-near)"
        d="M0 166c38-24 74-36 118-27 40 8 66 26 108 23 50-4 86-42 174-34v132H0Z"
      />
    </svg>
  );
}
