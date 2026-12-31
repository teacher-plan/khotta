import type { Reminder } from '../content/library.ts';

export function ReminderText({ item }: { item: Reminder }) {
  const [open, close] = item.kind === 'quran' ? ['﴿', '﴾'] : ['«', '»'];
  return (
    <figure>
      {item.kind === 'hadith' && <p>قال رسول الله ﷺ:</p>}
      <blockquote className="font-verse text-2xl leading-loose">
        {open}
        {item.text}
        {close}
      </blockquote>
      <figcaption className="opacity-80">
        {item.reference}
        {item.excerpt && ' (جزء من النص)'}
      </figcaption>
    </figure>
  );
}
