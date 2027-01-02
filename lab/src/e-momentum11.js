// فيزياء الصف الحادي عشر، الوحدة الخامسة: كمّية التحرّك. الأرقام من كتاب الطالب ص ٢٠ إلى ٢٨ (المثال ١: ٠٫٨٠ كغ و٣٫٠ م/ث)
import { T, M, ar, small, clamp, v3, std, mesh, box, cyl, fit } from './stage.js';
import { inv, arrow, wire, board, plate } from './kit.js';
const unit = 'الفيزياء، الصف الحادي عشر', KG = .8, VM = 4, tall = small && innerWidth < innerHeight;
const f1 = v => ar((Math.abs(v) < .05 ? 0 : v).toFixed(1)), f2 = v => ar((Math.abs(v) < .005 ? 0 : v).toFixed(2));
const fs = v => ar(+v.toFixed(2) || 0);
const still = R => (R.uA === 0) !== (R.uB === 0), same = R => R.mA === R.mB;

/* العربة: خشب وعجلات صفراء كما في صورة الكتاب */
export const cart = (G, n, col) => { const TL = 1.9, HB = TL / 2, Y = .2, pine = std(0xd9a45f, .55), yel = std(0xf2cf2a, .35), g = new T.Group(); G.add(g); mesh(box(TL, .34, .98, .05), pine, g, 0, .44); mesh(box(.26, .4, .98, .04), pine, g, HB - .13, .78);
      g.wh = []; [-1, 1].forEach(x => [-1, 1].forEach(z => { const w = new T.Group(); w.position.set(x * .6, .24, z * .54); g.add(w); mesh(cyl(.24, .24, .13, 36), yel, w).rotation.x = Math.PI / 2; mesh(cyl(.07, .07, .15, 16), M.steel, w).rotation.x = Math.PI / 2; mesh(box(.05, .32, .142, .01), std(0xc9a915, .5), w); g.wh.push(w); }));
      [1, -1].forEach(z => { const p = plate(g, n, .56, .32, 0, .45, z * .496, 215, col, '#1b1206'); if (z < 0) p.rotation.y = Math.PI; });
      mesh(box(TL + .5, 1.7, 1.5, .05), inv(), g, 0, .75, 0, false); g.n = n; g.position.y = Y - .08; return g; };

