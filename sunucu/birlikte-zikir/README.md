# Birlikte Zikir sunucusu

Küçük bir Cloudflare Worker ve D1 (SQLite) veritabanı. Ücretsiz katman bu iş için fazlasıyla yeter (günde 100.000 istek).
Sunucunun adresi uygulamaya yazılmadıkça Birlikte Zikir uygulamada görünmez.

## Kurulum (bir kez, yaklaşık 10 dakika)

1. https://dash.cloudflare.com adresinde ücretsiz bir hesap açın.
2. Bu klasörde bir terminal açıp şu komutları çalıştırın:

```
npm install
npx wrangler login
npx wrangler d1 create birlikte-zikir
```

3. Son komutun çıktısındaki `database_id` değerini `wrangler.toml` içindeki `BURAYA_D1_KIMLIGI` yerine yazın.
4. Tabloları kurun ve yayına alın:

```
npm run db:init
npm run deploy
```

5. Çıktıda `https://birlikte-zikir.<hesap-adınız>.workers.dev` gibi bir adres görünür. Bu adresi `esma-zikir/js/birlikte.js` dosyasının başındaki `BZ_API` satırına yazın:

```js
const BZ_API=(window.BZ_API_OVERRIDE||'https://birlikte-zikir.<hesap-adınız>.workers.dev').replace(/\/$/,'');
```

6. `mobil` klasöründe `npm run sync` çalıştırın.

Uygulamalar mağazaya çıkınca `wrangler.toml` içindeki `APPSTORE_URL` ve `PLAY_URL` değerlerini doldurup `npm run deploy` ile yeniden yayınlayın. Böylece davet sayfasında indirme düğmeleri de görünür.

## Ne saklanır

- **Grup:** kod, zikir türü, hedef, niyet metni (en çok 60 harf, bağlantılar silinir), toplam, kişi sayısı, bitiş tarihi.
- **Katkı:** cihaz kimliğinin SHA-256 özeti ve o cihazın eklediği sayı. Ham kimlik, ad, e-posta, konum ya da IP saklanmaz. IP yalnızca günlük grup açma sınırı için özetlenir.
- **Sınırlar:**
  - Bir cihaz günde en çok 10, bir IP en çok 40 grup açabilir.
  - Tek seferde en çok 1.000 sayı eklenebilir.
  - Hedef 33 ile 1.000.000 arasında olmalıdır.

## App Store gizlilik etiketi

Bu özellik açıkken App Store Connect'te "Veri toplanmıyor" yerine şunları işaretleyin:

- **Diğer Kullanıcı İçeriği:** niyet metni. Uygulama işlevi için, kişiyle ilişkilendirilmez, takip için kullanılmaz.
- **Tanımlayıcılar › Cihaz kimliği:** aynı şekilde işaretlenir.

Google Play Veri Güvenliği formunda da bunlar aynı şekilde belirtilir.

## API

| İstek | Açıklama |
|---|---|
| `POST /g` | `{z, target, title, ends, did, lang}`: grup açar, `{code, key, group}` döner. `key` yalnızca açan cihazda saklanır. |
| `GET /g/KOD?did=` | Grubu ve bu cihazın katkısını (`mine`) verir. |
| `POST /g/KOD/add` | `{did, n}`: sayı ekler. `n` -100 ile 1000 arasında olabilir; eksi değer geri almak içindir. |
| `POST /g/KOD/close` | `{key}`: grubu sonlandırır. |
| `GET /k/KOD` | Paylaşılan davet sayfası (TR/EN/AR). "Uygulamada aç" düğmesi `esmazikir://bz/KOD` adresini açar. |

## Yerelde deneme

```
npx wrangler d1 execute birlikte-zikir --local --file=schema.sql
npx wrangler dev --local
```
