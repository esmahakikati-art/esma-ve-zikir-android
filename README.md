# Esmâ ve Zikir: Android

Pınar Özkan "Esmâ ve Zikir" uygulamasının Android sürümü. Uygulama bir web uygulamasıdır
(`esma-zikir/`) ve Capacitor ile telefona taşınır (`mobil/`).

| Klasör | İçerik |
|---|---|
| `esma-zikir/` | Uygulamanın kendisi (HTML/JS, görseller). Değişiklikler burada yapılır. |
| `mobil/` | Capacitor projesi: `kaynak/native.js` (telefon köprüsü), `scripts/hazirla.py`, `android/` |
| `sunucu/birlikte-zikir/` | "Birlikte Zikir" için Cloudflare Worker + D1 |

## Android Studio'da çalıştırma

Bir kez: Node.js 24+, Android Studio (son sürüm), Python 3 (Mac'te hazır gelir).

```
cd mobil
npm install
npm run sync:android   # esma-zikir → www, sonra Android projesine kopyalar
npm run android        # Android Studio'da mobil/android açılır
```

Android Studio'da: üstteki cihaz listesinden bir emülatör (Device Manager > Create Virtual Device) ya da
USB ile bağlı telefonu seçip ▶ Run. Telefonda önce Ayarlar > Telefon hakkında > Yapı numarasına 7 kez
dokunup Geliştirici seçenekleri > USB hata ayıklamayı açın.

`esma-zikir/` veya `mobil/kaynak/` içinde bir şey değişince yeniden `npm run sync:android` çalıştırın.

## Depoya girmeyenler

`node_modules/`, `mobil/www/` (üretilir), derleme çıktıları ve **imza anahtarı (.jks/.keystore)**.
İmza anahtarını ve şifresini depoya koymayın, güvenli bir yerde ayrıca saklayın.
