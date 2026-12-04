/* Duyuru penceresi (data/duyuru.json) ve son 10 hesap geçmişi (tarayıcıda saklanır) */
(function () {
  const { $, num } = PB;
  const KEY_H = 'pb-history', KEY_D = 'pb-duyuru', MAX = 10;
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const svg = p => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const IC = {
    hist: svg('<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/><path d="M12 7.5V12l3 2"/>'),
    bell: svg('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>')
  };
  const meta = id => PB.data.config.modules.find(m => m.id === id);

  /* ---------------- Son hesaplar ---------------- */
  let pending = null, timer = 0, drawerOpen = false;
  const commit = () => {
    if (!pending) return;
    clearTimeout(timer);
    const e = pending; pending = null;
    const key = e.page + JSON.stringify(e.inputs);
    const list = read(KEY_H, []).filter(x => x.page + JSON.stringify(x.inputs) !== key);
    list.unshift({ id: Date.now(), ts: Date.now(), page: e.page, summary: e.summary, inputs: e.inputs });
    write(KEY_H, list.slice(0, MAX));
    if (drawerOpen) drawer();
  };
  PB.history = {
    /* Sayfalar geçerli bir sonuç oluştuğunda çağırır; kullanıcı yazmayı bırakınca (2 sn) kaydedilir */
    note(e) { pending = e; clearTimeout(timer); timer = setTimeout(commit, 2000); },
    list: () => read(KEY_H, [])
  };
  addEventListener('hashchange', commit); addEventListener('pagehide', commit);

  let rest = null;
  PB.takeRestore = id => { if (rest && rest.page === id) { const i = rest.inputs; rest = null; return i; } return null; };
  const restore = e => {
    rest = { page: e.page, inputs: e.inputs };
    const t = '#/' + e.page;
    closeDrawer();
    if (location.hash === t) PB.reload(); else location.hash = t;
  };

  const ago = ts => {
    const m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return 'az önce'; if (m < 60) return m + ' dk önce';
    const h = Math.round(m / 60); if (h < 24) return h + ' sa önce';
    return new Date(ts).toLocaleDateString('tr-TR');
  };

  function drawer() {
    const list = read(KEY_H, []).filter(e => meta(e.page));
    $('#drBody').innerHTML = list.length
      ? list.map(e => `<div class="hi" role="button" tabindex="0" data-id="${e.id}"><span class="hi-ic">${PB.icon(meta(e.page).icon, 18)}</span>
          <div class="hi-t"><b>${esc(meta(e.page).title)}</b><span>${esc(e.summary)}</span><em>${ago(e.ts)}</em></div>
          <button class="hi-x" data-del="${e.id}" aria-label="Sil">×</button></div>`).join('')
      : '<div class="empty">Henüz kayıtlı hesap yok.<br>Bir hesaplama yaptığınızda burada görünür.</div>';
    $('#drCount').textContent = list.length + ' / ' + MAX;
  }
  function openDrawer() { commit(); drawerOpen = true; drawer(); $('#drBg').classList.add('on'); }
  function closeDrawer() { drawerOpen = false; $('#drBg')?.classList.remove('on'); }

  function buildDrawer() {
    document.body.insertAdjacentHTML('beforeend',
      `<div class="dr-bg" id="drBg"><aside class="drawer" role="dialog" aria-label="Son hesaplar">
        <div class="dr-h"><div><b>Son hesaplar</b><span id="drCount"></span></div><button class="hi-x big" id="drX" aria-label="Kapat">×</button></div>
        <div class="dr-b" id="drBody"></div>
        <div class="dr-f"><button class="btn" id="drClear">Geçmişi temizle</button></div></aside></div>`);
    $('#drBg').onclick = e => { if (e.target.id === 'drBg') closeDrawer(); };
    $('#drX').onclick = closeDrawer;
    $('#drClear').onclick = () => { write(KEY_H, []); drawer(); };
    $('#drBody').onclick = e => {
      const del = e.target.closest('[data-del]');
      if (del) { write(KEY_H, read(KEY_H, []).filter(x => String(x.id) !== del.dataset.del)); return drawer(); }
      const row = e.target.closest('.hi'); if (!row) return;
      const item = read(KEY_H, []).find(x => String(x.id) === row.dataset.id); if (item) restore(item);
    };
  }

  /* ---------------- Duyurular ---------------- */
  let active = [];
  const hidden = () => read(KEY_D, { gizli: [], bugun: { tarih: '', ids: [] } });
  function showAnnounce(all) {
    const h = hidden(), t = today();
    const items = all ? active : active.filter(a => !h.gizli.includes(a.id) && !(h.bugun.tarih === t && h.bugun.ids.includes(a.id)));
    if (!items.length) return;
    $('#anBg')?.remove();
    document.body.insertAdjacentHTML('beforeend',
      `<div class="an-bg" id="anBg"><div class="an" role="dialog" aria-label="Duyurular">
        <div class="an-h"><span class="an-ic">${IC.bell}</span><div><b>Duyurular</b><span>${items.length} duyuru</span></div></div>
        <div class="an-b">${items.map(a => `<div class="an-i ${esc(a.tur || 'bilgi')}"><b>${esc(a.baslik)}</b><p>${esc(a.metin)}</p></div>`).join('')}</div>
        <div class="an-f"><label><input type="checkbox" id="anNever"> Bir daha gösterme</label><button class="btn pri" id="anOk">Tamam</button></div></div></div>`);
    const close = () => {
      const s = hidden(), never = $('#anNever').checked;
      items.forEach(a => { if (never && !s.gizli.includes(a.id)) s.gizli.push(a.id); });
      s.bugun = { tarih: t, ids: [...new Set([...(s.bugun.tarih === t ? s.bugun.ids : []), ...items.map(a => a.id)])] };
      write(KEY_D, s); $('#anBg').remove();
    };
    $('#anOk').onclick = close;
    $('#anBg').onclick = e => { if (e.target.id === 'anBg') close(); };
  }

  async function loadAnnounce() {
    let d = null;
    try { const r = await fetch('data/duyuru.json', { cache: 'no-cache' }); if (r.ok) d = await r.json(); } catch (e) {}
    if (!d || d.aktif === false) return;
    const t = today();
    active = (d.duyurular || []).filter(a => a.id && (!a.baslangic || a.baslangic <= t) && (!a.bitis || a.bitis >= t));
    if (!active.length) return;
    const b = document.createElement('button');
    b.className = 'tbtn'; b.id = 'bellBtn'; b.setAttribute('aria-label', 'Duyurular'); b.innerHTML = IC.bell + `<i class="bdg">${active.length}</i>`;
    b.onclick = () => showAnnounce(true);
    $('#theme').before(b);
    let tries = 0;                                   // açılış ekranı kapanınca göster
    const wait = setInterval(() => { if (!$('#intro') || ++tries > 30) { clearInterval(wait); showAnnounce(false); } }, 300);
  }

  function init() {
    const b = document.createElement('button');
    b.className = 'tbtn'; b.id = 'histBtn'; b.setAttribute('aria-label', 'Son hesaplar'); b.innerHTML = IC.hist;
    b.onclick = openDrawer;
    $('#theme').before(b);
    buildDrawer();
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawer(); $('#anOk')?.click(); } });
    loadAnnounce();
  }
  PB.extras = { init };
})();
