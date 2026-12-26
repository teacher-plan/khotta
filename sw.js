// ══ Service Worker - خطتي الفصلية ══
const CACHE_NAME = 'khotta-96775c4'; // يُرقَّى تلقائياً عبر GitHub Actions عند كل نشر

const ACTS_V = 'khotta-acts-6'; // ملفات الأنشطة الثقيلة

// نسخة الخادم لا نسخة المتصفّح (max-age=600): وإلا حُفظت للعمل بلا إنترنت صفحةٌ أقدم من النشر
const NET = u => new Request(u, { cache: 'no-cache' });

self.addEventListener('install', e => {
  // تجهيز الصفحة الرئيسية في الكاش فور التثبيت — حتى أول فتحة بعد التحديث تكون فورية
  e.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      // reserve.js: بنك أنشطة حصص الاحتياط. يُخزَّن مسبقاً لا عند أول فتح —
      // معلمة الاحتياط قد تفتح القسم أول مرة في فصل بلا إنترنت، ولو انتظرنا
      // الجلب لوجدته فارغاً. حجمه صغير فلا يُثقل التثبيت.
      await cache.addAll(['/', '/index.html', '/reserve.js'].map(NET));
      // تطبيق الحلقة الأولى ومكتبته: يُفتح في الصف بلا إنترنت حتى لو نُشر تحديثٌ
      // بين ليلة الحفظ وصباح الحصة (كل نشرٍ يُنشئ كاشاً جديداً ويحذف القديم).
      ['/cycle1.html', '/vendor/supabase.js', '/manifest-cycle1.json', '/khottah1_icon_192.png'].forEach(f => cache.add(NET(f)).catch(() => {}));
      // أنشطة حصص الاحتياط (الحلقتان): صفحاتٌ تُفتح أمام صفٍّ قد يكون بلا إنترنت فتُخزَّن
      // مسبقاً. الصفحات مع كل نشر، والثقيل منها (المشاهد والصور والرموز والخطوط) في مخزنٍ
      // يبقى عبر التحديثات، يُجلب الناقص منه وحده. ACTS_V يُرفع عند تغيير تلك الملفات.
      // ‏?v= للعُدّة: يُرفع هنا وفي الصفحات معاً عند تغييرها، وإلا قرأت صفحةٌ جديدة عُدّةً قديمة من الجهاز.
      const _a1 = ['index.html', '_kit.css?v=2', '_kit.js?v=2', '_play.js?v=2', 'look.js?v=2', '01-secret-box.html', '02-true-or-think.html', '03-one-minute-challenge.html', '04-silent-leader.html', '05-what-would-you-do.html', '06-heroes-journey.html', '07-classroom-detectives.html', '08-city-of-values.html', '09-build-the-bridge.html', '10-skills-market.html', '11-choose-your-path.html', '12-knowledge-star.html', '13-the-picture-speaks.html', '14-mystery-sound.html', '15-surprise-wheel.html', '16-heroes-academy.html', '17-mini-career-day.html', '18-save-the-school.html', '19-five-word-story.html', '20-draw-what-you-hear.html', '21-appreciation-message.html'];
      const _a2 = ['index.html', '01-fort-escape.html', '02-news-detective.html', '03-code-the-robot.html', '04-startup-market.html', '05-smart-budget.html', '06-debate-arena.html', '07-mars-mission.html', '08-cyber-guardian.html', '09-estimation-challenge.html', '10-innovation-lab.html', '11-brain-gym.html'];
      _a1.forEach(f => cache.add(NET('/activities/' + f)).catch(() => {}));
      _a2.forEach(f => cache.add(NET('/activities2/' + f)).catch(() => {}));
      caches.open(ACTS_V).then(async c => {
        const L = ['world.js', 'f/lalezar.woff2', 'f/lalezar-lat.woff2', 'f/readex-ar.woff2', 'f/readex-lat.woff2'];
        for (let i = 1; i <= 21; i++) L.push('posters/a' + String(i).padStart(2, '0') + '.webp');
        for (let i = 1; i <= 11; i++) L.push('posters/b' + String(i).padStart(2, '0') + '.webp');
        for (const p of ['p1', 'p2', 'p3', 'p4', 'q1', 'q2', 'q3']) L.push('pics/' + p + '.webp');
        const kit = await fetch(NET('/activities/_kit.js?v=2')).then(r => r.text()).catch(() => '');
        const em = (kit.match(/new Set\(\('([^']+)'\)/) || [])[1];
        if (em) em.split(' ').forEach(x => L.push('em/' + x + '.webp'));
        const miss = []; for (const f of L) if (!await c.match('/activities/' + f)) miss.push('/activities/' + f);
        const go = async () => { while (miss.length) { const f = miss.shift(); await c.add(NET(f)).catch(() => {}); } };
        await Promise.all([go(), go(), go(), go()]);
      }).catch(() => {});
      // html2canvas: تحويل الشهادة إلى صورة. ١٩٥ك فلا نُلزم به التثبيت —
      // نطلبه بلا انتظار، فإن وصل عمل التنزيل بلا إنترنت، وإلا فللشهادات
      // مسار طباعة يعمل دونه.
      cache.add('/vendor/html2canvas.min.js').catch(() => {});
    } catch (_) { /* اجتهادي */ }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    // حذف الكاشات القديمة من إصدارات سابقة
    const keys = await caches.keys();
    // khotta-files: ما حفظته المعلّمة للعمل بلا إنترنت · khotta-fonts: الخطوط — كلاهما يبقى عبر التحديثات
    const KEEP = [CACHE_NAME, ACTS_V, 'khotta-files', 'khotta-fonts'];
    await Promise.all(keys.filter(k => !KEEP.includes(k)).map(k => caches.delete(k)));
    await clients.claim();
  })());
});

