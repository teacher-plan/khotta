/** مواقيت وزارة الأوقاف والشؤون الدينية العُمانية، وما يُبنى عليها من تذكيرات. لا اتصال هنا ولا تخزين. */
export const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const SOURCE = 'https://www.mara.gov.om/arabic/calendar_page1.asp';
// عُمان على +4 طول السنة
const ZONE = 4 * 3_600_000;
const MINUTE = 60_000;
export const dayAt = (ms) => new Date(ms + ZONE).toISOString().slice(0, 10);
export const plusDays = (day, n) => new Date(Date.parse(day) + n * 86_400_000).toISOString().slice(0, 10);
const moment = (day, time) => Date.parse(`${day}T${time}:00+04:00`);

const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).trim();
const plain = (s) => decode(s).replace(/[أإآ]/g, 'ا').replace(/[ء\s]/g, '').replace(/ى/g, 'ي');
// حدود واسعة لكل وقت في عُمان: ما يخرج عنها خطأ في الصفحة لا وقت صلاة
const BOUNDS = { fajr: [200, 400], sunrise: [290, 440], dhuhr: [690, 780], asr: [840, 1000], maghrib: [1010, 1180], isha: [1080, 1270] };

/** {times} عند التطابق التام مع المدينة واليوم، أو {id} إن تغيّر رقم المدينة في موقعهم، أو null. */
export function parsePage(html, city, day) {
  const shown = /<h2>\s*مدينة\s*([^<]*)<\/h2>/.exec(html)?.[1];
  if (shown === undefined) return null;
  if (plain(shown) !== plain(city)) {
    for (const [, id, name] of html.matchAll(/<option value\s*=\s*(\d+)[^>]*>([^<]*)<\/option>/g)) if (plain(name) === plain(city)) return { id: Number(id) };
    return null;
  }
  const cells = [...html.matchAll(/<td>([^<]*)<\/td>/g)].map((m) => m[1].trim());
  const [y, m, d] = day.split('-').map(Number);
  const at = cells.indexOf(`${d}/${m}/${y}`);
  if (at < 0) return null;
  const times = {};
  let before = 0;
  for (const [i, name] of Object.keys(BOUNDS).entries()) {
    const [, h, min] = /^(\d{1,2}):(\d{2})$/.exec(cells[at + 1 + i] ?? '') ?? [];
    if (!h) return null;
    // الصفحة بنظام ١٢ ساعة بلا صباح ولا مساء
    let n = (Number(h) % 12) * 60 + Number(min);
    if (i >= 2 && n < 660) n += 720;
    const [low, high] = BOUNDS[name];
    if (n < low || n > high || n <= before) return null;
    before = n;
    times[name] = `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
  }
  return { times };
}

/** مواقيت اليوم، أو أقرب يوم محفوظ قبله إن تعطّل المصدر أيامًا. */
export const timesOn = (all, day) => all[day] ?? all[Object.keys(all).filter((d) => d < day).sort().at(-1)] ?? null;

export const DEFAULTS = { city: null, before20: true, before10: true, at: true, morning: true, evening: true, night: true, adjust: {} };
const NAMES = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
const digits = (s) => String(s).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const clock = (ms) => {
  const [h, m] = new Date(ms + ZONE).toISOString().slice(11, 16).split(':');
  return digits(`${Number(h) % 12 || 12}:${m}`);
};

/** تذكيرات يوم. نصوصها عامة، لأنها تظهر على شاشة القفل. late: كم يصلح التأخّر بالدقائق. */
export function eventsOn(day, all, cfg) {
  const times = timesOn(all, day);
  const list = [];
  const add = (on, t, tag, title, body, url, late) => on && list.push({ t, tag, title, body, url, late });
  if (times) {
    const at = Object.fromEntries(PRAYERS.map((p) => [p, moment(day, times[p]) + (cfg.adjust[p] ?? 0) * MINUTE]));
    for (const p of PRAYERS) {
      const name = p === 'dhuhr' && new Date(day).getUTCDay() === 5 ? 'الجمعة' : NAMES[p];
      const when = `الأذان ${clock(at[p])}`;
      add(cfg.before20, at[p] - 20 * MINUTE, p, `${name} بعد ٢٠ دقيقة`, when, 'worship', 5);
      add(cfg.before10, at[p] - 10 * MINUTE, p, `${name} بعد ١٠ دقائق`, when, 'worship', 5);
      add(cfg.at, at[p], p, `حان وقت صلاة ${name}`, 'حيّ على الصلاة، حيّ على الفلاح', 'worship', 10);
    }
    add(cfg.morning, at.fajr + 30 * MINUTE, 'morning', 'أذكار الصباح', 'اقرأها، أو استمع إليها وردّد معها.', 'worship/morning', 60);
    add(cfg.evening, at.asr + 30 * MINUTE, 'evening', 'أذكار المساء', 'اقرأها، أو استمع إليها وردّد معها.', 'worship/evening', 60);
  }
  add(cfg.night, moment(day, '22:00'), 'night', 'قبل أن تنام', 'سجّل صلواتك اليوم، ووردك من القرآن.', 'worship', 60);
  return list.sort((a, b) => a.t - b.t);
}
