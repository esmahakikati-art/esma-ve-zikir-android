# Değişiklikler, çalışma sürümü 1.5 (10 Aralık 2026)

## Tesbih (zikirmatik)
- Sayacın altında tane tane çekilen bir tesbih var. Sayılan taneler sola geçer, sıradaki tane parlar. Tesbihe dokunmak da sayar.
- 33'lükte 11 ve 22'de altın durak tanesi, sonda imame var. 100'lükte durak 33 ve 66'dadır. 99 gibi büyük hedeflerde "Tesbih 1/3 · 33'lük" yazar.
- Durak tanesine gelince hafif çift titreşim olur.
- Dört tür var: Kehribar, Zümrüt, Sedef, Oltu taşı. Sayacın altındaki düğmeyle değişir.
- "Hareketi azalt" açıksa animasyon olmaz.
- Dosya: esma-zikir/js/tesbih.js.

## Birlikte Zikir (yeni)
- Bir niyet (isteğe bağlı, en çok 60 harf), bir zikir (salavat, istiğfar, tevhid, sübhanallah, elhamdülillah, Allâhu ekber), bir ortak hedef (1.000 / 10.000 / 100.000 / özel) ve bir süre (7 gün / 40 gün / süresiz) seçilir. 6 haneli kod ve davet bağlantısı paylaşılır.
- Katılanların çektiği zikir tek bir toplamda birleşir. Zikirmatiğin üstünde canlı ortak şerit görünür: toplam, hedef ve kişi sayısı.
- Grup ekranında şunlar görünür: toplam, katılan sayısı ve senin katkın. "Davet et", "Listemden kaldır" seçenekleri var. Başlatan kişi grubu "Sonlandır" diyebilir.
- Hedefe ulaşınca "Allah kabul etsin" mesajı çıkar.
- Bağlantı yokken sayılar cihazda bekler ve bağlantı gelince gönderilir. Geri al da ortak toplamdan düşer.
- Hesap ve isim istenmez. Sunucuya yalnızca sayılar, niyet metni ve rastgele bir cihaz kimliği gider. Kimlik sunucuda yalnızca SHA-256 özeti olarak saklanır. Niyet metnindeki bağlantılar silinir.
- Davet bağlantısı küçük bir sayfa açar. Sayfada ilerleme, kod ve "Uygulamada aç" (esmazikir://bz/KOD) düğmesi vardır; TR/EN/AR dillerinde çalışır.
- Telefon tarafı:
  - @capacitor/app eklendi.
  - iOS Info.plist'e esmazikir URL şeması eklendi.
  - Android'e intent-filter eklendi.
  - native.js bağlantıyı yakalıyor.
- Sunucu: sunucu/birlikte-zikir (Cloudflare Worker + D1, ücretsiz katman). Kurulum adımları README.md'de. Sunucu adresi js/birlikte.js'teki BZ_API'ye yazılana kadar özellik uygulamada görünmez.
- Gizlilik politikası (TR/EN/AR) güncellendi. App Store/Play gizlilik etiketinde neyin işaretleneceği README'de anlatılıyor.

## Düzeltme
- Onay pencereleri ve kısa bildirimler (toast) tam ekran katmanların (Üç Aylar, oyun, Birlikte Zikir) arkasında kalıyordu. Artık üstte görünüyorlar.

# Değişiklikler, çalışma sürümü 1.4 (10 Aralık 2026)

## Üç Aylar Yolculuğu (yeni)
- Regaip Kandili'nden (10 Aralık 2026) Ramazan Bayramı arifesine (8 Mart 2027) 89 gün. Ana ekranın en üstünde kart, dokununca yolculuk ekranı.
- Her gün bir kapı açılır (kanatları açılan kapı animasyonu; "Hareketi azalt" açıksa animasyonsuz). İçinde o günün esması (1. günden 89. güne sırayla), uygulamadaki kaynaklı özlü sözlerden biri ve günün adımları.
- Adımlar: esma ile zikir (Tam 33, Hafif 11), dönen bir iyilik/ibadet önerisi (dua, istiğfar, salavat, Kur'an'dan bir sayfa, gönül alma, tesbihat, şükür), Tam seviyede günün sözünü okuyup düşünmek. Kandil gecelerinde ikinci adım o geceye göre değişir. Fazilet ya da sevap vaadi yok.
- "Başla" ile zikirmatik açılır; zikir bitince adım kendiliğinden işaretlenir. Diğer adımlar elle işaretlenir. Geçmiş günler geriye dönük işaretlenebilir.
- Hafif seviye çocuklar ve yoğun günler için.
- Bu dönemde günlük hatırlatma "Üç aylar · 12. kapı açıldı" şeklinde gelir ve dokununca yolculuk açılır (günde en fazla 1 bildirim kuralı geçerli).
- Günün kapısı 1080×1920 kart olarak paylaşılabilir ("Üç Aylar · 12. gün").
- Bayram sabahından itibaren özet: açılan kapı, tamamlanan adım, tam gün sayısı ve paylaşılabilir özet kartı.
- Veriler yalnızca cihazda (pz_ua). Dosya: esma-zikir/js/ucaylar.js.

# Değişiklikler, çalışma sürümü 1.3 (9 Aralık 2026)

## Rakipten ileri: yeni özellikler
- Dini günler takvimi: kandiller, Ramazan, Kadir Gecesi, bayramlar, Hicrî yılbaşı, Aşure, üç aylar (Aralık 2026 – Aralık 2027). Tarihler tahmin değil, Diyanet İşleri Başkanlığı'nın Dini Günler takviminden; Diyanet'in hicrî ay başlarıyla ve iki ayrı haberle karşılaştırıldı. Dosya: esma-zikir/js/dates.js (kaynak notuyla). Yeni yıl gelince aynı biçimde eklenir.
- Ana ekranda "Yaklaşan mübarek gün" kartı ve tam liste (Ayarlar gerekmez, karttaki "Dini günler").
- Mübarek gün ve Cuma bildirimleri: bir gün önce ve o gün, Cuma sabahı. Günde en fazla 1 kişisel bildirim (mübarek gün > arife > Cuma > günlük hatırlatma). Listeden kapatılabilir.
- Paylaşım kartı (1080×1920, Instagram hikâyesi): günün esması, Cuma, mübarek gün şablonları. Esma görseli/madalyonu, uygulamadaki kaynaklı özlü söz ve kaynağı, altta Pınar Özkan'ın fotoğrafı ve "Pınar Özkan ile Esmâ ve Zikir" imzası. Önizleme sonra sistem paylaşım menüsü. Türkçe, İngilizce, Arapça.
- Değerlendirme isteği: 7 günlük seriye ulaşınca ya da bir program bitince Apple/Google'ın kendi penceresi. Ön filtre yok, en fazla 3 kez, arada en az 60 gün. Eklenti: @capacitor-community/in-app-review 8.0.0 (Capacitor 8 için yazılmış; Xcode'da derlenince kontrol edilmeli).
- Ramazan'a hazırlık (40 gün) ve Ramazan (30 gün) programları için altyapı. Programlar artık kendi gün sayısını taşıyabiliyor. İçerik Pınar Hanım'dan gelene kadar gizli; içerik js/dates.js'teki SEASONAL listesine girilince tarihinde ana ekranda öne çıkar.