export const collide11 = { world: 'lab', unit, bright: true, name: 'تصادم العربات', lesson: 'التصادمات وكمّية التحرّك (٥-١ إلى ٥-٣)', hint: 'اسحب العربة A إلى الخلف حتى يشتدّ المطاط، ثم اضغط الزرّ الأحمر',
  view: a => a < 1 ? fit(a, 10, 13.6, v3(0, .72, 1), v3(0, 1.75, .4)) : fit(a, 16.4, 9.8, v3(0, .55, 1), v3(0, 1.85, .3)),
  missions: [
    { t: 'اسحب A حتى ٣ م/ث وأطلقها على B الساكنة', ok: S => { const R = S.X.R; return !!R && !R.st && same(R) && still(R); }, yes: 'توقّفت العربة المتحرّكة وانتقلت كمّية تحرّكها كلها إلى الأخرى' },
    { t: 'بدّل الزنبرك بالشريط اللاصق وأعد التصادم نفسه', ok: S => { const R = S.X.R; return !!R && R.st && same(R) && still(R); }, yes: 'التصقتا وسارتا معاً بنصف السرعة' },
    { t: 'ضع ثقلاً على B فتصبح ضعف A، وصادمهما ملتصقتين بسرعة ٣ م/ث', ok: S => { const R = S.X.R; return !!R && R.st && R.mB === 2 * R.mA && R.uA === 3 && R.uB === 0; }, yes: 'السرعة المشتركة ١ م/ث، وكمّية التحرّك ٢٫٤ قبل التصادم وبعده' },
    { t: 'اجعل العربتين تتحرّكان ثم تتوقّفان تماماً لحظة التصادم', ok: S => { const R = S.X.R; return !!R && R.st && R.uA > 0 && R.uB < 0 && Math.abs(R.p) < 1e-6; }, yes: 'كمّيتا التحرّك متساويتان ومتعاكستان، فمجموعهما صفر' },
    { t: 'دوّن تصادماً بالزنبرك وآخر باللاصق، وقارن طاقة الحركة', ok: S => S.X.nt.has(0) && S.X.nt.has(1), yes: 'كمّية التحرّك محفوظة دائماً، وطاقة الحركة في التصادم المرن فقط' }],
  build(S) {
    const G = S.root, X = { nt: new Set(), R: null }, TL = 1.9, HB = TL / 2, U = tall ? 1 : 1.6, XB = tall ? 3.3 : 5.2, ST = tall ? 1.15 : 1.6, HL = XB + ST + .25, Y = .2, SP = .5, PD = .13;
    /* المدرج وحاملا المطاط */
    mesh(box(HL * 2, .12, 1.7, .04), std(0xb58a58, .7), G, 0, .06);
    [-1, 1].forEach(k => { mesh(box(HL * 2, .16, .07, .02), std(0x23282c, .45, .4), G, 0, .16, k * .82); [-1, 1].forEach(q => { mesh(cyl(.07, .09, .85, 20), M.steel, G, k * XB, .5, q * .98); mesh(new T.SphereGeometry(.11, 20, 14), std(0xc23b2e, .4), G, k * XB, .93, q * .98); }); });
    for (let x = -Math.floor(XB); x <= XB; x++) mesh(box(.025, .01, x % 2 ? .2 : .34, .002), M.black, G, x, .123, .62, false);
    const band = [0, 1].map(() => wire(S, 0x2fae9d, .042));
    const A = cart(G, 'A', '#ffc864'), B = cart(G, 'B', '#86f0d3'); B.rotation.y = Math.PI;
    const turns = 6, hx = Array.from({ length: 145 }, (_, i) => { const u = i / 144; return v3(u, Math.sin(u * turns * 6.2832) * .13, Math.cos(u * turns * 6.2832) * .13); }), spr = new T.Group(); spr.position.set(HB, .62, 0); A.add(spr); const coil = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(hx), 260, .024, 6), M.steel, spr), cap = mesh(cyl(.2, .2, .05, 28), std(0xc23b2e, .4), spr); cap.rotation.z = Math.PI / 2;
    const pads = [A, B].map(c => { const g = new T.Group(); g.position.set(HB, .62, 0); c.add(g); mesh(box(.03, .56, .86, .01), M.steel, g, .015); mesh(box(PD - .03, .42, .6, .03), std(0xf5f3ec, .95), g, .03 + (PD - .03) / 2); return g; });
    /* الأثقال */
    const wt = [0, 1, 2].map(i => { const g = new T.Group(); G.add(g); const b = mesh(cyl(.3, .4, .58, 4), std(0x8b98a3, .35, .75), g, 0, .29); b.rotation.y = Math.PI / 4; mesh(cyl(.05, .05, .1, 14), M.steel, g, 0, .62); mesh(new T.TorusGeometry(.1, .03, 10, 28), M.steel, g, 0, .74); [1, -1].forEach(z => { const p = plate(g, '٠٫٨٠', .42, .22, 0, .25, z * .262, 190, '#e9edf0', '#10181d'); p.rotation.order = 'YXZ'; p.rotation.set(-.12, z < 0 ? Math.PI : 0, 0); }); g.hit = mesh(box(.8, .95, .8, .05), inv(), g, 0, .45, 0, false);
      g.home = tall ? v3(-3.4 + i * 1.2, 0, 3) : v3(-5 + i * 1.15, 0, 2.25); g.on = null; return g; });
    /* زرّ الإطلاق */
    const rb = new T.Group(); rb.position.set(tall ? 2.6 : 3.6, 0, tall ? 3.2 : 2.25); G.add(rb); mesh(cyl(.72, .8, .24, 48), M.black, rb, 0, .12); mesh(new T.TorusGeometry(.6, .05, 12, 48), M.brass, rb, 0, .25).rotation.x = Math.PI / 2; const dm = mesh(new T.SphereGeometry(.56, 40, 20, 0, 6.2832, 0, Math.PI / 2), std(0xd8322a, .3, 0, { emissive: 0xd8322a, emissiveIntensity: .25 }), rb, 0, .24); dm.scale.y = .55; mesh(cyl(.95, .95, 1, 12), inv(), rb, 0, .4, 0, false);
    const arA = arrow(S, 0xffc864, .07), arB = arrow(S, 0x86f0d3, .07), lA = S.label('a big'), lB = S.label('b big'), mAl = S.label('dim'), mBl = S.label('dim'), lr = S.label('dim'), lw = S.label('dim'); if (small && !tall) lr.e.hidden = lw.e.hidden = true;
    const bd = board(G, tall ? 8.2 : 7, tall ? 5.4 : 3.3, 0, tall ? 4.1 : 2.95, tall ? -2.6 : -2.6, tall ? 740 : 900);

    /* الحالة: xA وxB مركزا العربتين، والسرعة موجبة نحو اليمين */
    const HA = -(XB - HB), HBx = tall ? 1 : .8, stick = () => S.st.k === 'tape', D0 = () => TL + (stick() ? PD * 2 : SP + .025), mass = n => KG * (1 + wt.filter(w => w.on === n).length);
    let xA, xB, vA = 0, vB = 0, ph = 'set', tc = 0, u0, xc, Vc, pre, aft = 0, hold = null;
    const sA = () => clamp(-xA + HB - XB, 0, ST), sB = () => clamp(xB + HB - XB, 0, ST), cock = s => Math.round(s / ST * VM * 2) / 2, uA = () => cock(sA()), uB = () => cock(sB());
    const back = () => { if (ph === 'set') return; ph = 'set'; if (pre) { xA = pre.xA; xB = pre.xB; } vA = vB = 0; };
    const knock = st => { try { const Q = S.ac ||= new (window.AudioContext || window.webkitAudioContext)(), t = Q.currentTime; [[st ? 150 : 420, .16, st ? .16 : .3], [st ? 90 : 1260, .06, st ? .1 : .5]].forEach(([f, v, d]) => { const o = Q.createOscillator(), g = Q.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .7, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(Q.destination); o.start(t); o.stop(t + d + .02); }); } catch { } };
    const fire = () => { if (ph === 'go' || ph === 'hit') return; if (ph === 'done') { back(); return; } if (!uA() && !uB()) { S.flash('اسحب إحدى العربتين إلى الخلف حتى يشتدّ المطاط أولاً.'); return; } pre = { xA, xB, uA: uA(), uB: -uB(), sA: sA(), sB: sB() }; ph = 'go'; hold = null; };
    /* السحب باليد */
    const drag = (c, set) => S.grab(c, { start: () => { if (ph === 'go' || ph === 'hit') { hold = null; return; } back(); hold = c; }, move: p => { if (hold === c && ph === 'set') set(p.x); }, up: () => { if (hold !== c) return; hold = null; if (ph !== 'set') return; if (c === A && sA() > 0) xA = HA - uA() / VM * ST; if (c === B && sB() > 0) xB = -HA + uB() / VM * ST; }, key: dx => { if (c !== A || ph !== 'set' || !dx) return; xA = HA - clamp(uA() - dx * .5, 0, VM) / VM * ST; } });
    drag(A, x => { xA = clamp(x, HA - ST, tall ? -1.6 : -2.2); }); drag(B, x => { xB = clamp(x, tall ? 1 : .6, -HA + ST); });
    wt.forEach(w => w.gr = S.grab(w, { pri: .6, start: () => { if (ph === 'go' || ph === 'hit') return; back(); w.on = null; w.held = 1; }, move: p => { if (w.held) w.position.set(clamp(p.x, -HL, HL), 1.25, clamp(p.z, -1.2, 4)); }, up: () => { if (!w.held) return; w.held = 0; const c = [A, B].map(c => [S.gap(w.position, c.position.clone().setY(1)), c]).sort((a, b) => a[0] - b[0])[0]; if (c[0] < 1.5) { if (wt.filter(q => q.on === c[1].n).length < 2) w.on = c[1].n; else S.flash('العربة تحمل ثقلين فقط.'); } } }));
    let pr = 0; S.grab(rb, { pri: 1, start: () => { pr = 1; fire(); }, raw: () => { }, up: () => { pr = 0; } });
    S.chips('مقدّمة العربتين', [['spring', 'زنبرك'], ['tape', 'شريط لاصق']], 'k', () => { if (ph !== 'set') { pre ? back() : 0; ph = 'set'; } });
    const fb = S.button('أطلق', fire); S.ui.push(() => { fb.textContent = ph === 'done' ? 'أعد العربتين' : 'أطلق'; });
    S.book(['التصادم', 'كمّية التحرّك', 'طاقة الحركة'], () => { const R = X.R; if (!R || ph !== 'done') return S.flash('أطلق العربتين وانتظر التصادم أولاً.'), null; X.nt.add(R.st ? 1 : 0); return [R.st ? 'لاصق' : 'زنبرك', fs(R.p) + ' ← ' + fs(R.p2), fs(R.e) + ' ← ' + fs(R.e2)]; }, 'كمّية التحرّك لا تتغيّر في الحالتين، وطاقة الحركة تنقص مع اللاصق', 3, 3);
    /* لوحة الموازين: السهم الموجب نحو اليمين كما في الكتاب */
    let key = ''; const draw = (pA, pB, e, g) => { const q = [pA, pB, e, g ? g.p : '', g ? g.e : ''].map(v => v === '' ? v : v.toFixed(3)).join(); if (q === key) return; key = q; bd.draw((k, w, h) => { const cx = w * .47, R = w * (tall ? .24 : .3), mx = Math.max(3.2, ...[pA, pB, pA + pB, g?.pA || 0, g?.pB || 0].map(Math.abs)) * 1.05, r0 = h * .235, dh = h * .165, bh = h * .105; k.direction = 'rtl'; k.textAlign = 'center'; k.fillStyle = '#fff'; k.font = '700 34px "Readex Pro"'; k.fillText('كمّية التحرّك (كغ·م/ث)', cx, h * .115);
        k.strokeStyle = 'rgba(255,255,255,.45)'; k.lineWidth = 2; k.beginPath(); k.moveTo(cx, h * .155); k.lineTo(cx, r0 + dh * 2.55); k.stroke();
        [['العربة A', pA, '#ffc864', g?.pA], ['العربة B', pB, '#86f0d3', g?.pB], ['المجموع', pA + pB, '#ffffff', g?.p]].forEach(([t, v, c, b], i) => { const y = r0 + i * dh; k.fillStyle = c; k.font = '700 30px "Readex Pro"'; k.textAlign = 'right'; k.fillText(t, w - 22, y + 10); const L = v / mx * R; k.fillRect(Math.min(cx, cx + L), y - bh / 2, Math.max(3, Math.abs(L)), bh); if (b !== undefined && Math.abs(b) > .004) { const l = b / mx * R; k.strokeStyle = 'rgba(255,255,255,.75)'; k.setLineDash([9, 7]); k.lineWidth = 3; k.strokeRect(Math.min(cx, cx + l), y - bh / 2 - 4, Math.abs(l), bh + 8); k.setLineDash([]); } k.textAlign = 'left'; k.direction = 'ltr'; k.fillStyle = c; k.fillText(f2(v), 22, y + 10); k.direction = 'rtl'; });
        const y = h * .845, x0 = cx - R, W = R * 2, em = Math.max(g ? g.e : e, .01); k.fillStyle = 'rgba(255,255,255,.18)'; k.fillRect(0, h * .69, w, 2); k.textAlign = 'right'; k.font = '700 30px "Readex Pro"'; k.fillStyle = '#ff9d6b'; k.fillText('طاقة الحركة', w - 22, y + 4); k.font = '500 23px "Readex Pro"'; k.fillText('(جول)', w - 22, y + 36); k.fillStyle = 'rgba(255,157,107,.2)'; k.fillRect(x0, y - bh / 2, W - 14, bh); k.fillStyle = '#ff9d6b'; k.fillRect(x0, y - bh / 2, (W - 14) * clamp(e / em, 0, 1), bh); k.textAlign = 'left'; k.direction = 'ltr'; k.font = '700 30px "Readex Pro"'; k.fillText(f2(e), 22, y + 10); if (g) { k.direction = 'rtl'; k.textAlign = 'center'; k.fillStyle = '#cfe3e2'; k.font = '500 23px "Readex Pro"'; k.fillText('الإطار المتقطّع: قبل التصادم', cx, h * .965); } }); };

    const ease = (s, s0) => s0 > 0 ? Math.sqrt(Math.max(.03, 1 - (s / s0) ** 2)) : 1;
    const step = dt => {
      const mA = mass('A'), mB = mass('B'), Mt = mA + mB;
      if (ph === 'go') { vA = pre.uA * (sA() > 0 ? ease(sA(), pre.sA) : 1); vB = pre.uB * (sB() > 0 ? ease(sB(), pre.sB) : 1); xA += vA * U * dt; xB += vB * U * dt; const d = D0(); if (xB - xA <= d) { vA = pre.uA; vB = pre.uB; const o = d - (xB - xA), r = vA - vB; xA -= o * vA / r; xB -= o * vB / r; u0 = r; Vc = (mA * vA + mB * vB) / Mt; xc = (mA * xA + mB * xB) / Mt; tc = 0; ph = 'hit'; knock(stick()); } }
      else if (ph === 'hit') { // الزنبرك: السرعة النسبية جيبية حتى تنعكس؛ اللاصق: تتلاشى إلى الصفر
        const s = stick(), Tc = s ? .1 / (VM * U) : .38 * Math.PI / (2 * VM * U), show = s ? .7 : 1.15, a = tc; tc = Math.min(1, tc + dt / show); xc += Vc * U * (tc - a) * Tc; const r = s ? u0 * (1 - tc) : u0 * Math.cos(Math.PI * tc), d = D0() - U * u0 * Tc * (s ? tc - tc * tc / 2 : Math.sin(Math.PI * tc) / Math.PI); vA = Vc + mB / Mt * r; vB = Vc - mA / Mt * r; xA = xc - mB / Mt * d; xB = xc + mA / Mt * d;
        if (tc >= 1) { const E = (a, b) => (mA * a * a + mB * b * b) / 2; X.R = { st: s, mA, mB, uA: pre.uA, uB: pre.uB, vA, vB, p: mA * pre.uA + mB * pre.uB, p2: mA * vA + mB * vB, e: E(pre.uA, pre.uB), e2: E(vA, vB) }; ph = 'out'; aft = 0; X.gA = vA; X.gB = vB; X.dd = xB - xA; } }
      else if (ph === 'out' || ph === 'done') { aft += dt; const br = Math.exp(-7 * dt); if (sB() > 0 && X.gB > 0) { X.gB *= br; if (stick()) X.gA = X.gB; } if (sA() > 0 && X.gA < 0) { X.gA *= br; if (stick()) X.gB = X.gA; } xA += X.gA * U * dt; xB += X.gB * U * dt; if (stick()) xB = xA + X.dd; else if (xB - xA < X.dd) { xA = xB - X.dd; X.gA = Math.min(X.gA, X.gB); } if (ph === 'out' && aft > .9) { ph = 'done'; S.update(); } }
    };
    const O = v3(0, 0, 0), RT = v3(1, 0, 0), LT = v3(-1, 0, 0);
    return Object.assign(X, { phase: () => ph, uA, uB,
      init: () => ({ k: 'spring' }), reset() { ph = 'set'; pre = null; X.R = null; X.nt.clear(); xA = HA; xB = HBx; vA = vB = 0; hold = null; wt.forEach(w => { w.on = null; w.held = 0; w.position.copy(w.home); }); },
      phase: () => ph, pos: () => [xA, xB], vel: () => [vA, vB], carts: [A, B], weights: wt, red: rb,
      update() { const s = stick(); spr.visible = !s; pads.forEach(p => { p.visible = s; }); if (ph === 'set') X.R = null; },
      tick(dt) {
        step(dt); const px = [A.position.x, B.position.x], q = ph === 'set' && !hold ? Math.min(1, dt * 10) : 1; A.position.x += (xA - A.position.x) * q; B.position.x += (xB - B.position.x) * q; [A, B].forEach((c, i) => { const r = (c.position.x - px[i]) / .24 * (i ? -1 : 1); c.wh.forEach(w => { w.rotation.z -= r; }); });
        // الزنبرك ينضغط بقدر ما اقتربت العربتان
        const len = ph === 'hit' && !stick() ? clamp(xB - xA - TL - .025, .06, SP) : SP; coil.scale.x = len; cap.position.x = len;
        band.forEach((b, i) => { const k = i ? 1 : -1, c = i ? B : A, e = k * c.position.x + HB - XB, x = k * (XB + Math.max(0, e)), z = e > 0 ? .5 : .98; b.set(e > .01 ? [v3(k * XB, .62, .98), v3(x, .62, z * .9), v3(x, .62, 0), v3(x, .62, -z * .9), v3(k * XB, .62, -.98)] : [v3(k * XB, .62, .98), v3(k * XB, .62, 0), v3(k * XB, .62, -.98)], 34); });
        ['A', 'B'].forEach(n => wt.filter(w => w.on === n).forEach((w, i) => { const c = n === 'A' ? A : B, f = n === 'A' ? 1 : -1, p = v3(c.position.x + f * (.32 - i * .82), Y - .08 + .61, 0); ph === 'set' && !hold ? w.position.lerp(p, Math.min(1, dt * 12)) : w.position.copy(p); })); wt.forEach(w => { if (!w.on && !w.held) w.position.lerp(w.home, Math.min(1, dt * 9)); });
        wt.forEach(w => { w.gr.pri = w.on ? 0 : .6; w.hit.scale.setScalar(w.on ? .7 : 1); }); dm.position.y = .24 - pr * .1; const set = ph === 'set', a = set ? uA() : vA, b = set ? -uB() : vB, mA = mass('A'), mB = mass('B'), ty = tall ? 1.95 : 1.8, AL = (c, v, m, l, n) => { const o = O.clone().set(c.position.x - Math.sign(v) * Math.abs(v) * .22, ty, 0); m.set(o, v < 0 ? LT : RT, Math.abs(v) < .05 ? 0 : .25 + Math.abs(v) * .36); l.set(v3(c.position.x, ty + .42, 0), Math.abs(v) < .05 ? (ph === 'done' || ph === 'out' ? 'توقّفت' : 'ساكنة') : f1(Math.abs(v)) + ' م/ث'); };
        AL(A, a, arA, lA); AL(B, b, arB, lB); mAl.set(v3(A.position.x, .1, 1.35), f2(mA) + ' كغ'); mBl.set(v3(B.position.x, .1, 1.35), f2(mB) + ' كغ');
        const near = Math.abs(A.position.x - B.position.x) < 2.2; lA.p.x -= near ? .25 : 0; lB.p.x += near ? .25 : 0;
        lr.set(rb.position.clone().add(v3(0, 0, tall ? 1.15 : .98)), ph === 'done' ? 'أعد العربتين' : 'أطلق'); lw.set(wt[1].home.clone().add(v3(0, 0, .8)), 'أثقال، كلٌّ منها ٠٫٨٠ كغ');
        const g = ph === 'set' || ph === 'go' ? null : { pA: mA * pre.uA, pB: mB * pre.uB, p: mA * pre.uA + mB * pre.uB, e: (mA * pre.uA ** 2 + mB * pre.uB ** 2) / 2 }; draw(mA * a, mB * b, (mA * a * a + mB * b * b) / 2, g);
        S.shadow(); },
      say: () => { const R = X.R; if (ph === 'set') return uA() || uB() ? 'المطاط مشدود. اضغط الزرّ الأحمر لتنطلق.' : 'العربتان ساكنتان. اسحب إحداهما إلى الخلف على المطاط.'; if (!R) return ph === 'hit' ? 'تصوير بطيء لحظة التصادم. راقب شريط المجموع.' : 'انطلقت.'; const m = 'المجموع قبل التصادم وبعده ' + fs(R.p2) + ' كغ·م/ث. '; return m + (R.st ? 'ونقصت طاقة الحركة ' + fs(R.e - R.e2) + ' جول.' : 'وعادت طاقة الحركة ' + fs(R.e2) + ' جول كما كانت.'); }
    });
  }
};
