/* PALBull TEMALARI: renklerin tamamı bu dosyada. */

/* ▼▼▼ VARSAYILAN TEMAYI BURADAN DEĞİŞTİRİN ▼▼▼ */
const PB_VARSAYILAN_TEMA = 'yilbasi';
/* Seçenekler: mavi, gold, pembe, koyu, yilbasi, yaz, kis, yesil, orman, cicekli */

(function () {
  'use strict';
  /* c: logo ve düğme geçişi (3 renk) · p: vurgu · bg: zemin · sus: arkada süzülen süsler */
  const T = {
    mavi:    { ad: 'Mavi',        c: ['#0ea5e9', '#2563eb', '#4f46e5'], p: '#2563eb', bg: '#f7faff' },
    gold:    { ad: 'Gold',        c: ['#c8961e', '#a87410', '#7c5309'], p: '#96690c', bg: '#fbf7ec' },
    pembe:   { ad: 'Pembe Gradyan', c: ['#ff5c9d', '#e11d74', '#a83ee8'], p: '#d61f6f', bg: '#fff4f9' },
    koyu:    { ad: 'Koyu',        c: ['#3b82f6', '#6366f1', '#8b5cf6'], p: '#7aa2ff', bg: '#0f1424', koyu: true },
    yilbasi: { ad: 'Yılbaşı',     c: ['#d62839', '#a4161a', '#146b3a'], p: '#b91c2c', bg: '#f8f5f0', sus: ['❄️', '🎄', '🎁', '❄️', '⭐'] },
    yaz:     { ad: 'Yaz',         c: ['#f59e0b', '#f4621f', '#e0457b'], p: '#d9530f', bg: '#fff8ec', sus: ['☀️', '🌴', '🍉', '🐚'] },
    kis:     { ad: 'Kış',         c: ['#4ba3d1', '#2f6f9f', '#33507d'], p: '#2a6590', bg: '#eef6fb', sus: ['❄️'] },
    yesil:   { ad: 'Yeşil',       c: ['#22c55e', '#0f9d58', '#0d7c70'], p: '#0b8048', bg: '#f3fbf5' },
    orman:   { ad: 'Orman',       c: ['#4d7c2f', '#2f5d34', '#1f4a45'], p: '#35652f', bg: '#eef2e6', sus: ['🍃', '🌲', '🍂'] },
    cicekli: { ad: 'Çiçekli',     c: ['#f472b6', '#c0569f', '#7c6ad6'], p: '#b4438c', bg: '#fff7fb', sus: ['🌸', '🌼', '🌷', '🌺'] }
  };
  const root = document.documentElement;
  const ilk = T[PB_VARSAYILAN_TEMA] ? PB_VARSAYILAN_TEMA : 'mavi';
  let secili = ilk;
  /* Varsayılanı değiştirirseniz herkes yeni temayı görür; sonra isteyen yine kendi temasını seçebilir. */
  try {
    const k = JSON.parse(localStorage.getItem('pb-tema'));
    if (k && k.v === ilk && T[k.t]) secili = k.t;
  } catch (e) {}

  const mix = (a, o, b) => `color-mix(in srgb,${a} ${o}%,${b})`;

  function susle(liste) {
    const bg = document.querySelector('.bgfx');
    if (!bg) return;
    bg.querySelectorAll('b').forEach(x => x.remove());
    if (!liste) return;
    for (let n = 0; n < 18; n++) {
      const b = document.createElement('b');
      b.textContent = liste[n % liste.length];
      b.style.cssText = `left:${(n * 37) % 100}%;font-size:${14 + (n % 4) * 5}px;animation-duration:${14 + (n % 7) * 3}s;animation-delay:-${n * 2.3}s`;
      bg.appendChild(b);
    }
  }

  function uygula(id) {
    secili = id;
    const t = T[id], [a, b, c] = t.c, koyu = !!t.koyu;
    const zemin = koyu ? '#171d31' : '#fff';
    const v = {
      '--p': t.p, '--p2': c, '--neon': t.p,
      '--pl': mix(t.p, koyu ? 24 : 12, zemin),
      '--pt': koyu ? '#b9ccff' : mix(t.p, 80, '#000'),
      '--grad': `linear-gradient(120deg,${a} 0%,${b} 50%,${c} 100%)`,
      '--grad2': `linear-gradient(135deg,${a},${b} 55%,${c})`,
      '--bg': t.bg,
      '--bgimg': `radial-gradient(900px 520px at 0% -8%,${mix(a, 16, 'transparent')},transparent 60%),radial-gradient(800px 520px at 100% 0%,${mix(c, 13, 'transparent')},transparent 58%),linear-gradient(${t.bg},${t.bg})`,
      '--card': zemin,
      '--card2': koyu ? '#1f2740' : mix(t.p, 6, '#fff'),
      '--line': koyu ? '#2c3554' : mix(t.p, 14, '#fff'),
      '--tx': koyu ? '#edf0fa' : mix(t.p, 18, '#0d1226'),
      '--mut': koyu ? '#9aa5c6' : mix(t.p, 18, '#5f6782'),
      '--glass': koyu ? 'rgba(23,29,49,.8)' : 'rgba(255,255,255,.8)',
      '--sh': `0 1px 2px rgba(0,0,0,.06),0 14px 34px -18px ${mix(t.p, 40, 'transparent')}`,
      '--ok': koyu ? '#4ade80' : '#0e9f55', '--okbg': koyu ? '#123324' : '#e2f7ea',
      '--bad': koyu ? '#ff7a8f' : '#d1203f', '--badbg': koyu ? '#3b1822' : '#fde7ec',
      '--warn': koyu ? '#fbbf5a' : '#935606', '--warnbg': koyu ? '#3a2c12' : '#fff2d3',
      '--f1': a, '--f2': c, '--f3': b
    };
    for (const k in v) root.style.setProperty(k, v[k]);
    root.style.colorScheme = koyu ? 'dark' : 'light';
    root.dataset.theme = id;

    let fav = document.getElementById('fav');
    if (!fav) { fav = document.createElement('link'); fav.rel = 'icon'; fav.id = 'fav'; document.head.appendChild(fav); }
    fav.href = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="${b}"/><text x="24" y="28" font-family="Arial" font-size="11" font-weight="800" text-anchor="middle" textLength="40" lengthAdjust="spacingAndGlyphs" fill="#fff">PALBull</text></svg>`);

    susle(t.sus);
    const ad = document.getElementById('modeT');
    if (ad) ad.textContent = t.ad + ' Tema';
    dispatchEvent(new Event('pb-theme'));
  }

  /* Üst çubuk ve yan menü düğmeleri tema listesini açar */
  function bagla() {
    const kutu = document.createElement('div');
    kutu.className = 'temalar'; kutu.hidden = true;
    for (const id in T) {
      const d = document.createElement('button');
      d.type = 'button'; d.dataset.id = id;
      d.innerHTML = `<i style="background:linear-gradient(135deg,${T[id].c.join()})"></i>${T[id].ad}`;
      d.onclick = () => {
        uygula(id); kutu.hidden = true;
        try { localStorage.setItem('pb-tema', JSON.stringify({ t: id, v: ilk })); } catch (e) {}
      };
      kutu.appendChild(d);
    }
    document.body.appendChild(kutu);
    const ac = e => {
      e.stopPropagation();
      kutu.hidden = !kutu.hidden;
      kutu.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.id === secili));
    };
    document.getElementById('theme').onclick = ac;
    document.getElementById('mode').onclick = ac;
    document.addEventListener('click', e => { if (!kutu.contains(e.target)) kutu.hidden = true; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') kutu.hidden = true; });
    uygula(secili);
  }

  window.PB_TEMA = { bagla };
  uygula(secili);
  addEventListener('DOMContentLoaded', () => susle(T[secili].sus), { once: true });
})();