## Yazım
- Başlık "Esmâ-ül Hüsnâ" olarak düzeltildi.
- Esma okunuşları Tirmizî sırasındaki referans listeye göre düzeltildi: el-Kâbız, el-Mücîb, el-Müntakım, el-Muğnî.

## Görseller (kullanıcının ürettikleri)
- Görseli olmayan esmalar artık tezhipli madalyon görselinin üstünde Amiri ile yazılıyor. Ezberlenen esmalar parlak, diğerleri soluk madalyonla.
- Esma Bahçesi: 11 bahçe rozeti (kapalı/açık), oyun arka planı, kartın arka yüzü, tur sonu kutlama ışığı.
- Bugün ekranının üst görseli revak görseliyle değişti.
- Dosyalar esma-zikir/img/ altında (WebP).

# Değişiklikler, çalışma sürümü 1.2 (9 Aralık 2026; mağazaya ilk çıkış 1.0 olarak kalır)

## Yeni özellikler
- Namaz vakitleri, dünyanın her yeri için (adhan-js, MIT lisansı, internetsiz hesap). Türkiye'de Diyanet yöntemi ve ikindi için asr-ı evvel varsayılan; diğer ülkelerde bölgeye uygun yöntem. Konum ya da 236 şehirlik listeden seçim. İstanbul, Ankara ve Konya'da Diyanet takvimiyle ±1 dakika içinde.
- Kıble pusulası: açı, Kâbe'ye uzaklık, telefon yönüyle dönen kadran.
- Zikirmatik: 8 hazır zikir (serbest, namaz tesbihatı 33×3, Sübhânallah, Elhamdülillah, Allahu ekber, Kelime-i tevhid, İstiğfar, Salavat). Hedef düşürülürse sayaç takılmaz.
- Günün özlü sözü: 60 söz (27 hadis Buhârî/Müslim/Tirmizî, Mesnevî, Yunus Emre, Ahmed Yesevî), her biri kaynağıyla. Kaynağı belirsiz popüler sözler alınmadı.
- Diller: Türkçe, İngilizce, Arapça (sağdan sola düzen). Tarih ve saatler dile göre biçimlenir. Bildirimler de seçili dilde.
- Esma Bahçesi ezber oyunu: 11 bahçe × 9 isim, 5 kutulu aralıklı tekrar (1, 2, 4, 8, 16 gün), günde 10 soru, en fazla 3 yeni isim. Anlamı yakın isimler bilerek şık olarak gelir. Can, süre, sıralama yok; yanlışta kırmızı yok, doğru cevap nazikçe gösterilir ve turda yeniden sorulur. 3D dönen kart, telefon eğildikçe kayan madalyon parıltısı ("Hareketi azalt" açıksa kapalı). Tamamlanan tur günlük seriye sayılır.
- 3 ekranlı karşılama: dil seçimi, "Bugün kalbinde ne var?" (6 niyet), "X niyetiyle…" önerisi. Ödeme ekranı yok.
- İlk tur bitince hatırlatma sorusu (07:00 / 13:00 / 20:00 / özel saat). "Şimdi değil" 3 gün sonra, en fazla 3 kez. Günde en fazla 1 bildirim; o gün zikir yapıldıysa gelmez. Aktif program varsa kişisel metin, dokununca zikirmatik açılır.
- Nazik seri: 1 tur = o gün sayılır. Haftada 1 koruma hakkı (Pazartesi yenilenir), hem seriyi hem 21 günlük programı korur. "Özel günlerdeyim" ile 10 güne kadar ara. 7, 21, 40, 99. gün kutlaması. "Kaybettin" dili yok.
- Ayarlar ekranı (sağ üstteki çark): dil, hatırlatma, ara verme.
- Senin hazırladığın 9 esma görseli eklendi (er-Rahmân, er-Rahîm, es-Selâm, el-Musavvir, er-Rezzâk, el-Latîf, eş-Şekûr, el-Hafîz, el-Vedûd; WebP). Günün esması, 99 esma listesi, isim kartı ve Esma Bahçesi'nde görünür. Eski 7 görselin yerini aldı; 43. isim eski görseliyle kalır, diğerlerinde madalyon çizilir.

