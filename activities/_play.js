/* واجهة اللعب داخل المشهد، مشتركةٌ بين الأنشطة: لوحٌ وأزرارٌ واختيارات الفرق. تُحمَّل بعد _kit.js */
(function () {
  const css = document.createElement('style'); css.textContent = `
body[data-mode=game] .gtitle span{display:inline-block;background:rgba(8,14,46,.86);color:#fff;border-radius:99px;padding:.22em 1em .1em;text-shadow:none}
body[data-mode=game] .gtitle:empty,body[data-mode=game] .top .nm{display:none}
.cap~.gbar{order:10;margin-top:0}.gp{position:relative;z-index:6}
.pk{display:grid;gap:8px;width:100%}.pk .o{display:flex;align-items:center;gap:10px;background:var(--paper);border:2px solid transparent;border-radius:16px;padding:8px 12px;text-align:start}
.pk .o>span{flex:1;font-weight:700;font-size:clamp(17px,1.45vw,21px);line-height:1.4}.pk .o small{display:block;font-weight:500;font-size:.82em;opacity:.78}
.pk .c{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.pk .c button{appearance:none;cursor:pointer;width:50px;height:50px;border-radius:50%;border:3px solid var(--tc);background:#fff;color:var(--tc);font:700 22px/1 var(--f)}
.pk .c button.on{background:var(--tc);color:#fff;transform:scale(1.06)}.pk .c button:disabled{opacity:.22;cursor:default}
.pk .o.good{border-color:var(--ok);background:#eaf8ef}.pk .o.dim{opacity:.55}
.pk.n5 .c{flex-wrap:nowrap;gap:4px}.pk.n5 .c button{width:42px;height:42px;font-size:19px}.pk.n5 .o{padding:6px 10px}
.why{display:grid;gap:7px;width:100%}.why div{background:var(--paper);border-radius:14px;padding:8px 14px;font-weight:600;font-size:clamp(17px,1.45vw,21px);text-align:start;line-height:1.55}
.tm{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;width:100%}.tm span{background:var(--tc);color:#fff;border-radius:99px;padding:5px 15px;font-weight:700;font-size:clamp(16px,1.3vw,19px)}
.tk{position:fixed;inset-inline-end:26px;top:88px;text-align:center;z-index:5;pointer-events:none}.tk b{display:inline-block;background:rgba(8,14,46,.88);color:var(--gold);border-radius:24px;padding:.2em .8em .04em;font:400 clamp(30px,4vw,64px)/1.25 var(--d);min-width:3.4em}
@media(max-width:900px),(max-aspect-ratio:1/1){.gp:has(.pk){max-height:64vh;padding:10px 12px;gap:7px}.gp:has(.pk) h3,.gp:has(.why) h3{font-size:21px}.gp p{font-size:15.5px}.pk{gap:5px}.pk .o{padding:6px 10px;gap:7px}.pk .o>span{font-size:15.5px}.pk .c{gap:5px}.pk .c button,.pk.n5 .c button{width:42px;height:42px;font-size:18px}.why div{font-size:15.5px;padding:6px 11px}.gtitle{font-size:20px!important;top:60px!important}.tk{top:96px;inset-inline-end:12px}.tk b{font-size:30px}.pk.n5 .o{flex-direction:column;align-items:stretch;gap:3px}.pk.n5 .o small{display:inline;margin-inline-start:8px}.pk.n5 .c{justify-content:flex-start}.gp:has(.pk) .btn.big,.gp:has(.why) .btn.big{min-height:48px;padding:5px 24px;font-size:19px}}`;
  document.head.appendChild(css);
  window.Play = function (K) {
    const el = K.el, esc = Kit.esc, AR = Kit.AR, P = {
      live: v => K.stage.firstElementChild === v,
      w: f => K.world(w => f(w.scene.play(), w)),
      view(t) { const v = K.game(''); v.querySelector('.gtitle').innerHTML = t ? '<span>' + esc(t) + '</span>' : ''; return v; },
      btn(t, c, f) { const b = el('button', 'btn ' + (c || ''), t); b.onclick = () => { K.SFX.tap(); f(b); }; return b; },
      get wide() { return innerWidth > innerHeight ? 1.5 : 1.08; },
      side: w => w.adjust({ ox: -.22, py: .26 }), mid: w => w.adjust({ oy: .15, py: .1 }),
      cnt: (n, a, b, c, d) => n === 1 ? a : n === 2 ? b : AR(n) + ' ' + (n < 11 ? c : d || c),
      bar(v, ...b) { const g = el('div', 'gbar'); g.append(...b); v.appendChild(g); return g; },
      later(v, ms, f) { setTimeout(() => { if (P.live(v)) f(); }, ms); },
      forT: T => '<b style="color:' + T.color + '">' + esc(T.name.startsWith('ال') ? 'لل' + T.name.slice(2) : 'لـ ' + T.name) + '</b>',
      nm: T => '<b style="color:' + T.color + '">' + esc(T.name) + '</b>',
      pts: n => n <= 0 ? 'لا نقاط' : n === 1 ? 'نقطة' : n === 2 ? 'نقطتان' : AR(n) + ' نقاط',
      add(T, i, n) { if (!n) return; T.list[i].score += n; T.render(); },
      /* كل فريقٍ يلمس دائرته بجانب خياره. can(i,j): هل يستطيع الفريق i الخيار j */
      choose(p, opts, teams, { can, go = 'نكشف', on, done }) {
        const n = teams.list.length, ch = Array(n).fill(-1), box = el('div', 'pk' + (n > 3 ? ' n5' : '')), rows = [], b = P.btn(go, 'p big', () => done(ch)); b.disabled = true;
        const paint = () => { rows.forEach((r, j) => [...r.children].forEach((c, i) => c.classList.toggle('on', ch[i] === j))); b.disabled = ch.includes(-1); };
        opts.forEach((o, j) => { const r = el('div', 'o', `<span>${esc(o.t)}${o.s ? '<small>' + esc(o.s) + '</small>' : ''}</span>`), c = el('div', 'c'); teams.list.forEach((T, i) => { const q = el('button', '', AR(i + 1)); q.style.setProperty('--tc', T.color); q.setAttribute('aria-label', T.name); q.disabled = can ? !can(i, j) : false; q.onclick = () => { ch[i] = j; K.SFX.play('tock', .6); paint(); on && on(i, j); }; c.appendChild(q); }); r.appendChild(c); rows.push(c); box.appendChild(r); });
        p.append(box, b); return { box, ch, btn: b };
      },
      /* ساعةٌ كبيرة أسفل المشهد */
      clock(v, secs, end) { const c = el('div', 'tk', '<b></b>'); v.appendChild(c); const t = K.Timer ? K.Timer({ secs, onTick: l => { c.firstChild.textContent = l >= 60 ? AR(Math.floor(l / 60)) + ':' + AR(String(l % 60).padStart(2, '0')) : AR(l); if (!P.live(v)) t.pause(); }, onEnd: () => P.live(v) && end && end() }) : null; t.paint(); return t; },
      reflect: (value, questions, home) => K.reflect({ value, questions }, home),
    }; return P;
  };
})();