// ═══ استراتيجية التخزين المؤقت (فتح فوري + تحديث بالخلفية) ═══
// HTML/التنقّل: الشبكة أولاً بمهلة ٣٫٥ ثانية، ثم الكاش (لا شاشة بيضاء أبداً). سلامة التحديثات مضمونة: كل نشر يرقّي إصدار الكاش تلقائياً
//   (GitHub Actions) فيتجدد كل شيء خلال فتحتين على الأكثر.
// الملفات الثابتة (أيقونات/manifest): الكاش أولاً مع تحديث بالخلفية.
// الطلبات الخارجية (Supabase, Google Fonts): لا تُعترض إطلاقاً → بيانات حيّة دائماً.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) {
    // ملفات التخزين العامّة (مرفقات الدروس، صفحات الكتاب، الملخّصات): نسخة الجهاز أولاً إن حُفظت
    // — من Supabase أو من Cloudflare R2 (files.khotati.com، صفحات الكتب والأدلّة منذ ١٧ نوفمبر)
    if (url.pathname.includes('/storage/v1/object/public/') || url.hostname === 'files.khotati.com') {
      e.respondWith(caches.open('khotta-files').then(c => c.match(req.url)).then(hit => hit || fetch(req)).catch(() => fetch(req)));
      return;
    }
    // خطوط Google: تُخزَّن عند أول تحميل فتظهر الخطوط نفسها بلا إنترنت
    if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
      e.respondWith((async () => {
        const c = await caches.open('khotta-fonts');
        const hit = await c.match(req);
        const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()).catch(() => {}); return r; }).catch(() => null);
        return hit || (await net) || Response.error();
      })().catch(() => fetch(req)));
      return;
    }
    return; // خارجي آخر (واجهات Supabase وغيرها) → الشبكة كالعادة
  }
  // نسخة المعاينة (/preview/) تُجلب من الشبكة دائماً: يرى المشرف آخر تعديلٍ فوراً
  if (url.pathname.startsWith('/preview/')) return;

  const isHTML = req.mode === 'navigate' ||
    (req.headers.get('accept') || '').includes('text/html');

  // لا نخزّن صفحة إلا بعد قراءتها كاملة والتأكد من سلامتها —
  // يمنع تسميم الكاش بنسخة مبتورة إذا انقطع التنزيل في المنتصف
  // ٢ ديسمبر: كان الحدّ ٢٠٠ك لكل صفحة، فصفحة الدخول (index.html ٣ك، تحوّل إلى المنصّة)
  // وصفحة الترويج لا تُخزَّنان أبداً، بل تُحذف نسختهما المخزّنة عند التثبيت — فمن فتح
  // khotati.com أو أيقونة الشاشة الرئيسية بلا إنترنت رأى صفحةً بيضاء رغم أن المنصّة مخزّنة.
  // الآن: الصفحة سليمة إن انتهت بـ </html>، والمنصّة نفسها (cycle1) تبقى بحدّها الكبير.
  const MIN_APP_BYTES = 200000; // cycle1/manager ~1-2MB؛ أقل من هذا = مبتورة
  const htmlComplete = (path, buf) => {
    if (/\/(cycle1|manager)\.html$/.test(path) && buf.byteLength < MIN_APP_BYTES) return false;
    if (buf.byteLength < 500) return false;
    const tail = new TextDecoder().decode(buf.slice(Math.max(0, buf.byteLength - 4000)));
    return /<\/html>\s*$/i.test(tail);
  };
  const pathOf = (r) => { try { return new URL(typeof r === 'string' ? r : r.url, self.location.href).pathname; } catch (_) { return ''; } };
  const cacheFullHtml = async (request, fresh) => {
    try {
      if (!fresh || !fresh.ok) return;
      const buf = await fresh.clone().arrayBuffer();
      if (!htmlComplete(pathOf(request), buf)) return; // مبتورة — لا تُخزَّن
      const c = await caches.open(CACHE_NAME);
      await c.put(request, new Response(buf, { status: 200, headers: fresh.headers }));
    } catch (_) { /* التخزين اجتهادي */ }
  };
  const validCached = async (request) => {
    // ignoreSearch: الرابط نفسه بـ ?ref= أو ?ts= (روابط التفعيل والرسائل) يجد نسخته بلا إنترنت
    const hit = await caches.match(request) || await caches.match(request, { ignoreSearch: true });
    if (!hit) return null;
    try {
      const buf = await hit.clone().arrayBuffer();
      if (!htmlComplete(pathOf(request), buf)) {
        (await caches.open(CACHE_NAME)).delete(request); // نسخة فاسدة قديمة — تُحذف
        return null;
      }
      return new Response(buf, { status: 200, headers: hit.headers });
    } catch (_) { return null; }
  };

  if (isHTML) {
    e.respondWith((async () => {
      // التراجع لكاش index مسموح للصفحة الرئيسية فقط — صفحات أخرى (manager/cycle1…) لا تُستبدل بها أبداً
      const isRoot = url.pathname === '/' || url.pathname === '/index.html';
      const cached = await validCached(req)
        || (isRoot ? (await validCached('/index.html') || await validCached('/')) : null);
      // الشبكة أولاً بمهلةٍ قصيرة: كانت الصفحة تُعرض من الكاش دائماً والنسخة الجديدة
      // تُجلب للفتحة التالية، فبقيت معلّماتٌ على نسخةٍ قديمة أياماً بعد النشر.
      // الآن: نسخة الخادم إن وصلت خلال ٣٫٥ ثانية (no-cache يتجاوز كاش HTTP)،
      // وإلا الكاش فوراً — فالفصل بلا إنترنت أو بشبكةٍ بطيئة لا يرى شاشةً بيضاء.
      const refresh = fetch(req, { cache: 'no-cache' }).then(fresh => {
        cacheFullHtml(req, fresh);
        return fresh;
      });
      // لا نسخة لهذه الصفحة بلا إنترنت: الجذر يفتح المنصّة المخزّنة مباشرةً (هي تدخل بنسخة الجهاز)
      const fallback = async () => (isRoot ? await validCached('/cycle1.html') : null) || Response.error();
      if (!cached) return refresh.catch(fallback);
      const timeout = new Promise(r => setTimeout(() => r(null), 3500));
      const fresh = await Promise.race([refresh.catch(() => null), timeout]);
      return (fresh && fresh.ok) ? fresh : cached;
    })());
    return;
  }

  // ملفات ثابتة: كاش أولاً + تحديث بالخلفية
  e.respondWith((async () => {
    const cached = await caches.match(req);
    const fetchPromise = fetch(req).then(resp => {
      // ⚠️ كانت caches.open(...).then(...) بلا انتظارٍ ولا حراسة — أي عطلٍ
      // فيها (جسم استجابةٍ استُهلك سلفاً، أو خطأ تخزينٍ) يخرج كرفضٍ غير
      // ملتقَط في Console (Uncaught in promise)، بلا أي أثرٍ على resp نفسها
      // التي تُعاد للصفحة بيّةً على كل حال — التخزين اجتهاديٌّ لا حارس.
      if (resp && resp.ok) {
        try {
          caches.open(CACHE_NAME)
            .then(c => c.put(req, resp.clone()))
            .catch(() => {});
        } catch (_) { /* اجتهادي */ }
      }
      return resp;
    }).catch(() => cached);
    return cached || fetchPromise;
  })());
});

