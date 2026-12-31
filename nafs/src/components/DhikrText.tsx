import type { Dhikr } from '../content/adhkar.ts';

export function DhikrText({ item }: { item: Dhikr }) {
  const quran = item.kind === 'quran';
  return (
    <figure>
      <blockquote className="font-verse text-2xl leading-loose">{quran ? `﴿${item.text}﴾` : item.text}</blockquote>
      <figcaption className="mt-1 opacity-80">
        {item.reference}
        {item.note && <span className="block">{item.note}</span>}
      </figcaption>
    </figure>
  );
}
