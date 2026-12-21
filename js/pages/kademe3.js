PB.pages.kademe3 = {
  mount(el) {
    const { $, AYLAR, num, icon } = PB;
    const K = PB.kademe, iller = Object.keys(PB.data.limits), katsayi = PB.data.config.kademe.katsayi;
    const st = { kul: 'bireysel', birim: 'sm3', daire: 1, prev: 0, raf: 0 };
    const n3 = v => num(v, 3), tl = v => num(v) + ' TL';
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const tarih = d => d.toLocaleDateString('tr-TR');

    el.innerHTML =
      `<div class="wrk">
        <aside class="calc">
          <div class="calc-h"><span class="ci">${icon('gauge', 18)}</span><div><b>Hesap Makinesi</b><small>Canlı hesaplama</small></div><div class="calc-x"><button id="temizle" aria-label="Temizle" title="Temizle">${icon('trash', 16)}</button></div></div>
          <div class="calc-b">
            <div class="f w"><label>${icon('building', 13)}Kullanım tipi</label><div class="seg" id="kul"><button data-v="bireysel" class="on">${icon('home', 14)}Bireysel</button><button data-v="merkezi">${icon('building', 14)}Merkezi</button></div></div>
            <div class="f w" id="dBox" hidden><label>${icon('users', 13)}Daire sayısı</label><div class="stepper"><button id="dm" aria-label="Azalt">−</button><input id="daire" type="number" min="1" step="1" value="1"><button id="dp" aria-label="Artır">+</button></div></div>
            <div class="f w"><label>${icon('pin', 13)}İl</label><select id="il">${iller.map(i => `<option>${i}</option>`).join('')}</select></div>
            <div class="f"><label>${icon('calendar', 13)}İlk okuma</label><input id="ilk" type="date"></div>
            <div class="f"><label>${icon('calendar', 13)}Son okuma</label><input id="son" type="date"></div>
            <div class="f w chips"><span>Hızlı:</span><button data-g="30">30 gün</button><button data-g="60">60 gün</button><button data-g="90">90 gün</button></div>
            <div class="f w"><label>${icon('flame', 13)}Tüketim birimi</label><div class="seg" id="birim"><button data-v="sm3" class="on">sm³</button><button data-v="kcal">kcal</button></div></div>
            <div class="f w"><input id="val" class="big" type="number" step="any" min="0" placeholder="0"><div class="cv-line" id="conv"></div></div>
            <div id="msg" class="w"></div>
          </div>
        </aside>
        <div class="wrk-out" id="out"></div>
      </div>`;

    const unitSeg = (id, key, cb) => $(id).onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      st[key] = b.dataset.v; PB.$$(`${id} button`).forEach(x => x.classList.toggle('on', x === b)); cb && cb(); render();
    };
    unitSeg('#kul', 'kul', () => { $('#dBox').hidden = st.kul !== 'merkezi'; if (st.kul !== 'merkezi') { st.daire = 1; $('#daire').value = 1; } });
    unitSeg('#birim', 'birim', () => { $('#val').placeholder = '0'; });
    const setDaire = v => { st.daire = Math.max(1, Math.floor(v) || 1); $('#daire').value = st.daire; render(); };
    $('#dm').onclick = () => setDaire(st.daire - 1); $('#dp').onclick = () => setDaire(st.daire + 1);
    $('#daire').oninput = e => { if (e.target.value !== '') { st.daire = Math.max(1, Math.floor(e.target.value) || 1); render(); } };
    ['il', 'ilk', 'son', 'val'].forEach(id => $('#' + id).oninput = render);
    PB.$$('.chips button').forEach(b => b.onclick = () => {
      const ilk = PB.parseDate($('#ilk').value); if (!ilk) return PB.alert($('#msg'), '');
      ilk.setDate(ilk.getDate() + +b.dataset.g); $('#son').value = iso(ilk); render();
    });
    $('#temizle').onclick = () => { ['ilk', 'son', 'val'].forEach(i => $('#' + i).value = ''); render(); };

    function oku() {
      const ilk = PB.parseDate($('#ilk').value), sonRaw = PB.parseDate($('#son').value), val = Number($('#val').value);
      if (!ilk || !sonRaw || !(val > 0)) return null;
      const sonT = new Date(sonRaw); sonT.setDate(sonT.getDate() - 1);
      if (sonT < ilk) return { hata: 'Son okuma tarihi, ilk okuma tarihinden sonra olmalıdır.' };
      return { il: $('#il').value, ilkT: ilk, sonT, daire: st.daire, toplam: st.birim === 'sm3' ? val : val / katsayi };
    }
    const hesap = (g, il = g.il, toplam = g.toplam) => K.donem(il, g.ilkT, g.sonT, toplam, g.daire);

    function sayac(node, to) {
      cancelAnimationFrame(st.raf);
      const from = st.prev, t0 = performance.now();
      const step = now => {
        const u = Math.min(1, (now - t0) / 450), e = 1 - Math.pow(1 - u, 3);
        node.textContent = num(from + (to - from) * e);
        if (u < 1) st.raf = requestAnimationFrame(step);
      };
      st.raf = requestAnimationFrame(step); st.prev = to;
    }

    function bos(txt) {
      $('#out').innerHTML = `<section class="panel empty-s"><div class="ic">${icon('gauge', 34, 1.6)}</div><b>${txt}</b><span>Bilgileri girdikçe sonuçlar canlı olarak burada oluşur.</span></section>`;
    }

    function render() {
      const m = $('#conv');
      const val = Number($('#val').value);
      m.textContent = val > 0 ? (st.birim === 'kcal' ? `= ${n3(val / katsayi)} sm³` : `= ${num(val * katsayi, 2)} kcal`) : '';
      const g = oku();
      if (!g) { PB.alert($('#msg'), ''); return bos('Hesaplamak için tarihleri ve tüketimi girin'); }
      if (g.hata) { $('#msg').innerHTML = `<div class="msg">${g.hata}</div>`; return bos('Tarih aralığını kontrol edin'); }
      $('#msg').innerHTML = '';

      const d = g.daire, r = hesap(g), per = r.tutar / d, gun = r.gun;
      const tuk = g.toplam / d, gDaire = r.gDaire;
      const ek = r.rows.reduce((a, x) => a + x.tutar - x.tutarK1, 0) / d;
      const t2 = r.rows.filter(x => x.ikinci).length;
      const cokYil = new Set(r.rows.map(x => AYLAR[x.ay])).size < r.rows.length;
      const ayAdi = x => `${AYLAR[x.ay]}${cokYil ? ' ' + x.yil : ''} ayı`;
      const eksik = [...new Set(r.rows.filter(x => !x.fiyat).map(x => `${AYLAR[x.ay]} ${x.yil}`))];
      const hero =
        `<section class="panel hero"><div>
          <span class="lb">Tahmini fatura${d > 1 ? ' · daire başı' : ''}</span>
          <div class="tot-row"><div class="tot"><span id="tot">0,00</span><small>TL</small></div><div class="gunbox"><b>${gun}</b><span>gün</span></div></div>
          <div class="sub">${g.il} · ${tarih(g.ilkT)} – ${tarih(g.sonT)}</div>
          <div class="pills">
            ${r.rows.map(x => x.ikinci ? `<span class="pill t2">${PB.k2(ayAdi(x) + ' 2. KADEME')}</span>` : `<span class="pill t1"><i></i>${ayAdi(x)} 1. kademe</span>`).join('')}
            ${eksik.length ? `<span class="pill" style="background:var(--warnbg);color:var(--warn)">Fiyat tanımsız: ${eksik.join(', ')}</span>` : ''}
          </div></div>
          <div class="mini">
            <div><span>Tüketim${d > 1 ? ' (daire başı)' : ''}</span><b>${n3(tuk)} sm³</b></div>
            <div><span>Günlük ortalama</span><b>${n3(gDaire)} sm³</b></div>
            <div><span>Ort. birim fiyat</span><b>${tuk ? num(per / tuk, 4) : '—'} TL</b></div>
            <div><span>2. kademe ek maliyeti</span><b style="color:${ek > 0 ? 'var(--bad)' : 'var(--ok)'}">${ek > 0 ? '+' : ''}${num(ek)} TL</b></div>
            ${d > 1 ? `<div style="grid-column:1/-1"><span>Bina toplamı (${d} daire)</span><b>${tl(r.tutar)}</b></div>` : ''}
          </div></section>`;

      const aylik = K.gosterge(r, d, g.il);

      const sim = `<section class="panel"><h2>Ya tüketim değişirse?</h2>
          <div class="sl-h"><span>Tüketim değişimi</span><b id="slv">%0</b></div>
          <input class="slider" id="sl" type="range" min="-50" max="50" step="5" value="0">
          <div class="sl-h"><span>-%50</span><span>+%50</span></div>
          <div class="delta" id="dl"></div></section>`;

      $('#out').innerHTML = hero + aylik + sim;
      sayac($('#tot'), per);
      PB.history && PB.history.note({ page: 'kademe3',
        summary: `${g.il} · ${tarih(g.ilkT)} – ${tarih(PB.parseDate($('#son').value))} · ${n3(g.toplam)} sm³ · ${tl(per)}`,
        inputs: { kul: st.kul, daire: st.daire, birim: st.birim, il: g.il, ilk: $('#ilk').value, son: $('#son').value, val: $('#val').value } });

      const sl = $('#sl');
      const sim_ = () => {
        const p = +sl.value, q = hesap(g, g.il, g.toplam * (1 + p / 100)), nv = q.tutar / d, df = nv - per;
        const ozet = q.rows.map(x => `${ayAdi(x)} ${x.ikinci ? 2 : 1}. kademe`).join(', ');
        $('#slv').textContent = (p > 0 ? '+' : '') + '%' + p;
        $('#dl').innerHTML = `<b>${tl(nv)}</b><span class="chg ${df > 0.005 ? 'dn' : df < -0.005 ? 'up' : 'eq'}">${df > 0 ? '▲ +' : df < 0 ? '▼ ' : '• '}${num(df)} TL</span><span class="hint" style="width:100%">${n3(q.gDaire)} sm³/gün · ${ozet}</span>`;
      };
      sl.oninput = sim_; sim_();

    }

    PB.cleanup(() => cancelAnimationFrame(st.raf));
    const rs = PB.takeRestore && PB.takeRestore('kademe3');
    if (rs) {
      st.kul = rs.kul; PB.$$('#kul button').forEach(x => x.classList.toggle('on', x.dataset.v === st.kul)); $('#dBox').hidden = st.kul !== 'merkezi';
      st.daire = +rs.daire || 1; $('#daire').value = st.daire;
      st.birim = rs.birim; PB.$$('#birim button').forEach(x => x.classList.toggle('on', x.dataset.v === st.birim));
      $('#il').value = rs.il; $('#ilk').value = rs.ilk; $('#son').value = rs.son; $('#val').value = rs.val; render();
    } else bos('Hesaplamak için tarihleri ve tüketimi girin');
  }
};