## Teknik
- Tek dosya bölündü: index.html + js/strings.js (çeviriler), js/data.js (99 isim, 14 program, sözler), js/prayer.js, js/app.js, js/game.js, vendor/adhan.min.js.
- Telefon köprüsü (mobil/kaynak/native.js) yeniden yazıldı: konum, bildirim planlama, bildirime dokununca ilgili ekran, uygulama öne gelince bildirimleri tazeleme.
- Yeni eklenti: @capacitor/geolocation. iOS konum ve hareket izin metinleri, Android konum ve bildirim izinleri eklendi. iOS'a tr/en/ar dil bildirimi (CFBundleLocalizations).
- PWA önbellek sürümü ez-v5.
- Gizlilik politikası konum maddesiyle güncellendi, İngilizce ve Arapça bölümler eklendi. Mağaza metinleri üç dilde.

## Bekleyenler
- Günün ayeti ve tefsiri: kaynak ve telif kararı bekleniyor (yer hazır, karar gelince eklenecek).
- Oyunda ücretsiz/Premium ayrımı kararı bekleniyor; şimdilik 99 isim açık.
- ILETISIM_EPOSTASI ve gizlilik sayfasının yayınlanması.

## Doğrulama
- Chrome'da (390×844) uçtan uca otomatik test, web ve sahte telefon köprüsüyle: karşılama, sayaç, koruma hakkı, kesilen program dili, Konya vakitleri, kıble açısı (157°), oyun turu, yanlışta kırmızı olmaması, İngilizce, Arapça sağdan sola ve yatay taşma, hatırlatma sorusu, 51 bildirim planı (64 sınırı altında), bildirime dokunma, yedek, silinen verinin geri gelmesi. Konsol hatası yok.
- Gerçek iOS/Android derlemesi bu ortamda yapılamadı (Mac/Xcode gerekir).

