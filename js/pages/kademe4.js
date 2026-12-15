PB.pages.kademe4 = {
  mount(el) {
    const { $, $$, AYLAR, num, icon } = PB;
    const K = PB.kademe, iller = Object.keys(PB.data.limits), katsayi = PB.data.config.kademe.katsayi;
    const st = { kul: 'bireysel', birim: 'sm3', daire: 1, prev: 0, raf: 0 };
    const n3 = v => num(v, 3), tl = v => num(v) + ' TL';
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const tarih = d => d.toLocaleDateString('tr-TR');

    el.innerHTML =
      `<div class="wrk">
        <aside class="calc">
          <div class="calc-h"><span class="ci">${icon('receipt', 18)}</span><div><b>Fatura bilgileri</b><small>Tahmini fatura dökümü</small></div><div class="calc-x"><button id="temizle" aria-label="Temizle" title="Temizle">${icon('trash', 16)}</button></div></div>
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

    const seg = (id, key, cb) => $(id).onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      st[key] = b.dataset.v; $$(`${id} button`).forEach(x => x.classList.toggle('on', x === b)); cb && cb(); render();
    };
    seg('#kul', 'kul', () => { $('#dBox').hidden = st.kul !== 'merkezi'; if (st.kul !== 'merkezi') { st.daire = 1; $('#daire').value = 1; } });
    seg('#birim', 'birim');
    const setDaire = v => { st.daire = Math.max(1, Math.floor(v) || 1); $('#daire').value = st.daire; render(); };
    $('#dm').onclick = () => setDaire(st.daire - 1); $('#dp').onclick = () => setDaire(st.daire + 1);
    $('#daire').oninput = e => { if (e.target.value !== '') { st.daire = Math.max(1, Math.floor(e.target.value) || 1); render(); } };
    ['il', 'ilk', 'son', 'val'].forEach(id => $('#' + id).oninput = render);
    $$('.chips button').forEach(b => b.onclick = () => {
      const ilk = PB.parseDate($('#ilk').value); if (!ilk) return;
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

    const bos = txt => {
      $('#out').innerHTML = `<section class="panel empty-s"><div class="ic">${icon('receipt', 34, 1.6)}</div><b>${txt}</b><span>Bilgileri girdikçe fatura burada oluşur.</span></section>`;
    };

    const kod = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36).toUpperCase().padStart(7, '0'); };
    const barkod = s => {
      let x = 0, out = '';
      for (let i = 0; i < 46; i++) {
        const w = 1 + ((s.charCodeAt(i % s.length) + i * 7) % 3);
        if (i % 2 === 0) out += `<rect x="${x}" y="0" width="${w}" height="30"/>`;
        x += w;
      }
      return `<svg viewBox="0 0 ${x} 30" preserveAspectRatio="none" fill="currentColor" aria-hidden="true">${out}</svg>`;
    };

    function fiyatKutulari(il, rows) {
      const yillar = [...new Set(rows.map(x => x.yil))];
      return yillar.map(y => {
        const lim = PB.limit(il, y), kul = new Map(rows.filter(x => x.yil === y).map(x => [x.ay, x.ikinci]));
        return `<div class="pt-y"><b>${y} tarifesi</b><span>${il}</span></div><div class="pt-g">${AYLAR.map((a, i) => {
          const p = PB.price(il, y, i), on = kul.has(i), cls = on ? (kul.get(i) ? 't2' : 't1') : '';
          return `<div class="pt ${cls}"><b>${a.slice(0, 3)}${on ? `<i>${icon(kul.get(i) ? 'alert' : 'check', 12, 2.4)}</i>` : ''}</b><span class="k1">${p.k1 ? p.k1.toFixed(2) : '—'}</span><span class="k2">${p.k2 ? p.k2.toFixed(2) : '—'}</span><small>${lim.gunluk[i]} / gün</small></div>`;
        }).join('')}</div>`;
      }).join('') + `<div class="legend"><span><i style="background:var(--ok)"></i>1. kademe birim fiyatı (TL/m³)</span><span><i style="background:var(--bad)"></i>2. kademe birim fiyatı (TL/m³)</span><span>Alt satır: günlük kademe limiti (m³)</span></div>`;
    }

    function render() {
      const val = Number($('#val').value);
      $('#conv').textContent = val > 0 ? (st.birim === 'kcal' ? `= ${n3(val / katsayi)} sm³` : `= ${num(val * katsayi, 2)} kcal`) : '';
      const g = oku();
      if (!g) { $('#msg').innerHTML = ''; return bos('Faturayı oluşturmak için tarihleri ve tüketimi girin'); }
      if (g.hata) { $('#msg').innerHTML = `<div class="msg">${g.hata}</div>`; return bos('Tarih aralığını kontrol edin'); }
      $('#msg').innerHTML = '';

      const d = g.daire, r = K.donem(g.il, g.ilkT, g.sonT, g.toplam, d), per = r.tutar / d, tuk = g.toplam / d;
      const ek = r.rows.filter(x => x.ikinci).reduce((a, x) => { const p = PB.price(g.il, x.yil, x.ay); return a + x.ayTuk * (p.k2 - p.k1); }, 0) / d;
      const eksik = [...new Set(r.rows.filter(x => !x.fiyat).map(x => `${AYLAR[x.ay]} ${x.yil}`))];
      const no = 'PB-' + kod(`${g.il}${$('#ilk').value}${$('#son').value}${g.toplam.toFixed(3)}${d}`);
      const aralik = `${tarih(g.ilkT)} – ${tarih(g.sonT)}`;
      const ozet = `PALBull tahmini fatura\n${no}\nİl: ${g.il}\nDönem: ${aralik}\nTüketim: ${n3(tuk)} sm3\nTutar: ${tl(per)}`;
      let qr = '';
      try { qr = PB.qr.svg(PB.qr.make(ozet, 'M'), { fg: '#111827', bg: '#ffffff', margin: 1, size: 92 }); } catch (e) {}

      const meta = [
        ['user', 'Abone tipi', st.kul === 'merkezi' ? `Merkezi · ${d} daire` : 'Bireysel'],
        ['pin', 'İl', g.il],
        ['calendar', 'Dönem', aralik],
        ['clock', 'Gün sayısı', `${r.gun} gün`],
        ['flame', 'Tüketim' + (d > 1 ? ' (daire)' : ''), `${n3(tuk)} sm³`],
        ['meter', 'Günlük ortalama', `${n3(r.gDaire)} sm³`]
      ].map(m => `<div><span class="mi">${icon(m[0], 15)}</span><small>${m[1]}</small><b>${m[2]}</b></div>`).join('');

      const lines = r.rows.map(x => `<div class="inv-r ${x.ikinci ? 't2' : 't1'}">
          <div class="d"><b>${AYLAR[x.ay]} ${x.yil}</b><small>${x.g} gün · günlük limit ${n3(x.limit)} sm³</small></div>
          <div class="k">${x.ikinci ? PB.k2('2. KADEME') : '<span class="k1b">1. KADEME</span>'}</div>
          <div class="q">${n3(x.ayTuk / d)}<small>sm³</small></div>
          <div class="u">${x.fiyat ? num(x.fiyat, 4) : '—'}<small>TL/sm³</small></div>
          <div class="a">${tl(x.tutar / d)}</div></div>`).join('');

      const aylar = `<section class="panel"><div class="panel-h"><h2>Ay fiyatları ve limitler</h2><span>Dönemde kullanılan aylar vurgulanır</span></div>${fiyatKutulari(g.il, r.rows)}</section>`;

      $('#out').innerHTML =
        `<div class="inv-w"><article class="inv">
          <header class="inv-top"><div class="inv-brand"><span class="emb">PALBull</span><div><b>Tahmini Doğalgaz Faturası</b><small>Kademeli tarife dökümü</small></div></div><div class="inv-no"><small>Belge no</small><b>${no}</b></div></header>
          <div class="inv-meta">${meta}</div>
          <div class="inv-lines"><div class="inv-th"><span>Dönem</span><span>Kademe</span><span>Miktar</span><span>Birim fiyat</span><span>Tutar</span></div>${lines}</div>
          <div class="inv-sum">
            <div><span>Doğal gaz tüketim bedeli</span><b>${tl(per)}</b></div>
            ${ek > 0.005 ? `<div class="bad"><span>Bunun 2. kademe farkı</span><b>+ ${tl(ek)}</b></div>` : ''}
            ${d > 1 ? `<div><span>Bina toplamı (${d} daire)</span><b>${tl(r.tutar)}</b></div>` : ''}
            ${eksik.length ? `<div class="warn"><span>Birim fiyat tanımsız</span><b>${eksik.join(', ')}</b></div>` : ''}
          </div>
          <div class="inv-pay"><span>${icon('wallet', 20)}Ödenecek tutar${d > 1 ? ' · daire başı' : ''}</span><b><em id="tot">0,00</em><small>TL</small></b></div>
          <footer class="inv-foot"><div class="inv-bc">${barkod(no)}<small>${no}</small></div><div class="inv-qr">${qr}</div></footer>
        </article></div>` + aylar + K.gosterge(r, d);

      sayac($('#tot'), per);
      PB.history && PB.history.note({ page: 'kademe4',
        summary: `${g.il} · ${tarih(g.ilkT)} – ${tarih(PB.parseDate($('#son').value))} · ${n3(g.toplam)} sm³ · ${tl(per)}`,
        inputs: { kul: st.kul, daire: st.daire, birim: st.birim, il: g.il, ilk: $('#ilk').value, son: $('#son').value, val: $('#val').value } });
    }

    PB.cleanup(() => cancelAnimationFrame(st.raf));
    const rs = PB.takeRestore && PB.takeRestore('kademe4');
    if (rs) {
      st.kul = rs.kul; $$('#kul button').forEach(x => x.classList.toggle('on', x.dataset.v === st.kul)); $('#dBox').hidden = st.kul !== 'merkezi';
      st.daire = +rs.daire || 1; $('#daire').value = st.daire;
      st.birim = rs.birim; $$('#birim button').forEach(x => x.classList.toggle('on', x.dataset.v === st.birim));
      $('#il').value = rs.il; $('#ilk').value = rs.ilk; $('#son').value = rs.son; $('#val').value = rs.val; render();
    } else bos('Faturayı oluşturmak için tarihleri ve tüketimi girin');
  }
};
