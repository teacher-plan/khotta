# عيّنات أول دروس الفصل الثاني بنسخة المخزن: لغتي ٢، رياضيات ٣، علوم ٤، إنجليزي ٥، علوم ٨.
# KH_STORE=1 python3 gen_samples_s2.py  (المحتوى مقروء من صفحات كتاب الطالب وكتاب النشاط، والأسئلة والرسوم أصلية)
import os, math
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'summary2.py'), encoding='utf-8').read())
FOOT = FOOT.replace('<span class="url">khotati.com</span>', '<a class="url" style="color:inherit;text-decoration:none" href="https://khotati.com/landing.html?ref=f1">khotati.com</a>')
R, O, B, SK, CR = '#A83030', '#487848', '#301800', '#3F6FA8', '#FBF4EA'
CSS += '''.warn>.tag,.pr>.tag{align-self:flex-start}.side{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5mm;align-items:center}
.fg{display:flex;justify-content:space-evenly;align-items:flex-end;gap:6mm;flex-wrap:wrap}.fg figure{margin:0;text-align:center;font-weight:700;font-size:11.5pt}.fg svg{display:block;margin:0 auto 1mm}.fg figure{line-height:2.1}svg text{font-family:'KDigits','Readex Pro',sans-serif;font-weight:700}
.dg{direction:ltr;unicode-bidi:isolate;display:inline-block;background:#301800;color:#FBF4EA;border-radius:1.6mm;padding:.2mm 3mm;font-weight:800;letter-spacing:.5mm;font-family:'KDigits','Readex Pro',sans-serif}
.tb.w td:first-child{font-size:12pt;width:auto;white-space:nowrap;text-align:start}.flow{display:grid;gap:1.6mm}.flow div{display:flex;gap:3mm;align-items:center;border:1px solid #E3D3BE;border-radius:2mm;padding:1.4mm 3.5mm;font-weight:600;font-size:11.5pt}.flow i{font-style:normal;flex:none;width:7mm;height:7mm;border-radius:50%;background:#487848;color:#fff;display:grid;place-items:center;font-size:10.5pt}
.ltr{direction:ltr;text-align:left}.ltr .tb th,.ltr .tb td{text-align:left}.ltr .rule{border-inline-start-width:2.2mm}.ltr ol{list-style:decimal!important}.ltr .tb td.ar{direction:rtl;text-align:right}
.ex td.e{white-space:normal;width:auto}'''
BASE = CSS
BIG = '''.tx,.rule,.pr,.tb,.wr,.flow div,.exh{font-size:14pt!important;line-height:1.85!important}.wr small,.ex td.r,.pa{font-size:12.5pt!important}.ex td.e,.ans,.tb.w td:first-child{font-size:14pt!important}.goal{font-size:13pt!important}.fg figure{font-size:13pt}'''
def svg(w, h, mm, body): return f'<svg style="width:{mm}mm;height:{mm*h/w:.1f}mm" viewBox="0 0 {w} {h}">{body}</svg>'
def fg(*x): return '<div class="fg">' + ''.join(f'<figure>{s}{c}</figure>' for s, c in x) + '</div>'
def T(x, y, t, c=B, s=15, a_='middle'): return f'<text x="{x}" y="{y}" text-anchor="{a_}" font-size="{s}" fill="{c}">{t}</text>'
def make(name, meta, hd, secs, big=False):
    global CSS
    STORE_META.update(semester='الثاني', **meta); CSS = BASE + (BIG if big else '')
    build(os.path.join(HERE, name + '.html'), name, [(header(*hd), ''.join(secs))])

