/* Gösterge paneli: yalnızca gün bilgisi, döviz kurları ve gram altın */
PB.pages.home = {
  mount(el) {
    const { $, $$, icon, num } = PB;
    const CUR = [['USD', 'us', 'Amerikan Doları', 1, 'var(--h1)'], ['EUR', 'eu', 'Euro', 1, 'var(--h8)'], ['GBP', 'gb', 'İngiliz Sterlini', 1, 'var(--h2)'], ['CHF', 'ch', 'İsviçre Frangı', 1, 'var(--h3)'],
      ['JPY', 'jp', 'Japon Yeni (100)', 100, 'var(--h5)'], ['SAR', 'sa', 'Suudi Riyali', 1, 'var(--h6)'], ['CAD', 'ca', 'Kanada Doları', 1, 'var(--h7)'], ['AUD', 'au', 'Avustralya Doları', 1, 'var(--h4)']];
    const OZ = 31.1034768, skel = '<span class="skel"></span>';
    const sec = (ic, hc, t, s = '') => `<div class="dsec"><span class="ico-b" style="--hc:${hc}">${PB.lu(ic)}</span><h2>${t}</h2><span class="s">${s}</span></div>`;

    el.innerHTML =
      sec('calendar-days', 'var(--h2)', 'Gün bilgisi') +
      `<div class="day"><div class="day-hero"><small>Yerel saat</small><div class="clk" id="clk">--:--:--</div><div class="dt" id="dt"></div><div class="hj" id="hj"></div></div>
        <div class="day-grid">
          <div class="dcard" style="--hc:var(--h1)"><div class="dk">Hafta no</div><div class="dv" id="wk">–</div><small class="dk" style="letter-spacing:0;text-transform:none">ISO hafta</small></div>
          <div class="dcard" style="--hc:var(--h3)"><div class="dk">Yılın günü</div><div class="dv" id="yd">–</div><small class="dk" style="letter-spacing:0;text-transform:none" id="yl"></small></div>
          <div class="dcard" style="--hc:var(--h5);display:flex;align-items:center;gap:10px"><div><div class="dk">Ay ilerlemesi</div><div class="dv" id="md">–</div></div><div class="ring" id="mr" style="--hc:var(--h5);--v:0"><b id="mp">0</b></div></div>
          <div class="dcard" style="--hc:var(--h7);display:flex;align-items:center;gap:10px"><div><div class="dk">Yıl ilerlemesi</div><div class="dv" id="yp2">–</div></div><div class="ring" id="yr" style="--hc:var(--h7);--v:0"><b id="yp">0</b></div></div>
        </div></div>` +
      sec('banknote', 'var(--h8)', 'Döviz kurları', '<span id="fxT">Bağlanıyor…</span>') +
      `<div class="fxg" id="fxg">${CUR.map(c => `<div class="dcard fxc" style="--hc:${c[4]}"><img class="fl" src="${PB.flag(c[1])}" alt="${c[0]}" loading="lazy" onerror="this.style.visibility='hidden'"><div class="fm"><div class="cd">${c[0]} / TRY</div><div class="cn">${c[2]}</div></div><div class="fv"><div class="val" id="v${c[0]}">${skel}</div><span class="chgp eq" id="c${c[0]}">–</span></div></div>`).join('')}</div>` +
      sec('gem', 'var(--h4)', 'Gram altın', '<span id="gT"></span>') +
      `<div class="gold"><div class="gold-hero"><div class="go"><span class="gi">${PB.lu('coins')}</span><div><small>24 ayar · 1 gram</small></div></div><div class="gv" id="g24">${skel}</div><div class="go" id="gons"></div></div>
        <div class="gg" id="gg"></div></div>
       <p class="dnote">${icon('info', 15)}<span>Kurlar <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener" style="text-decoration:underline">ExchangeRate-API</a>'den alınır. Altın değerleri uluslararası ons fiyatı ve USD/TRY kurundan hesaplanır; kuyumcu, işçilik ve piyasa farkları dahil değildir. Değişim oranı, bu cihazdaki günün ilk ölçümüne göredir.</span></p>`;

    $('#pact').innerHTML = `<button class="btn pri" id="refresh">${icon('refresh', 15, 2.2)}Yenile</button>`;
    $('#refresh').onclick = async e => { const b = e.currentTarget; b.classList.add('spin'); await PB.fetchRates(); b.classList.remove('spin'); };

    /* ---- gün bilgisi ---- */
    const isoWeek = d => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); return Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7); };
    const tick = () => {
      const n = new Date(), y = n.getFullYear();
      const yd = Math.round((new Date(y, n.getMonth(), n.getDate()) - new Date(y, 0, 0)) / 864e5), yl = (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 366 : 365;
      const dm = new Date(y, n.getMonth() + 1, 0).getDate(), mp = Math.round(n.getDate() / dm * 100), yp = Math.round(yd / yl * 100);
      $('#clk').textContent = n.toLocaleTimeString('tr-TR');
      $('#dt').textContent = n.toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric', weekday: 'long' });
      $('#pdesc').textContent = n.toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric', weekday: 'long' });
      try { $('#hj').textContent = new Intl.DateTimeFormat('tr-TR-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(n); } catch (e) {}
      $('#wk').textContent = isoWeek(n); $('#yd').textContent = yd; $('#yl').textContent = `${yl - yd} gün kaldı`;
      $('#md').innerHTML = `${n.getDate()}<small>/ ${dm}</small>`; $('#mp').textContent = mp + '%'; $('#mr').style.setProperty('--v', mp);
      $('#yp2').innerHTML = `%${yp}`; $('#yp').textContent = yp; $('#yr').style.setProperty('--v', yp);
    };

    /* ---- kurlar + altın ---- */
    const key = 'pb-fx-base', today = new Date().toISOString().slice(0, 10);
    let base = null; try { base = JSON.parse(localStorage.getItem(key)); } catch (e) {}
    const paint = () => {
      const f = PB.fx; if (!f) return;
      if (f.error) { CUR.forEach(c => { $('#v' + c[0]).textContent = '—'; $('#c' + c[0]).textContent = 'alınamadı'; }); $('#fxT').textContent = 'Kurlar alınamadı'; $('#g24').textContent = '—'; return; }
      const cur = {}; CUR.forEach(c => cur[c[0]] = f.rates.TRY / f.rates[c[0]] * c[3]);
      if (!base || base.d !== today) { base = { d: today, r: cur }; try { localStorage.setItem(key, JSON.stringify(base)); } catch (e) {} }
      CUR.forEach(c => {
        const v = cur[c[0]], b = base.r[c[0]], ch = b ? (v / b - 1) * 100 : 0, k = ch > 0.005 ? 'up' : ch < -0.005 ? 'dn' : 'eq';
        $('#v' + c[0]).innerHTML = `${num(v, v < 10 ? 4 : 2)}<small>₺</small>`;
        const e = $('#c' + c[0]); e.className = 'chgp ' + k; e.textContent = (k === 'up' ? '▲ +' : k === 'dn' ? '▼ ' : '• ') + num(ch) + '%';
      });
      $('#fxT').innerHTML = `<span class="dot" style="width:8px;height:8px"></span>Son güncelleme ${f.time} · EUR/USD ${f.parity.toFixed(4)}`;
      const g = f.gold;
      if (!g) { $('#g24').textContent = '—'; $('#gons').textContent = 'Altın verisi alınamadı'; $('#gg').innerHTML = ''; return; }
      const gr = g.v / OZ * f.usd, H = '<small>₺</small>';
      $('#g24').innerHTML = `${num(gr)}<small>₺ / gr</small>`;
      $('#gons').innerHTML = `Ons: ${num(g.v)} $ · ${num(g.v * f.usd, 0)} ₺`;
      $('#gT').textContent = 'Kaynak: ' + g.src;
      const rows = [['22 ayar gram', gr * 22 / 24, 'var(--h4)'], ['18 ayar gram', gr * 18 / 24, 'var(--h3)'], ['14 ayar gram', gr * 14 / 24, 'var(--h2)'], ['Gram altın ($)', g.v / OZ, 'var(--h8)'],
        ['Çeyrek altın', 1.754 * .916 * gr, 'var(--h1)'], ['Yarım altın', 3.508 * .916 * gr, 'var(--h7)'], ['Tam altın', 7.016 * .916 * gr, 'var(--h5)'], ['Cumhuriyet altını', 7.216 * .916 * gr, 'var(--h6)']];
      $('#gg').innerHTML = rows.map(r => `<div class="dcard" style="--hc:${r[2]}"><div class="gl"><i></i>${r[0]}</div><div class="gp">${num(r[1], r[1] < 100 || r[0].includes('$') ? 2 : 0)} <small>${r[0].includes('$') ? '$' : '₺'}</small></div></div>`).join('');
    };
    tick(); paint();
    PB.every(tick, 1000);
    PB.on(window, 'pb-fx', paint);
  }
};
