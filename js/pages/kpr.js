/* KPR: Excel raporunu tarayıcıda okur (dosya sunucuya gönderilmez). xlsx ve Chart.js yalnızca bu sayfada yüklenir. */
(function () {
  const XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  const CHART_URL = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js';
  const MH = ['gazdaş gaziantep çağrı merkezi', 'gazdaş trakya çağrı merkezi', 'izgaz çağrı merkezi', 'palgaz çağrı merkezi', 'palen çağrı merkezi'];
  const GR = { mh: { t: 'Müşteri Hizmetleri', ic: 'headset', c: 'var(--h8)', ozet: 'Müşteri Hizmetleri Özet' },
               acil: { t: '187 Acil', ic: 'flame', c: 'var(--h3)', ozet: '187 Özet' },
               diger: { t: 'Diğer', ic: 'layers', c: 'var(--h6)', ozet: 'Diğer Özet' } };
  const ORDER = ['mh', 'acil', 'diger'];

  /* Oturum boyunca bellekte kalır: başka sayfaya gidip dönünce dosya yeniden yüklenmez */
  const S = { rows: [], hepsi: null, name: '', filter: 'all' };
  let ch1, ch2;

  const norm = s => String(s || '').toLocaleLowerCase('tr').trim();
  const n = v => Number(v) || 0;
  const pad = x => String(x).padStart(2, '0');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hms = t => { t = Math.round(t); return [Math.floor(t / 3600), Math.floor(t % 3600 / 60), t % 60].map(pad).join(':'); };
  const ms = t => { t = Math.round(t); return pad(Math.floor(t / 60)) + ':' + pad(t % 60); };
  const fmt = v => Math.round(v).toLocaleString('tr-TR');
  const tr2 = v => (Math.floor(v * 100 + 1e-9) / 100).toLocaleString('tr-TR', { maximumFractionDigits: 2 });
  const pc = v => '%' + tr2(v);
  const dec = v => v.toLocaleString('tr-TR', { maximumFractionDigits: 10 });
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  function sec(v) {
    if (typeof v === 'number') return Math.round(v * 86400);
    if (!v) return 0;
    let s = String(v), d = 0; const m = s.match(/(\d+)\s*day[s]?,?\s*/i);
    if (m) { d = +m[1]; s = s.replace(m[0], ''); }
    const p = s.split(':').map(Number); while (p.length < 3) p.unshift(0);
    return d * 86400 + p[0] * 3600 + p[1] * 60 + p[2];
  }

  /* a: sayfanın satır dizisi (başlık satırı ilk satır) */
  function parse(a, name) {
    const h = (a[0] || []).map(norm), ix = k => h.indexOf(k);
    const I = { q: ix('kuyruk'), g: ix('gelen aramalar'), c: ix('cevaplanmış'), k: ix('kaçan'), kg: ix('kaçan geri dönüş'), sl: ix('servis seviyesi'),
      ks: ix('konuşma süresi'), ok: ix('ortalama konuşma'), bw: ix('toplam kuyrukta bekleme süresi'), ob: ix('kuyrukta ortalama bekleme'), ts: ix('toplam süre'),
      gi: ix('giden aramalar'), gc: ix('giden (cevapsız)'), gd: ix('giden arama süresi'), bs: ix('başvuruya dönüşen çağrı sayısı') };
    const eksik = [['q', 'Kuyruk'], ['g', 'Gelen Aramalar'], ['c', 'Cevaplanmış'], ['k', 'Kaçan']].filter(x => I[x[0]] < 0).map(x => x[1]);
    if (eksik.length) throw new Error('Beklenen sütun başlıkları bulunamadı: ' + eksik.join(', '));
    const rec = r => ({ q: String(r[I.q]).trim(), g: n(r[I.g]), c: n(r[I.c]), k: n(r[I.k]), kg: n(r[I.kg]), sl: n(r[I.sl]), ks: sec(r[I.ks]), ok: sec(r[I.ok]),
      bw: sec(r[I.bw]), ob: sec(r[I.ob]), ts: sec(r[I.ts]), gi: n(r[I.gi]), gc: n(r[I.gc]), gd: sec(r[I.gd]), bs: n(r[I.bs]) });
    const rows = []; let hepsi = null;
    a.slice(1).forEach(r => {
      const q = String(r[I.q] || '').trim(); if (!q) return;
      if (norm(q) === 'hepsi') { hepsi = rec(r); return; }
      if (n(r[I.g]) === 0) return;               // gelen araması 0 olan kuyruklar dışlanır
      const o = rec(r); o.grp = q.includes('187') ? 'acil' : MH.includes(norm(q)) ? 'mh' : 'diger'; rows.push(o);
    });
    if (!rows.length) throw new Error('Dosyada çağrı verisi olan kuyruk bulunamadı.');
    S.rows = rows; S.hepsi = hepsi; S.name = name; S.filter = 'all';
  }

  function agg(list) {
    const s = { g: 0, c: 0, k: 0, kg: 0, ks: 0, bw: 0, ts: 0, gi: 0, gc: 0, gd: 0, bs: 0, sw: 0 };
    list.forEach(r => { for (const k in s) if (k !== 'sw') s[k] += r[k]; s.sw += r.sl * r.g; });
    s.u = s.g ? s.c / s.g * 100 : 0; s.sl = s.g ? s.sw / s.g : 0; s.ok = s.c ? s.ks / s.c : 0; s.ob = s.g ? s.bw / s.g : 0;
    return s;
  }

  function mount(el) {
    const $ = id => el.querySelector('#' + id);
    el.innerHTML =
      `<div class="kp-up" id="upload"><label class="kp-drop" id="drop"><span class="kp-orb">${PB.icon('upload', 38, 1.8)}</span>
        <h2>Excel dosyanızı yükleyin</h2><p>.xlsx veya .xls dosyasını buraya sürükleyip bırakın ya da bilgisayarınızdan seçin.</p>
        <span class="btn pri">Dosya seç</span><input id="file" type="file" accept=".xlsx,.xls" hidden>
        <div class="kp-err" id="kpErr" hidden></div>
        <small class="kp-note">${PB.icon('lock', 13, 2)} Dosya cihazınızdan çıkmaz, tarayıcıda işlenir.</small></label>
        <div class="kp-steps"><span style="--c:var(--h8)"><i>1</i>Dosyayı seçin</span><span style="--c:var(--h2)"><i>2</i>Özet otomatik oluşur</span><span style="--c:var(--h5)"><i>3</i>PDF olarak alın</span></div></div>
      <div class="kp-dash" id="dash" hidden>
        <div class="panel kp-bar"><div class="kp-file">${PB.icon('file', 16, 2)}<span id="fname"></span></div>
          <div class="kp-tabs" id="tabs"><button data-f="all">Tümü</button><button data-f="mh">Müşteri Hizmetleri</button><button data-f="acil">187 Acil</button></div>
          <div class="kp-acts"><button class="btn" id="pdf">${PB.icon('print', 15, 2)}PDF</button><button class="btn" id="again">${PB.icon('refresh', 15, 2)}Yeni dosya</button></div></div>
        <div class="kp-kpis" id="kpis"></div>
        <div class="kp-sech">Grup özetleri <small>Karta tıklayarak ilgili gruba odaklanın</small></div>
        <div class="kp-groups" id="groups"></div>
        <div class="kp-charts"><section class="panel"><h2>Kuyruk Bazlı Çağrı Dağılımı</h2><div class="kp-cv"><canvas id="c1"></canvas></div></section>
          <section class="panel"><h2>Ulaşılabilirlik &amp; Servis Seviyesi (%)</h2><div class="kp-cv"><canvas id="c2"></canvas></div></section></div>
        <section class="panel"><div class="kp-th"><h2>İstatistik</h2><span class="kp-cnt" id="cnt"></span></div>
          <div class="kp-tw"><table class="kp-t"><thead><tr><th>Kuyruk</th><th>Gelen Aramalar</th><th>Cevaplanmış</th><th>Kaçan</th><th>Kaçan geri dönüş</th><th>Ulaşılabilirlik</th><th>Servis Seviyesi</th><th>Konuşma Süresi</th><th>Ortalama Konuşma</th><th>Toplam Kuyrukta Bekleme Süresi</th><th>Kuyrukta Ortalama Bekleme</th><th>Toplam Süre</th><th>Giden Aramalar</th><th>Giden (Cevapsız)</th><th>Giden Arama Süresi</th><th>Başvuruya Dönüşen Çağrı Sayısı</th></tr></thead><tbody id="tb"></tbody><tfoot id="tf"></tfoot></table></div></section>
      </div>`;

    const labels = { id: 'lab', afterDatasetsDraw(c) {
      const x = c.ctx;
      c.data.datasets.forEach((d, i) => {
        const m = c.getDatasetMeta(i); if (m.hidden) return;
        m.data.forEach((e, j) => {
          const t = d.lbl ? d.lbl(d.data[j]) : String(d.data[j]);
          x.save(); x.font = '600 10.5px "Plus Jakarta Sans",Arial'; x.fillStyle = d.lc || css('--tx');
          if (d.lp === 'rot') { x.translate(e.x, e.y - 5); x.rotate(-Math.PI / 2); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(t, 0, 0); }
          else if (d.lp === 'in') { x.textAlign = 'center'; x.textBaseline = 'bottom'; x.fillText(t, e.x, e.base - 6); }
          else { x.textAlign = 'center'; x.textBaseline = 'bottom'; x.fillText(t, e.x, e.y - 8); }
          x.restore();
        });
      });
    } };
    const fill = col => c => { const a = c.chart.chartArea; if (!a) return col; const g = c.chart.ctx.createLinearGradient(0, a.top, 0, a.bottom); g.addColorStop(0, col); g.addColorStop(1, col + '77'); return g; };

    function charts(list) {
      const L = list.map(r => r.q), grid = css('--line');
      const tk = { maxRotation: 35, callback(v) { const l = this.getLabelForValue(v); return l.length > 18 ? l.slice(0, 17) + '…' : l; } };
      const opt = y => ({ responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { usePointStyle: true } } }, scales: { x: { grid: { display: false }, ticks: tk }, y: Object.assign({ grid: { color: grid } }, y) } });
      Chart.defaults.color = css('--mut'); Chart.defaults.font.family = '"Plus Jakarta Sans",system-ui,Arial';
      ch1 && ch1.destroy(); ch2 && ch2.destroy();
      ch1 = new Chart($('c1'), { type: 'bar', plugins: [labels], options: opt({ beginAtZero: true, grace: '18%' }), data: { labels: L, datasets: [
        { label: 'Gelen', data: list.map(r => r.g), backgroundColor: fill(css('--h8')), borderRadius: 6, lp: 'rot', lbl: fmt },
        { label: 'Cevaplanan', data: list.map(r => r.c), backgroundColor: fill(css('--h5')), borderRadius: 6, lp: 'rot', lbl: fmt },
        { label: 'Kaçan', data: list.map(r => r.k), backgroundColor: fill(css('--bad')), borderRadius: 6, lp: 'rot', lbl: fmt }] } });
      ch2 = new Chart($('c2'), { type: 'bar', plugins: [labels], options: opt({ min: 50, max: 105, ticks: { callback: v => v > 100 ? '' : v } }), data: { labels: L, datasets: [
        { type: 'bar', label: 'Ulaşılabilirlik', data: list.map(r => r.g ? r.c / r.g * 100 : 0), backgroundColor: fill(css('--h7')), borderRadius: 6, lp: 'in', lbl: pc },
        { type: 'line', label: 'Servis Seviyesi', data: list.map(r => r.sl), borderColor: css('--h1'), backgroundColor: css('--card'), pointBorderColor: css('--h1'), pointBorderWidth: 2, tension: .35, borderWidth: 3, pointRadius: 5, lp: 'top', lc: css('--h1'), lbl: pc }] } });
    }

    const row = (r, cls, st) => {
      const u = r.g ? r.c / r.g * 100 : 0;
      return `<tr${cls ? ` class="${cls}"` : ''}${st ? ` style="${st}"` : ''}><td>${esc(r.q)}</td><td>${fmt(r.g)}</td><td>${fmt(r.c)}</td><td>${fmt(r.k)}</td><td>${fmt(r.kg)}</td>
        <td><span class="kp-u" style="--v:${Math.min(100, u).toFixed(1)}"><i></i>${pc(u)}</span></td><td>${r.t ? tr2(r.sl) : dec(r.sl)}</td><td>${hms(r.ks)}</td><td>${hms(r.ok)}</td><td>${hms(r.bw)}</td><td>${hms(r.ob)}</td><td>${hms(r.ts)}</td><td>${fmt(r.gi)}</td><td>${fmt(r.gc)}</td><td>${hms(r.gd)}</td><td>${fmt(r.bs)}</td></tr>`;
    };
    const stat = (k, v) => `<div>${k}<b>${v}</b></div>`;
    const card = (key, title, sub, ic, c, s) => `<div class="kp-g${S.filter === key ? ' sel' : ''}" data-f="${key}" style="--c:${c}">
      <div class="kp-gh"><span class="kp-gi">${PB.icon(ic, 18, 2)}</span><div><h3>${title}</h3><small>${sub}</small></div>
        <div class="kp-ring" style="--v:${Math.min(100, s.u).toFixed(1)}"><b>${pc(s.u)}</b></div></div>
      <div class="kp-gs">${stat('Gelen', fmt(s.g))}${stat('Cevaplanan', fmt(s.c))}${stat('Kaçan / Geri dönüş', fmt(s.k) + ' / ' + fmt(s.kg))}${stat('Servis seviyesi', pc(s.sl))}
        ${stat('Ort. konuşma', ms(s.ok))}${stat('Ort. bekleme', ms(s.ob))}${stat('Giden / Cevapsız', fmt(s.gi) + ' / ' + fmt(s.gc))}${stat('Başvuruya dönüşen', fmt(s.bs))}</div></div>`;

    function render() {
      const list = S.rows.filter(r => S.filter === 'all' || r.grp === S.filter).sort((a, b) => b.g - a.g), s = agg(list);
      const K = [['Toplam Gelen Çağrı', fmt(s.g), list.length + ' aktif kuyruk', 'var(--h8)'], ['Cevaplanan', fmt(s.c), 'Cevaplanan ÷ Gelen', 'var(--h5)'],
        ['Ulaşılabilirlik', pc(s.u), 'Kaçan oranı ' + pc(s.g ? s.k / s.g * 100 : 0), 'var(--h1)'], ['Kaçan / Geri Dönüş', fmt(s.k) + ' / ' + fmt(s.kg), 'Geri dönüş ' + pc(s.k ? s.kg / s.k * 100 : 0), 'var(--h3)'],
        ['Servis Seviyesi', pc(s.sl), 'Gelen ağırlıklı ortalama', 'var(--h7)'], ['Ort. Konuşma / Bekleme', ms(s.ok) + ' / ' + ms(s.ob), 'Toplam konuşma ' + hms(s.ks), 'var(--h2)'],
        ['Giden Aramalar', fmt(s.gi), 'Cevapsız: ' + fmt(s.gc) + ' · Süre: ' + hms(s.gd), 'var(--h6)']];
      $('kpis').innerHTML = K.map(k => `<div class="kp-k" style="--c:${k[3]}"><span>${k[0]}</span><b>${k[1]}</b><em>${k[2]}</em></div>`).join('');

      const all = agg(S.rows);
      $('groups').innerHTML = card('all', 'Genel Ortalama', S.rows.length + ' kuyruk · tüm veriler', 'chart', 'var(--p)', all) +
        ORDER.map(k => { const g = S.rows.filter(r => r.grp === k); return g.length ? card(k, GR[k].t, g.length + ' kuyruk', GR[k].ic, GR[k].c, agg(g)) : ''; }).join('');

      /* Tablo: gruplar halinde, her grubun altında özet satırı; en altta genel toplam */
      let body = '';
      ORDER.filter(k => S.filter === 'all' || S.filter === k).forEach(k => {
        const g = S.rows.filter(r => r.grp === k).sort((a, b) => b.g - a.g); if (!g.length) return;
        body += `<tr class="g" style="--c:${GR[k].c}"><td colspan="16"><span>${PB.icon(GR[k].ic, 14, 2.2)}${GR[k].t}<em>${g.length} kuyruk</em></span></td></tr>` +
          g.map(r => row(r)).join('') + row({ ...agg(g), q: GR[k].ozet, t: 1 }, 's', `--c:${GR[k].c}`);
      });
      $('tb').innerHTML = body; $('cnt').textContent = list.length + ' Kuyruk';
      const tot = S.filter === 'all' && S.hepsi ? { ...S.hepsi, sl: s.sl } : { ...s };
      tot.q = 'Hepsi'; tot.t = 1; $('tf').innerHTML = row(tot);
      charts(list);
    }

    const show = () => {
      $('upload').hidden = true; $('dash').hidden = false; $('fname').textContent = S.name;
      el.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('act', b.dataset.f === S.filter));
      if (window.Chart) render();
    };
    const fail = m => { const e = $('kpErr'); e.textContent = m; e.hidden = false; };
    async function load(f) {
      $('kpErr').hidden = true;
      try {
        await Promise.all([PB.script(XLSX_URL), PB.script(CHART_URL)]);
        const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
        parse(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: '' }), f.name); show();
      } catch (err) { fail('Dosya okunamadı: ' + err.message); }
    }

    $('file').onchange = e => { const f = e.target.files[0]; if (f) load(f); e.target.value = ''; };
    const dz = $('drop');
    ['dragover', 'dragenter'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.add('on'); }));
    ['dragleave', 'drop'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.remove('on'); }));
    dz.addEventListener('drop', e => e.dataTransfer.files[0] && load(e.dataTransfer.files[0]));
    const pick = f => { S.filter = f; show(); };
    $('tabs').onclick = e => { const b = e.target.closest('button'); if (b) pick(b.dataset.f); };
    $('groups').onclick = e => { const c = e.target.closest('.kp-g'); if (c) pick(S.filter === c.dataset.f ? 'all' : c.dataset.f); };
    $('pdf').onclick = () => window.print();
    $('again').onclick = () => { S.rows = []; S.hepsi = null; S.filter = 'all'; $('dash').hidden = true; $('upload').hidden = false; };

    PB.on(window, 'pb-theme', () => { if (!$('dash').hidden && window.Chart) render(); });
    PB.cleanup(() => { ch1 && ch1.destroy(); ch2 && ch2.destroy(); ch1 = ch2 = null; });
    Promise.all([PB.script(XLSX_URL), PB.script(CHART_URL)]).then(() => { if (S.rows.length) show(); }).catch(() => {});
    PB.kpr = { parse, agg, sec, S, demo(a, name) { parse(a, name); show(); } };      // test kancası
  }

  PB.pages.kpr = { mount };
})();
