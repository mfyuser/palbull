/* Tahmini Fatura: ölçülen m³ -> sm³ / kWh / kcal (Hacim Düzeltme + Üst Isıl Değer), fatura gün sayısı,
   dönem dönem kademe ve tahmini tutar. Katsayılar data/katsayi.json, hesap motoru PB.kademe.donem */
PB.pages.fatura = {
  mount(el) {
    const { $, $$, AYLAR, num, icon } = PB;
    const K = PB.kademe, iller = Object.keys(PB.data.limits);
    const kcalKwh = PB.data.katsayi.kcalKwh || 860.42, kwhSm3 = PB.data.config.kademe.katsayi;   // 1 kWh = 860,42 kcal; 1 sm³ = 10,64 kWh
    const st = { kul: 'bireysel', bas: '21', daire: 1, prev: 0, raf: 0 };
    const n3 = v => num(v, 3), n0 = v => num(v, 0), tl = v => num(v) + ' TL';
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const tarih = d => d.toLocaleDateString('tr-TR');
    const addDay = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

    el.innerHTML =
      `<div class="ft">
        <section class="ft-form">
          <div class="ft-fh"><span class="ft-ic">${icon('receipt', 22)}</span><div><b>Fatura Bilgileri</b><span>Bilgileri girdikçe sonuçlar canlı güncellenir</span></div>
            <div class="ft-fb"><button id="ornek">Örnek doldur</button><button id="temizle">Temizle</button></div></div>
          <div class="ft-grid">
            <div class="f"><label>Kullanım Tipi</label><div class="seg2" id="kul"><button data-v="bireysel" class="on">Bireysel</button><button data-v="merkezi">Merkezi</button></div></div>
            <div class="f" id="dBox" hidden><label>Daire Sayısı</label><div class="step"><button id="dm" aria-label="Azalt">−</button><input id="daire" type="number" min="1" step="1" value="1"><button id="dp" aria-label="Artır">+</button></div></div>
            <div class="f"><label>Basınç / Düzeltme Katsayısı</label><div class="seg2" id="bas"><button data-v="21" class="on">21 mbar</button><button data-v="300">300 mbar</button></div></div>
            <div class="f"><label>Özel DK (isteğe bağlı)</label><input id="ozel" type="number" step="any" min="0" placeholder="Boşsa tablo değeri"></div>
            <div class="f"><label>İl</label><select id="il">${iller.map(i => `<option>${i}</option>`).join('')}</select></div>
            <div class="f"><label>İlk Okuma Tarihi</label><input id="ilk" type="date"></div>
            <div class="f"><label>Son Okuma Tarihi</label><input id="son" type="date"></div>
            <div class="f"><label>Kullanım Miktarı (m³)</label><input id="val" type="number" step="any" min="0" placeholder="Örn: 150"></div>
          </div>
          <div class="ft-chips"><span>Hızlı süre:</span><button data-g="30">30 gün</button><button data-g="60">60 gün</button><button data-g="90">90 gün</button></div>
          <div id="msg"></div>
        </section>
        <div id="out" class="ft-out"></div>
      </div>`;

    /* ---------- girişler ---------- */
    $('#kul').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      st.kul = b.dataset.v; $$('#kul button').forEach(x => x.classList.toggle('on', x === b));
      $('#dBox').hidden = st.kul !== 'merkezi'; if (st.kul !== 'merkezi') { st.daire = 1; $('#daire').value = 1; }
      setBas(st.kul === 'merkezi' ? '300' : '21');          // bireysel: 21 mbar, merkezi: 300 mbar (sonra elle değiştirilebilir)
    };
    const setBas = v => { st.bas = v; $$('#bas button').forEach(x => x.classList.toggle('on', x.dataset.v === v)); render(); };
    $('#bas').onclick = e => { const b = e.target.closest('button'); if (b) setBas(b.dataset.v); };
    const setDaire = v => { st.daire = Math.max(1, Math.floor(v) || 1); $('#daire').value = st.daire; render(); };
    $('#dm').onclick = () => setDaire(st.daire - 1); $('#dp').onclick = () => setDaire(st.daire + 1);
    $('#daire').oninput = e => { if (e.target.value !== '') { st.daire = Math.max(1, Math.floor(e.target.value) || 1); render(); } };
    ['il', 'ilk', 'son', 'val', 'ozel'].forEach(id => $('#' + id).oninput = render);
    $$('.ft-chips button').forEach(b => b.onclick = () => {
      const ilk = PB.parseDate($('#ilk').value); if (!ilk) return;
      $('#son').value = iso(addDay(ilk, +b.dataset.g)); render();
    });
    $('#temizle').onclick = () => { ['ilk', 'son', 'val', 'ozel'].forEach(i => $('#' + i).value = ''); render(); };
    $('#ornek').onclick = () => {
      const il = $('#il').value, ys = Object.keys(PB.data.prices[il] || {}).filter(y => PB.price(il, +y, 3).k1 > 0).sort();
      const y = ys.length ? ys[ys.length - 1] : new Date().getFullYear();
      $('#ilk').value = `${y}-03-20`; $('#son').value = `${y}-05-10`; $('#val').value = 150; render();
    };

    function oku() {
      const ilk = PB.parseDate($('#ilk').value), sonRaw = PB.parseDate($('#son').value), m3 = Number($('#val').value);
      if (!ilk || !sonRaw || !(m3 > 0)) return null;
      const sonT = addDay(sonRaw, -1);                    // son okuma günü kapsam dışı
      if (sonT < ilk) return { hata: 'Son okuma tarihi, ilk okuma tarihinden sonra olmalıdır.' };
      return { il: $('#il').value, ilkT: ilk, sonT, sonRaw, daire: st.daire, m3 };
    }

    /* Gazdaş yöntemi: m³ x K = düzeltilmiş hacim; x OFID = kcal; / 860,42 = kWh; kWh / 10,64 = sm³ (kademe ve tutar sm³ üzerinden) */
    function donusum(g) {
      const ozel = Number($('#ozel').value), gun = Math.round((g.sonT - g.ilkT) / 864e5) + 1, gM3 = g.m3 / gun;
      const rows = []; let c = new Date(g.ilkT), sm3 = 0, kcal = 0, dh = 0;
      while (c <= g.sonT) {
        const ay = c.getMonth(), yil = c.getFullYear(), son = new Date(yil, ay + 1, 0), bit = son < g.sonT ? son : g.sonT;
        const gn = bit.getDate() - c.getDate() + 1, k = PB.katsayi(g.il, yil, ay, st.bas);
        if (ozel > 0) { k.hacim = ozel; k.tanimli = true; }
        const m3a = gn * gM3, dha = m3a * k.hacim, kcala = dha * k.ust, sm3a = kcala / kcalKwh / kwhSm3;
        rows.push({ ay, yil, gn, bas: new Date(c), bit: new Date(bit), m3: m3a, sm3: sm3a, kcal: kcala, ...k });
        sm3 += sm3a; kcal += kcala; dh += dha; c = addDay(bit, 1);
      }
      return { gun, rows, sm3, kcal, kwh: kcal / kcalKwh, ortHacim: dh / g.m3, ortUst: dh ? kcal / dh : 0 };
    }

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

    const bos = txt => $('#out').innerHTML =
      `<section class="panel k3-empty"><div class="ic">${icon('receipt', 36, 1.6)}</div><b>${txt}</b><span>İl, okuma tarihleri ve m³ değerini girin; sm³, kWh, kcal, gün sayısı ve tahmini fatura burada görünür.</span></section>`;

    function render() {
      const g = oku();
      if (!g) { $('#msg').innerHTML = ''; return bos('Hesaplamak için tarihleri ve kullanımı girin'); }
      if (g.hata) { $('#msg').innerHTML = `<div class="ft-err">${g.hata}</div>`; return bos('Tarih aralığını kontrol edin'); }
      $('#msg').innerHTML = '';

      const dv = donusum(g), d = g.daire;
      const r = K.donem(g.il, g.ilkT, g.sonT, dv.sm3, d);          // tarife motoru sm³ ile çalışır
      const per = r.tutar / d, tuk = dv.sm3 / d;
      const t1 = r.rows.filter(x => !x.ikinci).length, t2 = r.rows.length - t1;
      const eksikFiyat = [...new Set(r.rows.filter(x => !x.fiyat).map(x => `${AYLAR[x.ay]} ${x.yil}`))];
      const eksikKat = [...new Set(dv.rows.filter(x => !x.tanimli).map(x => `${AYLAR[x.ay]} ${x.yil}`))];

      /* 1) dönüşüm kartları */
      const conv = `<section class="ft-conv">
        <div class="cv m3"><span>Ölçülen</span><b>${n3(g.m3)}</b><em>m³</em></div>
        <i class="ar">${icon('arrow', 20)}</i>
        <div class="cv sm"><span>Standart</span><b>${n3(dv.sm3)}</b><em>sm³</em><small>kWh ÷ ${num(kwhSm3, 2)}</small></div>
        <div class="cv kw"><span>Enerji</span><b>${n3(dv.kwh)}</b><em>kWh</em><small>kcal ÷ ${num(kcalKwh, 2)}</small></div>
        <div class="cv kc"><span>Isı</span><b>${n0(dv.kcal)}</b><em>kcal</em><small>m³ × ${Number($('#ozel').value) > 0 ? 'Özel K' : 'K ' + st.bas + ' mb'} ${num(dv.ortHacim, 5)} × OFID ${num(dv.ortUst, 2)}</small></div>
      </section>`;

      /* 2) tutar + gün + özet */
      const hero = `<section class="panel ft-hero">
        <div class="ft-tot"><span class="lb">Tahmini fatura tutarı${d > 1 ? ' · daire başı' : ''}</span>
          <div class="tot"><span id="tot">0,00</span><small>TL</small></div>
          <div class="sub">${g.il} · ${tarih(g.ilkT)} – ${tarih(g.sonT)}</div>
          <div class="pills">${t1 ? `<span class="pill t1"><i></i>${t1} dönem 1. kademe</span>` : ''}${t2 ? `<span class="pill t2"><i></i>${t2} dönem 2. kademe</span>` : ''}</div></div>
        <div class="ft-days"><div class="dn">${r.gun}</div><span>Fatura gün sayısı</span><small>${tarih(g.ilkT)} → ${tarih(g.sonRaw)} okuma</small></div>
        <div class="mini">
          <div><span>Günlük ort. (sm³${d > 1 ? ', daire' : ''})</span><b>${n3(r.gDaire)}</b></div>
          <div><span>Ort. birim fiyat</span><b>${tuk ? num(per / tuk, 4) : '—'} TL/sm³</b></div>
          <div><span>Günlük ort. (kWh)</span><b>${n3(dv.kwh / r.gun / d)}</b></div>
          ${d > 1 ? `<div><span>Bina toplamı (${d} daire)</span><b>${tl(r.tutar)}</b></div>` : `<div><span>Günlük ort. (kcal)</span><b>${n0(dv.kcal / r.gun)}</b></div>`}
        </div></section>`;

      /* 3) kademe dönemleri */
      let bas = g.ilkT;
      const donemler = r.rows.map((x, i) => {
        const b = dv.rows[i].bas, e = dv.rows[i].bit; bas = e; return { ...x, b, e };
      });
      const tlin = `<div class="tl">${donemler.map(x => `<div class="${x.ikinci ? 't2' : 't1'}" style="flex:${x.g}" title="${tarih(x.b)} – ${tarih(x.e)}">${AYLAR[x.ay].slice(0, 3)}<b>${x.ikinci ? '2. kademe' : '1. kademe'}</b></div>`).join('')}</div>`;
      const satir = donemler.map(x => {
        const marj = x.limit - r.gDaire;
        return `<div class="dr ${x.ikinci ? 't2' : 't1'}">
          <div class="dd"><b>${tarih(x.b)} – ${tarih(x.e)}</b><span>${AYLAR[x.ay]} ${x.yil} · ${x.g} gün</span></div>
          <div class="db"><span class="badge ${x.ikinci ? 't2' : 't1'}">${x.ikinci ? '2. KADEME' : '1. KADEME'}</span>
            <small>${x.ikinci ? `▲ ${n3(-marj)} sm³/gün limit aşımı` : `▼ ${n3(marj)} sm³/gün limit altı`}</small></div>
          <div class="dl"><span>Günlük limit</span><b>${n3(x.limit)}</b><small>ort. ${n3(r.gDaire)} sm³</small></div>
          <div class="dp"><span>Birim fiyat</span><b>${x.fiyat ? num(x.fiyat, 4) : '—'}</b><small>TL/sm³</small></div>
          <div class="dm"><b>${tl(x.tutar / d)}</b><small>${n3(x.ayTuk / d)} sm³</small></div></div>`;
      }).join('');
      const donemPanel = `<section class="panel"><div class="panel-h"><h2>Kademe dönemleri</h2><span>Hangi tarihlerde 1. veya 2. kademe uygulandığı</span></div>${tlin}${satir}</section>`;

      /* 4) katsayı dökümü */
      const kat = `<section class="panel"><div class="panel-h"><h2>Dönüşüm dökümü</h2><span>m³ × K × OFID = kcal → ÷ 860,42 = kWh → ÷ 10,64 = sm³</span></div>
        <div class="scroll"><table class="tbl"><thead><tr><th>Dönem</th><th>Gün</th><th>m³</th><th>K (${Number($('#ozel').value) > 0 ? 'özel' : st.bas + ' mb'})</th><th>OFID</th><th>kcal</th><th>kWh</th><th>sm³</th></tr></thead><tbody>
        ${dv.rows.map(x => `<tr><td>${tarih(x.bas)} – ${tarih(x.bit)}${x.tanimli ? '' : ' <span class="tg">varsayılan</span>'}</td><td>${x.gn}</td><td>${n3(x.m3)}</td><td>${num(x.hacim, 5)}</td><td>${num(x.ust, 2)}</td><td>${n0(x.kcal)}</td><td>${n3(x.kcal / kcalKwh)}</td><td>${n3(x.sm3)}</td></tr>`).join('')}
        <tr class="sum"><td>Toplam</td><td>${dv.gun}</td><td>${n3(g.m3)}</td><td>${num(dv.ortHacim, 5)}</td><td>${num(dv.ortUst, 2)}</td><td>${n0(dv.kcal)}</td><td>${n3(dv.kwh)}</td><td>${n3(dv.sm3)}</td></tr></tbody></table></div></section>`;

      /* 5) uyarılar + bilgilendirme notu */
      const uyar = (eksikKat.length ? `<div class="ft-warn">${icon('alert', 16)}<span><b>Katsayı tanımsız:</b> ${eksikKat.join(', ')} için ${g.il} OFID / Düzeltme Katsayısı <code>data/katsayi.json</code> içinde bulunamadı; varsayılan değer kullanıldı.</span></div>` : '')
        + (eksikFiyat.length ? `<div class="ft-warn">${icon('alert', 16)}<span><b>Fiyat tanımsız:</b> ${eksikFiyat.join(', ')} için birim fiyat <code>data/prices.json</code> içinde yok; tutar 0 görünür.</span></div>` : '');
      const tukMetin = d > 1
        ? `Ölçülen tüketiminiz: ${n3(g.m3)} m3, düzeltilmiş tüketiminiz: ${K.c3(dv.sm3)} sm3'tür (${n3(dv.kwh)} kWh). Daire sayısı: ${d}.\nKademe tespiti için toplam tüketiminiz daire sayısına bölünür.\n${K.c3(dv.sm3)} sm3 / ${d} daire = ${K.c3(tuk)} sm3 (Daire Başına Tüketim)\nGünlük kullanımın tespiti için daire başına tüketim faturanızdaki gün sayısına bölünür.\n${K.c3(tuk)} sm3 / ${r.gun} gün = ${K.c3(r.gDaire)} sm3 (Daire Başına Günlük Ortalama Kullanım)`
        : `Ölçülen tüketiminiz: ${n3(g.m3)} m3, düzeltilmiş tüketiminiz: ${K.c3(tuk)} sm3'tür (${n3(dv.kwh)} kWh).\nGünlük kullanımınızın tespiti için kullanımınız faturanızdaki gün sayısına bölünür.\n${K.c3(tuk)} sm3 / ${r.gun} gün = ${K.c3(r.gDaire)} sm3 (Günlük Ortalama Kullanımınız)`;
      const not = `<section class="panel"><div class="note-h"><h2>Bilgilendirme notu</h2><button class="btn" id="kopya">Kopyala</button></div><textarea id="nt" style="min-height:200px"></textarea></section>`;

      $('#out').innerHTML = uyar + conv + hero + donemPanel + kat + not;
      $('#nt').value = K.bilgiNotu(r, g.ilkT, g.sonT, tukMetin);
      sayac($('#tot'), per);
      $('#kopya').onclick = async e => {
        const b = e.currentTarget, t = $('#nt').value;
        try { await navigator.clipboard.writeText(t); } catch (_) { $('#nt').select(); document.execCommand('copy'); }
        b.textContent = 'Kopyalandı ✓'; setTimeout(() => b.textContent = 'Kopyala', 1600);
      };
      PB.history && PB.history.note({ page: 'fatura',
        summary: `${g.il} · ${tarih(g.ilkT)} – ${tarih(g.sonRaw)} · ${n3(g.m3)} m³ · ${tl(per)}`,
        inputs: { kul: st.kul, bas: st.bas, ozel: $('#ozel').value, daire: st.daire, il: g.il, ilk: $('#ilk').value, son: $('#son').value, val: $('#val').value } });
    }

    PB.cleanup(() => cancelAnimationFrame(st.raf));
    const rs = PB.takeRestore && PB.takeRestore('fatura');
    if (rs) {
      st.kul = rs.kul; $$('#kul button').forEach(x => x.classList.toggle('on', x.dataset.v === st.kul)); $('#dBox').hidden = st.kul !== 'merkezi';
      st.daire = +rs.daire || 1; $('#daire').value = st.daire;
      st.bas = rs.bas || (st.kul === 'merkezi' ? '300' : '21'); $$('#bas button').forEach(x => x.classList.toggle('on', x.dataset.v === st.bas));
      $('#il').value = rs.il; $('#ilk').value = rs.ilk; $('#son').value = rs.son; $('#val').value = rs.val; $('#ozel').value = rs.ozel || ''; render();
    } else bos('Hesaplamak için tarihleri ve kullanımı girin');
  }
};