# ───────── لغتي ٢ ─────────
make('لغتي_٢_ف٢_من_أجل_سلامتي_ملخص', dict(subject='أحب لغتي', grade='الثاني'),
 ('الدَّرْسُ', 'الدَّرْسُ الْأَوَّلُ: مِنْ أَجْلِ سَلامَتي', 'الْوَحْدَةُ: سَلامَتي', 'أَفْهَمُ أَحْداثَ الْقِصَّةِ، وَأَسْتَعْمِلُ حُروفَ النَّفْيِ: لا، ما، لَمْ'), [
 sec(1, 'مَعاني الْكَلِماتِ', table(['الْكَلِمَةُ', 'مَعْناها'], [
  ['مُبْتَهِجَةٌ', 'فَرِحَةٌ'], ['في غَفْلَةٍ', 'دونَ أَنْ يَراها أَحَدٌ'], ['شَبَّتِ النّارُ', 'اشْتَعَلَتْ بِسُرْعَةٍ'], ['أَخْمَدَ النّارَ', 'أَطْفَأَها']], 'w')),
 sec(2, 'أُرَتِّبُ أَحْداثَ الْقِصَّةِ', '<div class="flow">' + ''.join(f'<div><i>{a(i+1)}</i><span>{t}</span></div>' for i, t in enumerate([
  'أَرادَتْ أَميرَةُ أَنْ تُسَخِّنَ الْحَليبَ وَحْدَها.', 'أَشْعَلَتِ الْوَلّاعَةَ، فَشَبَّتِ النّارُ.', 'أَغْلَقَ الْأَبُ أُنْبوبَةَ الْغازِ.', 'أَخْرَجَ الْأَخَوانِ أَميرَةَ مِنَ الْمَطْبَخِ.', 'أَطْفَأَ الْأَبُ الْحَريقَ بِالْمِطْفَأَةِ.'])) + '</div>',
  rule('لا أُشْعِلُ الْمَوْقِدَ وَحْدي، وَأَطْلُبُ الْمُساعَدَةَ مِنْ شَخْصٍ كَبيرٍ.')),
 sec(3, 'حُروفُ النَّفْيِ: لا، ما، لَمْ', rule('أَضَعُ حَرْفَ النَّفْيِ قَبْلَ الْفِعْلِ، فَيَصيرُ الْمَعْنى: لَمْ يَحْدُثْ، أَوْ لا يَحْدُثُ.'),
  table(['الْحَرْفُ', 'الْجُمْلَةُ', 'الْجُمْلَةُ مَعَ النَّفْيِ'], [
   ['لا', 'يَلْعَبُ سالِمٌ بِالنّارِ.', '<b>لا</b> يَلْعَبُ سالِمٌ بِالنّارِ.'], ['ما', 'لَمَسَتْ مَرْيَمُ الْمَوْقِدَ.', '<b>ما</b> لَمَسَتْ مَرْيَمُ الْمَوْقِدَ.'], ['لَمْ', 'شَرِبَ أَحْمَدُ الْماءَ.', '<b>لَمْ</b> يَشْرَبْ أَحْمَدُ الْماءَ.']], 'w')),
 warn([('مَقان', 'مَكان', 'نَكْتُبُها بِحَرْفِ الْكافِ (ك)'), ('حَريك', 'حَريق', 'نَكْتُبُها بِحَرْفِ الْقافِ (ق)')]),
 practice(['ما مَعْنى: شَبَّتِ النّارُ؟', 'أَخْتارُ (لا) أَوْ (لَمْ): ........ يَجْلِسُ راشِدٌ قُرْبَ النّارِ.', 'أَنْفي الْجُمْلَةَ بِـ (ما): أَكَلَ سَعيدٌ التُّفّاحَةَ.', 'أَكْتُبُ (ق) أَوْ (ك): مِـ....ـبَض'],
  ['اشْتَعَلَتْ بِسُرْعَةٍ', 'لا', 'ما أَكَلَ سَعيدٌ التُّفّاحَةَ', 'ق'])], big=True)

