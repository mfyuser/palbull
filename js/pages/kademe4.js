/* Kademeli Tarife Hesaplama · Güncel Arayüz
   Kademe tespiti (toplam limit yöntemi):
   - Dönemdeki her ay için  gün sayısı × o ayın günlük limiti  hesaplanır, hepsi toplanır (toplam limit).
   - Müşterinin (daire başı) toplam tüketimi toplam limiti AŞARSA tüm dönem 2. kademe, aşmazsa tüm dönem 1. kademedir.
   - Tutar: tüketim gün sayısına bölünüp aylara paylaştırılır, her ay kendi birim fiyatıyla çarpılır. */
PB.pages.kademe4 = {
  mount(el) {
    const { $, $$, AYLAR, num, icon } = PB;
    const iller = Object.keys(PB.data.limits), katsayi = PB.data.config.kademe.katsayi;
    const st = { kul: 'bireysel', birim: 'sm3', daire: 1, prev: 0, raf: 0 };
    const n3 = v => num(v, 3), tl = v => num(v) + ' TL';
    const tarih = d => d.toLocaleDateString('tr-TR');
    const pdesc = $('#pdesc'); if (pdesc) pdesc.textContent = 'Güncel arayüz · toplam limit yöntemiyle kademe tespiti';

    el.innerHTML =
      `<div class="wrk">
        <aside class="calc">
          <div class="calc-h"><span class="ci">${icon('receipt', 18)}</span><div><b>Fatura bilgileri</b><small>Toplam limit yöntemi</small></div><div class="calc-x"><button id="temizle" aria-label="Temizle" title="Temizle">${icon('trash', 16)}</button></div></div>
          <div class="calc-b">
            <div class="f w"><label>${icon('building', 13)}Kullanım tipi</label><div class="seg" id="kul"><button data-v="bireysel" class="on">${icon('home', 14)}Bireysel</button><button data-v="merkezi">${icon('building', 14)}Merkezi</button></div></div>
            <div class="f w" id="dBox" hidden><label>${icon('users', 13)}Daire sayısı</label><div class="stepper"><button id="dm" aria-label="Azalt">−</button><input id="daire" type="number" min="1" step="1" value="1"><button id="dp" aria-label="Artır">+</button></div></div>
            <div class="f w"><label>${icon('pin', 13)}İl</label><select id="il">${iller.map(i => `<option>${i}</option>`).join('')}</select></div>
            <div class="f"><label>${icon('calendar', 13)}İlk okuma</label><input id="ilk" type="date"></div>
            <div class="f"><label>${icon('calendar', 13)}Son okuma</label><input id="son" type="date"></div>
            <div class="f w"><div class="k4-dn" id="donem"></div></div>
            <div class="f w"><label>${icon('flame', 13)}Tüketim birimi</label><div class="seg" id="birim"><button data-v="sm3" class="on">sm³</button><button data-v="kcal">kcal</button></div></div>
            <div class="f w"><input id="val" class="big" type="number" step="any" min="0" placeholder="0"><div class="cv-line" id="conv"></div></div>
            <div id="msg" class="w"></div>
          </div>
        </aside>
        <div class="wrk-out" id="out"></div>
      </div>`;

    /* ---------- girişler ---------- */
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
    $('#temizle').onclick = () => { ['ilk', 'son', 'val'].forEach(i => $('#' + i).value = ''); render(); };

    function oku() {
      const ilk = PB.parseDate($('#ilk').value), sonRaw = PB.parseDate($('#son').value), val = Number($('#val').value);
      if (!ilk || !sonRaw) return null;
      const sonT = new Date(sonRaw); sonT.setDate(sonT.getDate() - 1);   // son okuma günü dönem dışıdır
      if (sonT < ilk) return { hata: 'Son okuma tarihi, ilk okuma tarihinden sonra olmalıdır.' };
      const gun = Math.round((sonT - ilk) / 864e5) + 1;
      if (!(val > 0)) return { bekle: true, ilkT: ilk, sonT, gun };
      return { il: $('#il').value, ilkT: ilk, sonT, gun, daire: st.daire, toplam: st.birim === 'sm3' ? val : val / katsayi };
    }

    /* ---------- hesaplama çekirdeği ---------- */
    function hesapla(g) {
      const d = g.daire, tuk = g.toplam / d, gToplam = g.toplam / g.gun, gDaire = tuk / g.gun;
      const rows = []; let limit = 0, c = new Date(g.ilkT);
      while (c <= g.sonT) {
        const ay = c.getMonth(), yil = c.getFullYear();
        const sonGun = new Date(yil, ay + 1, 0), bit = sonGun < g.sonT ? sonGun : g.sonT;
        const gn = bit.getDate() - c.getDate() + 1, gl = PB.limit(g.il, yil).gunluk[ay];
        rows.push({ ay, yil, g: gn, bas: new Date(c), bit: new Date(bit), gl, lim: gn * gl, ayTuk: gn * gToplam, p: PB.price(g.il, yil, ay) });
        limit += gn * gl;
        c = new Date(bit); c.setDate(c.getDate() + 1);
      }
      const ikinci = tuk > limit + 1e-9;
      let tutar = 0, tutar1 = 0;
      rows.forEach(x => { x.fiyat = ikinci ? x.p.k2 : x.p.k1; x.tutar = x.ayTuk * x.fiyat; tutar += x.tutar; tutar1 += x.ayTuk * x.p.k1; });
      return { gun: g.gun, d, tuk, gToplam, gDaire, rows, limit, ikinci, tutar, tutar1 };
    }
    PB.kademe4 = { hesapla };

    /* ---------- görünüm parçaları ---------- */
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
      $('#out').innerHTML = `<section class="panel empty-s"><div class="ic">${icon('gauge', 34, 1.6)}</div><b>${txt}</b><span>Bilgileri girdikçe sonuç burada oluşur.</span></section>`;
    };

    // Yarım daire kadran: toplam limitin yüzde kaçı kullanıldı (çizgi = %100 limit)
    function kadran(pct) {
      const MAX = 150, lf = 100 / MAX, f = Math.min(pct, MAX) / MAX;
      const pt = (fr, r) => [100 - r * Math.cos(fr * Math.PI), 100 - r * Math.sin(fr * Math.PI)];
      const [x1, y1] = pt(lf, 64), [x2, y2] = pt(lf, 96), [tx, ty] = pt(lf, 106);
      const arc = 'M20 100A80 80 0 0 1 180 100', L = lf * 100;
      return `<svg class="k4-dial" viewBox="0 0 200 124" role="img" aria-label="Toplam limitin %${num(pct, 0)} kadarı kullanıldı">
        <path class="k4dz ok" d="${arc}" pathLength="100" stroke-dasharray="${L} 100"/>
        <path class="k4dz bad" d="${arc}" pathLength="100" stroke-dasharray="0 ${L} ${100 - L} 100"/>
        <path class="k4df" d="${arc}" pathLength="100" style="stroke-dasharray:${f * 100} 100"/>
        <line class="k4dt" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>
        <text class="k4dl" x="${tx}" y="${ty}" text-anchor="start">LİMİT</text>
        <text class="k4dv" x="100" y="90" text-anchor="middle">%${num(pct, 0)}</text>
        <text class="k4ds" x="100" y="109" text-anchor="middle">limit kullanımı</text>
      </svg>`;
    }

    // Kademe göstergesi: aylık limit blokları toplam limiti oluşturur, çubuk tüketimi gösterir
    function limitCubugu(r) {
      const lim = r.limit, tuk = r.tuk, mx = Math.max(lim, tuk) * 1.06 || 1, w = v => v / mx * 100;
      const hiza = p => p < 14 ? 'hl' : p > 86 ? 'hr' : 'hc';
      const pT = w(tuk), pL = w(lim);
      const bloklar = r.rows.map((x, i) =>
        `<div class="lb-seg s${i % 2}" style="flex:0 0 ${w(x.lim)}%" title="${AYLAR[x.ay]} ${x.yil}: ${x.g} gün × ${n3(x.gl)} = ${n3(x.lim)} sm³"><b>${AYLAR[x.ay].slice(0, 3)}</b><span>${n3(x.lim)}</span></div>`).join('');
      const asim = r.ikinci ? `<div class="lb-over" style="flex:0 0 ${w(tuk - lim)}%" title="Limit aşımı: ${n3(tuk - lim)} sm³"><b>AŞIM</b><span>+${n3(tuk - lim)}</span></div>` : '';
      const tarama = r.ikinci ? `<i class="lb-ex" style="left:${pL}%;width:${pT - pL}%"></i>` : '';
      return `<div class="lb">
        <div class="lb-lab pin ${hiza(pT)}" style="left:${pT}%"><i>Tüketim</i>${n3(tuk)} sm³</div>
        <div class="lb-segs">${bloklar}${asim}</div>
        <div class="lb-track"><i class="lb-fill" style="width:${pT}%"></i>${tarama}</div>
        <div class="lb-liml" style="left:${pL}%"></div>
        <div class="lb-pinl" style="left:${pT}%"></div>
        <div class="lb-lab lim ${hiza(pL)}" style="left:${pL}%">${n3(lim)} sm³<i>Toplam limit</i></div>
      </div>`;
    }

    function fiyatKutulari(il, rows, ikinci) {
      const yillar = [...new Set(rows.map(x => x.yil))];
      return yillar.map(y => {
        const lim = PB.limit(il, y), kul = new Map(rows.filter(x => x.yil === y).map(x => [x.ay, x.g]));
        return `<div class="pt-y"><b>${y} tarifesi</b><span>${il}</span></div><div class="pt-g">${AYLAR.map((a, i) => {
          const p = PB.price(il, y, i), on = kul.has(i), cls = on ? (ikinci ? 't2' : 't1') : '';
          return `<div class="pt ${cls}"><b>${a.slice(0, 3)}${on ? `<i>${icon(ikinci ? 'alert' : 'check', 12, 2.4)}</i>` : ''}</b><span class="k1">${p.k1 ? p.k1.toFixed(2) : '—'}</span><span class="k2">${p.k2 ? p.k2.toFixed(2) : '—'}</span><small>Günlük ${lim.gunluk[i]}</small><small>Aylık ${lim.aylik[i]}</small>${on ? `<small class="pt-g2">${kul.get(i)} gün</small>` : ''}</div>`;
        }).join('')}</div>`;
      }).join('') + `<div class="legend"><span><i style="background:var(--ok)"></i>1. kademe birim fiyatı (TL/m³)</span><span><i style="background:var(--bad)"></i>2. kademe birim fiyatı (TL/m³)</span><span>Alt satırlar: günlük ve aylık kademe limiti (m³)</span></div>`;
    }

    /* ---------- ana çizim ---------- */
    function render() {
      const val = Number($('#val').value);
      $('#conv').textContent = val > 0 ? (st.birim === 'kcal' ? `= ${n3(val / katsayi)} sm³` : `= ${num(val * katsayi, 2)} kcal`) : '';
      const g = oku();
      $('#donem').innerHTML = g && !g.hata ? `${icon('clock', 13)}<span><b>${g.gun} gün</b> · ${tarih(g.ilkT)} – ${tarih(g.sonT)}</span>` : '';
      if (!g) { $('#msg').innerHTML = ''; return bos('Hesaplamak için okuma tarihlerini ve tüketimi girin'); }
      if (g.hata) { $('#msg').innerHTML = `<div class="msg">${g.hata}</div>`; return bos('Tarih aralığını kontrol edin'); }
      $('#msg').innerHTML = '';
      if (g.bekle) return bos('Tüketim miktarını girin');

      const r = hesapla(g), d = r.d, per = r.tutar / d, tc = r.ikinci ? 'var(--bad)' : 'var(--ok)';
      const pct = r.limit > 0 ? r.tuk / r.limit * 100 : 0, marj = r.limit - r.tuk, asim = -marj;
      const ek = (r.tutar - r.tutar1) / d;
      const eksik = [...new Set(r.rows.filter(x => !x.fiyat).map(x => `${AYLAR[x.ay]} ${x.yil}`))];
      const aralik = `${tarih(g.ilkT)} – ${tarih(g.sonT)}`;
      const chip = r.ikinci ? PB.k2('2. KADEME') : `<span class="k4-chip">${icon('check', 15, 2.4)}1. KADEME</span>`;

      const hero =
        `<section class="k4-hero" style="--tc:${tc}">
          <div class="k4-hl">
            <div class="k4-top">${chip}<span>Tüm dönem tek kademe</span></div>
            <span class="k4-lb">Ödenecek tutar${d > 1 ? ' · daire başı' : ''}</span>
            <div class="k4-amt"><em id="tot">0,00</em><small>TL</small></div>
            <div class="k4-sub">${g.il} · ${aralik} · ${r.gun} gün</div>
            <div class="k4-eq"><b>${n3(r.tuk)}</b> sm³ ${r.ikinci ? '&gt;' : '≤'} <b>${n3(r.limit)}</b> sm³ toplam limit</div>
            ${r.ikinci && ek > 0.005 ? `<div class="k4-diff"><span>2. kademe farkı</span><b>+ ${tl(ek)}</b></div>` : ''}
            ${d > 1 ? `<div class="k4-diff muted"><span>Bina toplamı (${d} daire)</span><b>${tl(r.tutar)}</b></div>` : ''}
          </div>
          <div class="k4-hr">${kadran(pct)}</div>
        </section>`;

      let nota;
      if (r.ikinci) nota =
        `<div class="k4-note bad"><span class="k4nic">${icon('alert', 20)}</span><div>
          <div class="k4nt">${PB.k2('2. KADEME UYARISI')}<b>Toplam limit aşıldı</b></div>
          <p>Dönem tüketimi (<b>${n3(r.tuk)} sm³</b>), dönemin toplam limitini (<b>${n3(r.limit)} sm³</b>) <b>${n3(asim)} sm³</b> aştı. Limit aşıldığında tüketimin tamamı, dönemdeki tüm aylar için 2. kademe fiyatından hesaplanır.</p>
          ${ek > 0.005 ? `<p>1. kademe fiyatıyla <b>${tl(r.tutar1 / d)}</b> tutacaktı; 2. kademe farkı <b>+ ${tl(ek)}</b>.</p>` : ''}
          <p class="tip">${icon('info', 14)}Limitin altında kalmak için bu dönemde en fazla ${n3(r.limit)} sm³ (günlük ortalama ${n3(r.limit / r.gun)} sm³) tüketilmesi gerekiyordu.</p>
        </div></div>`;
      else if (pct >= 90) nota =
        `<div class="k4-note warn"><span class="k4nic">${icon('alert', 20)}</span><div>
          <div class="k4nt"><b>Limite yaklaşıldı · %${num(pct, 0)}</b></div>
          <p>Bu dönem için toplam limit <b>${n3(r.limit)} sm³</b>; geriye <b>${n3(marj)} sm³</b> marj kaldı. Limit aşılırsa tüketimin tamamı 2. kademe fiyatından hesaplanır.</p>
        </div></div>`;
      else nota =
        `<div class="k4-note ok"><span class="k4nic">${icon('check', 20)}</span><div>
          <div class="k4nt"><b>Limit aşılmadı · 1. kademe</b></div>
          <p>Dönem tüketimi (<b>${n3(r.tuk)} sm³</b>), toplam limitin (<b>${n3(r.limit)} sm³</b>) altında kaldığı için tüm dönem 1. kademe fiyatından hesaplandı. Kalan marj: <b>${n3(marj)} sm³</b>.</p>
        </div></div>`;
      if (eksik.length) nota += `<div class="alert warn" style="margin-top:0">Birim fiyat tanımsız: <b>${eksik.join(', ')}</b> (data/prices.json). Bu aylar için tutar 0 görünür.</div>`;

      const sts = [
        ['flame', 'Toplam tüketim' + (d > 1 ? ' (daire)' : ''), `${n3(r.tuk)} sm³`],
        ['target', 'Toplam limit', `${n3(r.limit)} sm³`],
        [r.ikinci ? 'alert' : 'shield', r.ikinci ? 'Limit aşımı' : 'Kalan marj', `${n3(r.ikinci ? asim : marj)} sm³`],
        ['meter', 'Günlük ortalama', `${n3(r.gDaire)} sm³`]
      ].map((s, i) => `<div class="k4-st${i === 2 ? (r.ikinci ? ' bad' : ' ok') : ''}"><span class="k4si">${icon(s[0], 16)}</span><small>${s[1]}</small><b>${s[2]}</b></div>`).join('');

      const gosterge =
        `<section class="panel" style="--tc:${tc}"><div class="panel-h"><h2>Kademe göstergesi</h2><span>Aylık limit blokları toplam limiti oluşturur · çubuk tüketimi gösterir</span></div>
          ${limitCubugu(r)}<div class="k4-sts">${sts}</div></section>`;

      const n = r.rows.length;
      const satir = r.rows.map(x =>
        `<div class="k4-r"><div class="k4c k4ay" data-l="Ay"><div class="k4v"><b>${AYLAR[x.ay]} ${x.yil}</b><small>${x.g} gün</small></div></div>
          <div class="k4c" data-l="Kapsadığı günler"><div class="k4v">${tarih(x.bas)} – ${tarih(x.bit)}</div></div>
          <div class="k4c k4lim" data-l="Gün × günlük limit"><div class="k4v"><span>${x.g} gün × ${n3(x.gl)}</span><b>= ${n3(x.lim)} sm³</b></div></div></div>`).join('');
      const dag = r.rows.map(x => `<li><span>${AYLAR[x.ay]}</span><span>${n3(x.ayTuk / d)} sm³ × ${x.fiyat ? num(x.fiyat, 4) : 'fiyat yok'}</span><b>${tl(x.tutar / d)}</b></li>`).join('');
      const tablo =
        `<section class="panel"><div class="panel-h"><h2>Hesap tablosu</h2><span>Toplam tüketim, toplam limitle karşılaştırılır</span></div>
          <div class="k4-sc"><div class="k4-tb" style="--tc:${tc}">
            <div class="k4-th">Ay</div><div class="k4-th">Kapsadığı günler</div><div class="k4-th">Gün × günlük limit</div><div class="k4-th">Toplam tüketim</div><div class="k4-th">Toplam tutar</div>
            ${satir}
            <div class="k4-r foot"><div class="k4c k4ay" data-l="Toplam"><div class="k4v"><b>Toplam limit</b></div></div><div class="k4c" data-l="Gün sayısı"><div class="k4v">${r.gun} gün</div></div><div class="k4c k4lim" data-l="Toplam limit"><div class="k4v"><b>${n3(r.limit)} sm³</b></div></div></div>
            <div class="k4-big" style="grid-column:4;grid-row:2 / span ${n + 1}">
              <span class="k4bl">Toplam tüketim${d > 1 ? ' · daire başı' : ''}</span>
              <b class="k4bv">${n3(r.tuk)}<small>sm³</small></b>
              <small>Günlük ortalama ${n3(r.gDaire)} sm³ (${n3(r.tuk)} ÷ ${r.gun} gün)</small>
              ${d > 1 ? `<small>Bina toplamı ${n3(g.toplam)} sm³ ÷ ${d} daire</small>` : ''}
              <div class="k4vs">${n3(r.tuk)} ${r.ikinci ? '&gt;' : '≤'} ${n3(r.limit)}</div>
              <div>${chip}</div>
            </div>
            <div class="k4-big" style="grid-column:5;grid-row:2 / span ${n + 1}">
              <span class="k4bl">Toplam tutar${d > 1 ? ' · daire başı' : ''}</span>
              <b class="k4bv">${num(per)}<small>TL</small></b>
              <small>Tek parça · tüm dönem ${r.ikinci ? '2' : '1'}. kademe</small>
              <ul class="k4dag">${dag}</ul>
              ${d > 1 ? `<small>Bina toplamı: <b>${tl(r.tutar)}</b></small>` : ''}
            </div>
          </div></div></section>`;

      const aylar = `<section class="panel"><div class="panel-h"><h2>Ay fiyatları ve limitler</h2><span>Dönemde kullanılan aylar vurgulanır</span></div>${fiyatKutulari(g.il, r.rows, r.ikinci)}</section>`;

      $('#out').innerHTML = hero + nota + gosterge + tablo + aylar;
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
    } else bos('Hesaplamak için okuma tarihlerini ve tüketimi girin');
  }
};
