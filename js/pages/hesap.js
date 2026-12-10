/* Hesaplama modülleri sayfası (#/h/<id>): js/hesap/modules.js içindeki tanıma göre form + sonuç çizer */
PB.pages.hesap = {
  mount(el, pid) {
    const { $, $$ } = PB, id = pid.slice(2), H = window.HESAP;
    const m = H.MODULES.find(x => x.id === id);
    if (!m) { el.innerHTML = '<div class="alert">Modül bulunamadı.</div>'; return; }
    const today = () => new Date().toISOString().slice(0, 10);
    const esc = s => String(s).replace(/"/g, '&quot;');
    const fld = f => {
      const k = f[0], v = f[2], i = 'f_' + k;
      const inp = Array.isArray(v) ? `<select id="${i}">${v.map(o => `<option>${o}</option>`).join('')}</select>`
        : v === 'date' || v === 'today' ? `<input id="${i}" type="date" value="${v === 'today' ? today() : ''}">`
        : v === 'text' ? `<input id="${i}" type="text" value="${esc(f[3])}">`
        : `<input id="${i}" type="number" inputmode="decimal" step="any" value="${v}">`;
      return `<div><label for="${i}">${f[1]}</label>${inp}</div>`;
    };
    el.innerHTML =
      `<div class="hs"><section class="hs-in cm"><h2>${PB.lu('calculator')} HESAP MAKİNESİ</h2><div class="fs">${m.f.map(fld).join('')}</div>
        <div class="bt"><button class="w" id="ex">Örnek doldur</button><button id="cl">Temizle</button></div></section>
        <section class="panel hs-out"><div id="res"></div>
        <div class="hs-foot"><p class="hint">Sonuçlar bilgi amaçlıdır; resmi işlemlerde yetkili kaynakları esas alın.</p><button class="btn pri" id="cp">Sonucu kopyala</button></div></section></div>`;
    const read = () => { const v = {}; m.f.forEach(f => { const e = $('#f_' + f[0]), t = f[2]; v[f[0]] = (t === 'date' || t === 'today' || t === 'text' || Array.isArray(t)) ? e.value : parseFloat(e.value); }); return v; };
    let last = [];
    const calc = rec => {
      let out; try { out = m.c(read()); } catch (e) { out = [['Sonuç', 'Hesaplanamadı']]; }
      last = out; const o = out[0] || ['Sonuç', '—'], ch = out.slice(1);
      $('#res').innerHTML = `<div class="hs-big"><small>${o[0]}</small><div class="bv">${o[1]}</div></div>` +
        (ch.length ? `<div class="hs-chips">${ch.map((r, i) => `<div class="hs-chip" style="--i:${i};--hc:var(--h${i % 8 + 1})"><small>${r[0]}</small><b>${r[1]}</b></div>`).join('')}</div>` : '');
      rec === true && PB.history && PB.history.note({ page: pid, summary: `${o[0]}: ${o[1]}`.slice(0, 90), inputs: Object.fromEntries(m.f.map(f => [f[0], $('#f_' + f[0]).value])) });
    };
    $$('.hs-in input,.hs-in select').forEach(e => e.addEventListener('input', () => calc(true)));
    $('#ex').onclick = () => { m.f.forEach(f => { const e = $('#f_' + f[0]), v = f[2]; e.value = v === 'today' ? today() : v === 'date' ? '' : v === 'text' ? f[3] : Array.isArray(v) ? v[0] : v; }); calc(true); };
    $('#cl').onclick = () => { $$('.hs-in input').forEach(e => e.value = ''); calc(true); };
    $('#cp').onclick = async e => {
      const b = e.currentTarget, t = last.map(r => r.join(': ')).join('\n');
      try { await navigator.clipboard.writeText(t); } catch (_) {}
      b.textContent = 'Kopyalandı ✓'; setTimeout(() => b.textContent = 'Sonucu kopyala', 1500);
    };
    const rs = PB.takeRestore && PB.takeRestore(pid);
    if (rs) m.f.forEach(f => { const e = $('#f_' + f[0]); if (e && rs[f[0]] != null) e.value = rs[f[0]]; });
    calc();
  }
};