# ───────── رياضيات ٣ ─────────
def clock(h, m, mm=34, num=True, hm=True):
    c = 100; o = f'<circle cx="{c}" cy="{c}" r="92" fill="{CR}" stroke="{B}" stroke-width="5"/>'
    for i in range(60):
        t = math.radians(i*6); r1 = 80 if i % 5 == 0 else 84
        o += f'<line x1="{c+r1*math.sin(t):.1f}" y1="{c-r1*math.cos(t):.1f}" x2="{c+89*math.sin(t):.1f}" y2="{c-89*math.cos(t):.1f}" stroke="{B}" stroke-width="{2.6 if i%5==0 else 1}"/>'
    for i in range(1, 13):
        t = math.radians(i*30); o += T(f'{c+66*math.sin(t):.1f}', f'{c-66*math.cos(t)+6:.1f}', a(i), s=18)
    def hand(deg, L, w, col): t = math.radians(deg); return f'<line x1="{c}" y1="{c}" x2="{c+L*math.sin(t):.1f}" y2="{c-L*math.cos(t):.1f}" stroke="{col}" stroke-width="{w}" stroke-linecap="round"/>'
    o += hand((h % 12)*30+m/2, 36, 8, R) + (hand(m*6, 54, 5, O) if hm else '') + f'<circle cx="{c}" cy="{c}" r="6" fill="{B}"/>'
    return svg(200, 200, mm, o)
def dg(h, m): return f'<span class="dg">{a(f"{h:02d}:{m:02d}")}</span>'
make('رياضيات_٣_ف٢_١٧-١_ملخص', dict(subject='الرياضيات', grade='الثالث'),
 ('١٧-١', 'السّاعاتُ الرَّقْمِيَّةُ', 'الْوَحْدَةُ ٢ب: الْوَقْتُ (٢)', 'أُطابِقُ الْوَقْتَ عَلى السّاعَةِ الرَّقْمِيَّةِ وَالسّاعَةِ ذاتِ الْعَقارِبِ'), [
 sec(1, 'كَيْفَ أَقْرَأُ السّاعَةَ؟', '<div class="side"><div class="flow">' + ''.join(f'<div>{t}</div>' for t in [
   f'<b style="color:{R}">الْعَقْرَبُ الْقَصيرُ</b> يَدُلُّ عَلى السّاعاتِ.', f'<b style="color:{O}">الْعَقْرَبُ الطَّويلُ</b> يَدُلُّ عَلى الدَّقائِقِ.', 'في السّاعَةِ الرَّقْمِيَّةِ: السّاعاتُ عَلى الْيَسارِ، وَالدَّقائِقُ عَلى الْيَمينِ.']) + '</div>' + fg((clock(7, 20, 42), dg(7, 20))) + '</div>',
  rule('مِنْ كُلِّ عَدَدٍ إِلى الَّذي يَليهِ ٥ دَقائِقَ، فَأَعُدُّ خَمْساتٍ: ٥، ١٠، ١٥، ٢٠')),
 sec(2, 'مِثالٌ مَحْلولٌ', example('أَكْتُبُ الْوَقْتَ في السّاعَةِ أَعْلاهُ كَما يَظْهَرُ عَلى السّاعَةِ الرَّقْمِيَّةِ.', [
   ('الْعَقْرَبُ الْقَصيرُ بَعْدَ ٧', 'السّاعاتُ: ٧'), ('الْعَقْرَبُ الطَّويلُ عِنْدَ ٤', 'أَعُدُّ أَرْبَعَ خَمْساتٍ: ٢٠ دَقيقَةً')], dg(7, 20), title='مِثالٌ')),
 sec(3, 'الرُّبْعُ وَالنِّصْفُ', fg((clock(3, 15), '٣ وَالرُّبْعُ<br>'+dg(3, 15)), (clock(6, 30), '٦ وَالنِّصْفُ<br>'+dg(6, 30)), (clock(10, 45), '١١ إِلّا رُبْعًا<br>'+dg(10, 45)))),
 warn([('الطَّويلُ عِنْدَ ٣ يَعْني ٣ دَقائِقَ', 'يَعْني ١٥ دَقيقَةً', 'أَعُدُّ ثَلاثَ خَمْساتٍ: ٥، ١٠، ١٥'), (f'١١ إِلّا رُبْعًا هِيَ {dg(11, 45)}', f'هِيَ {dg(10, 45)}', 'لَمْ تَصِلِ السّاعَةُ إِلى ١١ بَعْدُ')]),
 '<div class="pr"><b class="tag">' + ICON('brain') + 'أَتَدَرَّبُ</b><p class="tx" style="margin:1.5mm 0">أَكْتُبُ الْوَقْتَ كَما يَظْهَرُ عَلى السّاعَةِ الرَّقْمِيَّةِ:</p>' + fg(*[(clock(h, m, 30), f'({a(i+1)})') for i, (h, m) in enumerate([(5, 10), (1, 30), (8, 15), (12, 45)])]) + '<div class="pa">الْإِجاباتُ: ' + '، '.join(f'({a(i+1)}) {dg(h, m)}' for i, (h, m) in enumerate([(5, 10), (1, 30), (8, 15), (12, 45)])) + '</div></div>'], big=True)

