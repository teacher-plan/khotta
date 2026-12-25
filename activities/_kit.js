/* ═══════════════════════════════════════════════════════════════════
   العُدّة المشتركة — أنشطة الاحتياط للحلقتين (activities و activities2)
   ───────────────────────────────────────────────────────────────────
   كل ما يتكرّر في الأنشطة الاثنين والثلاثين مجموعٌ هنا: المؤقّت، النقاط،
   لوحة المعلّمة، وضع العرض، الأصوات، التغذية الراجعة، التأمّل الختامي.
   النشاط لا يكتب منها شيئاً — يستدعيها ويكتب محتواه هو فقط.

   الأصوات مُركّبة بـWebAudio لا ملفاتٍ مسجّلة: ملفُّ صوتٍ واحد يزن أضعاف
   النشاط كلّه، ويتطلّب تحميلاً قد لا يتمّ في مدرسةٍ بلا شبكة.
   ═══════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  /* المخاطبة: الحلقة الثانية فيها معلّمون ومعلّمات، والمنصّة تمرّر اختيار
     الحساب في الرابط (?g=m أو ?g=f). G(للمعلّمة، للمعلّم). */
  const Q = new URLSearchParams(location.search);
  const GEN = Q.get('g') === 'm' ? 'm' : 'f';
  const G = (f, m) => GEN === 'm' ? m : f;
  const AR = n => String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
  const $ = s => document.querySelector(s);
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /** خلطٌ عشوائيّ حقيقي (فيشر-ييتس). sort(()=>Math.random()-.5) منحازٌ فعلاً
      ويُعيد ترتيباتٍ متشابهة، فتشعر الطالبات بتكرار الأسئلة. */
  function shuffle(a) {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
    return r;
  }

  /** موزّعٌ لا يُعيد عنصراً حتى تنتهي المجموعة — «عشوائيٌّ» ساذج يكرّر
      السؤال نفسه مرّتين متتاليتين فتفقد الطالبات الثقة بالنشاط. */
  function Bag(items) {
    let pool = [];
    return { next() { if (!pool.length) pool = shuffle(items); return pool.pop(); },
             reset() { pool = []; }, size: items.length };
  }

  /* ── الصوت ── */
  let ctx = null, soundOn = true;
  function ac() { if (!ctx) { const C = global.AudioContext || global.webkitAudioContext; if (C) ctx = new C(); } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; }
  function tone(freq, dur, type, vol, delay) {
    if (!soundOn) return; const c = ac(); if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
    // منحنى الخفوت يمنع الطقطقة التي تُسمع كعطلٍ في مكبّر الصف
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.13, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.03);
  }
  /* أصوات المنصّة المسجّلة أولاً، والمركّبة بديلٌ حين يتعذّر الملف */
  const HERE = (document.currentScript && document.currentScript.src || location.href).replace(/[^/]*$/, '');
  const pool = {};
  function file(n, vol, alt) {
    if (!soundOn) return;
    let a = pool[n]; if (a === 0) return alt();
    if (!a) { a = pool[n] = new Audio(HERE + '../sfx/' + n + '.mp3'); a.onerror = () => { pool[n] = 0; }; }
    a.volume = vol; try { a.currentTime = 0; } catch (e) {} const p = a.play(); if (p) p.catch(() => {});
  }
  const hit = n => { if (World3 && World3.hit) World3.hit(n); };
  const SFX = {
    tap:  () => file('pop', .35, () => tone(520, 0.07, 'sine', 0.07)),
    ok:   () => { hit('ok'); file('ok', .6, () => { tone(660, 0.13, 'sine', 0.12); tone(880, 0.2, 'sine', 0.11, 0.1); }); },
    win:  () => { hit('win'); file('win', .65, () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, i * 0.11))); },
    soft: () => { hit('soft'); tone(392, 0.18, 'sine', 0.09); tone(330, 0.22, 'sine', 0.08, 0.12); },
    tick: () => file('tick', .35, () => tone(1100, 0.04, 'square', 0.045)),
    time: () => file('timeup', .6, () => [660, 560, 460].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.16))),
    star: () => { hit('star'); file('ding', .55, () => [784, 988, 1319].forEach((f, i) => tone(f, 0.22, 'sine', 0.1, i * 0.08))); },
    play: (n, v) => file(n, v || .5, () => {}),
  };

  /* ── العالم الثلاثي ──
     look.js يعطي ألوانه فوراً، و world.js يُحمَّل بعد ظهور الصفحة. بلا بطاقة
     رسوميات مناسبة تظهر صورة العالم نفسها بدل المشهد الحيّ. */
  const KEY = (/activities2\//.test(location.pathname) ? 'b' : 'a') + ((location.pathname.match(/\/(\d\d)-/) || [])[1] || '01');
  const LOOK = (global.KLOOK || {})[KEY] || { bg: '#4d7cfe', a: '#2b62dd', d: '#12296b' };
  let apiNow = {}, World3 = null, wantMode = 'home'; const waiting = [];
  let has3d = (() => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2', { failIfMajorPerformanceCaveat: !/[?&]world=1/.test(location.search) }); const ok = !!g && !/[?&]world=0/.test(location.search); if (g) { const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } return ok; } catch (e) { return false; } })();
  const mix = (c, d, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k) + parseInt(d.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  function paintLook() {
    const S = document.documentElement.style, lum = c => { const v = [1, 3, 5].map(i => { const x = parseInt(c.slice(i, i + 2), 16) / 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const dark = 1.05 / (lum(LOOK.bg) + .05) < 3; // خلفيةٌ فاتحة: النصّ فوقها داكن
    const set = { bg: LOOK.bg, a: LOOK.a, a2: LOOK.d, edge: mix(LOOK.a, '#ffffff', .76), paper: mix(LOOK.a, '#ffffff', .92), sand: mix(LOOK.a, '#ffffff', .86), ink: mix(LOOK.d, '#151a33', .55),
      on: dark ? LOOK.d : '#ffffff', onsh: dark ? 'rgba(255,255,255,.35)' : 'rgba(10,14,50,.22)', chip: dark ? 'rgba(255,255,255,.45)' : 'rgba(10,14,50,.24)' };
    for (const k in set) S.setProperty('--' + k, set[k]);
  }
  function loadWorld(scene) {
    const poster = () => { if (!scene.querySelector('i')) scene.appendChild(el('i', '')).style.backgroundImage = `url(${HERE}posters/${KEY}.webp)`; };
    if (!has3d) { poster(); return; }
    const lost = () => { has3d = false; poster(); if (apiNow.onLost && wantMode === 'game') apiNow.onLost(); };
    const s = document.createElement('script'); s.src = HERE + 'world.js'; s.onerror = lost;
    s.onload = () => { document.fonts.load('40px Lalezar', 'قمر').catch(() => {}).then(() => { try { World3 = global.World.mount(scene, KEY); World3.mode(wantMode); requestAnimationFrame(() => scene.classList.add('on')); waiting.splice(0).forEach(f => f(World3)); } catch (e) { console.warn(e); World3 = null; lost(); } }); };
    document.body.appendChild(s);
  }

  /* ── الرموز ──
     رموز النظام تختلف من جهازٍ لآخر؛ نستبدلها برسومٍ ثلاثية محلّية (Fluent Emoji، رخصة MIT). */
  const EM = new Set(('231a 23f0 23f1 261d 2693 2696 26a0 26a1 2702 2705 270d 270f 2728 2753 2764 2b1b 2b1c 2b50 1f307 1f30a 1f30b 1f30d 1f319 1f31f 1f321 1f326 1f327 1f32c 1f332 1f333 1f337 1f338 1f33e 1f33f 1f35e 1f36b 1f36c 1f373 1f380 1f381 1f389 1f392 1f393 1f399 1f3a1 1f3a4 1f3a8 1f3aa 1f3ac 1f3ad 1f3ae 1f3af 1f3b2 1f3c1 1f3c3 1f3c5 1f3c6 1f3d5 1f3d9 1f3e5 1f3eb 1f3ee 1f3f0 1f3fa 1f408 1f41d 1f41f 1f426 1f42a 1f437 1f440 1f441 1f442 1f446 1f44b 1f44d 1f44e 1f44f 1f451 1f48a 1f48c 1f48e 1f49b 1f4a1 1f4a5 1f4a7 1f4a8 1f4aa 1f4ac 1f4b0 1f4b5 1f4c4 1f4c8 1f4ca 1f4cb 1f4ce 1f4d0 1f4d6 1f4da 1f4dd 1f4e3 1f4e6 1f4e9 1f4f0 1f4f1 1f4fb 1f500 1f501 1f504 1f507 1f50a 1f50d 1f50e 1f511 1f512 1f514 1f525 1f526 1f52c 1f52d 1f52e 1f535 1f53a 1f558 1f570 1f575 1f590 1f5bc 1f5d1 1f5dd 1f5e3 1f5fa 1f602 1f60a 1f614 1f61e 1f628 1f630 1f631 1f633 1f634 1f646 1f648 1f64f 1f680 1f68c 1f697 1f6a9 1f6aa 1f6ab 1f6b2 1f6e0 1f6e1 1f6f0 1f90f 1f914 1f916 1f917 1f91d 1f92b 1f92f 1f932 1f937 1f947 1f948 1f949 1f964 1f988 1f989 1f98b 1f9b6 1f9ca 1f9cd 1f9cd-200d-2642 1f9d1-200d-2695 1f9d1-200d-2708 1f9d1-200d-1f33e 1f9d1-200d-1f3a8 1f9d1-200d-1f3eb 1f9d1-200d-1f4bb 1f9d1-200d-1f52c 1f9d1-200d-1f692 1f9d2 1f9e0 1f9e9 1f9ea 1f9ec 1f9ed 1f9ee 1f9ef 1f9f1 1f9f4 1f9fb 1fa79 1fa81 1fa82 1fa90 1faa2 1fab4 1fab6 1fab8 1faba 1fac1 1faf2').split(' '));
  const EMRX = /(?:[\u{1F1E6}-\u{1F1FF}]{2}|[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\u231A-\u23FF](?:\uFE0F|[\u{1F3FB}-\u{1F3FF}])*(?:\u200D[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?)*)/gu;
  function emojify(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = []; let n;
    while ((n = w.nextNode())) { EMRX.lastIndex = 0; if (EMRX.test(n.data) && n.parentElement && !n.parentElement.closest('svg,script,style,textarea,option')) L.push(n); }
    if (root.nodeType === 3 && root.parentElement && !root.parentElement.closest('svg,script,style,textarea,option')) { EMRX.lastIndex = 0; if (EMRX.test(root.data)) L.push(root); }
    for (const t of L) {
      const f = document.createDocumentFragment(); let at = 0, any = false;
      for (const m of t.data.matchAll(EMRX)) {
        const code = [...m[0]].map(c => c.codePointAt(0)).filter(c => c !== 0xfe0f).map(c => c.toString(16)).join('-'); if (!EM.has(code)) continue;
        any = true; if (m.index > at) f.append(t.data.slice(at, m.index));
        const i = document.createElement('img'); i.className = 'em'; i.alt = m[0]; i.src = HERE + 'em/' + code + '.webp'; i.onerror = () => i.replaceWith(document.createTextNode('\u200b')); f.append(i); at = m.index + m[0].length;
      }
      if (any) { if (at < t.data.length) f.append(t.data.slice(at)); t.replaceWith(f); }
    }
  }

  /* ── ملء الشاشة وقفل الإيقاظ ──
     البروجكتر يريد الشاشة كلّها، والجهاز يجب ألّا ينام والمعلّمة تشرح
     ولا تلمسه. النظام يُسقط القفل عند تبديل النافذة فنستعيده. */
  let wake = null;
  async function wakeOn() { try { if (navigator.wakeLock && !wake) wake = await navigator.wakeLock.request('screen'); } catch (e) {} }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wakeOn(); });
  function fullToggle() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  }

  /* زرّ خروجٍ صغير أعلى يسار الشاشة، لا يظهر إلا فعلياً داخل وضع ملء
     الشاشة (لا وضع العرض وحده) — يُبنى مرّةً واحدة ويُشارَك بين كل الأنشطة
     الواحد والعشرين عبر هذا الملف المشترك، بلا لمس كل ملفّ على حدة. */
  let exitFsBtn = null;
  function ensureExitFsBtn() {
    if (exitFsBtn) return exitFsBtn;
    exitFsBtn = el('button', 'kit-exit-fs', '✕ خروج من ملء الشاشة');
    exitFsBtn.type = 'button';
    exitFsBtn.title = 'الخروج من وضع ملء الشاشة';
    exitFsBtn.setAttribute('aria-label', 'الخروج من وضع ملء الشاشة');
    exitFsBtn.onclick = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
    document.body.appendChild(exitFsBtn);
    document.addEventListener('fullscreenchange', () => {
      exitFsBtn.classList.toggle('on', !!document.fullscreenElement);
    });
    return exitFsBtn;
  }

  /* ── التغذية الراجعة ──
     لا عبارة إحباطٍ واحدة في القسم كلّه: الخطأ يُقابَل بدعوةٍ للتفكير لا
     بحكمٍ على الطالبة. */
  let fbEl = null, fbT = null;
  function say(msg, kind) {
    if (!fbEl) { fbEl = el('div', 'fb'); document.body.appendChild(fbEl); }
    fbEl.className = 'fb on' + (kind ? ' ' + kind : '');
    fbEl.textContent = msg; emojify(fbEl);
    clearTimeout(fbT); fbT = setTimeout(() => fbEl.classList.remove('on'), 2600);
  }
  const PRAISE = ['أحسنتم التفكير!', 'تفكيرٌ جميل!', 'عملٌ رائع من الفريق!', 'ممتاز، واصلوا!',
    'إجابةٌ موفّقة!', 'تعاونٌ مميّز!', 'أعجبني تركيزكم!'];
  const ENCOURAGE = ['فكرةٌ قريبة — لنُفكّر معاً مرّةً أخرى.', 'محاولةٌ جيّدة! من يُساعد؟',
    'لنقترب أكثر… ما رأيكم؟', 'شكراً لمحاولتك — من عنده فكرةٌ أخرى؟'];
  const praise = () => say(PRAISE[Math.floor(Math.random() * PRAISE.length)], '');
  const encourage = () => say(ENCOURAGE[Math.floor(Math.random() * ENCOURAGE.length)], 'warn');

  /* ── المؤقّت ── */
  function Timer(opts) {
    const o = Object.assign({ secs: 60, onTick: null, onEnd: null, ring: null, label: null }, opts);
    let left = o.secs, total = o.secs, id = null, running = false;
    function paint() {
      const m = Math.floor(left / 60), s = left % 60;
      const txt = m ? AR(m) + ':' + AR(String(s).padStart(2, '0')) : AR(s);
      if (o.ring) { o.ring.style.setProperty('--p', total ? left / total : 0); const i = o.ring.querySelector('i'); if (i) i.textContent = txt; }
      if (o.label) o.label.textContent = txt;
      const box = o.ring && o.ring.closest('.timer');
      if (box) box.classList.toggle('low', left <= 10 && left > 0);
      if (o.onTick) o.onTick(left);
    }
    function step() {
      left--;
      // النقرة في آخر خمسٍ فقط: نقرةٌ كل ثانيةٍ لدقيقةٍ كاملة تُوتّر الصف
      if (left <= 5 && left > 0) SFX.tick();
      paint();
      if (left <= 0) { stop(); SFX.time(); if (o.onEnd) o.onEnd(); }
    }
    function start(){ if(running) return; running = true; id = setInterval(step, 1000); paint(); }
    function pause(){ running = false; clearInterval(id); }
    function stop(){ pause(); }
    function reset(n){ pause(); total = left = (n == null ? o.secs : n); paint(); }
    function add(n){ left += n; total = Math.max(total, left); paint(); }
    return { start, pause, stop, reset, add, paint,
             get left(){ return left; }, get running(){ return running; } };
  }

  /* ── الفرق والنقاط ── */
  const TEAM_COLORS = ['#2f6bff', '#e2620e', '#0b8f83', '#d62a63', '#8146e0', '#4d7a12'];
  const TEAM_NAMES = ['الفريق الأول', 'الفريق الثاني', 'الفريق الثالث', 'الفريق الرابع', 'الفريق الخامس', 'الفريق السادس'];
  let hud = null, teamsNow = null;
  function Teams(host, n) {
    let list = [], pending = null;   // pending: القيمة المنتظرة إسنادها لفريق
    function build(count) {
      list = Array.from({ length: count }, (_, i) => ({ name: TEAM_NAMES[i] || 'فريق ' + AR(i + 1), score: 0, color: TEAM_COLORS[i % TEAM_COLORS.length] }));
      render();
    }
    /** الجولة الجديدة تُعيد بناء المسرح، والنقاط تبقى. وإن غيّر المعلّم عدد
        الفرق من شاشة البداية نبني العدد الجديد. */
    function mount(newHost) { host = newHost; const w = global.home && global.home.teamCount && global.home.teamCount(); if (w && w !== list.length) build(w); else render(); }
    const short = n => list.length > 2 || innerWidth < 1180 ? n.replace(/^الفريق /, '') : n; // شريطٌ ضيّق: نوفّر عرضه
    function render(up) {
      if (!hud) return; const top = Math.max.apply(null, list.map(t => t.score));
      teamsNow = api; hud.classList.add('has'); document.body.dataset.teams = list.length;
      const box = hud.firstElementChild; box.innerHTML = ''; 
      list.forEach((t, i) => {
        const c = el('div', 'team' + (t.score === top && top > 0 ? ' lead' : '') + (up === i ? ' up' : ''));
        c.style.setProperty('--tc', t.color);
        c.innerHTML = `<div class="sc">${AR(t.score)}</div><input class="nm2" value="${esc(short(t.name))}" aria-label="اسم الفريق"/>
          <div class="ops"><button data-d="1" aria-label="إضافة نقطة">+</button><button data-d="-1" aria-label="خصم نقطة">−</button></div>`;
        c.querySelector('.nm2').onchange = e => { const v = e.target.value.trim(); if (v && v !== short(t.name)) t.name = v; };
        c.querySelectorAll('.ops button').forEach(b => b.onclick = ev => {
          ev.stopPropagation(); const d = +b.dataset.d; t.score = Math.max(0, t.score + d); if (d > 0) SFX.star(); render(d > 0 ? i : null);
        });
        // في وضع الإسناد: بطاقة الفريق كلّها زرّ
        if (pending) { c.classList.add('pick'); c.onclick = () => { const p = pending; pending = null; award(i, p.pts, p.why); }; }
        box.appendChild(c);
      });
    }
    function award(i, pts, why) {
      if (!list[i]) return;
      list[i].score += pts; SFX.star(); render(i);
      if (why) say(list[i].name + ' + ' + AR(pts) + ' — ' + why, 'info');
    }
    /** ضغطة قيمةٍ ثم ضغطة فريق: خطوتان بلا كتابةٍ ولا نافذة */
    function ask(pts, why) { pending = { pts, why }; say(G('اضغطي', 'اضغط') + ' على الفريق الذي يستحقّ: ' + why, 'info'); render(); }
    function reset() { list.forEach(t => t.score = 0); render(); }
    const api = { build, mount, reset, award, ask, render, get list() { return list; } };
    build(n || 2);
    return api;
  }

  /* صفُّ نقاط القيم — مشتركٌ في كل نشاط.
     الفوز في هذا القسم ليس للأسرع: بلا هذه الأزرار يبقى «كافئ التعاون»
     جملةً في دليل المعلّمة لا فعلاً ممكناً في ثانيتين. */
  const DEFAULT_VALUES = [[1, 'التعاون'], [1, 'الإصغاء والاحترام'], [1, 'المشاركة والمحاولة'], [1, 'تفكيرٌ مبدع']];
  function valuesRow(teams, pairs) {
    if (hud) {
      const box = hud.lastElementChild; box.style.display = ''; box.classList.remove('on');
      box.innerHTML = '<button class="btn sm vb">⭐ <span>كافئ قيمة</span></button><div class="valpop"><small>على ماذا نكافئ الفريق؟</small></div>';
      box.firstChild.onclick = e => { e.stopPropagation(); SFX.tap(); box.classList.toggle('on'); };
      (pairs || DEFAULT_VALUES).forEach(([pts, why]) => { const b = el('button', '', esc(why) + ' (+' + AR(pts) + ')'); b.onclick = () => { box.classList.remove('on'); SFX.tap(); teams.ask(pts, why); }; box.lastChild.appendChild(b); });
    }
    return el('div', 'vals');
  }

  /* ── لوحة المعلّمة ──
     تُبنى من كائنٍ يصفها لا من HTML مكتوبٍ في كل نشاط: بهذا تتطابق
     بنيتها في الأنشطة الواحد والعشرين، وتعرف المعلّمة أين تجد كل شيء
     في أيّ نشاطٍ تفتحه. */
  const TP_FIELDS = [
    ['goal', 'الهدف التربوي'], ['tools', 'الأدوات المطلوبة'], ['groups', 'تقسيم الطلاب'],
    ['steps', 'خطوات التنفيذ'], ['time', 'الوقت المقترح'], ['script', 'تُقرأ للطلاب'],
    ['tips', 'إدارة الصف'], ['points', 'احتساب النقاط'], ['levels', 'مستويات الصعوبة'],
    ['close', 'الأسئلة الختامية'],
  ];
  function teacherPanel(info) {
    const veil = el('div', 'veil'); const p = el('div', 'tp');
    let h = `<button class="btn sm ic x" aria-label="إغلاق">✕</button><h2>${G('لوحة المعلّمة','لوحة المعلّم')}</h2>
      <div style="opacity:.75;font-size:16px">${esc(info.title || '')}</div>`;
    TP_FIELDS.forEach(([k, label]) => {
      const v = info[k]; if (!v) return;
      h += `<h3>${label}</h3>`;
      h += Array.isArray(v)
        ? `<${k === 'steps' ? 'ol' : 'ul'}>${v.map(x => `<li>${esc(x)}</li>`).join('')}</${k === 'steps' ? 'ol' : 'ul'}>`
        : `<p style="margin:0">${esc(v)}</p>`;
    });
    p.innerHTML = h;
    document.body.append(veil, p);
    const close = () => { p.classList.remove('on'); veil.classList.remove('on'); };
    p.querySelector('.x').onclick = close; veil.onclick = close;
    return { open() { p.classList.add('on'); veil.classList.add('on'); }, close };
  }

  /* ── التأمّل الختامي ──
     ينتهي كل نشاطٍ به بلا استثناء: النشاط بلا سؤالِ «ماذا تعلّمنا؟» يبقى
     تسليةً، والفرق بين الاثنين هو هذه الشاشة. */
  /* قُصاصات احتفالٍ خفيفة — تُرسم بعناصر DOM وتزول وحدها */
  function confetti() { hit('win'); }
  const rank = () => teamsNow && teamsNow.list.some(t => t.score) ? `<div class="rank">${teamsNow.list.slice().sort((a, b) => b.score - a.score).map(t => `<span style="--tc:${t.color}"><i>${AR(t.score)}</i>${esc(t.name)}</span>`).join('')}</div>` : '';
  function reflect(stage, data, onAgain) {
    stage.innerHTML = '';
    const box = el('div', 'reflect');
    box.innerHTML = `<h2>ماذا تعلّمنا اليوم؟</h2>
      <div class="chip" style="margin-bottom:6px">القيمة: <b>${esc(data.value || '')}</b></div>
      ${rank()}<div class="qs">${(data.questions || []).map((q, i) => `<div><b>${AR(i + 1)}.</b><span>${esc(q)}</span></div>`).join('')}</div>`;
    const go = el('div', 'go2');
    const a = el('button', 'btn p big', 'نلعبه مرّةً أخرى');
    a.onclick = () => { SFX.tap(); onAgain(); };
    const b = el('button', 'btn big', 'كل الأنشطة');
    b.onclick = () => location.href = 'index.html' + location.search;
    go.append(a, b); box.appendChild(go); stage.appendChild(box);
    SFX.win();
  }

  /* ── التركيب ──
     يبني القشرة كاملة (الشريط العلوي، المسرح، شريط الأدوات) ويُسلّم النشاط
     مسرحه وأدواته. النشاط يكتب محتواه فقط. */
  function build(cfg) {
    document.title = cfg.title;
    paintLook();

    const scene = el('div', 'scene'); hud = el('div', 'hud', '<div style="display:contents"></div><div class="valbox hide-present" style="display:none"></div>');
    document.addEventListener('click', e => { if (!e.target.closest('.valbox')) hud.lastElementChild.classList.remove('on'); });
    const top = el('div', 'top');
    const stage = el('div', 'stage');
    const bottom = el('div', 'bottom');
    document.body.append(scene, top, stage, bottom);

    const tp = teacherPanel(Object.assign({ title: cfg.title }, cfg.teacher || {}));

    top.innerHTML = `<a class="btn sm ic" href="index.html${esc(location.search)}" title="كل الأنشطة" aria-label="كل الأنشطة"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2.5"/><rect x="13" y="3" width="8" height="8" rx="2.5"/><rect x="3" y="13" width="8" height="8" rx="2.5"/><rect x="13" y="13" width="8" height="8" rx="2.5"/></svg></a>
      <span class="nm">${esc(cfg.title)}</span>`;
    const tBtn = el('button', 'btn sm', G('لوحة المعلّمة','لوحة المعلّم'));
    tBtn.onclick = () => { SFX.tap(); tp.open(); };
    const pBtn = el('button', 'btn sm', 'وضع العرض');
    pBtn.onclick = () => {
      const on = document.body.classList.toggle('present');
      pBtn.textContent = on ? 'إنهاء وضع العرض' : 'وضع العرض';
      if (on) { fullToggle(); wakeOn(); }
      SFX.tap();
    };
    pBtn.classList.add('pres'); top.append(tBtn, pBtn);

    // شريط الأدوات: الأزرار الثابتة في كل نشاط. النشاط يُضيف ما يخصّه.
    const mk = (label, title, fn, cls) => { const b = el('button', 'btn sm ' + (cls || ''), label); b.title = title; b.setAttribute('aria-label', title); b.onclick = () => { SFX.tap(); fn(b); }; return b; };
    const sBtn = mk('🔊', 'الصوت', b => { soundOn = !soundOn; b.textContent = soundOn ? '🔊' : '🔇'; });
    const api = {
      G, stage, top, bottom, teacher: tp, AR, esc, el, shuffle, Bag, SFX, say, praise, encourage,
      Timer, Teams, valuesRow, reflect: (d, again) => reflect(stage, d, again),
      present: () => pBtn.click(),
      addTool: (b) => { bottom.insertBefore(b, sBtn); return b; },
      tool: mk,
    };
    bottom.append(
      mk('إعادة', 'إعادة النشاط من البداية', () => cfg.onRestart && cfg.onRestart(), 'again'),
      sBtn,
      mk('⛶', 'ملء الشاشة', fullToggle),
      mk('؟', 'التعليمات', () => tp.open(), 'help')
    );
    bottom.prepend(hud, el('span', 'sp'));

    document.addEventListener('keydown', e => {
      if (e.key === 'F' || e.key === 'f') fullToggle();
      else if (e.key === 'Escape' && document.body.classList.contains('present')) pBtn.click();
    });
    /* شاشة البداية الموحّدة: الاسم، الوصف، البطاقات، واختيار عدد الفرق.
       تُعيد دالّةً تقرأ العدد المختار عند الضغط على «ابدأ». */
    api.start = function (o) {
      stage.innerHTML = '';
      const s = el('div', 'start');
      s.innerHTML = (o.emblem ? `<div class="emblem2">${o.emblem}</div>` : '') +
        `<h1>${esc(o.title || cfg.title)}</h1><p class="sub">${esc(o.sub || '')}</p>
        <div class="meta">${(o.meta || []).map(([k, v]) => `<span class="chip">${esc(k)}: <b>${esc(v)}</b></span>`).join('')}</div>`;
      let n = o.teams ? o.teams[0] : 0;
      if (o.teams) {
        const opts = el('div', 'card');
        
        opts.innerHTML = `<div style="font-weight:800">عدد الفرق</div><div class="tc" style="display:flex;gap:8px"></div>`;
        const host = opts.querySelector('.tc');
        const pick = () => { host.innerHTML = ''; o.teams[1].forEach(v => {
          const b = el('button', 'btn sm' + (n === v ? ' p' : ''), AR(v));
          b.onclick = () => { n = v; SFX.tap(); pick(); }; host.appendChild(b); }); };
        pick(); s.appendChild(opts);
      }
      let lv = o.levels ? o.levels[0][0] : null;
      if (o.levels) {
        const lb = el('div', 'card');
        
        lb.innerHTML = `<div style="font-weight:700">مستوى التحدّي</div><div class="lvls"></div>`;
        const host = lb.querySelector('.lvls');
        const pick = () => { host.innerHTML = ''; o.levels.forEach(([k, t, d]) => {
          const b = el('button', 'btn' + (lv === k ? ' p' : ''), `${esc(t)}<small>${esc(d || '')}</small>`);
          b.onclick = () => { lv = k; SFX.tap(); pick(); }; host.appendChild(b); }); };
        pick(); s.appendChild(lb);
      }
      if (o.extra) s.appendChild(o.extra);
      const go = el('div', 'go');
      const b1 = el('button', 'btn p big', 'ابدأ');
      b1.onclick = () => { SFX.ok(); o.onGo(n, lv); };
      const b2 = el('button', 'btn big', G('تعليمات المعلّمة', 'تعليمات المعلّم'));
      b2.onclick = () => tp.open();
      go.append(b1, b2); s.appendChild(go);
      stage.appendChild(s);
    };
    api.confetti = confetti;
    /* عدٌّ تنازليّ يسبق كل كشف، وتعليقٌ أسفل المشهد. كلاهما يزول إن تبدّلت الشاشة */
    api.count = function (cb, from) {
      const v = stage.firstElementChild, c = el('div', 'count'); let n = from || 3; document.body.appendChild(c);
      const step = () => { if (stage.firstElementChild !== v) return c.remove(); if (!n) { c.remove(); return cb(); } c.innerHTML = '<b>' + AR(n) + '</b>'; SFX.play('tock', .6); n--; setTimeout(step, 850); };
      step();
    };
    api.cap = function (v, text) { let c = v.querySelector('.cap'); if (!c) { c = el('div', 'cap'); v.appendChild(c); } c.innerHTML = '<span>' + esc(text) + '</span>'; };
    /* لوحٌ صغير داخل العالم */
    api.panel = function (v, html, side) { const p = el('div', 'gp' + (side === false ? '' : ' side'), html); v.appendChild(p); return p; };
    api.game = function (title) { stage.innerHTML = ''; const v = el('div', ''); v.dataset.world = 'game'; v.appendChild(el('div', 'gtitle', esc(title || ''))); stage.appendChild(v); return v; };
    api.progress = (total, at) => `<div class="progress">${Array.from({ length: total }, (_, i) => `<i class="${i < at ? 'done' : i === at ? 'on' : ''}"></i>`).join('')}</div>`;
    /* مؤقّتٌ جاهز بحلقته — يُضاف إلى أي حاوية */
    api.ringTimer = function (host, secs, onEnd) {
      const ring = el('div', 'ring', '<i></i>');
      const box = el('div', 'timer'); box.appendChild(ring); host.appendChild(box);
      return Timer({ secs, ring, onEnd });
    };
    apiNow = api; Object.defineProperty(api, 'has3d', { get: () => has3d }); api.world = f => World3 ? f(World3) : waiting.push(f);
    /* لافتةٌ تتبع نقطةً في العالم */
    const pins = []; let pinOn = false;
    const place = () => { if (!pins.length) { pinOn = false; return; } if (World3) pins.forEach(p => { const [x, y] = World3.at(...p.at()); p.e.style.left = x + 'px'; p.e.style.top = y + 'px'; p.e.style.visibility = ''; }); requestAnimationFrame(place); };
    api.pin = (e, at) => { e.classList.add('pin'); e.style.visibility = World3 ? '' : 'hidden'; pins.push({ e, at }); if (!pinOn) { pinOn = true; requestAnimationFrame(place); } return e; };

    /* وضع الشاشة يُستنتج من أوّل عنصرٍ على المسرح، ثم نضبط المقاس حتى لا يُقصّ شيء */
    let view = null, pend = false, big = 1;
    function fit(fresh) {
      const v = stage.firstElementChild; if (!v) return;
      if (v.dataset.world) { const p = v.querySelector('.gp'); if (!p) return; if (fresh || innerWidth <= 900) p.style.zoom = ''; let z = +p.style.zoom || 1; for (let i = 0; i < 12 && p.scrollHeight > p.clientHeight + 2 && z > .55; i++) p.style.zoom = (z *= .94); return; }
      if (innerWidth <= 900 || innerWidth < innerHeight) { v.style.zoom = ''; return; }
      const cs = getComputedStyle(stage), H = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 8, h = () => v.getBoundingClientRect().height;
      const home = v.classList.contains('start') || v.classList.contains('reflect'), an = v.style.animation; v.style.animation = 'none';
      v.style.maxWidth = '';
      if (fresh) { v.style.zoom = 1; big = h() < H * .7 ? Math.min(1.22, H * .84 / h()) : 1; }
      let z = big; v.style.zoom = z;
      for (let i = 0; i < 7 && h() > H; i++) { z = Math.max(.5, z * Math.max(.72, Math.min(.97, Math.sqrt(H / h()) * .995))); v.style.zoom = z; if (!home) v.style.maxWidth = Math.min(1500, 1180 / Math.min(1, z)) + 'px'; }
      if (z < big) big = z; v.style.animation = an;
    }
    function sync() {
      pend = false; const v = stage.firstElementChild; if (!v) return; const fresh = v !== view; view = v; if (fresh) stage.scrollTop = 0;
      const m = v.classList.contains('start') ? 'home' : v.classList.contains('reflect') ? 'end' : v.dataset.world || 'play';
      if (m !== wantMode || !document.body.dataset.mode) { if (wantMode === 'home' && m !== 'home') SFX.play('whoosh', .4); wantMode = m; document.body.dataset.mode = m; if (World3) { World3.mode(m); if (m !== 'game') World3.onPick = null; } }
      for (let i = pins.length; i--;) if (!pins[i].e.isConnected) pins.splice(i, 1);
      if (m === 'home') { bottom.querySelectorAll('.round-tool').forEach(x => x.remove()); hud.classList.remove('has'); hud.lastElementChild.style.display = 'none'; }
      else if (teamsNow && !hud.classList.contains('has') && fresh) { if (stage.querySelector('.teams')) hud.classList.add('has'); }
      fit(fresh);
    }
    const later = () => { if (!pend) { pend = true; queueMicrotask(sync); } };
    new MutationObserver(L => { let el1 = false; for (const r of L) for (const n of r.addedNodes) { if (n.nodeType === 1 && !(n.classList.contains('em'))) { emojify(n); el1 = true; } else if (n.nodeType === 3 && n.parentElement) emojify(n); } if (el1 || L.some(r => r.target === stage)) later(); }).observe(document.body, { childList: true, subtree: true });
    addEventListener('resize', () => fit(true)); document.fonts && document.fonts.ready.then(() => fit(true));
    new ResizeObserver(() => fit(false)).observe(stage);
    loadWorld(scene);
    ensureExitFsBtn();
    wakeOn();
    return api;
  }

  global.Kit = { G, GEN, confetti, build, AR, esc, el, $, shuffle, Bag, SFX, say, Timer, Teams, valuesRow, TEAM_COLORS };
})(window);
