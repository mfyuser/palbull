# PALBull

Statik (derleme gerektirmeyen) hesaplama paneli. Aydınlık / karanlık tema, gradyan tasarım, kayarak sayfa geçişleri.

## GitHub'a yükleme (GitHub Pages)
1. Bu klasördeki **tüm dosya ve klasörleri** depo köküne yükleyin (`index.html` kökte olmalı).
2. Depoda **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`** seçin.
3. Birkaç dakika sonra `https://<kullanıcı>.github.io/<depo>/` adresinde açılır. Dosyaya çift tıklayarak değil, bir web sunucusu üzerinden açılmalıdır (veri dosyaları `fetch` ile okunur).

## Yapı
- `index.html` ana uygulama, `dashboard.html` giriş kapısı.
- `css/base.css` tema renkleri ve iskelet (renkleri yalnızca buradan değiştirin), `css/modern.css` bileşen tasarımları.
- `js/hesap/modules.js` **239 hesaplama modülü**; yenisi için `A("id","Kategori","Ad",[[alan,etiket,varsayılan]],function(v){return [[etiket,değer]]})` satırı eklenir. Kategoriler menüde kapalı gelir, tıklanınca açılır.
- `js/pages/*.js` PALBull modülleri, `data/*.json` fiyat, limit, duyuru ve ayarlar.
- 2. kademe uyarısı: `PB.k2()` (`js/core/util.js`) PALBull logolu rozet üretir; kademe tablolarında ilgili satırda görünür.
- Bakım modu dosyaları (`js/core/bakim.js`, `css/bakim.css`) eskisi gibi isteğe bağlıdır; `index.html`'e eklenmediği sürece devrede değildir.

## Telifsiz kaynaklar (CDN'den yüklenir)
- İkonlar: [Lucide](https://lucide.dev) — ISC lisansı
- Bayraklar: [flag-icons](https://github.com/lipis/flag-icons) — MIT lisansı
- Yazı tipleri: Plus Jakarta Sans, Sora — SIL Open Font License (Google Fonts)
- Kur verisi: ExchangeRate-API; altın: gold-api.com / xaus.com (anahtarsız, ücretsiz)

Altın değerleri uluslararası ons fiyatından hesaplanır; kuyumcu/işçilik farkı içermez.
