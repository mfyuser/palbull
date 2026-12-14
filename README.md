# PALBull

Statik (derleme gerektirmeyen) hesaplama paneli. İki tema: **Aydınlık** (pembe-mor vurgu) ve **Mavi Gradyan** (beyaz zemin, mavi gradyan vurgu). Kayarak sayfa geçişleri, gradyan tasarım.

## GitHub'a yükleme (GitHub Pages)
1. Bu klasördeki **tüm dosya ve klasörleri** depo köküne yükleyin (`index.html` kökte olmalı).
2. Depoda **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`** seçin.
3. Birkaç dakika sonra `https://<kullanıcı>.github.io/<depo>/` adresinde açılır. Dosyaya çift tıklayarak değil, bir web sunucusu üzerinden açılmalıdır (veri dosyaları `fetch` ile okunur).

## Yapı
- `index.html` ana uygulama, `dashboard.html` giriş kapısı.
- `css/base.css` tema renkleri (aydınlık: `:root`, mavi gradyan: `:root[data-theme="blue"]`) ve iskelet; `css/modern.css` bileşen tasarımları.
- `js/pages/*.js` PALBull modülleri (gösterge paneli, gecikme, kademe, fatura, limit, zam, iban), `data/*.json` fiyat, limit, duyuru ve ayarlar; menü `data/config.json`'dan oluşur.
- Logo, metin tabanlı "PAL" kutusudur (`.emb` sınıfı, `css/base.css`); görsel dosya gerektirmez.
- **KPR** sayfası (`js/pages/kpr.js`, `css/kpr.css`): Excel (.xlsx/.xls) dosyası tarayıcıda okunur, sunucuya gönderilmez. Genel, Müşteri Hizmetleri ve 187 özetleri, grafikler ve ulaşılabilirlik dahil tablo tek sayfada görünür. Menü adı `data/config.json` içindeki `kpr` kaydından gelir. xlsx ve Chart.js yalnızca bu sayfada cdnjs'den yüklenir.
- Varsayılan tema aydınlıktır; seçim tarayıcıda saklanır (`pb-theme`: `light` / `blue`).
- 2. kademe uyarısı: `PB.k2()` (`js/core/util.js`) logolu rozet üretir; kademe tablolarında ilgili satırda görünür.
- Bakım modu (`js/core/bakim.js`, `css/bakim.css`, `data/bakim.json`) `index.html` ve `dashboard.html`'e bağlıdır; siteyi açık tutmak için `data/bakim.json` içinde `"aktif": false` olmalıdır.

## Telifsiz kaynaklar
- İkonlar: [Lucide](https://lucide.dev) — ISC (CDN)
- Bayraklar: [flag-icons](https://github.com/lipis/flag-icons) — MIT (CDN)
- Yazı tipleri: Plus Jakarta Sans, Sora — SIL Open Font License (Google Fonts)
- Kur verisi: ExchangeRate-API; altın: gold-api.com / xaus.com (anahtarsız, ücretsiz)

Altın değerleri uluslararası ons fiyatından hesaplanır; kuyumcu/işçilik farkı içermez.
