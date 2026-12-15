# PALBull

Statik (derleme gerektirmeyen) hesaplama paneli. Sekiz hazır tema (`js/core/tema.js`). Kayarak sayfa geçişleri, gradyan tasarım.

## GitHub'a yükleme (GitHub Pages)
1. Bu klasördeki **tüm dosya ve klasörleri** depo köküne yükleyin (`index.html` kökte olmalı).
2. Depoda **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`** seçin.
3. Birkaç dakika sonra `https://<kullanıcı>.github.io/<depo>/` adresinde açılır. Dosyaya çift tıklayarak değil, bir web sunucusu üzerinden açılmalıdır (veri dosyaları `fetch` ile okunur).

## Yapı
- `index.html` ana uygulama, `dashboard.html` giriş kapısı.
- `css/base.css` iskelet ve menü, `css/ui.css` ortak bileşenler (sabit hesaplama paneli `.calc`), sayfa stilleri `css/<sayfa>.css`; `js/core/tema.js` tema renkleri.
- `js/pages/*.js` PALBull modülleri (gösterge paneli, gecikme, kademe 1.2 / yeni / 3. versiyon, fatura, limit, zam, iban, QR kod, KPR), `data/*.json` fiyat, limit, duyuru ve ayarlar; menü `data/config.json`'dan oluşur.
- Logo, metin tabanlı "PALBull" kutusudur (`.emb` sınıfı, `css/base.css`); görsel dosya gerektirmez.
- **KPR** sayfası (`js/pages/kpr.js`, `css/kpr.css`): Excel (.xlsx/.xls) dosyası tarayıcıda okunur, sunucuya gönderilmez. Genel, Müşteri Hizmetleri ve 187 özetleri, grafikler ve ulaşılabilirlik dahil tablo tek sayfada görünür. Menü adı `data/config.json` içindeki `kpr` kaydından gelir. xlsx ve Chart.js yalnızca bu sayfada cdnjs'den yüklenir.
- Yan menü yalnızca gösterge panelinde sabit açıktır; diğer sayfalarda seçim sonrası kapanır. Menüdeki yıldızla en fazla 3 favori seçilir, tarayıcıda (`localStorage`, `pb-fav`) saklanır ve gösterge panelinde görünür.
- QR kod (`js/core/qr.js` kodlayıcı, `js/pages/qr.js` sayfa): bağlantı, metin, Wi-Fi, konum, e-posta, telefon, SMS, WhatsApp ve kişi kartı; PNG/SVG indirme. Dış kütüphane gerektirmez.
- Temalar `js/core/tema.js` dosyasında; varsayılan tema oradaki `PB_VARSAYILAN_TEMA` satırından değiştirilir (varsayılan: `kis`).
- 2. kademe uyarısı: `PB.k2()` (`js/core/util.js`) logolu rozet üretir; kademe tablolarında ilgili satırda görünür.
- Bakım modu (`js/core/bakim.js`, `css/bakim.css`, `data/bakim.json`) `index.html` ve `dashboard.html`'e bağlıdır; siteyi açık tutmak için `data/bakim.json` içinde `"aktif": false` olmalıdır.

## Telifsiz kaynaklar
- İkonlar: [Lucide](https://lucide.dev) — ISC (CDN)
- Bayraklar: [flag-icons](https://github.com/lipis/flag-icons) — MIT (CDN)
- Yazı tipleri: Plus Jakarta Sans, Sora — SIL Open Font License (Google Fonts)
- Kur verisi: ExchangeRate-API; altın: gold-api.com / xaus.com (anahtarsız, ücretsiz)

Altın değerleri uluslararası ons fiyatından hesaplanır; kuyumcu/işçilik farkı içermez.
