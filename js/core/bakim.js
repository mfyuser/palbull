/* Bakım modu: data/bakim.json içinde "aktif": true yapılınca TÜM sayfalar (kayıtlı bağlantılar dahil)
   bakım ekranını gösterir. Her html dosyasının <head> kısmına bu dosya eklenir; başka kod değişmez.
   - Dosya okunamazsa site normal açılır (bakım yüzünden site yanlışlıkla kapanmaz).
   - Bakım ekranı dakikada bir kontrol eder; "aktif": false olunca sayfa kendiliğinden açılır.
   - Tasarımı denemek için: index.html?bakim-onizle  (aktif false olsa bile ekranı gösterir) */
(function () {
  'use strict';
  const script = document.currentScript, root = document.documentElement;
  const jsonUrl = () => new URL('../../data/bakim.json?t=' + Date.now(), script.src).href;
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
        <span class="bk-logo"><svg viewBox="10 14 492 480" aria-hidden="true"><path d="M68.596 28.182c-86.767 50.67-51.027 136.884 123.35 136.884l2.835-70.433c-71.07 14-169.105 15.57-126.184-66.45zm378.455 0c42.92 82.022-55.114 80.45-126.185 66.45l2.836 70.434c174.378 0 210.117-86.213 123.35-136.884zM174.206 220.768c-3.798.104-7.758.785-11.816 2.087c-1.887 29.822 11.63 50.308 48.516 39.88c-.462-26.26-16.194-42.53-36.7-41.967m167.213 0c-20.507-.563-36.24 15.707-36.7 41.966c36.886 10.43 50.404-10.057 48.518-39.88c-4.058-1.3-8.02-1.982-11.818-2.086m-53.123 162.7l-10.793 15.266c15.535 10.978 19.19 32.196 8.21 47.73C274.736 462 253.533 465.64 238 454.663c-15.535-10.978-19.19-32.193-8.21-47.728a34.2 34.2 0 0 1 7.288-7.543l-11.263-14.894a52.9 52.9 0 0 0-11.292 11.645c-16.805 23.784-11.098 56.982 12.685 73.788s56.956 11.098 73.762-12.686s11.11-56.967-12.672-73.773z"/></svg></span>
        <div class="bk-wm wm"><b>PAL</b>Bull</div>
        <span class="bk-badge"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>Planlı bakım</span>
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
