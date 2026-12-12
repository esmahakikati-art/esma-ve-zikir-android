# Esmâ ve Zikir: telefon uygulaması (Capacitor 9)

Bu klasör, web uygulamasını (../esma-zikir) gerçek iPhone ve Android uygulamasına çeviren projedir.
Telefona özel eklenenler: gerçek dokunsal titreşim (iPhone dahil), günlük hatırlatma ve namaz vakti bildirimleri,
konum (kıble ve vakitler için, yalnızca cihazda), sistem paylaşım menüsü, internetsiz çalışan gömülü yazı tipleri,
uygulama ikonu ve açılış ekranı. Uygulama Türkçe, İngilizce ve Arapça (sağdan sola) çalışır.
Veriler cihazın kalıcı deposuna da kopyalanır (Preferences) ve kullanıcı Yedekle / Geri yükle ile dosyaya alabilir.
Uygulama yalnızca iPhone için derlenir (iPad kapalı; iPad ekran görüntüsü gerekmez).
"Premium · Yakında" kartı mağaza sürümünde gizli (Apple "yakında" içeriği reddedebiliyor).

Kimlik: com.pinarozkan.esmazikir · Ad: "Esmâ ve Zikir" · Sürüm 1.0 (1)

## Mac'te bir kez kurulacaklar
1. Node.js 24 veya üstü (nodejs.org)
2. iPhone için: App Store'dan Xcode 27+ ve Terminal'de `xcode-select --install`
3. Android için: Android Studio 2026.1.4+ (developer.android.com/studio)

## Derleme
```
cd mobil
npm install
npm run sync        # esma-zikir'deki son hâli alır, iOS/Android'e kopyalar
npm run android     # Android Studio açılır → Build > Generate Signed App Bundle (.aab)
npm run ios         # Xcode açılır → Signing'de ekibini seç → Product > Archive → App Store Connect'e yükle
```
Web uygulamasında (esma-zikir/index.html) değişiklik yapınca yalnızca `npm run sync` yeter.

## İlk derlemeden önce
- Yeni eklenti: @capacitor/geolocation (package.json'da var; `npm install` yeter).
- Gerçek telefonda deneyin: kıble pusulası, konum izni, bildirime dokununca açılan ekran, Arapça'da sağdan sola düzen.

## Android imza anahtarı
İlk .aab'yi oluştururken Android Studio yeni bir "keystore" ister. Bu dosyayı ve şifresini
kaybetme: güncellemeler aynı anahtarla imzalanmak zorunda. (Play App Signing açıksa Google da bir kopyasını tutar.)

## Mağaza
- magaza/gizlilik.html: gizlilik politikası. Bir adreste yayınlanması gerekiyor (iki mağaza da link ister). İçindeki ILETISIM_EPOSTASI'nı değiştir.
- magaza/magaza-metinleri.md: ad, açıklama, anahtar kelimeler.
- Ekran görüntüleri: ../onizleme-*.png iyi bir başlangıç; mağazalar belirli boyutlar ister (iPhone 6.9" 1320×2868, Android en az 1080 genişlik).

## Dosyalar
- kaynak/native.js: telefon köprüsü. Uygulamaya window.NATIVE (bildirim izni ve planlama), getPosition (konum),
  shareText, saveBackup, veri kopyası ve bildirime dokununca ilgili ekranı açma sağlar.
- İzin metinleri: ios/App/App/Info.plist (NSLocationWhenInUseUsageDescription, NSMotionUsageDescription),
  android/app/src/main/AndroidManifest.xml (konum, bildirim, tam saatli alarm).
- Bildirim sınırı: iOS en fazla 64 bekleyen bildirim tutar. Uygulama 7 günlük hatırlatma + 10 günlük vakit planlar
  ve her açılışta yeniler.
- kaynak/fonts/: gömülü yazı tipleri
- scripts/hazirla.py: esma-zikir → www dönüştürücü
- assets/: ikon ve açılış ekranı kaynakları (`npx capacitor-assets generate` ile yeniden üretilir)
