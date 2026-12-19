# PALBull

Statik (derleme gerektirmeyen) hesaplama paneli. Sekiz hazır tema (`js/core/tema.js`). Kayarak sayfa geçişleri, gradyan tasarım.

## GitHub'a yükleme (GitHub Pages)
1. Bu klasördeki **tüm dosya ve klasörleri** depo köküne yükleyin (`index.html` kökte olmalı).
2. Depoda **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`** seçin.
3. Birkaç dakika sonra `https://<kullanıcı>.github.io/<depo>/` adresinde açılır. Dosyaya çift tıklayarak değil, bir web sunucusu üzerinden açılmalıdır (veri dosyaları `fetch` ile okunur).

## Yapı
- `index.html` ana uygulama, `dashboard.html` giriş kapısı.
- `css/base.css` iskelet ve menü, `css/ui.css` ortak bileşenler (sabit hesaplama paneli `.calc`), sayfa stilleri `css/<sayfa>.css` (menü grupları ve hizmet dışı ekranı: `css/menu.css`); `js/core/tema.js` tema renkleri.
- `js/pages/*.js` PALBull modülleri (gösterge paneli, gecikme, kademe 1.2 / yeni / 3. versiyon, fatura, limit, zam, iban, QR kod, KPR), `data/*.json` fiyat, limit, duyuru ve ayarlar; menü `data/config.json`'dan oluşur.
- Logo, metin tabanlı "PALBull" kutusudur (`.emb` sınıfı, `css/base.css`); görsel dosya gerektirmez.
- **KPR** sayfası (`js/pages/kpr.js`, `css/kpr.css`): Excel (.xlsx/.xls) dosyası tarayıcıda okunur, sunucuya gönderilmez. Genel, Müşteri Hizmetleri ve 187 özetleri, grafikler ve ulaşılabilirlik dahil tablo tek sayfada görünür. Menü adı `data/config.json` içindeki `kpr` kaydından gelir. xlsx ve Chart.js yalnızca bu sayfada cdnjs'den yüklenir.
- Yan menü yalnızca gösterge panelinde sabit açıktır; diğer sayfalarda seçim sonrası kapanır. Menüdeki yıldızla en fazla 3 favori seçilir, tarayıcıda (`localStorage`, `pb-fav`) saklanır ve gösterge panelinde görünür.
- QR kod (`js/core/qr.js` kodlayıcı, `js/pages/qr.js` sayfa): bağlantı, metin, Wi-Fi, konum, e-posta, telefon, SMS, WhatsApp ve kişi kartı; PNG/SVG indirme. Dış kütüphane gerektirmez.
- Temalar `js/core/tema.js` dosyasında; varsayılan tema oradaki `PB_VARSAYILAN_TEMA` satırından değiştirilir (varsayılan: `kis`).
- 2. kademe uyarısı: `PB.k2()` (`js/core/util.js`) logolu rozet üretir; kademe tablolarında ilgili satırda görünür.
- Bakım modu (`js/core/bakim.js`, `css/bakim.css`, `data/bakim.json`) `index.html` ve `dashboard.html`'e bağlıdır; siteyi açık tutmak için `data/bakim.json` içinde `"aktif": false` olmalıdır.

## Modülleri açma/kapatma ve menü grupları
Tüm ayarlar `data/config.json` içindedir; kod değiştirmek gerekmez.

- **Sayfayı devre dışı bırakmak:** ilgili modülün kaydına `"aktif": false` yazın, tekrar açmak için `true` yapın (alan yoksa modül açıktır). Devre dışı modül menüde kilit simgesi ve "Hizmet dışı" etiketiyle soluk görünür; sayfası açılınca "hizmet dışı" ekranı çıkar. İsteğe bağlı olarak o ekranda gösterilecek metinler: `"mesaj"` ve `"not"` (ör. `"not": "Tahmini devreye alma 08:00"`).
- **Menü grupları:** `"gruplar"` listesi menüdeki başlıkları tanımlar; her modül `"grup"` alanıyla bir gruba bağlanır. `"katlanir": true` olan grup kapalı gelir, başlığına tıklanınca açılır (açık sayfa o grubun içindeyse kendiliğinden açılır). Bir modülü başka gruba taşımak için yalnızca `"grup"` değerini değiştirin; menüdeki sıra `modules` dizisindeki sıradır.
- Kod: `PB.aktif()` (`js/core/util.js`), menü ve "hizmet dışı" ekranı `js/core/app.js`, stiller `css/menu.css`.

## Kademeli Tarife Hesaplama · Güncel Arayüz (`js/pages/kademe4.js`, `css/kademe4.css`)
Kademe tespiti **toplam limit yöntemiyle** yapılır (eski ay ay günlük ortalama karşılaştırması bu sayfada kullanılmaz):

1. Dönemdeki her ay için `gün sayısı × o ayın günlük limiti` hesaplanır ve toplanır → **toplam limit**.
2. Müşterinin (merkezi sistemde daire başı) toplam tüketimi toplam limiti **aşarsa tüm dönem 2. kademe**, aşmazsa **tüm dönem 1. kademe** olur (eşitlik 1. kademedir).
3. Tutar: tüketim, dönemin gün sayısına bölünüp aylara gün oranında paylaştırılır; her ay, kademeye uygun kendi birim fiyatıyla çarpılır ve toplanır.

Örnek: 15.11.2026 – 15.12.2026, 270 sm³ → 30 gün, günlük ort. 9 sm³; limitler Kasım 5, Aralık 15 ise `16×5 + 14×15 = 290 sm³`; 270 ≤ 290 olduğundan tüm dönem 1. kademe. Son okuma günü dönem dışıdır. Hızlı gün (30/60/90) düğmeleri bu sayfada yoktur. Diğer kademe sayfaları (`kademe3`, `payolcer`) eski yöntemle çalışmaya devam eder.

## Telifsiz kaynaklar
- İkonlar: [Lucide](https://lucide.dev) — ISC (CDN)
- Bayraklar: [flag-icons](https://github.com/lipis/flag-icons) — MIT (CDN)
- Yazı tipleri: Plus Jakarta Sans, Sora — SIL Open Font License (Google Fonts)
- Kur verisi: ExchangeRate-API; altın: gold-api.com / xaus.com (anahtarsız, ücretsiz)

Altın değerleri uluslararası ons fiyatından hesaplanır; kuyumcu/işçilik farkı içermez.
