"""يبني src/content/library.json: الآيات تُنسخ حرفيًا من نصّ «تنزيل»، والأحاديث كما في HadeethEnc.
لا يُكتب نصّ شرعي باليد. التشغيل: python3 scripts/make-library.py <quranText.ts>"""
import json, re, subprocess, sys
from pathlib import Path

quran = {}
for line in Path(sys.argv[1]).read_text(encoding='utf8').splitlines():
    m = re.match(r'(?:export const QURAN_TEXT = `)?(\d+)\|(\d+)\|(.+)', line)
    if m: quran[int(m[1]), int(m[2])] = m[3]

# (المعرّف، الموضوع، اسم السورة، رقمها، الآيات، بداية المقتطف أو None، نهايته أو None)
VERSES = [
    ('zumar-53', 'hope', 'الزمر', 39, [53], None, None),
    ('taha-82', 'repentance', 'طه', 20, [82], None, None),
    ('imran-135', 'repentance', 'آل عمران', 3, [135], None, None),
    ('baqara-222', 'repentance', 'البقرة', 2, [222], 'إِنَّ اللَّهَ يُحِبُّ', None),
    ('hud-114', 'repentance', 'هود', 11, [114], None, None),
    ('sharh-5', 'hope', 'الشرح', 94, [5, 6], None, None),
    ('nisa-28', 'hope', 'النساء', 4, [28], None, None),
    ('baqara-286', 'hope', 'البقرة', 2, [286], None, 'إِلَّا وُسْعَهَا'),
    ('baqara-153', 'patience', 'البقرة', 2, [153], None, None),
    ('ankabut-69', 'patience', 'العنكبوت', 29, [69], None, None),
    ('nur-30', 'gaze', 'النور', 24, [30], None, None),
    ('araf-201', 'gaze', 'الأعراف', 7, [201], None, None),
    ('naziat-40', 'gaze', 'النازعات', 79, [40, 41], None, None),
    ('rad-28', 'reliance', 'الرعد', 13, [28], None, None),
    ('talaq-3', 'reliance', 'الطلاق', 65, [3], 'وَمَن يَتَوَكَّلْ', 'فَهُوَ حَسْبُهُ'),
    ('hud-88', 'reliance', 'هود', 11, [88], 'وَمَا تَوْفِيقِي', None),
]
# (المعرّف، الموضوع، رقمه في HadeethEnc، التخريج، بداية المقتطف أو None، نهايته أو None)
HADITHS = [
    ('thoughts', 'hope', 58144, 'متفق عليه: البخاري (٥٢٦٩) ومسلم (١٢٧)', None, None),
    ('joy', 'repentance', 4313, 'متفق عليه، واللفظ للبخاري (٦٣٠٩)', None, None),
    ('ease', 'hope', 5795, 'رواه البخاري (٣٩)', None, 'وَأَبْشِرُوا'),
    ('patience', 'patience', 4967, 'متفق عليه: البخاري (١٤٦٩)', 'ومَنْ يَتَصَبَّرْ', None),
    ('strive', 'reliance', 5493, 'رواه مسلم (٢٦٦٤)', 'احْرِصْ', 'وَلَا تَعْجَزْ'),
]

MARK = re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]')

def cut(text, start, end):
    """الحدود تُطابق بلا تشكيل (ترتيب العلامات يختلف بين المصادر)، والنصّ يُنسخ من المصدر كما هو."""
    at = [i for i, c in enumerate(text) if not MARK.match(c)]
    bare = ''.join(text[i] for i in at)
    strip = lambda x: MARK.sub('', x)
    a = bare.index(strip(start)) if start else 0
    if not end: b = len(text)
    else:
        n = bare.index(strip(end), a) + len(strip(end))
        b = at[n] if n < len(at) else len(text)
    return text[at[a]:b].strip(' ،.')

AR = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
items = []
for id_, topic, name, s, ayat, start, end in VERSES:
    full = [quran[s, a] for a in ayat]
    text = cut(full[0], start, end) if len(full) == 1 else ' ۝ '.join(full)
    ref = '–'.join(str(a) for a in ([ayat[0], ayat[-1]] if len(ayat) > 1 else ayat)).translate(AR)
    items.append(dict(id=id_, kind='quran', topic=topic, text=text, excerpt=bool(start or end),
                      reference=f'سورة {name}: {ref}', surah=s, ayat=ayat, source='https://tanzil.net'))
for id_, topic, n, ref, start, end in HADITHS:
    raw = subprocess.run(['curl', '-sf', f'https://hadeethenc.com/api/v1/hadeeths/one/?language=ar&id={n}'],
                         capture_output=True, text=True, check=True).stdout
    d = json.loads(raw)
    assert d['grade'].strip() == 'صحيح', d['grade']
    matn = re.search('«(.+?)»', d['hadeeth'], re.S)[1]
    items.append(dict(id=id_, kind='hadith', topic=topic, text=cut(matn, start, end), excerpt=bool(start or end),
                      reference=ref, grade='صحيح', source=f'https://hadeethenc.com/ar/browse/hadith/{n}'))

out = dict(
    note='لا يُحرَّر يدويًا؛ يولّده scripts/make-library.py. نصّ الآيات من مشروع تنزيل (tanzil.net)، Tanzil Quran Text (Simple 1.1)، '
         'Copyright (C) 2007-2026 Tanzil Project، رخصة CC BY 3.0، بلا تغيير. الأحاديث من hadeethenc.com، وطوبقت بنسخة ثانية من الصحيحين.',
    items=items)
Path(__file__).parent.parent.joinpath('src/content/library.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
for i in items: print(i['id'], '|', i['text'], '|', i['reference'])
