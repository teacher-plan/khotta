"""يبني src/content/adhkar.json: أذكار الصباح والمساء والأدعية. لا يُكتب نصّ شرعي باليد.
الآيات من «تنزيل»، والأحاديث من HadeethEnc أو من نسخة السنن، ويُطابق كل حديث بنسخة ثانية من كتب السنّة.
التشغيل: python3 scripts/make-adhkar.py <quranText.ts> <مجلد فيه bukhari.json muslim.json abudawud.json tirmidhi.json ibnmajah.json nasai.json>
(من github.com/fawazahmed0/hadith-api، ملفات ara-*.min.json)"""
import json, re, subprocess, sys
from pathlib import Path

quran = {}
for line in Path(sys.argv[1]).read_text(encoding='utf8').splitlines():
    m = re.match(r'(?:export const QURAN_TEXT = `)?(\d+)\|(\d+)\|(.+)', line)
    if m: quran[int(m[1]), int(m[2])] = m[3]
BOOKS = {b: json.loads(Path(sys.argv[2], f'{b}.json').read_text(encoding='utf8'))['hadiths']
         for b in ('bukhari', 'muslim', 'abudawud', 'tirmidhi', 'ibnmajah', 'nasai')}

BOTH, AM, PM = ['morning', 'evening'], ['morning'], ['evening']
KURSI = 'تُقرأ صباحًا ومساءً، وصحّح الألباني الحديث في صحيح الترغيب (٦٦٢)'
THREE = 'ثلاث مرات صباحًا ومساءً: رواه أبو داود والترمذي والنسائي، صحيح'
# آيات: (المعرّف، الموضع، اسم السورة، رقمها، الآيات، البداية، النهاية، العدد، ملاحظة)
VERSES = [
    ('kursi', BOTH, 'البقرة', 2, [255], None, None, 1, KURSI),
    ('ikhlas', BOTH, 'الإخلاص', 112, [1, 2, 3, 4], 'قل', None, 3, THREE),
    ('falaq', BOTH, 'الفلق', 113, [1, 2, 3, 4, 5], 'قل', None, 3, THREE),
    ('nas', BOTH, 'الناس', 114, [1, 2, 3, 4, 5, 6], 'قل', None, 3, THREE),
    ('baqara-end', PM, 'البقرة', 2, [285, 286], None, None, 1, 'من قرأهما في ليلة كفتاه: متفق عليه'),
    ('sabr', ['patience'], 'الأعراف', 7, [126], 'ربنا أفرغ', None, 1, None),
    ('kahf', ['patience'], 'الكهف', 18, [10], 'ربنا آتنا', None, 1, None),
    ('sadr', ['patience'], 'طه', 20, [25, 26], 'رب اشرح', None, 1, None),
    ('khayr', ['patience'], 'القصص', 28, [24], 'رب إني', None, 1, None),
    ('zaygh', ['firm'], 'آل عمران', 3, [8], None, None, 1, None),
    ('salah', ['firm'], 'إبراهيم', 14, [40], None, None, 1, None),
    ('adam', ['forgive'], 'الأعراف', 7, [23], 'ربنا ظلمنا', None, 1, None),
    ('yunus', ['forgive'], 'الأنبياء', 21, [87], 'لا إله إلا أنت', None, 1, None),
    ('israf', ['forgive'], 'آل عمران', 3, [147], 'ربنا اغفر', None, 1, None),
    ('irham', ['forgive'], 'المؤمنون', 23, [118], 'رب اغفر', None, 1, None),
    ('taqa', ['forgive'], 'البقرة', 2, [286], 'ربنا لا تؤاخذنا', None, 1, None),
    ('hasana', ['whole'], 'البقرة', 2, [201], 'ربنا آتنا', None, 1, None),
    ('ahl', ['whole'], 'الفرقان', 25, [74], 'ربنا هب', None, 1, None),
    ('walidayn', ['whole'], 'إبراهيم', 14, [41], None, None, 1, None),
    ('mudkhal', ['whole'], 'الإسراء', 17, [80], 'رب أدخلني', None, 1, None),
]
# أحاديث HadeethEnc: (المعرّف، الموضع، رقمه، البداية، النهاية، العدد، ملاحظة)
ENC = [
    ('sayyid', BOTH, 5503, 'اللهم أنت ربي', 'الذنوب إلا أنت', 1, 'سيّد الاستغفار'),
    ('bika-am', AM, 5490, 'اللهم بك أصبحنا', 'وإليك النشور', 1, None),
    ('mulk-am', AM, 3008, None, None, 1, 'صيغة الصباح كما دلّ عليها آخر الحديث'),
    ('mulk-pm', PM, 3008, None, None, 1, None),
    ('bismillah', BOTH, 6093, 'بسم الله الذي', 'السميع العليم', 3, None),
    ('afiya', BOTH, 5485, 'اللهم إني أسألك العافية', 'من تحتي', 1, None),
    ('juwayriya', AM, 5508, 'سبحان الله وبحمده', 'كلماته', 3, None),
    ('tammat', PM, 66086, 'أعوذ بكلمات', 'ما خلق', 3, None),
    ('tahlil', AM, 65905, 'لا إله إلا الله', 'قدير', 100, 'مائة مرة في اليوم، ولك أن تفرّقها'),
    ('ainni', ['patience'], 3518, 'اللهم أعني', None, 1, 'يُقال بعد كل صلاة'),
    ('rabbi-ainni', ['patience'], 10410, 'رب أعني', None, 1, None),
    ('karb', ['patience'], 5141, 'لا إله إلا الله العظيم', None, 1, 'يُقال عند الكرب'),
    ('hasbuna', ['patience'], 4949, 'حسبنا الله', None, 1, None),
    ('afaf', ['firm'], 3057, 'اللهم إني', None, 1, None),
    ('qulub', ['firm'], 3142, 'يا مقلب', 'على دينك', 1, None),
    ('sarrif', ['firm'], 6331, 'اللهم مصرف', None, 1, None),
    ('taqwaha', ['firm'], 5878, 'اللهم آت نفسي', 'ومولاها', 1, None),
    ('sharr', ['firm'], 6163, 'اللهم إني', None, 1, None),
    ('halal', ['firm'], 5884, 'اللهم اكفني', None, 1, None),
    ('munkarat', ['firm'], 5329, 'اللهم إني', None, 1, None),
    ('ihdini', ['firm'], 5915, 'اللهم اهدني', 'وسددني', 1, None),
    ('zalamtu', ['forgive'], 65461, 'اللهم إني ظلمت', 'الغفور الرحيم', 1, None),
    ('khatia', ['forgive'], 5483, 'رب اغفر لي', None, 1, None),
    ('ighfir', ['forgive'], 65910, 'اللهم اغفر لي', 'وارزقني', 1, None),
    ('aslih', ['whole'], 5482, 'اللهم أصلح', None, 1, None),
    ('khayr-kull', ['whole'], 5487, 'اللهم إني', None, 1, None),
    ('zawal', ['whole'], 5488, 'اللهم إني', None, 1, None),
    ('ajz', ['whole'], 5914, 'اللهم إني', 'والممات', 1, None),
]
# من السنن مباشرة: (المعرّف، الموضع، الكتاب، رقمه، البداية، النهاية، العدد، التخريج، الدرجة، ملاحظة)
SUNAN = [
    ('bika-pm', PM, 'tirmidhi', 3391, 'اللهم بك أمسينا', 'النشور', 1, 'رواه الترمذي (٣٣٩١)', 'صحيح', None),
    ('ghayb', BOTH, 'tirmidhi', 3392, 'اللهم عالم الغيب', 'وشركه', 1, 'رواه أبو داود والترمذي (٣٣٩٢)', 'صحيح', None),
    ('subhan', BOTH, 'muslim', 6843, 'سبحان الله', 'وبحمده', 100, 'رواه مسلم (٢٦٩٢)', 'صحيح', 'مائة مرة، ولك أن تفرّقها'),
    ('takilni', ['patience'], 'abudawud', 5090, 'اللهم رحمتك', 'إلا أنت', 1, 'رواه أبو داود (٥٠٩٠)', 'حسّنه الألباني', 'دعوات المكروب'),
    ('hayy', ['patience'], 'tirmidhi', 3524, 'يا حي', 'أستغيث', 1, 'رواه الترمذي (٣٥٢٤)', 'حسّنه الألباني', None),
]
ORDER = ['kursi', 'ikhlas', 'falaq', 'nas', 'baqara-end', 'mulk-am', 'mulk-pm', 'bika-am', 'bika-pm', 'sayyid', 'ghayb',
         'afiya', 'bismillah', 'tammat', 'juwayriya', 'subhan', 'tahlil', 'takilni', 'sabr', 'ainni', 'rabbi-ainni', 'hayy']

