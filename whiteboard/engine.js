/* محرّك السبورة الذكية — نموذج أولي (المرحلة ١: أحداث مكتوبة مسبقاً، بلا ذكاء اصطناعي).
 *
 * الفكرة: لا تُرسل صورٌ ولا إحداثيات من الخارج؛ الدرس سلسلةُ أحداث بمعناها
 * (عنوان، سطر، معادلة، شريط كسور، جدول، كلام…) يحوّلها «المنسّق» هنا إلى علامات
 * (نص يُكتب، خط يُرسم، تعبئة، تظليل) لكلٍّ منها مدة، ثم تُرسم تدريجياً بقلمٍ يتحرك
 * وكاميرا تتبع الكتابة. الرياضيات تُكتب من اليمين لليسار بالأرقام العربية.
 */
(function () {
  'use strict';

  const W = 360;                       // عرض السبورة بوحدات العالم
  const MARGIN = 18;
  const FONT_HAND = '"WBDigits", "Playpen Sans Arabic", "Noto Naskh Arabic", serif';
  const FONT_TITLE = '"WBDigits", "Playpen Sans Arabic", "Noto Naskh Arabic", serif';
  const C = {
    ink: '#1d2b3a', blue: '#1f5fbf', red: '#c2362f', green: '#1f8a5b',
    shade: '#f6c344', shade2: '#7cc4f2', marker: 'rgba(255, 214, 64, .45)', grid: 'rgba(29,43,58,.13)',
  };
  const AR = (s) => String(s).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

  /* ───────── أدوات هندسية ───────── */
  const lenOf = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0), 0);
  function pointAt(pts, t) {             // نقطة على المسار عند نسبة t من طوله
    const L = lenOf(pts) * t; let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y);
      if (acc + d >= L) { const k = d ? (L - acc) / d : 0; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, i }; }
      acc += d;
    }
    const e = pts[pts.length - 1]; return { x: e.x, y: e.y, i: pts.length - 1 };
  }
  // اهتزاز خفيف يجعل الخط يبدو مرسوماً باليد (ثابت لكل خط)
  function wobble(pts, seed, amp = 0.9) {
    let s = seed;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280 - 0.5);
    const out = [];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(2, Math.round(d / 14));
      for (let k = i === 1 ? 0 : 1; k <= n; k++) {
        const t = k / n, j = k === 0 || k === n ? 0 : amp;
        out.push({ x: a.x + (b.x - a.x) * t + rnd() * j, y: a.y + (b.y - a.y) * t + rnd() * j });
      }
    }
    return out;
  }
  let seedN = 7;

  /* ───────── العلامات ───────── */
  class TextMark {                        // نص يُكتب من اليمين لليسار
    constructor(o) { Object.assign(this, { color: C.ink, size: 22, font: FONT_HAND, weight: 400, align: 'right' }, o); }
    measure(ctx) { ctx.font = `${this.weight} ${this.size}px ${this.font}`; this.w = ctx.measureText(this.text).width; return this.w; }
    get duration() { return Math.max(250, [...this.text].length * 55); }
    box() { const x0 = this.align === 'right' ? this.x - this.w : this.x - this.w / 2; return { x: x0, y: this.y - this.size, w: this.w, h: this.size * 1.35 }; }
    pen(t) { const b = this.box(); return { x: b.x + b.w * (1 - t), y: this.y - this.size * 0.25 }; }
    paint(ctx, t) {
      const b = this.box();
      ctx.save(); ctx.beginPath(); ctx.rect(b.x + b.w * (1 - t) - (t >= 1 ? 12 : 3), b.y - 10, b.w * t + 16, b.h + 20); ctx.clip();
      ctx.font = `${this.weight} ${this.size}px ${this.font}`; ctx.fillStyle = this.color; ctx.textBaseline = 'alphabetic';
      ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.fillText(this.text, b.x + b.w, this.y); ctx.restore();
    }
  }
  class StrokeMark {                      // خط يُرسم على طول مساره
    constructor(o) { Object.assign(this, { color: C.ink, width: 2.4, hand: true }, o); if (this.hand) this.pts = wobble(this.pts, seedN++, o.amp ?? 0.8); this.L = lenOf(this.pts); }
    get duration() { return Math.max(160, this.L * 2.2); }
    box() { const xs = this.pts.map((p) => p.x), ys = this.pts.map((p) => p.y); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; }
    pen(t) { return pointAt(this.pts, t); }
    paint(ctx, t) {
      const e = pointAt(this.pts, t);
      ctx.save(); ctx.strokeStyle = this.color; ctx.lineWidth = this.width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(this.pts[0].x, this.pts[0].y);
      for (let i = 1; i <= e.i && i < this.pts.length; i++) ctx.lineTo(this.pts[i].x, this.pts[i].y);
      ctx.lineTo(e.x, e.y); ctx.stroke(); ctx.restore();
    }
  }
  class FillMark {                        // تعبئة تُمسح من اليمين لليسار
    constructor(o) { Object.assign(this, o); }
    get duration() { return 260; }
    box() { return this.rect; }
    pen(t) { const r = this.rect; return { x: r.x + r.w * (1 - t), y: r.y + r.h / 2 }; }
    paint(ctx, t) { const r = this.rect; ctx.save(); ctx.fillStyle = this.color; ctx.fillRect(r.x + r.w * (1 - t), r.y, r.w * t, r.h); ctx.restore(); }
  }

  /* ───────── المنسّق: يحوّل الأحداث المعنوية إلى علامات بمواضعها ───────── */
  class Layout {
    constructor(ctx) { this.ctx = ctx; this.y = 40; }
    right() { return W - MARGIN; }
    text(str, o = {}) { const m = new TextMark({ text: AR(str), x: o.x ?? this.right(), y: o.y ?? this.y, ...o }); m.measure(this.ctx);
      if (o.fit) { const max = W - 2 * MARGIN; while (m.w > max && m.size > 14) { m.size -= 1; m.measure(this.ctx); } }
      return m; }

    title(str) {
      this.y += 34;
      const t = this.text(str, { size: 34, weight: 700, color: C.blue, font: FONT_TITLE, align: 'center', x: W / 2 });
      const b = t.box();
      const u = new StrokeMark({ pts: [{ x: b.x + b.w + 4, y: this.y + 12 }, { x: b.x - 4, y: this.y + 9 }], color: C.blue, width: 3, amp: 1.4 });
      this.y += 34; return [t, u];
    }
    line(str, o = {}) {
      const size = o.size ?? 22, max = W - 2 * MARGIN;
      let t = this.text(str, { ...o, size, y: 0 });
      if (t.w <= max) { this.y += size + 14; t.y = this.y; this.y += 4; return [t]; }
      // أطول من السطر: نصغّر قليلاً ثم نلفّ الكلمات على أسطر
      const sz = Math.max(18, size - 3), words = AR(str).split(' '), lines = [];
      let cur = '';
      for (const w of words) {
        const tryS = cur ? cur + ' ' + w : w;
        if (cur && this.text(tryS, { ...o, size: sz }).w > max) { lines.push(cur); cur = w; } else cur = tryS;
      }
      if (cur) lines.push(cur);
      return lines.map((ln) => { this.y += sz + 12; const m = this.text(ln, { ...o, size: sz, fit: true }); this.y += 2; return m; });
    }

    /* معادلة: رموز بترتيب القراءة، تُصفّ من اليمين لليسار.
       رمز = نص ('+', '=', '٣') أو كسر {n, d} أو {box:true} يحيط بما قبله */
    equation(tokens, o = {}) {
      const y0 = this.y;
      for (let size = o.size ?? 24; ; size -= 2) {
        this.y = y0;
        const r = this.equationAt(tokens, { ...o, size });
        if (r.minX >= MARGIN - 4 || size <= 14) return r.marks;
      }
    }
    equationAt(tokens, o) {
      const size = o.size, gap = Math.round(size * 0.37), marks = [];
      const hasFrac = tokens.some((k) => typeof k === 'object' && k.n !== undefined);
      this.y += hasFrac ? size * 2.1 : size + 14;
      const mid = this.y - size * 0.32;      // محور المعادلة (خط الكسر)
      let x = o.x ?? this.right();
      // أوّل رمز في الجزء المؤطَّر = ما بعد آخر «=» قبل الإطار (أو الرمز السابق للإطار مباشرة)
      const bi = tokens.findIndex((k) => k && k.box);
      let boxFrom = -1;
      if (bi > 0) { boxFrom = bi - 1; for (let j = bi - 1; j >= 0; j--) { if (typeof tokens[j] === 'string' && /^[=＝]$/.test(tokens[j].trim())) { boxFrom = j + 1; break; } if (j === 0) boxFrom = bi - 1; } }
      let last = null, seg = null;   // seg: ما بعد آخر «=» — الإطار يحيطه كلّه (مثل العدد الكسري ١ ٥/١٢)
      const grow = (r) => { seg = seg ? { x: Math.min(seg.x, r.x), y: Math.min(seg.y, r.y), x2: Math.max(seg.x2, r.x + r.w), y2: Math.max(seg.y2, r.y + r.h) } : { x: r.x, y: r.y, x2: r.x + r.w, y2: r.y + r.h }; };
      tokens.forEach((k, i) => {
        if (i === boxFrom) x -= 10;   // فسحة قبل الجزء المؤطَّر
        if (typeof k === 'object' && k.n !== undefined) {
          const color = k.color ?? o.color ?? C.ink;
          const n = this.text(k.n, { size, color, align: 'center', x: 0, y: mid - 6 });
          const d = this.text(k.d, { size, color, align: 'center', x: 0, y: mid + size + 2 });
          const w = Math.max(n.w, d.w) + 10, cx = x - w / 2;
          n.x = cx; d.x = cx;
          marks.push(n, new StrokeMark({ pts: [{ x: x - 1, y: mid }, { x: x - w + 1, y: mid }], color, width: 2.2, amp: 0.5 }), d);
          last = { x: x - w, y: mid - size - 8, w, h: size * 2 + 14 }; grow(last);
          x -= w + gap;
        } else if (typeof k === 'object' && k.box) {
          const p = 6, z = seg || { x: last.x, y: last.y, x2: last.x + last.w, y2: last.y + last.h };
          const r = { x: z.x - p, y: z.y - p, w: z.x2 - z.x + 2 * p, h: z.y2 - z.y + 2 * p };
          marks.push(new StrokeMark({ pts: [{ x: r.x + r.w, y: r.y }, { x: r.x, y: r.y }, { x: r.x, y: r.y + r.h }, { x: r.x + r.w, y: r.y + r.h }, { x: r.x + r.w, y: r.y }], color: C.red, width: 2.6, amp: 1.2 }));
        } else {
          const t = this.text(k, { size, color: o.color ?? C.ink, y: mid + size * 0.36, x });
          marks.push(t); last = { x: x - t.w, y: mid - size * 0.5, w: t.w, h: size };
          if (/^[=＝]$/.test(String(k).trim())) seg = null; else grow(last);
          x -= t.w + gap;
        }
      });
      this.y += hasFrac ? size * 1.15 : 6;
      return { marks, minX: x + gap };
    }

    /* شريط كسور: d أجزاء، أول n مظلّلة (من اليمين). o.extra: أجزاء بلون ثانٍ بعدها */
    fracBar(n, d, o = {}) {
      const w = o.w ?? 170, h = o.h ?? 26, x1 = o.x ?? this.right(), x0 = x1 - w;
      this.y += h + 16; const y = this.y - h, marks = [], cw = w / d;
      marks.push(new StrokeMark({ pts: [{ x: x1, y }, { x: x0, y }, { x: x0, y: y + h }, { x: x1, y: y + h }, { x: x1, y }], width: 2.2 }));
      for (let i = 1; i < d; i++) marks.push(new StrokeMark({ pts: [{ x: x1 - i * cw, y }, { x: x1 - i * cw, y: y + h }], width: 1.6, amp: 0.4 }));
      for (let i = 0; i < n; i++) marks.push(new FillMark({ rect: { x: x1 - (i + 1) * cw, y, w: cw, h }, color: C.shade }));
      for (let i = n; i < n + (o.extra ?? 0); i++) marks.push(new FillMark({ rect: { x: x1 - (i + 1) * cw, y, w: cw, h }, color: C.shade2 }));
      if (o.label) {
        const t = this.text(o.label, { size: 22, x: x0 - 10, y: y + h - 4, color: o.labelColor ?? C.ink });
        marks.push(t);
      }
      return marks;
    }

    /* جدول بسيط: صفوف من الخلايا، الصف الأول عنوان */
    table(rows, o = {}) {
      const rh = o.rh ?? 34, x1 = o.x ?? this.right(), cols = rows[0].length, marks = [];
      const need = Math.max(...rows.flatMap((row, r) => row.map((c) => this.text(c, { size: r ? 21 : 18, weight: r ? 400 : 700 }).w))) + 22;
      const cw = o.cw ?? Math.min((W - 2 * MARGIN) / cols, Math.max(64, need));
      const y0 = this.y + 14, x0 = x1 - cols * cw, y1 = y0 + rows.length * rh;
      marks.push(new StrokeMark({ pts: [{ x: x1, y: y0 }, { x: x0, y: y0 }, { x: x0, y: y1 }, { x: x1, y: y1 }, { x: x1, y: y0 }], width: 2 }));
      for (let r = 1; r < rows.length; r++) marks.push(new StrokeMark({ pts: [{ x: x1, y: y0 + r * rh }, { x: x0, y: y0 + r * rh }], width: 1.6, amp: 0.4 }));
      for (let c = 1; c < cols; c++) marks.push(new StrokeMark({ pts: [{ x: x1 - c * cw, y: y0 }, { x: x1 - c * cw, y: y1 }], width: 1.6, amp: 0.4 }));
      rows.forEach((row, r) => row.forEach((cell, c) => {
        marks.push(this.text(cell, { size: r ? 21 : 18, weight: r ? 400 : 700, color: r ? C.ink : C.blue, align: 'center', x: x1 - c * cw - cw / 2, y: y0 + r * rh + rh * 0.72 }));
      }));
      this.y = y1 + 6; return marks;
    }

    /* تظليل بقلم الفسفور فوق مستطيل */
    marker(rect) { return [new FillMark({ rect: { x: rect.x - 4, y: rect.y - 2, w: rect.w + 8, h: rect.h + 4 }, color: C.marker })]; }
    space(h) { this.y += h; return []; }
  }

  /* ───────── عنصر = مجموعة علامات تُرسم بالتتابع ───────── */
  class Item {
    constructor(marks) {
      this.marks = marks; this.t = 0;
      this.dur = marks.reduce((s, m) => s + m.duration + 60, 0);
      const bs = marks.map((m) => m.box());
      const x0 = Math.min(...bs.map((b) => b.x)), y0 = Math.min(...bs.map((b) => b.y));
      this.bounds = { x: x0, y: y0, w: Math.max(...bs.map((b) => b.x + b.w)) - x0, h: Math.max(...bs.map((b) => b.y + b.h)) - y0 };
    }
    get done() { return this.t >= this.dur; }
    progress() { let e = this.t; return this.marks.map((m) => { const p = Math.max(0, Math.min(1, e / m.duration)); e -= m.duration + 60; return p; }); }
    pen() { let e = this.t; for (const m of this.marks) { if (e < m.duration) return m.pen(Math.max(0, e / m.duration)); e -= m.duration + 60; } const l = this.marks[this.marks.length - 1]; return l.pen(1); }
    paint(ctx) {
      const pr = this.progress();
      this.marks.forEach((m, i) => m instanceof FillMark && pr[i] > 0 && m.paint(ctx, pr[i]));
      this.marks.forEach((m, i) => !(m instanceof FillMark) && pr[i] > 0 && m.paint(ctx, pr[i]));
    }
  }

  /* ───────── الكاميرا ───────── */
  class Camera {
    constructor() { this.cx = W / 2; this.cy = 200; this.zoom = 0.35; }
    fitZoom(vw) { return Math.min(vw / (W + 16), 2.2); }
    follow(focus, vw, vh, dt) {
      const z = this.fitZoom(vw);
      const ty = Math.max(vh / 2 / z, focus.y + focus.h - (vh / z) * 0.62 + vh / 2 / z);
      const k = 1 - Math.exp(-dt / 1000 * 2.6);
      this.zoom += (z - this.zoom) * k; this.cx += (W / 2 - this.cx) * k; this.cy += (ty - this.cy) * k;
    }
  }

  /* ───────── اللاعب: يشغّل الأحداث بالتتابع ويزامن الكلام ───────── */
  class Board {
    constructor(canvas, ui) {
      this.cv = canvas; this.ctx = canvas.getContext('2d'); this.ui = ui;
      this.cam = new Camera(); this.items = []; this.queue = []; this.cur = null; this.wait = 0;
      this.speed = 1; this.paused = false; this.muted = false; this.focus = { x: 0, y: 0, w: W, h: 60 };
      this.layout = new Layout(this.ctx); this.last = 0;
      addEventListener('resize', () => this.resize()); this.resize();
      requestAnimationFrame((t) => this.frame(t));
    }
    resize() {
      const r = this.cv.getBoundingClientRect(), dpr = devicePixelRatio || 1;
      this.vw = r.width; this.vh = r.height; this.cv.width = r.width * dpr; this.cv.height = r.height * dpr; this.dpr = dpr;
    }
    reset() {
      this.items = []; this.cur = null; this.wait = 0; this.layout = new Layout(this.ctx); this.cam = new Camera(); this.readLeft = 0; this.finished = false;
      this.queue = []; this.live = false; this.stopAudio(); this.ui.onSay?.(''); window.speechSynthesis?.cancel?.();
    }
    load(lesson) {           // lesson(L) يعيد مصفوفة أحداث
      this.reset(); this.queue = lesson(this.layout);
    }
    /* وضع البثّ: تصل الخطوات تباعاً من الخادم، والسبورة تنتظر التالية بدل أن تنتهي */
    begin() { this.reset(); this.live = true; }
    push(ev) { this.queue.push(ev); }
    end() { this.live = false; }
    /* خطوة من Claude ({say, do, ...}) ← حدث سبورة {say, draw} مصفوف في مكانه */
    stepEvent(st) {
      const L = this.layout, col = (c) => C[{ red: 'red', green: 'green', blue: 'blue' }[c]] ?? undefined;
      const frac = (k) => (k && typeof k === 'object' && !k.box ? { ...k, color: col(k.color) } : k);
      let draw = [];
      try {
        switch (st.do) {
          case 'title': draw = L.title(st.text); break;
          case 'line': draw = L.line(st.text, { color: col(st.color) ?? C.ink }); break;
          case 'eq': draw = L.equation(st.t.map(frac), { color: col(st.color) }); break;
          case 'bar': draw = [...L.space(6), ...L.fracBar(st.n, st.d, { extra: st.extra, label: st.label, w: st.d > 6 ? 240 : 170 })]; break;
          case 'table': draw = L.table(st.rows); break;
        }
      } catch (e) { console.warn('خطوة لم تُرسم', st, e); draw = []; }
      return { say: st.say, draw, audio: st.audio };
    }
    stopAudio() { if (this.audio) { this.audio.onended = this.audio.onerror = null; this.audio.pause(); this.audio = null; } this.speaking = false; }
    say(text, audio) {
      this.ui.onSay?.(AR(text));
      this.readLeft = 900 + [...text].length * 55;   // وقت قراءة التعليق قبل الخطوة التالية
      this.stopAudio(); window.speechSynthesis?.cancel?.();
      if (this.muted) return;
      if (audio) {             // صوت مولَّد (وعدٌ برابط mp3)، وإن تعذّر فصوت الجهاز
        this.speaking = true;
        const token = (this.sayToken = (this.sayToken || 0) + 1);
        const giveUp = setTimeout(() => { if (this.sayToken === token) this.speaking = false; }, 30000);
        Promise.resolve(audio).then((url) => {
          if (this.sayToken !== token) return;
          if (!url) { this.speaking = false; clearTimeout(giveUp); return this.deviceSpeak(text); }
          const a = (this.audio = new Audio(url)); a.playbackRate = this.speed;
          a.onended = a.onerror = () => { if (this.sayToken === token) { this.speaking = false; clearTimeout(giveUp); } };
          a.play().catch(() => { this.speaking = false; clearTimeout(giveUp); });
        });
        return;
      }
      this.deviceSpeak(text);
    }
    deviceSpeak(text) {
      if (this.muted || !('speechSynthesis' in window)) return;
      const u = new SpeechSynthesisUtterance(text); u.lang = 'ar-SA'; u.rate = 0.95 * this.speed;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    }
    say(text) {
      this.ui.onSay?.(AR(text));
      this.readLeft = 900 + [...text].length * 55;   // وقت قراءة التعليق قبل الخطوة التالية
      if (this.muted || !('speechSynthesis' in window)) return;
      const u = new SpeechSynthesisUtterance(text); u.lang = 'ar-SA'; u.rate = 0.95 * this.speed;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    }
    next() {
      const ev = this.queue.shift();
      if (!ev) { if (!this.live && !this.finished) { this.finished = true; this.ui.onDone?.(); } return; }
      if (ev.say) this.say(ev.say, ev.audio);
      if (ev.wait) this.wait = ev.wait;
      if (ev.draw && ev.draw.length) { this.cur = new Item(ev.draw); this.items.push(this.cur); this.focus = this.cur.bounds; }
    }
    frame(t) {
      t = performance.now(); const dt = Math.min(64, t - (this.last || t)); this.last = t;
      if (!this.paused) {
        const step = dt * this.speed;
        if (this.readLeft > 0) this.readLeft -= step;
        if (this.cur && !this.cur.done) this.cur.t += step;
        else if (this.wait > 0) this.wait -= step;
        else if (this.readLeft > 0 || (!this.muted && (this.speaking || window.speechSynthesis?.speaking))) { /* ننتظر انتهاء الكلام */ }
        else this.next();
        this.cam.follow(this.focus, this.vw, this.vh, dt);
      }
      this.paint();
      requestAnimationFrame((tt) => this.frame(tt));
    }
    paint() {
      const { ctx, cam, vw, vh, dpr } = this;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, vw, vh);
      ctx.translate(vw / 2, vh / 2); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.cx, -cam.cy);
      // شبكة نقاط في مساحة العالم
      const x0 = cam.cx - vw / 2 / cam.zoom, x1 = cam.cx + vw / 2 / cam.zoom, y0 = cam.cy - vh / 2 / cam.zoom, y1 = cam.cy + vh / 2 / cam.zoom, g = 18;
      ctx.fillStyle = C.grid;
      for (let x = Math.floor(x0 / g) * g; x < x1; x += g) for (let y = Math.floor(y0 / g) * g; y < y1; y += g) ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
      this.items.forEach((it) => it.paint(ctx));
      if (this.cur && !this.cur.done) this.drawPen(ctx, this.cur.pen());
    }
    drawPen(ctx, p) {          // قلم طباشير بسيط من تصميمنا
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(-0.6);
      ctx.fillStyle = '#0f766e'; ctx.fillRect(2, -40, 10, 30);
      ctx.fillStyle = '#f4d7a1'; ctx.beginPath(); ctx.moveTo(2, -10); ctx.lineTo(12, -10); ctx.lineTo(7, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1d2b3a'; ctx.beginPath(); ctx.arc(7, -1.5, 1.8, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8a0a0'; ctx.fillRect(2, -46, 10, 6);
      ctx.restore();
    }
  }

  window.Whiteboard = { Board, Layout, AR, C };
})();
