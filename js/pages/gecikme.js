PB.pages.gecikme = {
  mount(el) {
    const { $, num, icon } = PB;
    const C = PB.data.config.gecikme;
    const donemler = C.oranlar.map(o => ({ b: PB.parseDate(o.baslangic), s: o.bitis ? PB.parseDate(o.bitis) : null, oran: o.aylikYuzde }));
    const gunFark = (a, b) => Math.round((b - a) / 864e5);
    const tarih = d => d.toLocaleDateString('tr-TR');
    const tl = v => num(v) + ' TL';
    const bugun = new Date(); bugun.setHours(0, 0, 0, 0);
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    el.innerHTML =
      `<div class="wrk">
        <aside class="calc">
          <div class="calc-h"><span class="ci">${icon('coins', 18)}</span><div><b>Gecikme bilgileri</b><small>Canlı hesaplama</small></div><div class="calc-x"><button id="reset" aria-label="Sıfırla" title="Sıfırla">${icon('trash', 16)}</button></div></div>
          <div class="calc-b">
            <div class="f w"><label>${icon('wallet', 13)}Fatura tutarı (TL)</label><input id="borc" class="big" type="number" step="0.01" min="0" placeholder="0,00"></div>
            <div class="f"><label>${icon('calendar', 13)}Son ödeme</label><input id="son" type="date"></div>
            <div class="f"><label>${icon('calendar', 13)}Ödeme</label><input id="ode" type="date"></div>
            <div class="f w chips"><span>Ödeme tarihi:</span><button id="bugun">Bugün</button></div>
            <div id="msg" class="w"></div>
          </div>
        </aside>
        <div class="wrk-out">
          <div class="stack" id="out"></div>
          <section class="panel"><div class="panel-h"><h2>Gecikme zammı oranları</h2><span>Aylık oran · günlük oran = aylık ÷ ${C.ayGunu} · KDV %${C.kdvYuzde}</span></div>
            ${donemler.map(d => `<div class="rate ${bugun >= d.b && (!d.s || bugun <= d.s) ? 'now' : ''}"><div class="d">${tarih(d.b)} – ${d.s ? tarih(d.s) : 've sonrası'}<span>${bugun >= d.b && (!d.s || bugun <= d.s) ? 'Güncel dönem' : 'Uygulama dönemi'}</span></div>
              <div class="o">%${num(d.oran)}</div><div class="g">günlük %${num(d.oran / C.ayGunu, 4)}</div></div>`).join('')}
          </section>
        </div>
      </div>`;

    const bos = () => {
      $('#out').innerHTML = `<section class="panel empty-s"><div class="ic">${icon('clock', 34, 1.6)}</div><b>Fatura tutarını ve tarihleri girin</b><span>Gecikme zammı dönem oranlarına göre otomatik hesaplanır.</span></section>`;
    };

    function hesapla() {
      const borc = parseFloat($('#borc').value), son = PB.parseDate($('#son').value), ode = PB.parseDate($('#ode').value);
      if (!(borc > 0) || !son || !ode) { PB.alert($('#msg'), ''); return bos(); }
      const bas = new Date(son); bas.setDate(bas.getDate() + 1);
      const gun = Math.max(0, gunFark(son, ode));
      const rows = donemler.map((d, i) => {
        const a = d.b > bas ? d.b : bas, z = !d.s || d.s > ode ? ode : d.s;
        const g = Math.max(0, gunFark(a, z) + 1);
        return { i, d, g, faiz: borc * d.oran / 100 / C.ayGunu * g };
      }).filter(r => r.g > 0);
      const faiz = rows.reduce((t, r) => t + r.faiz, 0), kdv = faiz * C.kdvYuzde / 100, zam = faiz + kdv;
      const eksik = gun - rows.reduce((t, r) => t + r.g, 0);
      PB.alert($('#msg'), eksik > 0 ? `${eksik} gün için tanımlı faiz oranı yok (data/config.json). Bu günler hesaba katılmadı.` : '', 'warn');

      const hero =
        `<section class="panel hero"><div><span class="lb">KDV dahil gecikme zammı</span>
          <div class="tot">${num(zam)}<small>TL</small></div>
          <div class="sub">${tarih(son)} son ödeme · ${tarih(ode)} ödeme</div>
          <div class="pills">${gun ? `<span class="pill t2"><i></i>${gun} gün gecikme</span>` : '<span class="pill t1"><i></i>Gecikme yok</span>'}${rows.length > 1 ? `<span class="pill"><i></i>${rows.length} farklı oran dönemi</span>` : ''}</div></div>
          <div class="mini">
            <div><span>Gecikme faizi</span><b>${tl(faiz)}</b></div>
            <div><span>KDV (%${C.kdvYuzde})</span><b>${tl(kdv)}</b></div>
            <div><span>Fatura tutarı</span><b>${tl(borc)}</b></div>
            <div><span>Toplam ödenecek</span><b>${tl(borc + zam)}</b></div>
          </div></section>`;
      const dagilim = rows.length
        ? `<section class="panel"><div class="panel-h"><h2>Dönem dağılımı</h2><span>Her gün kendi dönemindeki oranla hesaplanır</span></div>
            <div class="ptl">${rows.map(r => `<div class="c${r.i % 4}" style="flex:${r.g}" title="${tarih(r.d.b)}">%${num(r.d.oran)}<b>${r.g} gün</b></div>`).join('')}</div>
            <div class="scroll"><table class="tbl"><thead><tr><th class="l">Dönem</th><th>Gün</th><th>Aylık oran</th><th>Günlük oran</th><th>Faiz</th></tr></thead><tbody>
              ${rows.map(r => `<tr><td class="l">${tarih(r.d.b > bas ? r.d.b : bas)} – ${tarih(!r.d.s || r.d.s > ode ? ode : r.d.s)}</td><td>${r.g}</td><td>%${num(r.d.oran)}</td><td>%${num(r.d.oran / C.ayGunu, 4)}</td><td><b>${tl(r.faiz)}</b></td></tr>`).join('')}
            </tbody><tfoot><tr><td class="l">Toplam</td><td>${gun - Math.max(eksik, 0)}</td><td></td><td></td><td>${tl(faiz)}</td></tr></tfoot></table></div></section>`
        : '';
      $('#out').innerHTML = hero + dagilim;
      PB.history && PB.history.note({ page: 'gecikme', summary: `${num(borc)} TL · ${tarih(son)} → ${tarih(ode)} · ${num(zam)} TL`,
        inputs: { borc: $('#borc').value, son: $('#son').value, ode: $('#ode').value } });
    }

    ['borc', 'son', 'ode'].forEach(id => $('#' + id).oninput = hesapla);
    $('#bugun').onclick = () => { $('#ode').value = iso(bugun); hesapla(); };
    $('#reset').onclick = () => { ['borc', 'son', 'ode'].forEach(i => $('#' + i).value = ''); hesapla(); };
    const rs = PB.takeRestore && PB.takeRestore('gecikme');
    if (rs) { $('#borc').value = rs.borc; $('#son').value = rs.son; $('#ode').value = rs.ode; hesapla(); } else bos();
  }
};