MARK = re.compile('[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u200e\u200f]')
# للمطابقة فقط: بلا تشكيل، وبتوحيد صور الألف والياء
flat = lambda t: ''.join({'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي'}.get(c, c) for c in MARK.sub('', t))

def cut(text, start, end):
    at = [i for i, c in enumerate(text) if not MARK.match(c)]
    bare = flat(''.join(text[i] for i in at))
    a = bare.index(flat(start)) if start else 0
    b = len(text)
    if end:
        n = bare.index(flat(end), a) + len(flat(end))
        b = at[n] if n < len(at) else len(text)
    # حركة بعد مسافة خطأ طباعة، وشدّة أول المقتطف من وصله بما قبله
    out = re.sub(r'(?<=\s)[\u064b-\u0652]', '', text[at[a]:b].strip(' \n،.»")'))
    return re.sub(r'^(.)\u0651', r'\1', out) if start else out

def second(text):
    """أعلى نسبة تتابع كلمتين من النصّ في حديث واحد من الكتب الستة."""
    w = re.findall('[\u0621-\u064a]+', flat(text))
    pairs = set(zip(w, w[1:]))
    best = (0, '')
    for b, hs in PAIRS.items():
        for n, p in hs:
            s = len(pairs & p) / len(pairs)
            if s > best[0]: best = (s, f'{b} {n}')
    return best