# ───────── علوم ٤ ─────────
def arcs(x, y, n, col=R, d=1): return ''.join(f'<path d="M{x+d*i*17:.0f} {y-14-i*7} Q{x+d*(i*17+13):.0f} {y} {x+d*i*17:.0f} {y+14+i*7}" fill="none" stroke="{col}" stroke-width="3.4" stroke-linecap="round"/>' for i in range(n))
bell = f'<path d="M430 108q8-10 8-40a32 32 0 0 1 64 0q0 30 8 40z" fill="#E5B32B" stroke="{B}" stroke-width="3" stroke-linejoin="round"/><circle cx="470" cy="116" r="8" fill="{B}"/><circle cx="470" cy="31" r="6" fill="none" stroke="{B}" stroke-width="3"/>'
ear = f'<path d="M78 112c-14 10-26-2-22-16 3-10-14-18-14-40a34 34 0 0 1 68 0c0 26-22 30-32 56z" fill="{CR}" stroke="{B}" stroke-width="3.4"/><path d="M58 60a18 18 0 0 1 36-2c0 12-14 14-18 24" fill="none" stroke="{B}" stroke-width="3" stroke-linecap="round"/>'
snd = svg(560, 165, 125, bell + ear + arcs(395, 72, 3, d=-1) + f'<path d="M330 72H140m12-9l-14 9 14 9" fill="none" stroke="{O}" stroke-width="3.4"/>' + T(470, 152, 'مَصْدَرُ الصَّوْتِ', s=17) + T(238, 60, 'يَنْتَقِلُ عَبْرَ الْهَواءِ', O, 17) + T(78, 152, 'الْأُذُنُ', s=17))
def can(x, f): return f'<path d="M{x} 40h{52*f}v52h{-52*f}z" fill="#DCE6F0" stroke="{B}" stroke-width="3"/><path d="M{x+14*f} 40v52M{x+38*f} 40v52" stroke="{B}" stroke-width="1.4"/>'
phone = svg(560, 130, 120, can(110, -1) + can(450, 1) + f'<path d="M110 66H450" stroke="{R}" stroke-width="4"/>' + T(280, 52, 'خَيْطٌ مَشْدودٌ', R, 17) + T(84, 120, 'أَسْمَعُ', s=17) + T(476, 120, 'أَتَحَدَّثُ', s=17))
make('علوم_٤_ف٢_٤-١_ملخص', dict(subject='العلوم', grade='الرابع'),
 ('٤-١', 'الصَّوْتُ يَنْتَقِلُ عَبْرَ الْمَوادِّ', 'الْوَحْدَةُ الرّابِعَةُ: الصَّوْتُ', 'أُحَدِّدُ مَصْدَرَ الصَّوْتِ، وَأُسَمّي الْمادَّةَ الَّتي يَنْتَقِلُ عَبْرَها'), [
 sec(1, 'الْمُفْرَداتُ', table(['الْكَلِمَةُ', 'مَعْناها'], [['مَصْدَرُ الصَّوْتِ', 'الشَّيْءُ الَّذي يَأْتي مِنْهُ الصَّوْتُ'], ['يَنْتَقِلُ', 'يَتَحَرَّكُ مِنْ مَكانٍ إِلى آخَرَ']], 'w')),
 sec(2, 'كَيْفَ نَسْمَعُ؟', fg((snd, '')), rule('يَأْتي الصَّوْتُ مِنْ مَصْدَرٍ، ثُمَّ يَنْتَقِلُ عَبْرَ مادَّةٍ حَتّى يَصِلَ إِلى آذانِنا.')),
 sec(3, 'يَنْتَقِلُ الصَّوْتُ عَبْرَ مَوادَّ مُخْتَلِفَةٍ', table(['أَسْمَعُ', 'مَصْدَرُ الصَّوْتِ', 'الْمادَّةُ'], [
  ['جَرَسَ الْمَدْرَسَةِ', 'الْجَرَسُ', 'الْهَواءُ'], ['صَديقي في هاتِفِ الْعُبُوَّةِ', 'صَديقي', 'الْخَيْطُ'], ['دَقّاتِ السّاعَةِ وَأُذُني عَلى الطّاوِلَةِ', 'السّاعَةُ', 'الْخَشَبُ']], 'w')),
 sec(4, 'مِثالٌ مَحْلولٌ', fg((phone, '')), example('يَتَحَدَّثُ مازِنٌ في هاتِفِ الْعُبُوَّةِ، وَتَسْمَعُهُ هُدى. كَيْفَ وَصَلَ إِلَيْها الصَّوْتُ؟', [
   ('مازِنٌ', 'هُوَ مَصْدَرُ الصَّوْتِ'), ('الْخَيْطُ الْمَشْدودُ', 'انْتَقَلَ الصَّوْتُ عَبْرَهُ'), ('أُذُنُ هُدى', 'وَصَلَ إِلَيْها الصَّوْتُ')], 'اِنْتَقَلَ الصَّوْتُ مِنْ مازِنٍ إِلى هُدى عَبْرَ الْخَيْطِ', title='مِثالٌ')),
 warn([('الصَّوْتُ يَنْتَقِلُ عَبْرَ الْهَواءِ فَقَطْ', 'يَنْتَقِلُ عَبْرَ مَوادَّ كَثيرَةٍ', 'مِثْلَ الْهَواءِ وَالْخَيْطِ وَالْخَشَبِ')]),
 practice(['أَسْمَعُ عُصْفورًا يُغَرِّدُ. ما مَصْدَرُ الصَّوْتِ؟', 'عَبْرَ أَيِّ مادَّةٍ وَصَلَ إِلَيَّ صَوْتُ الْعُصْفورِ؟', 'صَحيحٌ أَمْ خَطَأٌ؟ لِكُلِّ صَوْتٍ مَصْدَرٌ.', 'أُكْمِلُ: يَنْتَقِلُ الصَّوْتُ في هاتِفِ الْعُبُوَّةِ عَبْرَ ........'], ['الْعُصْفورُ', 'الْهَواءُ', 'صَحيحٌ', 'الْخَيْطِ'])], big=True)

