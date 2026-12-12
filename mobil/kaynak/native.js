/* Telefon uygulamasına özel köprü (Capacitor). Web sürümünde hiçbir şey yapmaz.
   Uygulama (js/app.js) şu arayüzü bekler:
     window.NATIVE.notif = { perm(), ask(), replace(list) }   list: [{id,title,body,at:Date,extra}]
     window.getPosition() -> {lat,lon}      window.shareText(text)      window.saveBackup(json,name)
     window.onDataRestored()                window.onNotificationTap(extra)   window.appNativeReady()  */
(function () {
  const Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return;
  const P = Cap.Plugins || {};
  const SHARE_URL = 'https://www.instagram.com/pinarozkanofficial/'; // Mağaza linkleri çıkınca burayı değiştir.
  const safe = function (f) { try { const r = f(); if (r && r.catch) r.catch(function () {}); } catch (e) {} };

  /* Durum çubuğu ve açılış ekranı */
  safe(function () { return P.StatusBar && P.StatusBar.setStyle({ style: 'DARK' }); });
  safe(function () { return P.SplashScreen && P.SplashScreen.hide(); });

  /* Titreşim: iPhone'da navigator.vibrate yok; yerine gerçek dokunsal geri bildirim */
  if (P.Haptics) {
    navigator.vibrate = function (p) {
      safe(function () {
        return Array.isArray(p) ? P.Haptics.notification({ type: 'SUCCESS' }) : P.Haptics.impact({ style: 'LIGHT' });
      });
      return true;
    };
  }

  /* Paylaş: sistem paylaşım menüsü */
  if (P.Share) {
    window.shareText = function (text) {
      P.Share.share({ text: text, url: SHARE_URL }).catch(function () {});
    };
  }

  /* Dış linkler uygulama içi tarayıcıda açılsın */
  document.addEventListener('click', function (e) {
    const a = e.target.closest && e.target.closest('a[href^="http"]');
    if (!a) return;
    e.preventDefault();
    if (P.Browser) P.Browser.open({ url: a.href, presentationStyle: 'popover' });
    else window.location.href = a.href;
  }, true);

  /* Konum: kıble ve namaz vakitleri için. Yalnızca cihazda kullanılır, hiçbir yere gönderilmez. */
  if (P.Geolocation) {
    window.getPosition = async function () {
      let s = await P.Geolocation.checkPermissions().catch(function () { return {}; });
      if (s.location !== 'granted' && s.coarseLocation !== 'granted') s = await P.Geolocation.requestPermissions({ permissions: ['location', 'coarseLocation'] });
      if (s.location !== 'granted' && s.coarseLocation !== 'granted') throw new Error('denied');
      const p = await P.Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
      return { lat: p.coords.latitude, lon: p.coords.longitude };
    };
  }

  /* Veri güvenliği: localStorage'ın bir kopyası cihazın kalıcı deposunda (Preferences) tutulur.
     iOS depolama sıkışınca WebView verisini silerse, açılışta kopyadan geri yüklenir. */
  const PR = P.Preferences;
  if (PR && typeof LS === 'object' && typeof dumpData === 'function') {
    const KEY = 'pz_mirror';
    let timer = null;
    const flush = function () {
      const d = dumpData();
      if (!Object.keys(d).length) return Promise.resolve(); // boş veriyle dolu kopyanın üzerine asla yazma
      return PR.set({ key: KEY, value: JSON.stringify(d) }).catch(function () {});
    };
    const origSet = LS.set;
    LS.set = function (k, v) { origSet(k, v); clearTimeout(timer); timer = setTimeout(flush, 400); };
    window.onDataRestored = flush;
    document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); });
    PR.get({ key: KEY }).then(function (r) {
      let saved = {};
      try { saved = r && r.value ? JSON.parse(r.value) : {}; } catch (e) {}
      if (!Object.keys(dumpData()).length && Object.keys(saved).length) {
        Object.keys(saved).forEach(function (k) { if (k.indexOf('pz_') === 0) localStorage.setItem(k, saved[k]); });
        location.reload();
      } else flush();
    }).catch(function () {});
  }

  /* Yedek dosyası: önbelleğe yazılır, paylaşım menüsüyle Dosyalar'a / Drive'a kaydedilir */
  if (P.Filesystem && P.Share) {
    window.saveBackup = async function (json, name) {
      try {
        const r = await P.Filesystem.writeFile({ path: name, data: json, directory: 'CACHE', encoding: 'utf8' });
        await P.Share.share({ files: [r.uri] });
        return true;
      } catch (e) { return false; }
    };
  }

  /* Bildirimler: uygulama listeyi hazırlar, burada eskiler silinip yenileri kurulur */
  const LN = P.LocalNotifications;
  if (LN) {
    let queue = Promise.resolve();
    window.NATIVE = {
      notif: {
        perm: function () { return LN.checkPermissions().then(function (p) { return p.display; }).catch(function () { return 'denied'; }); },
        ask: function () { return LN.requestPermissions().then(function (p) { return p.display; }).catch(function () { return 'denied'; }); },
        replace: function (list) {
          // Arka arkaya çağrılarda yarış olmasın diye sıraya alınır
          queue = queue.then(async function () {
            const pending = await LN.getPending();
            if (pending.notifications.length) await LN.cancel({ notifications: pending.notifications.map(function (n) { return { id: n.id }; }) });
            if (!list.length) return;
            const perm = await LN.checkPermissions();
            if (perm.display !== 'granted') return;
            await LN.schedule({
              notifications: list.slice(0, 60).map(function (n) {
                return { id: n.id, title: n.title, body: n.body, extra: n.extra || null, schedule: { at: new Date(n.at), allowWhileIdle: true } };
              })
            });
          }).catch(function (e) { console.warn('bildirim', e); });
          return queue;
        }
      }
    };
    LN.addListener('localNotificationActionPerformed', function (ev) {
      const x = ev && ev.notification && ev.notification.extra;
      safe(function () { if (window.onNotificationTap) window.onNotificationTap(x); });
    });
  }

  if (window.NATIVE) {
    /* Değerlendirme: iOS/Android'in kendi penceresi (gösterip göstermemeye sistem karar verir) */
    if (P.InAppReview) window.NATIVE.review = function () { return P.InAppReview.requestReview().catch(function () {}); };
    /* Paylaşım kartı: PNG önbelleğe yazılır, sistem paylaşım menüsüyle (Instagram hikâyesi dahil) paylaşılır */
    if (P.Filesystem && P.Share) window.NATIVE.shareImage = async function (b64, name) {
      try {
        const r = await P.Filesystem.writeFile({ path: name, data: b64, directory: 'CACHE' });
        await P.Share.share({ files: [r.uri] });
        return true;
      } catch (e) { return !(e && /cancel/i.test(String(e.message || e))) ? false : true; }
    };
  }

  /* Davet bağlantısı: esmazikir://bz/KOD (Birlikte Zikir). Uygulama kapalıyken açıldıysa ilk URL de okunur. */
  if (P.App) {
    const openUrl = function (u) {
      const m = /^esmazikir:\/\/bz\/([A-Za-z0-9]{6})/.exec(String(u || ''));
      if (m) safe(function () { if (window.bzOpenCode) window.bzOpenCode(m[1]); });
    };
    P.App.addListener('appUrlOpen', function (e) { openUrl(e && e.url); });
    P.App.getLaunchUrl().then(function (r) { if (r && r.url) setTimeout(function () { openUrl(r.url); }, 600); }).catch(function () {});
  }

  /* Uygulama öne gelince bildirimleri tazele (gün değişmiş olabilir) */
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && window.appNativeReady) safe(window.appNativeReady);
  });

  if (window.appNativeReady) safe(window.appNativeReady);
})();
