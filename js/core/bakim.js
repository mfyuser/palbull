/* Bakım modu: data/bakim.json içinde "aktif": true yapılınca TÜM sayfalar (kayıtlı bağlantılar dahil)
   bakım ekranını gösterir. Her html dosyasının <head> kısmına bu dosya eklenir; başka kod değişmez.
   - Dosya okunamazsa site normal açılır (bakım yüzünden site yanlışlıkla kapanmaz).
   - Bakım ekranı dakikada bir kontrol eder; "aktif": false olunca sayfa kendiliğinden açılır.
   - Tasarımı denemek için: index.html?bakim-onizle  (aktif false olsa bile ekranı gösterir) */
(function () {
  'use strict';
  const script = document.currentScript, root = document.documentElement;
  const jsonUrl = () => new URL('../../data/bakim.json?t=' + Date.now(), script.src).href;
  const bullUrl = new URL('../../assets/bull.png', script.src).href;
  const preview = /[?&]bakim-onizle(?:[=&#]|$)/.test(location.search);
  const VARSAYILAN = {
    baslik: 'Bakımdayız',
    mesaj: 'PALBull şu anda planlı bakım çalışması nedeniyle geçici olarak hizmet vermemektedir. Lütfen daha sonra tekrar deneyin.',
    not: ''
  };

  root.classList.add('bakim-bekle'); /* karar verilene kadar sayfa gizli kalır (içerik göz kırpmaz) */
  const goster = () => root.classList.remove('bakim-bekle');
  const yukle = () => fetch(jsonUrl(), { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)));
  const hazir = fn => document.body ? fn() : addEventListener('DOMContentLoaded', fn, { once: true });

  function ciz(cfg) {
    const c = Object.assign({}, VARSAYILAN, cfg);
    document.title = c.baslik + ' · PALBull';
    document.body.className = 'bakim';
    document.body.innerHTML =
      `<main class="bk-card" role="status" aria-live="polite">
        <img class="bk-bull" src="${bullUrl}" alt="PALBull">
        <div class="bk-wm wm"><b>PAL</b>Bull</div>
        <span class="bk-badge"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>Bakım Çalışması</span>
        <h1 id="bkT"></h1>
        <p id="bkM"></p>
        <div class="bk-note" id="bkN" hidden></div>
        <div class="bk-track" aria-hidden="true"><span></span></div>
        <button class="bk-btn" id="bkR" type="button">Yeniden dene</button>
        <small>Bakım bitince bu sayfa kendiliğinden açılır.</small>
      </main>`;
    document.getElementById('bkT').textContent = c.baslik;
    document.getElementById('bkM').textContent = c.mesaj;
    if (c.not) { const n = document.getElementById('bkN'); n.textContent = c.not; n.hidden = false; }
    document.getElementById('bkR').onclick = () => location.reload();
  }

  /* app.js açılışta bunu bekler: true ise uygulama hiç başlatılmaz */
  window.PB_BAKIM = new Promise(resolve => {
    let bitti = false;
    const bitir = v => { if (bitti) return false; bitti = true; clearTimeout(zaman); resolve(v); return true; };
    const zaman = setTimeout(() => { if (bitir(false)) goster(); }, 5000);

    yukle().then(cfg => {
      if (bitti) return;
      if (!(preview || cfg.aktif === true)) { bitir(false); return goster(); }
      bitir(true);
      hazir(() => { ciz(cfg); goster(); });
      if (!preview) setInterval(() => yukle().then(c => { if (c.aktif !== true) location.reload(); }).catch(() => {}), 60000);
    }).catch(e => { console.warn('bakim.json okunamadı, site normal açılıyor:', e); if (bitir(false)) goster(); });
  });
})();