# Değişiklikler, sürüm 1.1 (9 Aralık 2026)

## Tasarım
- Görseli olmayan 91 esma için uygulamanın içinde çizilen altın çerçeveli, parşömen zeminli madalyon (Arapça + okunuş). Ek dosya yok, internetsiz çalışır.
- Bugün ekranına "Son 7 gün" grafiği.
- Tarayıcının gri prompt/confirm pencereleri yerine uygulamaya uygun diyaloglar (özel hedef, sıfırla, programı bırak, yedek yükle).
- Zikirmatik halkasında her dokunuşta altın dalga efekti.
- Program kartlarında durum rozeti ve ilerleme çubuğu.

## 21 günlük programlar
- 21/21 tamamlanınca özel bitiş mesajı ve "Program tamamlandı" ekranı; kaç kez tamamlandığı listede görünür.
- 21 gün dolup eksik kalırsa "Süre doldu · X/21" sonucu ve "Yeniden başla".
- Kaçırılan gün varsa nazik bir not; süre dolmuş programa yanlışlıkla gün işlenmez.

## Veri güvenliği
- Yedekle / Geri yükle (JSON dosyası). Telefonda sistem paylaşım menüsüyle Dosyalar/iCloud/Drive'a kaydedilir.
- Telefon uygulamasında veriler ayrıca cihazın kalıcı deposuna (Capacitor Preferences) kopyalanır; iOS WebView verisini silerse açılışta otomatik geri gelir.
- Yeni eklentiler: @capacitor/preferences, @capacitor/filesystem (npm install + npm run sync yapıldı).

## Mağaza
- iPad kapatıldı (yalnızca iPhone): iPad ekran görüntüsü gerekmez.
- Gizlilik politikasına yedekleme maddesi eklendi. ILETISIM_EPOSTASI hâlâ doldurulmalı.
- Mağaza metnine yedekleme ve haftalık takip eklendi. PWA önbellek sürümü ez-v4.

## Doğrulama
- Chrome'da (390×844) 22 otomatik test: sayaç, diyaloglar, 99 isim/91 madalyon, program durumları, 21. gün bitişi, yedek al/yükle, bozuk dosya reddi. Konsol hatası yok.
- Telefon köprüsü sahte Capacitor ile test edildi: kalıcı kopya, silinen verinin geri gelmesi, 30 günlük bildirim planı, yedek paylaşımı.
- Gerçek iOS/Android derlemesi bu ortamda yapılamadı (Mac/Xcode gerekir).