// ═══ استقبال Push من السيرفر ═══
self.addEventListener('push', e => {
  if (!e.data) return;
  let data = {};
  try { data = e.data.json(); } catch { data = { title: 'خطتي الفصلية', body: e.data.text() }; }

  e.waitUntil(
    self.registration.showNotification(data.title || 'خطتي الفصلية 📚', {
      body: data.body || '',
      // منصّة الحلقة الأولى (cycle1) ترسل رابطها وأيقونتها؛ وما سواها كما كان
      icon: data.icon || (String(data.url || '').includes('cycle1') ? '/khottah1_icon_192.png' : '/khottah_icon_192.png'),
      badge: data.icon || (String(data.url || '').includes('cycle1') ? '/khottah1_icon_192.png' : '/khottah_icon_192.png'),
      dir: 'rtl',
      lang: 'ar',
      tag: data.tag || 'khotta',
      renotify: true,
      data: { url: data.url || 'https://khotati.com/' }
    })
  );
});

// ═══ إشعارات محلية من الصفحة ═══
self.addEventListener('message', e => {
  if (e.data?.type === 'SHOW_NOTIFICATION') {
    self.registration.showNotification(e.data.title, {
      body: e.data.body,
      dir: 'rtl', lang: 'ar',
      tag: e.data.tag || 'khotta',
      icon: '/khottah_icon_192.png',
      data: { url: 'https://khotati.com/' }
    });
  }
});

// ═══ فتح الموقع عند الضغط على الإشعار ═══
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = e.notification.data?.url || 'https://khotati.com/';
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      // نافذةٌ مفتوحة للصفحة نفسها: تُستحضَر ويُرسَل إليها القسم المطلوب (#msgs…) بلا إعادة تحميل
      const path = new URL(url).pathname;
      for (const c of list) {
        if (c.url.includes('khotati.com') && new URL(c.url).pathname === path && 'focus' in c) {
          c.postMessage({ type: 'NAV', url });
          return c.focus();
        }
      }
      for (const c of list) {
        if (c.url.includes('khotati.com') && 'focus' in c) return c.focus().then(w => (w && w.navigate) ? w.navigate(url) : w).catch(() => clients.openWindow(url));
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
