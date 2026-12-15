PB.pages.qr = {
  mount(el) {
    const { $, $$, icon } = PB;
    const wifiEsc = s => String(s).replace(/([\\;,:"])/g, '\\$1');
    const num = s => parseFloat(String(s).replace(',', '.'));
    const url = s => { s = s.trim(); return !s ? '' : /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : 'https://' + s; };
    const waNo = s => { const d = String(s).replace(/\D/g, ''); return /^0\d{10}$/.test(d) ? '90' + d.slice(1) : d; };
    const T = (k, l, ic, o = {}) => ({ k, l, ic, ...o });

    const TYPES = {
      url: { t: 'Bağlantı', ic: 'link', f: [T('url', 'Web adresi', 'globe', { ph: 'ornek.com', w: 1 })], build: v => url(v.url || '') },
      text: { t: 'Metin', ic: 'text', f: [T('text', 'Metin', 'text', { kind: 'area', w: 1 })], build: v => (v.text || '').trim() ? v.text : '' },
      wifi: {
        t: 'Wi-Fi', ic: 'wifi',
        f: [T('ssid', 'Ağ adı (SSID)', 'wifi', { w: 1 }), T('pass', 'Şifre', 'key', { w: 1 }),
          T('sec', 'Şifreleme', 'lock', { kind: 'seg', w: 1, d: 'WPA', opts: [['WPA', 'WPA/WPA2'], ['WEP', 'WEP'], ['nopass', 'Şifresiz']] }),
          T('hid', 'Gizli ağ', 'shield', { kind: 'check', w: 1 })],
        build: v => (v.ssid || '').trim() ? `WIFI:T:${v.sec === 'nopass' ? 'nopass' : v.sec || 'WPA'};S:${wifiEsc(v.ssid)};${v.sec === 'nopass' ? '' : `P:${wifiEsc(v.pass || '')};`}${v.hid ? 'H:true;' : ''};` : ''
      },
      geo: {
        t: 'Konum', ic: 'pin',
        f: [T('lat', 'Enlem', 'pin', { ph: '41.0082' }), T('lon', 'Boylam', 'pin', { ph: '28.9784' }),
          T('mode', 'Biçim', 'globe', { kind: 'seg', w: 1, d: 'geo', opts: [['geo', 'Harita uygulaması'], ['gm', 'Google Haritalar']] })],
        extra: `<button class="btn w" id="locate">${icon('locate', 15)}Konumumu al</button>`,
        build: v => {
          const la = num(v.lat), lo = num(v.lon);
          if (!(Math.abs(la) <= 90) || !(Math.abs(lo) <= 180) || v.lat === '' || v.lon === '' || v.lat == null || v.lon == null) return '';
          return (v.mode || 'geo') === 'gm' ? `https://www.google.com/maps?q=${la},${lo}` : `geo:${la},${lo}`;
        }
      },
      mail: {
        t: 'E-posta', ic: 'mail',
        f: [T('to', 'Alıcı', 'mail', { w: 1, ph: 'ad@ornek.com' }), T('sub', 'Konu', 'text', { w: 1 }), T('body', 'Mesaj', 'message', { kind: 'area', w: 1 })],
        build: v => { if (!(v.to || '').trim()) return ''; const q = [v.sub && 'subject=' + encodeURIComponent(v.sub), v.body && 'body=' + encodeURIComponent(v.body)].filter(Boolean).join('&'); return 'mailto:' + v.to.trim() + (q ? '?' + q : ''); }
      },
      tel: { t: 'Telefon', ic: 'phone', f: [T('no', 'Telefon numarası', 'phone', { w: 1, ph: '+90 5xx xxx xx xx', type: 'tel' })], build: v => (v.no || '').replace(/[^\d+]/g, '') ? 'tel:' + v.no.replace(/[^\d+]/g, '') : '' },
      sms: {
        t: 'SMS', ic: 'message',
        f: [T('no', 'Telefon numarası', 'phone', { w: 1, type: 'tel' }), T('msg', 'Mesaj', 'message', { kind: 'area', w: 1 })],
        build: v => (v.no || '').replace(/[^\d+]/g, '') ? `SMSTO:${v.no.replace(/[^\d+]/g, '')}:${v.msg || ''}` : ''
      },
      wa: {
        t: 'WhatsApp', ic: 'whatsapp',
        f: [T('no', 'Telefon numarası', 'phone', { w: 1, ph: '90 5xx xxx xx xx', type: 'tel' }), T('msg', 'Hazır mesaj', 'message', { kind: 'area', w: 1 })],
        build: v => waNo(v.no || '') ? `https://wa.me/${waNo(v.no)}${v.msg ? '?text=' + encodeURIComponent(v.msg) : ''}` : ''
      },
      vcard: {
        t: 'Kişi', ic: 'contact',
        f: [T('ad', 'Ad', 'user'), T('soy', 'Soyad', 'user'), T('tel', 'Telefon', 'phone', { type: 'tel' }), T('mail', 'E-posta', 'mail'),
          T('org', 'Kurum', 'building'), T('unv', 'Unvan', 'tag'), T('web', 'Web sitesi', 'globe', { w: 1 })],
        build: v => {
          if (!(v.ad || v.soy || '').trim() && !(v.tel || '').trim()) return '';
          const c = s => String(s || '').replace(/\r?\n/g, ' ').trim();
          return ['BEGIN:VCARD', 'VERSION:3.0', `N:${c(v.soy)};${c(v.ad)};;;`, `FN:${c(v.ad + ' ' + v.soy)}`, v.org && `ORG:${c(v.org)}`, v.unv && `TITLE:${c(v.unv)}`,
            v.tel && `TEL;TYPE=CELL:${c(v.tel)}`, v.mail && `EMAIL:${c(v.mail)}`, v.web && `URL:${c(v.web)}`, 'END:VCARD'].filter(Boolean).join('\n');
        }
      }
    };
    const SW = [['Siyah', '#111827'], ['Lacivert', '#1e3a8a'], ['Yeşil', '#047857'], ['Bordo', '#9f1239'], ['Mor', '#6d28d9']];
    const themeColor = () => (getComputedStyle(document.documentElement).getPropertyValue('--f3').trim() || '#2563eb');
    const st = { type: 'url', v: {}, fg: '#111827', bg: '#ffffff', ec: 'M', round: false };

    el.innerHTML =
      `<div class="wrk">
        <aside class="calc">
          <div class="calc-h"><span class="ci">${icon('qr', 18)}</span><div><b>QR kod</b><small>İçerik türünü seçin</small></div><div class="calc-x"><button id="reset" aria-label="Temizle" title="Temizle">${icon('trash', 16)}</button></div></div>
          <div class="calc-b">
            <div class="w qr-types" id="types">${Object.entries(TYPES).map(([k, t]) => `<button data-t="${k}">${icon(t.ic, 18)}<span>${t.t}</span></button>`).join('')}</div>
            <div class="qr-fields" id="fld"></div>
            <div class="f"><label>${icon('palette', 13)}Ön plan</label><input type="color" id="fg"></div>
            <div class="f"><label>${icon('image', 13)}Arka plan</label><input type="color" id="bg"></div>
            <div class="f w chips" id="sw"><span>Hazır:</span>${SW.map(s => `<button data-c="${s[1]}" style="--c:${s[1]}"><i></i>${s[0]}</button>`).join('')}<button data-c="tema" style="--c:var(--f3)"><i></i>Tema</button></div>
            <div class="f"><label>${icon('sparkles', 13)}Şekil</label><div class="seg" id="shape"><button data-v="0" class="on">Kare</button><button data-v="1">Yuvarlak</button></div></div>
            <div class="f"><label>${icon('shield', 13)}Onarım</label><div class="seg" id="ec">${['L', 'M', 'Q', 'H'].map(l => `<button data-v="${l}" ${l === 'M' ? 'class="on"' : ''}>${l}</button>`).join('')}</div></div>
          </div>
        </aside>
        <div class="wrk-out" id="out"></div>
      </div>`;
    $('#fg').value = st.fg; $('#bg').value = st.bg;

    const val = k => (st.v[st.type] || {})[k];
    function fields() {
      const t = TYPES[st.type];
      $('#fld').innerHTML = t.f.map(f => {
        const v = val(f.k) ?? f.d ?? '';
        let inner;
        if (f.kind === 'area') inner = `<textarea data-k="${f.k}" rows="3" style="min-height:76px">${String(v).replace(/</g, '&lt;')}</textarea>`;
        else if (f.kind === 'seg') inner = `<div class="seg" data-k="${f.k}">${f.opts.map(o => `<button data-v="${o[0]}" ${o[0] === v ? 'class="on"' : ''}>${o[1]}</button>`).join('')}</div>`;
        else if (f.kind === 'check') inner = `<label class="qr-chk"><input type="checkbox" data-k="${f.k}" ${v ? 'checked' : ''}>Evet</label>`;
        else inner = `<input data-k="${f.k}" type="${f.type || 'text'}" value="${String(v).replace(/"/g, '&quot;')}" placeholder="${f.ph || ''}" autocomplete="off">`;
        return `<div class="f ${f.w ? 'w' : ''}"><label>${icon(f.ic, 13)}${f.l}</label>${inner}</div>`;
      }).join('') + (t.extra || '');
      $$('#types button').forEach(b => b.classList.toggle('on', b.dataset.t === st.type));
    }
    const setV = (k, v) => { (st.v[st.type] = st.v[st.type] || {})[k] = v; render(); };

    $('#types').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.type = b.dataset.t; fields(); render(); };
    $('#fld').addEventListener('input', e => { const k = e.target.dataset.k; if (k) setV(k, e.target.type === 'checkbox' ? e.target.checked : e.target.value); });
    $('#fld').addEventListener('click', e => {
      const sb = e.target.closest('.seg button');
      if (sb) { const g = sb.closest('.seg'); $$('button', g).forEach(x => x.classList.toggle('on', x === sb)); setV(g.dataset.k, sb.dataset.v); }
      if (e.target.closest('#locate')) {
        if (!navigator.geolocation) return PB.toast('Tarayıcı konum özelliğini desteklemiyor');
        navigator.geolocation.getCurrentPosition(p => {
          st.v.geo = { ...(st.v.geo || {}), lat: p.coords.latitude.toFixed(6), lon: p.coords.longitude.toFixed(6) };
          fields(); render();
        }, () => PB.toast('Konum alınamadı. Tarayıcı iznini kontrol edin'), { enableHighAccuracy: true, timeout: 10000 });
      }
    });
    $('#fg').oninput = e => { st.fg = e.target.value; render(); };
    $('#bg').oninput = e => { st.bg = e.target.value; render(); };
    $('#sw').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.fg = b.dataset.c === 'tema' ? themeColor() : b.dataset.c; $('#fg').value = st.fg; render(); };
    $('#shape').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.round = b.dataset.v === '1'; $$('#shape button').forEach(x => x.classList.toggle('on', x === b)); render(); };
    $('#ec').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.ec = b.dataset.v; $$('#ec button').forEach(x => x.classList.toggle('on', x === b)); render(); };
    $('#reset').onclick = () => { st.v[st.type] = {}; fields(); render(); };

    const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
    const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500); };

    function render() {
      const t = TYPES[st.type], out = $('#out'), data = t.build(st.v[st.type] || {});
      if (!data) {
        out.innerHTML = `<section class="panel empty-s"><div class="ic">${icon('qr', 34, 1.6)}</div><b>${t.t} bilgilerini girin</b><span>QR kod siz yazdıkça burada oluşur.</span></section>`;
        return;
      }
      let m;
      try { m = PB.qr.make(data, st.ec); }
      catch (e) { out.innerHTML = `<section class="panel"><div class="msg">İçerik bu hata düzeltme seviyesi için çok uzun. Metni kısaltın veya onarım düzeyini düşürün.</div></section>`; return; }
      const opt = { fg: st.fg, bg: st.bg, round: st.round };
      const ratio = (Math.max(lum(st.fg), lum(st.bg)) + .05) / (Math.min(lum(st.fg), lum(st.bg)) + .05);
      const warn = lum(st.fg) > lum(st.bg) ? 'Ön plan, arka plandan açık: bazı okuyucular bu kodu tarayamayabilir.' : ratio < 3 ? 'Renkler birbirine çok yakın: okunabilirlik düşebilir.' : '';
      out.innerHTML =
        `<section class="panel qr-st">
          <div class="qr-frame"><canvas id="qrc" aria-label="QR kod"></canvas></div>
          <div class="qr-side">
            <span class="qr-badge">${icon(t.ic, 16)}${t.t}</span>
            <div class="mini"><div><span>Sürüm</span><b>${m.ver}</b></div><div><span>Matris</span><b>${m.n} × ${m.n}</b></div><div><span>Veri</span><b>${m.bytes} bayt</b></div><div><span>Onarım</span><b>${st.ec}</b></div></div>
            <div class="btns"><button class="btn pri" id="png">${icon('download', 15)}PNG indir</button><button class="btn" id="svg">${icon('download', 15)}SVG</button><button class="btn" id="cpi">${icon('copy', 15)}Kopyala</button></div>
            ${warn ? `<div class="alert warn">${warn}</div>` : ''}
          </div></section>
        <section class="panel"><div class="panel-h"><h2>Kodlanan içerik</h2><button class="btn" id="cpt">${icon('copy', 14)}Kopyala</button></div><pre class="qr-pl" id="pl"></pre></section>`;
      $('#pl').textContent = data;
      PB.qr.draw(m, $('#qrc'), { ...opt, size: 560 });

      const blobPng = size => new Promise(ok => { const c = document.createElement('canvas'); PB.qr.draw(m, c, { ...opt, size }); c.toBlob(ok, 'image/png'); });
      $('#png').onclick = async () => save(await blobPng(1200), 'palbull-qr.png');
      $('#svg').onclick = () => save(new Blob([PB.qr.svg(m, { ...opt, size: 1024 })], { type: 'image/svg+xml' }), 'palbull-qr.svg');
      $('#cpi').onclick = async () => {
        try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': await blobPng(800) })]); PB.toast('Görsel panoya kopyalandı'); }
        catch (e) { PB.toast('Kopyalama desteklenmiyor, PNG indirin'); }
      };
      $('#cpt').onclick = async () => { try { await navigator.clipboard.writeText(data); PB.toast('İçerik kopyalandı'); } catch (e) { PB.toast('Kopyalanamadı'); } };
    }

    fields(); render();
  }
};
