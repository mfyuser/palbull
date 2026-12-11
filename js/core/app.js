/* Uygulama kabuğu: menü (kategoriler), yönlendirme (#/sayfa), kayarak sayfa geçişi, tema, arama, kur servisi, açılış ekranı */
(function () {
  const { $, $$, icon } = PB;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  PB.tag = m => {
    const t = m.etiket || (m.test ? 'Test' : '');
    return t ? `<span class="tag ${t.toLocaleLowerCase('tr') === 'yeni' ? 'yeni' : ''}">${t}</span>` : '';
  };
  const HOME = { id: 'home', title: 'Gösterge Paneli', desc: '', icon: 'dash' };
  const CAT_ICON = { Kredi: 'landmark', Finans: 'trending-up', Sınav: 'clipboard-check', Eğitim: 'graduation-cap', Sağlık: 'heart-pulse', Matematik: 'sigma', Zaman: 'clock', Muhasebe: 'calculator', Vergi: 'receipt', Ticaret: 'shopping-cart', Hukuk: 'scale', Sigorta: 'shield-check', Seyahat: 'plane', Diğer: 'layout-grid' };
  const mobile = () => innerWidth <= 1000;

  /* Tüm modüller için tek başlık/ikon kaynağı: PALBull modülleri + hesaplama modülleri (#/h/<id>) */
  PB.meta = id => {
    if (id === 'home') return HOME;
    if (id.startsWith('h/')) { const m = window.HESAP.MODULES.find(x => x.id === id.slice(2)); return m && { id, title: m.name, desc: m.grp + ' · Hesaplama modülü', icon: 'calculator', grp: m.grp }; }
    return PB.data.config.modules.find(m => m.id === id);
  };
  const pageOf = id => id.startsWith('h/') ? PB.pages.hesap : PB.pages[id];
  const hue = i => `--hc:var(--h${i % 8 + 1})`;

  /* ---- Menü ---- */
  function buildNav() {
    const mods = PB.data.config.modules, H = window.HESAP;
    const dup = t => mods.filter(m => m.title === t).length > 1;
    $('#nav').innerHTML =
      `<div class="nav-sec">MENÜ</div>
       <a class="nav-item" href="#/" data-id="home"><span class="ni" style="${hue(0)}">${icon('dash', 17)}</span><span class="nt">Gösterge Paneli</span></a>
       <div class="nav-sec">PALBULL MODÜLLERİ</div>
       ${mods.map((m, i) => `<a class="nav-item" href="#/${m.id}" data-id="${m.id}"><span class="ni" style="${hue(i + 1)}">${icon(m.icon, 17)}</span><span class="nt">${m.title}${dup(m.title) && m.desc ? `<small>${m.desc.length < 24 ? m.desc : ''}</small>` : ''}</span>${PB.tag(m)}</a>`).join('')}
       <div class="nav-sec">HESAPLAMA MODÜLLERİ</div>
       ${H.CAT.map((c, i) => { const ms = H.MODULES.filter(m => m.grp === c); return !ms.length ? '' :
        `<div class="cat" data-c="${c}" style="${hue(i)}"><button class="nav-item cat-btn" aria-expanded="false"><span class="ni">${PB.lu(CAT_ICON[c] || 'calculator')}</span><span class="nt">${c}</span><em class="cnt">${ms.length}</em>${icon('chev', 14, 2.4).replace('class="ico"', 'class="chev"')}</button>
         <div class="cat-body"><div class="cat-in">${ms.map((m, j) => `<a href="#/h/${m.id}" data-id="h/${m.id}" style="--i:${j}">${m.name}</a>`).join('')}</div></div></div>`; }).join('')}`;
    $('#nav').onclick = e => {
      const b = e.target.closest('.cat-btn'); if (!b) return;
      const c = b.parentElement, o = !c.classList.contains('open'); c.classList.toggle('open', o); b.setAttribute('aria-expanded', o);
    };
  }
  PB.order = () => ['home', ...PB.data.config.modules.map(m => m.id), ...window.HESAP.MODULES.map(m => 'h/' + m.id)];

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
      v.innerHTML = `<div class="head"><div><h1>${meta.title}${PB.tag(meta)}</h1><p id="pdesc">${meta.desc || ''}</p></div><div class="actions" id="pact"></div></div><div id="pbody"></div>`;
      try { page.mount($('#pbody'), id); }
      catch (e) { console.error(e); $('#pbody').innerHTML = `<div class="alert">Sayfa yüklenemedi: ${e.message}</div>`; }
      $$('#nav [data-id]').forEach(a => a.classList.toggle('active', a.dataset.id === id));
      const cat = id.startsWith('h/') && $(`#nav .cat[data-c="${meta.grp}"]`);
      if (cat) { cat.classList.add('open'); $('.cat-btn', cat).setAttribute('aria-expanded', true); cat.querySelector('.active')?.scrollIntoView({ block: 'nearest' }); }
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

  /* ---- Tema: aydınlık / karanlık ---- */
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    $('#fav').href = 'data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#ff4d6d"/><stop offset="1" stop-color="#8b3dff"/></linearGradient></defs><rect width="48" height="48" rx="12" fill="url(#g)"/><g fill="#fff" transform="translate(7 7) scale(.708)">${$('#mark').innerHTML}</g></svg>`);
    $('#modeT').textContent = t === 'dark' ? 'Karanlık Mod' : 'Aydınlık Mod';
    dispatchEvent(new Event('pb-theme'));
  }
  function initTheme() {
    let t = 'light';
    try { const s = localStorage.getItem('pb-theme'); t = s === 'dark' || s === 'light' ? s : (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'); } catch (e) {}
    applyTheme(t);
    const flip = () => { t = t === 'dark' ? 'light' : 'dark'; applyTheme(t); try { localStorage.setItem('pb-theme', t); } catch (e) {} };
    $('#theme').onclick = flip; $('#mode').onclick = flip;
  }

  /* ---- Arama: PALBull + hesaplama modülleri ---- */
  function initSearch() {
    const q = $('#q'), box = $('#results');
    const items = () => [HOME, ...PB.data.config.modules, ...window.HESAP.MODULES.map(m => ({ id: 'h/' + m.id, title: m.name, sub: m.grp }))];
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

  /* ---- Açılış ekranı ---- */
  function intro() {
    const el = $('#intro'); if (!el) return;
    try { if (sessionStorage.getItem('pb-intro') || reduced) return el.remove(); } catch (e) {}
    try { sessionStorage.setItem('pb-intro', '1'); } catch (e) {}
    let done = false;
    const finish = () => { if (done) return; done = true; el.classList.add('out'); setTimeout(() => el.remove(), 900); };
    const t0 = performance.now(), D = 2400;
    (function step(n) {
      if (done || !el.isConnected) return;
      const u = Math.min(1, (n - t0) / D), ready = document.readyState === 'complete' || n - t0 > 7000;
      let p = (1 - Math.pow(1 - u, 2)) * 100; if (!ready && p > 92) p = 92;
      $('#lbar').style.width = p + '%'; $('#lpct').textContent = '%' + Math.round(p);
      if (p >= 100) return void setTimeout(finish, 350);
      requestAnimationFrame(step);
    })(t0);
    $('#skip').onclick = finish; el.addEventListener('click', finish);
  }

  /* ---- Başlat ---- */
  async function boot() {
    if (window.PB_BAKIM && await window.PB_BAKIM) return;
    try { await PB.loadData(); }
    catch (e) {
      $('#intro')?.remove();
      $('#view').innerHTML = `<div class="alert"><b>Site açılamadı:</b> ${e.message}${e instanceof TypeError ? '<br>Sayfayı bir web sunucusu üzerinden açın (dosyaya çift tıklamak yeterli değildir).' : ''}</div>`;
      return;
    }
    buildNav(); initTheme(); initSearch();
    $('#burger').onclick = () => document.body.classList.toggle('collapsed');
    $('#scrim').onclick = () => document.body.classList.remove('collapsed');
    if (mobile()) document.body.classList.remove('collapsed');
    addEventListener('hashchange', route);
    PB.reload = () => { prev = null; route(); };
    route(); intro();
    PB.extras && PB.extras.init();
    PB.fetchRates(); setInterval(PB.fetchRates, PB.data.config.fx.yenilemeMs);
  }
  boot();
})();
