(function () {
  const { $, $$, icon } = PB;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  PB.tag = m => {
    if (m.aktif === false) return '<span class="tag off">Hizmet dışı</span>';
    const t = m.etiket || (m.test ? 'Test' : '');
    return t ? `<span class="tag ${t.toLocaleLowerCase('tr') === 'yeni' ? 'yeni' : ''}">${t}</span>` : '';
  };
  const HOME = { id: 'home', title: 'Gösterge Paneli', desc: '', icon: 'dash' };
  const mobile = () => innerWidth <= 1000;
  const body = document.body;

  PB.meta = id => id === 'home' ? HOME : PB.data.config.modules.find(m => m.id === id);
  const pageOf = id => PB.pages[id];
  const hue = i => `--hc:var(--h${i % 8 + 1})`;

  function buildNav() {
    const cfg = PB.data.config, mods = cfg.modules;
    const gruplar = cfg.gruplar && cfg.gruplar.length ? cfg.gruplar : [{ id: 'ana', baslik: 'MODÜLLER' }];
    const dup = t => mods.filter(m => m.title === t).length > 1;
    let n = 0;
    const row = m => {
      const off = m.aktif === false;
      return `<div class="nav-row${off ? ' off' : ''}"><a class="nav-item" href="#/${m.id}" data-id="${m.id}"><span class="ni" style="${hue(++n)}">${icon(off ? 'lock' : m.icon, 17)}</span><span class="nt">${m.title}${dup(m.title) && m.desc ? `<small>${m.desc.length < 24 ? m.desc : ''}</small>` : ''}</span></a>${PB.tag(m)}<button class="fav" data-fav="${m.id}" aria-label="Favorilere ekle">${icon('star', 16)}</button></div>`;
    };
    const grup = g => {
      const list = mods.filter(m => (m.grup || gruplar[0].id) === g.id);
      if (!list.length) return '';
      const rows = list.map(row).join('');
      if (!g.katlanir) return `<div class="nav-sec">${g.baslik}</div>${rows}`;
      return `<button class="nav-sec nav-grp" type="button" data-grp="${g.id}" aria-expanded="false" aria-controls="grp-${g.id}"><span>${g.baslik}</span><em>${list.length}</em>${icon('chev', 14, 2.4)}</button><div class="nav-box" id="grp-${g.id}" inert><div class="nav-in">${rows}</div></div>`;
    };
    $('#nav').innerHTML =
      `<div class="nav-sec">MENÜ</div>
       <div class="nav-row"><a class="nav-item" href="#/" data-id="home"><span class="ni" style="${hue(0)}">${icon('dash', 17)}</span><span class="nt">Gösterge Paneli</span></a></div>
       ${gruplar.map(grup).join('')}`;
    paintFav();
  }
  // Katlanır grubu aç/kapat (kapalıyken içerik görünmez ve tab ile erişilemez)
  function setGrp(id, open) {
    const b = $(`.nav-grp[data-grp="${id}"]`), box = $('#grp-' + id);
    if (!b || !box) return;
    b.setAttribute('aria-expanded', open); box.classList.toggle('open', open); box.inert = !open;
  }
  // Açık olan sayfa katlanır bir grubun içindeyse grubu kendiliğinden aç
  const openGrpOf = id => { const a = $(`#nav .nav-box [data-id="${id}"]`); if (a) setGrp(a.closest('.nav-box').id.replace('grp-', ''), true); };
  function paintFav() {
    $$('#nav .fav').forEach(b => {
      const on = PB.fav.has(b.dataset.fav);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', on ? 'Favorilerden çıkar' : 'Favorilere ekle');
    });
  }
  PB.order = () => ['home', ...PB.data.config.modules.map(m => m.id)];

  const syncNav = id => {
    const dock = id === 'home' && !mobile();
    body.classList.toggle('dock', dock);
    if (!dock) body.classList.remove('nav-open');
  };

  // Devre dışı modül ekranı: config.json'daki "mesaj" ve "not" alanları gösterilir
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const offScreen = m => `<section class="panel off-s"><div class="off-ic">${icon('lock', 34, 1.7)}</div><h2>Bu modül şu anda hizmet dışı</h2><p>${esc(m.mesaj) || 'Bu sayfa geçici olarak kapatıldı. Lütfen daha sonra tekrar deneyin.'}</p>${m.not ? `<div class="off-n">${icon('clock', 14)}${esc(m.not)}</div>` : ''}<a class="btn pri" href="#/">${icon('dash', 15)}Gösterge Paneline Dön</a></section>`;

  function testUyari() {
    const d = document.createElement('dialog');
    d.className = 'test-dlg';
    d.innerHTML = `${icon('alert', 34)}<h3>Test aşaması</h3><p>Bu modül test aşamasındadır, verilerde hata olabilir.</p><form method="dialog"><button class="btn pri">Anladım</button></form>`;
    d.addEventListener('close', () => d.remove());
    document.body.appendChild(d); d.showModal();
    PB.cleanup(() => d.remove());
  }

  let prev = null, token = 0, outAnim = null;
  function route() {
    const id = location.hash.replace(/^#\/?/, '').split('?')[0] || 'home';
    const meta = PB.meta(id), page = pageOf(id);
    if (!meta || !page) { location.replace('#/'); return; }
    const v = $('#view'), ord = PB.order(), dir = prev === null ? 1 : (ord.indexOf(id) >= ord.indexOf(prev) ? 1 : -1);
    const tk = ++token;
    syncNav(id);
    const enter = () => {
      PB.runCleanups();
      outAnim && outAnim.cancel();
      document.title = (id === 'home' ? '' : meta.title + ' · ') + 'PALBull';
      v.dataset.page = id;
      v.innerHTML = `<div class="head"><div class="head-t"><span class="head-i">${icon(meta.icon, 24)}</span><div><h1>${meta.title}${PB.tag(meta)}</h1><p id="pdesc">${meta.desc || ''}</p></div></div><div class="actions" id="pact"></div></div><div id="pbody"></div>`;
      if (!PB.aktif(id)) $('#pbody').innerHTML = offScreen(meta);
      else {
        if (meta.test || /test/i.test(meta.etiket || '')) testUyari();
        try { page.mount($('#pbody'), id); }
        catch (e) { console.error(e); $('#pbody').innerHTML = `<div class="alert">Sayfa yüklenemedi: ${e.message}</div>`; }
      }
      $$('#nav [data-id]').forEach(a => a.classList.toggle('active', a.dataset.id === id));
      openGrpOf(id);
      scrollTo(0, 0);
      v.classList.add('enter'); setTimeout(() => v.classList.remove('enter'), 1100);
      if (!reduced && prev !== null) v.animate([{ opacity: 0, transform: `translateX(${dir * 70}px) scale(.985)` }, { opacity: 1, transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)' });
      prev = id;
    };
    if (reduced || prev === null) return enter();
    outAnim = v.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 50}px) scale(.99)` }], { duration: 200, easing: 'ease-in', fill: 'forwards' });
    outAnim.finished.then(() => tk === token && enter()).catch(() => {});
  }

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
      box.innerHTML = hits.length ? hits.map(h => `<a ${h.aktif === false ? 'class="off" ' : ''}href="#/${h.id === 'home' ? '' : h.id}">${h.title}<small>${h.aktif === false ? 'Hizmet dışı' : h.sub || (h.id === 'home' ? 'Sayfa' : 'PALBull')}</small></a>`).join('') : '<a style="color:var(--mut)">Sonuç bulunamadı</a>';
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

  const hhmm = () => new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const METAL = { XAU: [500, 50000], XAG: [5, 2000] };
  async function ons(rates, sym) {
    const [lo, hi] = METAL[sym], sane = o => o > lo && o < hi;
    if (rates[sym] > 0 && sane(1 / rates[sym])) return { v: 1 / rates[sym], src: 'ExchangeRate-API' };
    const tries = [[`https://api.gold-api.com/price/${sym}`, d => d.price, 'gold-api.com']];
    if (sym === 'XAU') tries.push(['https://xaus.com/api/v1/spot', d => d.spot_usd_oz, 'xaus.com']);
    for (const [u, pick, src] of tries) { try { const v = +pick(await (await fetch(u)).json()); if (sane(v)) return { v, src }; } catch (e) {} }
    return null;
  }
  PB.fx = null;
  PB.fetchRates = async () => {
    try {
      const d = await (await fetch(PB.data.config.fx.url)).json(), r = d.rates;
      const [gold, silver] = await Promise.all([ons(r, 'XAU'), ons(r, 'XAG')]);
      PB.fx = { usd: r.TRY, eur: r.TRY / r.EUR, parity: 1 / r.EUR, time: hhmm(), rates: r, gold, silver };
      $('#dot').classList.remove('off'); $('#stS').textContent = 'Çevrimiçi · ' + PB.fx.time;
    } catch (e) {
      console.error('Döviz kurları alınamadı:', e);
      PB.fx = { error: true };
      $('#dot').classList.add('off'); $('#stS').textContent = 'Bağlantı yok';
    }
    dispatchEvent(new Event('pb-fx'));
  };

  async function boot() {
    if (window.PB_BAKIM && await window.PB_BAKIM) return;
    try { await PB.loadData(); }
    catch (e) {
      $('#view').innerHTML = `<div class="alert"><b>Site açılamadı:</b> ${e.message}${e instanceof TypeError ? '<br>Sayfayı bir web sunucusu üzerinden açın (dosyaya çift tıklamak yeterli değildir).' : ''}</div>`;
      return;
    }
    buildNav(); PB_TEMA.bagla(); initSearch();
    $('#burger').onclick = () => body.classList.toggle('nav-open');
    $('#scrim').onclick = () => body.classList.remove('nav-open');
    $('#nav').addEventListener('click', e => {
      const g = e.target.closest('.nav-grp');
      if (g) { setGrp(g.dataset.grp, g.getAttribute('aria-expanded') !== 'true'); return; }
      const f = e.target.closest('.fav');
      if (f) {
        e.preventDefault();
        if (!PB.fav.toggle(f.dataset.fav)) { f.classList.add('shake'); setTimeout(() => f.classList.remove('shake'), 400); }
        return;
      }
      if (e.target.closest('.nav-item')) { if (!body.classList.contains('dock')) body.classList.remove('nav-open'); }
    });
    addEventListener('pb-fav', paintFav);
    addEventListener('resize', () => syncNav(location.hash.replace(/^#\/?/, '').split('?')[0] || 'home'));
    addEventListener('hashchange', route);
    PB.reload = () => { prev = null; route(); };
    route();
    PB.extras && PB.extras.init();
    PB.fetchRates(); setInterval(PB.fetchRates, PB.data.config.fx.yenilemeMs);
  }
  boot();
})();