PAIRS = {b: [(h['hadithnumber'], set(zip(w, w[1:]))) for h in hs for w in [re.findall('[\u0621-\u064a]+', flat(h['text']))]] for b, hs in BOOKS.items()}

AR = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
items = []
def add(id, places, kind, text, reference, times, note, source, **more):
    items.append(dict(id=id, places=places, kind=kind, text=text, reference=reference, times=times, note=note, source=source, **more))
    print(f'{id} ×{times} | {text} | {reference}', *( [second(text)] if kind == 'hadith' else []))

for id_, places, name, s, ayat, start, end, times, note in VERSES:
    text = cut(' ۝ '.join(quran[s, a] for a in ayat), start, end)
    ref = '–'.join(str(a) for a in ([ayat[0], ayat[-1]] if len(ayat) > 1 else ayat)).translate(AR)
    add(id_, places, 'quran', text, f'سورة {name}: {ref}', times, note, 'https://tanzil.net', surah=s, ayat=ayat)
for id_, places, n, start, end, times, note in ENC:
    d = json.loads(subprocess.run(['curl', '-sf', f'https://hadeethenc.com/api/v1/hadeeths/one/?language=ar&id={n}'],
                                  capture_output=True, text=True, check=True).stdout)
    grade = d['grade'].strip()
    assert grade in ('صحيح', 'حسن'), (id_, grade)
    if n == 3008:
        # الراوي قطع النصّ بكلامه، فيوصل الجزآن
        parts = re.findall('«(.+?)»', d['hadeeth'], re.S)
        text = f'{parts[0]}، {parts[1]}'
        if id_ == 'mulk-am':
            opening = 'أمسينا وأمسى الملك لله'
            assert text.startswith(opening) and parts[2] == 'أصبحنا وأصبح الملك لله'
            text = parts[2] + text[len(opening):]
            text = text.replace('هذه الليلة', 'هذا اليوم').replace('ما بعدها', 'ما بعده')
    # شكّ الراوي في اللفظة لا يُقرأ في الدعاء
    else: text = re.sub(r' -أَو:.+?-', '', cut(d['hadeeth'], start, end))
    add(id_, places, 'hadith', text, f"{re.sub(' +', ' ', d['attribution'].split(chr(10))[0]).strip(' .')}، {grade}", times, note, f'https://hadeethenc.com/ar/browse/hadith/{n}')
for id_, places, book, n, start, end, times, ref, grade, note in SUNAN:
    h = next(h for h in BOOKS[book] if h['hadithnumber'] == n)
    text = re.sub(r'\s+', ' ', cut(h['text'], start, end).replace('\u200f', ''))
    slug = f'muslim:2692' if book == 'muslim' else f'{book}:{n}'
    add(id_, places, 'hadith', text, f'{ref}، {grade}', times, note, f'https://sunnah.com/{slug}')
for i in items:
    if i['kind'] == 'hadith': assert second(i['text'])[0] >= (0.6 if i['id'].startswith('mulk') else 0.75) or i['id'] in ('khayr-kull', 'hasbuna'), (i['id'], second(i['text']))
items.sort(key=lambda i: ORDER.index(i['id']) if i['id'] in ORDER else 99)
out = dict(
    note='لا يُحرَّر يدويًا؛ يولّده scripts/make-adhkar.py. نصّ الآيات من مشروع تنزيل (tanzil.net)، Tanzil Quran Text (Simple 1.1)، '
         'Copyright (C) 2007-2026 Tanzil Project، رخصة CC BY 3.0، بلا تغيير. الأحاديث من hadeethenc.com وكتب السنن، بدرجاتها.',
    items=items)
Path(__file__).parent.parent.joinpath('src/content/adhkar.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
print(len(items))
