/* Uygulama kabuğu: menü, yönlendirme (#/sayfa), kayarak sayfa geçişi, tema (aydınlık/mavi gradyan), arama, kur servisi */
(function () {
  const { $, $$, icon } = PB;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  PB.tag = m => {
    const t = m.etiket || (m.test ? 'Test' : '');
    return t ? `<span class="tag ${t.toLocaleLowerCase('tr') === 'yeni' ? 'yeni' : ''}">${t}</span>` : '';
  };
  const HOME = { id: 'home', title: 'Gösterge Paneli', desc: '', icon: 'dash' };
  const mobile = () => innerWidth <= 1000;

  /* Başlık/ikon kaynağı: gösterge paneli + data/config.json modülleri */
  PB.meta = id => id === 'home' ? HOME : PB.data.config.modules.find(m => m.id === id);
  const pageOf = id => PB.pages[id];
  const hue = i => `--hc:var(--h${i % 8 + 1})`;

  /* ---- Menü ---- */
  function buildNav() {
    const mods = PB.data.config.modules;
    const dup = t => mods.filter(m => m.title === t).length > 1;
    $('#nav').innerHTML =
      `<div class="nav-sec">MENÜ</div>
       <a class="nav-item" href="#/" data-id="home"><span class="ni" style="${hue(0)}">${icon('dash', 17)}</span><span class="nt">Gösterge Paneli</span></a>
       <div class="nav-sec">MODÜLLER</div>
       ${mods.map((m, i) => `<a class="nav-item" href="#/${m.id}" data-id="${m.id}"><span class="ni" style="${hue(i + 1)}">${icon(m.icon, 17)}</span><span class="nt">${m.title}${dup(m.title) && m.desc ? `<small>${m.desc.length < 24 ? m.desc : ''}</small>` : ''}</span>${PB.tag(m)}</a>`).join('')}`;
  }
  PB.order = () => ['home', ...PB.data.config.modules.map(m => m.id)];

  /* ---- Yönlendirme + kayarak geçiş ---- */
  let prev = null, token = 0, outAnim = null;
  function route() {
    const id = location.hash.replace(/^#\/?/, '').split('?')[0] || 'home';
    const meta = PB.meta(id), page = pageOf(id);
    if (!meta || !page) { location.replace('#/'); return; }
    const v = $('#view'), ord = PB.order(), dir = prev === null ? 1 : (ord.indexOf(id) >= ord.indexOf(prev) ? 1 : -1);
    const tk = ++token;
    const enter = () => {
      PB.runCleanups();
      outAnim && outAnim.cancel();
      document.title = (id === 'home' ? '' : meta.title + ' · ') + 'PALBull';
      v.dataset.page = id;
      v.innerHTML = `<div class="head"><div><h1>${meta.title}${PB.tag(meta)}</h1><p id="pdesc">${meta.desc || ''}</p></div><div class="actions" id="pact"></div></div><div id="pbody"></div>`;
      try { page.mount($('#pbody'), id); }
      catch (e) { console.error(e); $('#pbody').innerHTML = `<div class="alert">Sayfa yüklenemedi: ${e.message}</div>`; }
      $$('#nav [data-id]').forEach(a => a.classList.toggle('active', a.dataset.id === id));
      scrollTo(0, 0);
      if (mobile()) document.body.classList.remove('collapsed');
      v.classList.add('enter'); setTimeout(() => v.classList.remove('enter'), 1100);
      if (!reduced && prev !== null) v.animate([{ opacity: 0, transform: `translateX(${dir * 70}px) scale(.985)` }, { opacity: 1, transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)' });
      prev = id;
    };
    if (reduced || prev === null) return enter();
    outAnim = v.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 50}px) scale(.99)` }], { duration: 200, easing: 'ease-in', fill: 'forwards' });
    outAnim.finished.then(() => tk === token && enter()).catch(() => {});
  }

  /* ---- Tema: aydınlık / mavi gradyan ---- */
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    const [c1, c2] = t === 'blue' ? ['#0ea5e9', '#4f46e5'] : ['#ff4d6d', '#8b3dff'];
    $('#fav').href = 'data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="48" height="48" rx="12" fill="url(#g)"/><text x="24" y="31" font-family="Arial,Helvetica,sans-serif" font-size="17" font-weight="800" text-anchor="middle" fill="#fff">PAL</text></svg>`);
    $('#modeT').textContent = t === 'blue' ? 'Mavi Gradyan Tema' : 'Aydınlık Tema';
    dispatchEvent(new Event('pb-theme'));
  }
  function initTheme() {
    let t = 'light';
    try { const s = localStorage.getItem('pb-theme'); t = s === 'blue' || s === 'dark' ? 'blue' : 'light'; } catch (e) {}
    applyTheme(t);
    const flip = () => { t = t === 'blue' ? 'light' : 'blue'; applyTheme(t); try { localStorage.setItem('pb-theme', t); } catch (e) {} };
    $('#theme').onclick = flip; $('#mode').onclick = flip;
  }

  /* ---- Arama ---- */
  function initSearch() {
    const q = $('#q'), box = $('#results');
    const items = () => [HOME, ...PB.data.config.modules];
    let sel = 0;
    const close = () => box.classList.remove('open');
    const paint = () => $$('a', box).forEach((a, i) => a.classList.toggle('sel', i === sel));
    const go = () => { const a = $$('a[href]', box)[sel]; if (a) { location.hash = a.getAttribute('href'); q.value = ''; q.blur(); close(); } };
    q.addEventListener('input', () => {
      const v = q.value.trim().toLocaleLowerCase('tr'); if (!v) return close();
      const hits = items().filter(m => m.title.toLocaleLowerCase('tr').includes(v)).slice(0, 14); sel = 0;
      box.innerHTML = hits.length ? hits.map(h => `<a href="#/${h.id === 'home' ? '' : h.id}">${h.title}<small>${h.sub || (h.id === 'home' ? 'Sayfa' : 'PALBull')}</small></a>`).join('') : '<a style="color:var(--mut)">Sonuç bulunamadı</a>';
      paint(); box.classList.add('open');
    });
    q.addEventListener('keydown', e => {
      const n = $$('a[href]', box).length;
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % n; paint(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + n) % n; paint(); }
      if (e.key === 'Enter') go(); if (e.key === 'Escape') { q.blur(); close(); }
    });
    box.addEventListener('click', () => { q.value = ''; close(); });
    document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); q.focus(); } });
    document.addEventListener('click', e => { if (!e.target.closest('.search')) close(); });
  }

  /* ---- Kur + altın servisi ---- */
  const hhmm = () => new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const sane = o => o > 500 && o < 50000;
  async function ons(rates) {                       // 1) kur servisinin XAU değeri 2) gold-api.com 3) xaus.com
    if (rates.XAU > 0 && sane(1 / rates.XAU)) return { v: 1 / rates.XAU, src: 'ExchangeRate-API' };
    const tries = [['https://api.gold-api.com/price/XAU', d => d.price, 'gold-api.com'], ['https://xaus.com/api/v1/spot', d => d.spot_usd_oz, 'xaus.com']];
    for (const [u, pick, src] of tries) { try { const v = +pick(await (await fetch(u)).json()); if (sane(v)) return { v, src }; } catch (e) {} }
    return null;
  }
  PB.fx = null;
  PB.fetchRates = async () => {
    try {
      const d = await (await fetch(PB.data.config.fx.url)).json(), r = d.rates;
      PB.fx = { usd: r.TRY, eur: r.TRY / r.EUR, parity: 1 / r.EUR, time: hhmm(), rates: r, gold: await ons(r) };
      $('#dot').classList.remove('off'); $('#stS').textContent = 'Çevrimiçi · ' + PB.fx.time;
    } catch (e) {
      console.error('Döviz kurları alınamadı:', e);
      PB.fx = { error: true };
      $('#dot').classList.add('off'); $('#stS').textContent = 'Bağlantı yok';
    }
    dispatchEvent(new Event('pb-fx'));
  };

  /* ---- Başlat ---- */
  async function boot() {
    if (window.PB_BAKIM && await window.PB_BAKIM) return;   // bakım modu açıksa uygulama başlatılmaz
    try { await PB.loadData(); }
    catch (e) {
      $('#view').innerHTML = `<div class="alert"><b>Site açılamadı:</b> ${e.message}${e instanceof TypeError ? '<br>Sayfayı bir web sunucusu üzerinden açın (dosyaya çift tıklamak yeterli değildir).' : ''}</div>`;
      return;
    }
    buildNav(); initTheme(); initSearch();
    $('#burger').onclick = () => document.body.classList.toggle('collapsed');
    $('#scrim').onclick = () => document.body.classList.remove('collapsed');
    if (mobile()) document.body.classList.remove('collapsed');
    addEventListener('hashchange', route);
    PB.reload = () => { prev = null; route(); };
    route();
    PB.extras && PB.extras.init();
    PB.fetchRates(); setInterval(PB.fetchRates, PB.data.config.fx.yenilemeMs);
  }
  boot();
})();
