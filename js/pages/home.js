PB.pages.home = {
  mount(el) {
    const { $, icon, num } = PB;
    const OZ = 31.1034768, skel = '<span class="skel"></span>';
    const MK = [
      ['usd', 'Dolar', 'USD / TRY', { flag: 'us' }],
      ['eur', 'Euro', 'EUR / TRY', { flag: 'eu' }],
      ['ag', 'Gümüş', 'Gram · 999', { sym: 'Ag' }],
      ['au24', '24 Ayar Gram', 'Gram altın', { sym: 'Au' }],
      ['au22', '22 Ayar Gram', 'Gram altın', { sym: 'Au' }],
      ['ceyrek', 'Çeyrek', '1,754 g · 22 ayar', { sym: '¼' }],
      ['yarim', 'Yarım', '3,508 g · 22 ayar', { sym: '½' }],
      ['tam', 'Tam', '7,016 g · 22 ayar', { sym: '1' }]
    ];
    const sec = (ic, t, s = '') => `<div class="dsec"><span class="ico-b">${icon(ic, 15, 2)}</span><h2>${t}</h2><span class="s">${s}</span></div>`;

    el.innerHTML = `<div class="dash"><div class="dash-l">` +
      sec('calendar', 'Gün bilgisi') +
      `<div class="day"><div class="day-hero"><small>Yerel saat</small><div class="clk" id="clk">--:--:--</div><div class="dt" id="dt"></div><div class="hj" id="hj"></div></div>
        <div class="day-grid">
          <div class="dcard"><div class="dk">Hafta no</div><div class="dv" id="wk">–</div><small class="dk">ISO hafta</small></div>
          <div class="dcard"><div class="dk">Yılın günü</div><div class="dv" id="yd">–</div><small class="dk" id="yl"></small></div>
          <div class="dcard row"><div><div class="dk">Ay ilerlemesi</div><div class="dv" id="md">–</div></div><div class="ring" id="mr" style="--v:0"><b id="mp">0</b></div></div>
          <div class="dcard row"><div><div class="dk">Yıl ilerlemesi</div><div class="dv" id="yp2">–</div></div><div class="ring" id="yr" style="--v:0"><b id="yp">0</b></div></div>
        </div></div>` +
      sec('star', 'Favoriler', '<span id="fvC"></span>') + `<div class="fv" id="fv"></div></div>` +
      `<div class="dash-r">` + sec('trend', 'Piyasa', '<span id="fxT">Bağlanıyor…</span>') +
      `<div class="mk" id="mk">${MK.map((m, i) => `<div class="mk-t" style="--i:${i}"><span class="mk-ic">${m[3].flag ? `<img src="${PB.flag(m[3].flag)}" alt="${m[1]}" loading="lazy" onerror="this.style.visibility='hidden'">` : `<i>${m[3].sym}</i>`}</span><div class="mk-n"><b>${m[1]}</b><small>${m[2]}</small></div><div class="mk-v"><b id="v-${m[0]}">${skel}</b><span class="chgp eq" id="c-${m[0]}">–</span></div></div>`).join('')}</div>
       <p class="dnote">${icon('info', 14)}<span id="mkN">Değişim oranı bu cihazdaki günün ilk ölçümüne göredir.</span></p></div></div>`;

    $('#pact').innerHTML = `<button class="btn pri" id="refresh">${icon('refresh', 15, 2.2)}Yenile</button>`;
    $('#refresh').onclick = async e => { const b = e.currentTarget; b.classList.add('spin'); await PB.fetchRates(); b.classList.remove('spin'); };

    const paintFav = () => {
      const ids = PB.fav.list(), slots = [];
      for (let i = 0; i < PB.fav.MAX; i++) {
        const m = PB.meta(ids[i]);
        slots.push(m
          ? `<a class="fv-s${m.aktif === false ? ' off' : ''}" href="#/${m.id}" style="--i:${i}"><span class="fv-i">${icon(m.icon, 20)}</span><div class="fv-t"><b>${m.title}</b><small>${m.aktif === false ? 'Hizmet dışı' : m.desc && m.desc.length < 28 ? m.desc : 'Hızlı erişim'}</small></div><button class="fv-x" data-fav="${m.id}" aria-label="Favoriden çıkar">${icon('star', 15)}</button></a>`
          : `<div class="fv-s empty">${icon('star', 20)}<span>Menüdeki yıldızla favori ekleyin</span></div>`);
      }
      $('#fv').innerHTML = slots.join('');
      $('#fvC').textContent = `${ids.length} / ${PB.fav.MAX}`;
    };
    $('#fv').onclick = e => {
      const b = e.target.closest('[data-fav]'); if (!b) return;
      e.preventDefault(); PB.fav.toggle(b.dataset.fav);
    };
    paintFav();
    PB.on(window, 'pb-fav', paintFav);

    const isoWeek = d => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); return Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7); };
    const tick = () => {
      const n = new Date(), y = n.getFullYear();
      const yd = Math.round((new Date(y, n.getMonth(), n.getDate()) - new Date(y, 0, 0)) / 864e5), yl = (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 366 : 365;
      const dm = new Date(y, n.getMonth() + 1, 0).getDate(), mp = Math.round(n.getDate() / dm * 100), yp = Math.round(yd / yl * 100);
      const long = n.toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric', weekday: 'long' });
      $('#clk').textContent = n.toLocaleTimeString('tr-TR');
      $('#dt').textContent = long; $('#pdesc').textContent = long;
      try { $('#hj').textContent = new Intl.DateTimeFormat('tr-TR-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(n); } catch (e) {}
      $('#wk').textContent = isoWeek(n); $('#yd').textContent = yd; $('#yl').textContent = `${yl - yd} gün kaldı`;
      $('#md').innerHTML = `${n.getDate()}<small>/ ${dm}</small>`; $('#mp').textContent = mp + '%'; $('#mr').style.setProperty('--v', mp);
      $('#yp2').innerHTML = `%${yp}`; $('#yp').textContent = yp; $('#yr').style.setProperty('--v', yp);
    };

    const key = 'pb-fx-base', today = new Date().toISOString().slice(0, 10);
    let base = null; try { base = JSON.parse(localStorage.getItem(key)); } catch (e) {}
    const paint = () => {
      const f = PB.fx; if (!f) return;
      if (f.error) { MK.forEach(m => { $('#v-' + m[0]).textContent = '—'; $('#c-' + m[0]).textContent = 'alınamadı'; }); $('#fxT').textContent = 'Kurlar alınamadı'; return; }
      const v = { usd: f.usd, eur: f.eur };
      if (f.silver) v.ag = f.silver.v / OZ * f.usd;
      if (f.gold) {
        const gr = f.gold.v / OZ * f.usd;
        Object.assign(v, { au24: gr, au22: gr * 22 / 24, ceyrek: 1.754 * .916 * gr, yarim: 3.508 * .916 * gr, tam: 7.016 * .916 * gr });
      }
      if (!base || base.d !== today) base = { d: today, r: {} };
      let dirty = false;
      for (const k in v) if (!base.r[k]) { base.r[k] = v[k]; dirty = true; }
      if (dirty) try { localStorage.setItem(key, JSON.stringify(base)); } catch (e) {}
      MK.forEach(m => {
        const val = v[m[0]], cv = $('#v-' + m[0]), ce = $('#c-' + m[0]);
        if (val == null) { cv.textContent = '—'; ce.textContent = ''; return; }
        const ch = (val / base.r[m[0]] - 1) * 100, k = ch > 0.005 ? 'up' : ch < -0.005 ? 'dn' : 'eq';
        cv.innerHTML = `${num(val, val < 10 ? 4 : 2)}<small>₺</small>`;
        ce.className = 'chgp ' + k; ce.textContent = (k === 'up' ? '▲ +' : k === 'dn' ? '▼ ' : '• ') + num(ch) + '%';
      });
      $('#fxT').innerHTML = `<span class="dot" style="width:8px;height:8px"></span>${f.time}`;
      $('#mkN').textContent = `Kaynak: ExchangeRate-API${f.gold && f.gold.src !== 'ExchangeRate-API' ? ' · ' + f.gold.src : ''}. Altın ve gümüş ons fiyatından hesaplanır; işçilik ve piyasa farkları dahil değildir. Değişim, günün ilk ölçümüne göredir.`;
    };
    tick(); paint();
    PB.every(tick, 1000);
    PB.on(window, 'pb-fx', paint);
  }
};
