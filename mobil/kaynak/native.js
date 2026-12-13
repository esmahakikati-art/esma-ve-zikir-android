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

  /* Premium abonelik: Google Play Billing (@capgo/native-purchases). Sunucu gerekmez.
     Play Console'da: abonelik ürünü "premium", temel planları "aylik" ve "yillik".
     Uygulama tarafı (js/mizac.js) şunu bekler:
       NATIVE.premium = { fiyatlar() -> {aylik:'₺..', yillik:'₺..'}, abone(plan) -> true/false,
                          durum() -> true/false, geriYukle() -> true/false, yonet() }
     Durum değişince window.onPremium(aktifMi) çağrılır. */
  const NP = P.NativePurchases;
  if (NP) {
    const URUN = 'premium', SUBS = 'subs';
    const aktif = function (list) {
      return (list || []).some(function (t) {
        return t.productIdentifier === URUN && (t.purchaseState === '1' || t.isActive === true);
      });
    };
    const bildir = function (on) { safe(function () { if (window.onPremium) window.onPremium(on); }); return on; };
    let urunler = null;
    const getir = async function () {
      if (urunler) return urunler;
      const r = await NP.getProducts({ productIdentifiers: [URUN], productType: SUBS });
      urunler = r.products || [];
      setTimeout(function () { urunler = null; }, 10 * 60 * 1000); // teklif bilgileri eskir
      return urunler;
    };
    window.NATIVE = window.NATIVE || {};
    window.NATIVE.premium = {
      fiyatlar: async function () {
        const o = {};
        // Deneme teklifleri de ayrı satır gelir (fiyatı 0); gösterilecek fiyat planın en yüksek fiyatıdır
        const en = {};
        (await getir()).forEach(function (p) { if (!en[p.identifier] || p.price > en[p.identifier].price) en[p.identifier] = p; });
        Object.keys(en).forEach(function (k) { o[k] = en[k].priceString; });
        return o;
      },
      abone: async function (plan) {
        // Kişi denemeye uygunsa en düşük fiyatlı teklif (ücretsiz deneme) seçilir; Google uygunluğu kendisi denetler
        const p = (await getir()).filter(function (x) { return x.identifier === plan; })
          .sort(function (a, b) { return a.price - b.price; })[0];
        const t = await NP.purchaseProduct({
          productIdentifier: URUN, productType: SUBS, planIdentifier: plan,
          offerToken: p && p.offerToken ? p.offerToken : undefined
        });
        return bildir(!!t && (t.purchaseState === '1' || t.isActive === true || t.purchaseState === undefined));
      },
      durum: async function () {
        const r = await NP.getPurchases({ productType: SUBS });
        return bildir(aktif(r.purchases));
      },
      geriYukle: async function () {
        await NP.restorePurchases();
        return window.NATIVE.premium.durum();
      },
      yonet: function () { return NP.manageSubscriptions().catch(function () {}); }
    };
    // Açılışta ve uygulama öne gelince abonelik durumu tazelenir (iptal/iade de böylece yansır)
    const tazele = function () { safe(function () { return window.NATIVE.premium.durum(); }); };
    tazele();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tazele(); });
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

  /* Android geri tuşu / geri hareketi: önce en üstteki açık pencereyi kapatır, alt sayfadan bir üst
     sayfaya döner, başka sekmedeyken ana sayfaya ("Bugün") gelir. Uygulamadan yalnızca ana sayfada çıkılır.
     (Capacitor'da bu dinleyici kurulunca varsayılan "uygulamayı kapat" davranışı devre dışı kalır.) */
  if (P.App && Cap.getPlatform && Cap.getPlatform() === 'android') {
    const q = function (s) { return document.querySelector(s); };
    const isOn = function (s) { const e = q(s); return !!(e && e.classList.contains('on')); };
    const visible = function (s) { const e = q(s); return !!(e && e.offsetParent !== null); };
    const press = function (s) { const e = q(s); if (e) e.click(); return !!e; };
    const goBack = function () {
      if (isOn('#dlg')) return press('#dlg-no');                       // soru penceresi: "Vazgeç"
      if (document.querySelector('.sheet.on')) {                      // alttan açılan pencereler
        if (typeof closeSheet === 'function') closeSheet(); return true;
      }
      if (isOn('#done')) return press('#d-next');                     // tur bitti ekranı: "Devam"
      if (isOn('#agac')) return press('#agac-close');                // zeytin ağacı görünümü
      if (isOn('#mizac')) {                                          // mizaç testi: soruda geri, değilse kapat
        if (visible('#mz-test')) return press('#mz-geri');
        if (visible('#mz-premium')) return press('#mz-pgeri');
        return press('#mz-kapa');
      }
      if (isOn('#niyet')) return press('#ny-kapa');                  // niyet defteri
      if (isOn('#kelam')) return press('#km-kapa');                  // kelam koçu
      if (isOn('#onb')) {                                             // ilk tanıtım: bir önceki adım
        const steps = Array.prototype.slice.call(document.querySelectorAll('#onb .ob'));
        const k = steps.findIndex(function (e) { return e.classList.contains('on'); });
        if (k > 0) return press('#ob-back');
        return false;                                                 // ilk adımda: uygulamadan çık
      }
      if (isOn('#bz')) {                                              // Birlikte Zikir
        if (visible('#bz-new')) return press('#bz-n-back');
        if (visible('#bz-det')) return press('#bz-d-back');
        return press('#bz-close');
      }
      if (isOn('#game')) return press('#g-close');                    // Esmâ oyunu
      if (isOn('#ua')) return press('#ua-close');                     // Üç aylar
      if (typeof VIEW !== 'undefined' && VIEW === 'prog' && visible('#pback')) return press('#pback'); // program ayrıntısı
      if (typeof VIEW !== 'undefined' && VIEW !== 'today' && typeof show === 'function') { show('today'); return true; }
      return false;
    };
    P.App.addListener('backButton', function () {
      let handled = false;
      try { handled = goBack(); } catch (e) { handled = false; }
      if (!handled) safe(function () { return P.App.exitApp(); });
    });
  }

  /* Uygulama öne gelince bildirimleri tazele (gün değişmiş olabilir) */
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && window.appNativeReady) safe(window.appNativeReady);
  });

  if (window.appNativeReady) safe(window.appNativeReady);
})();