# ───────── علوم ٨ ─────────
def box(x, y, w, h, t, f): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="16" fill="{f}" stroke="{B}" stroke-width="2.6"/>' + T(x+w/2, y+h/2+7, t, s=19)
def pipe(d, c): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="7" marker-end="url(#{"r" if c==R else "b"})"/>'
circ = svg(560, 430, 104, f'<defs>' + ''.join(f'<marker id="{i}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L10 5L0 10z" fill="{c}"/></marker>' for i, c in (('r', R), ('b', SK))) + '</defs>'
  + box(190, 12, 180, 62, 'الرئتان', '#F7E3DD') + box(180, 172, 100, 86, '', '#DCE6F3') + box(280, 172, 100, 86, '', '#F6D9D3') + T(230, 209, 'الجانب', s=16) + T(230, 231, 'الأيمن', s=16) + T(330, 209, 'الجانب', s=16) + T(330, 231, 'الأيسر', s=16) + T(280, 162, 'القلب', s=17) + box(170, 356, 220, 62, 'باقي أجزاء الجسم', '#F1EBDD')
  + pipe('M180 196H140V43H180', SK) + pipe('M370 43H420V196H390', R) + pipe('M380 236H440V387H400', R) + pipe('M170 387H120V236H170', SK)
  + T(68, 112, 'الشريان المتّجه', s=15) + T(68, 132, 'إلى الرئتين', s=15) + T(494, 112, 'الوريد القادم', s=15) + T(494, 132, 'من الرئتين', s=15) + T(502, 308, 'الشريان المتّجه', s=15) + T(502, 328, 'إلى باقي الجسم', s=15) + T(56, 308, 'الوريد القادم', s=15) + T(56, 328, 'من باقي الجسم', s=15))
make('علوم_٨_ف٢_٧-١_ملخص', dict(subject='العلوم', grade='الثامن'),
 ('٧-١', 'الجهاز الدوريّ للإنسان', 'الوحدة السابعة: الجهاز الدوريّ وتبادل الغازات', 'أصف مكوّنات الجهاز الدوريّ ومسار الدم فيه، وأميّز الدم المؤكسج من غير المؤكسج'), [
 sec(1, 'المفردات', table(['المفردة', 'معناها'], [
  ['الجهاز الدوريّ', 'جهاز يتكوّن من القلب والدم والأوعية الدموية'], ['الأوعية الدموية (blood vessels)', 'أنابيب ينتقل فيها الدم إلى أجزاء الجسم، ومنها الشرايين والأوردة'],
  ['دم مؤكسج (oxygenated)', 'دم يحتوي على الكثير من الأكسجين، ولونه أحمر فاتح'], ['دم غير مؤكسج (deoxygenated)', 'دم فقد معظم الأكسجين، ولونه أحمر داكن']], 'w')),
 sec(2, 'مسار الدم', fg((circ, '<span style="font-size:10.5pt">الأحمر: دم مؤكسج، والأزرق: دم غير مؤكسج. الشخص في الرسم مواجهٌ لك.</span>')),
  rule('الشرايين تحمل الدم من القلب، والأوردة تعيده إلى القلب.<br>في الرئتين ينتشر الأكسجين من الهواء إلى الدم، وفي الأنسجة ينتقل من الدم إلى الخلايا.')),
 sec(3, 'مثال محلول', example('صف مسار الدم من الجانب الأيمن من القلب إلى الجانب الأيسر.', [
   ('الشريان المتّجه إلى الرئتين', 'يخرج فيه الدم غير المؤكسج من الجانب الأيمن'), ('الرئتان', 'ينتشر الأكسجين إلى الدم فيصبح مؤكسجاً'), ('الوريد القادم من الرئتين', 'يعود فيه الدم المؤكسج إلى الجانب الأيسر')], 'الجانب الأيمن ← الشريان ← الرئتان ← الوريد ← الجانب الأيسر')),
 warn([('كل الشرايين تحمل دماً مؤكسجاً', 'الشريان المتّجه إلى الرئتين دمه غير مؤكسج', 'الشريان يُعرف باتجاه الدم فيه، لا بكمية الأكسجين'), ('الدم غير المؤكسج أزرق', 'لونه أحمر داكن', 'الأزرق في الرسوم للتمييز فقط')]),
 practice(['ما المكوّنات الثلاثة للجهاز الدوريّ؟', 'أيّ جانب من القلب يحتوي على الدم المؤكسج؟', 'أين يصبح الدم مؤكسجاً؟', 'وعاء دموي ينقل الدم من الساق إلى القلب. هل هو شريان أم وريد؟'],
  ['القلب والدم والأوعية الدموية', 'الأيسر', 'في الرئتين', 'وريد، لأنه يعيد الدم إلى القلب'])])

# ───────── إنجليزي ٥ ─────────
def esec(n, t, *b): return f'<section class="sec ltr"><h2><i>{n}</i>{t}</h2>{"".join(b)}</section>'
def tg(i, t): return f'<b class="tag">{ICON(i)}{t}</b>'
W = [('whale', 'حوت'), ('dolphin', 'دلفين'), ('shark', 'قرش'), ('seal', 'فقمة'), ('jellyfish', 'قنديل البحر'), ('octopus', 'أخطبوط'), ('squid', 'حبّار'), ('lobster', 'كركند'), ('oyster', 'محار'), ('seahorse', 'فرس البحر'), ('turtle', 'سلحفاة'), ('ray', 'سمكة الراي')]
make('إنجليزي_٥_ف٢_U5_L1_ملخص', dict(subject='اللغة الإنجليزية', grade='الخامس'),
 ('L', '<span dir="ltr">Lesson 1: Sea animals</span>', '<span dir="ltr">Unit 5: Animals in danger</span>', 'أتعرّف أسماء الحيوانات البحرية بالإنجليزية وأصفها في جمل'), [
 esec(1, 'Words', table(['Word', 'المعنى', 'Word', 'المعنى'], [[f'<b style="font-size:13pt;color:{R}">{W[i][0]}</b>', f'<span dir="rtl">{W[i][1]}</span>', f'<b style="font-size:13pt;color:{R}">{W[i+6][0]}</b>', f'<span dir="rtl">{W[i+6][1]}</span>'] for i in range(6)], 'w')),
 esec(2, 'Animal groups', table(['They have got a shell', 'They have got legs', 'They breathe air'], [['oyster, turtle, lobster', 'lobster, octopus, squid', 'whale, dolphin, seal, turtle']], 'w')),
 esec(3, 'Talk about sea animals', f'<div class="rule">{tg("bulb", "Rule")}<div>One animal: <b>has got</b>. Two or more: <b>have got</b>.<br>Use <b>an</b> before a, e, i, o, u: an octopus, an oyster.</div></div>',
  f'<div class="ex"><div class="exh">{tg("pen", "Example")}<span>Write two sentences about a turtle.</span></div><table><tr><td class="n">1</td><td class="e">A turtle has got a shell.</td><td class="r">one turtle: has got</td></tr><tr><td class="n">2</td><td class="e">It breathes air.</td><td class="r">it: breathe<b>s</b></td></tr></table></div>'),
 '<div class="warn ltr">' + tg('alert', 'Watch out!') + ''.join(f'<div class="wr"><span class="bad">✗ {x}</span><span class="good">✓ {y}</span><small>{z}</small></div>' for x, y, z in [
  ('I saw a octopus.', 'I saw an octopus.', 'octopus starts with o'), ('The seal have got a tail.', 'The seal has got a tail.', 'one seal: has got'), ('A whale is a fish.', 'A whale is not a fish.', 'It breathes air.')]) + '</div>',
 esec(4, 'Read and answer', '<div class="rule"><div>Muna went to the aquarium with her family. She saw a turtle and three seahorses. The turtle has got a big shell. Muna likes the seahorses because they are very small.</div></div>', '<div class="pr ltr"><ol><li>What animals did Muna see?</li><li>Why does Muna like the seahorses?</li></ol><div class="pa">Answers: (1) a turtle and three seahorses (2) because they are very small</div></div>'),
 '<div class="pr ltr">' + tg('brain', 'Practise') + '<ol>' + ''.join(f'<li>{q}</li>' for q in ['Write a or an: ....... oyster, ....... ray', 'Which animal does not breathe air? whale, seal, shark', 'I have got a shell and I breathe air. What am I?', 'Write has or have: The lobsters ....... got legs.']) + '</ol><div class="pa">Answers: (1) an oyster, a ray (2) shark (3) a turtle (4) have</div></div>'])
