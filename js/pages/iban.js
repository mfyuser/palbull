PB.pages.iban = {
  async mount(el) {
    const { $, icon } = PB;
    el.innerHTML = '<div class="empty">Yükleniyor…</div>';
    try {
      if (!PB.data.iban) {
        const r = await fetch('data/banks.json', { cache: 'no-cache' });
        if (!r.ok) throw new Error('data/banks.json bulunamadı. Dosya yüklenmemiş olabilir.');
        PB.data.iban = await r.json();
      }
    } catch (e) { el.innerHTML = `<div class="alert">${e.message}</div>`; return; }
    const D = PB.data.iban;

    const temiz = s => String(s || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    const biçim = t => t.replace(/(.{4})(?=.)/g, '$1 ');
    const mod97 = s => {
      let rem = 0;
      for (const ch of s.slice(4) + s.slice(0, 4)) {
        const v = ch >= 'A' ? ch.charCodeAt(0) - 55 : +ch;
        rem = (v > 9 ? rem * 100 + v : rem * 10 + v) % 97;
      }
      return rem;
    };
    const kontrolHanesi = bban => String(98 - mod97('TR00' + bban)).padStart(2, '0');
    const olustur = (banka5, hesap) => { const b = banka5 + '0' + String(hesap).padStart(16, '0'); return 'TR' + kontrolHanesi(b) + b; };

    function analiz(raw) {
      let t = temiz(raw), not = '';
      if (/^\d{24}$/.test(t)) { t = 'TR' + t; not = 'Başında TR olmadığı için eklenerek denendi.'; }
      const r = { t, not, k: [], gecerli: false };
      if (!t) return r;
      const cc = t.slice(0, 2), ul = D.ulkeler[cc], yapi = /^[A-Z]{2}\d{2}[A-Z0-9]*$/.test(t);
      const ekle = (ad, durum, detay) => r.k.push({ ad, durum, detay });
      r.cc = cc; r.ulke = ul && ul.ad;
      ekle('Karakter yapısı', yapi ? 'ok' : 'bad', yapi ? 'Ülke kodu, 2 kontrol hanesi ve hesap bilgisi' : 'İlk 2 karakter harf, sonraki 2 karakter rakam olmalı');
      ekle('Ülke kodu', ul ? 'ok' : 'bad', ul ? `${cc} · ${ul.ad}` : `${cc} tanımlı bir IBAN ülkesi değil`);
      const uzOk = ul && t.length === ul.uzunluk;
      ekle('Uzunluk', !ul ? 'na' : uzOk ? 'ok' : 'bad', !ul ? 'Ülke bilinmiyor' : `${t.length} karakter girildi, ${cc} için ${ul.uzunluk} olmalı${t.length < ul.uzunluk ? ' (eksik)' : t.length > ul.uzunluk ? ' (fazla)' : ''}`);
      if (yapi && uzOk) { const m = mod97(t) === 1; ekle('Kontrol hanesi (mod 97)', m ? 'ok' : 'bad', m ? 'Doğrulandı' : 'Kontrol hanesi tutmuyor, bir hane yanlış yazılmış olabilir'); }
      else ekle('Kontrol hanesi (mod 97)', 'na', 'Önceki kontroller geçmeden hesaplanamaz');
      r.gecerli = r.k.every(x => x.durum === 'ok');
      if (cc === 'TR' && yapi && uzOk) {
        r.bk = t.slice(4, 9); r.rez = t[9]; r.hesap = t.slice(10); r.banka = D.bankalar[r.bk];
        ekle('Banka kodu', r.banka ? 'ok' : 'warn', r.banka ? `${r.bk} · ${r.banka.kisa}` : `${r.bk} kodu listede tanımlı değil`);
        ekle('Rezerv hane', r.rez === '0' ? 'ok' : 'warn', r.rez === '0' ? '0 (beklenen değer)' : `${r.rez} (genellikle 0 olur)`);
      }
      return r;
    }
    const durum = r => !r.t ? null : !r.gecerli ? ['bad', 'Geçersiz IBAN', (r.k.find(x => x.durum === 'bad') || {}).detay]
      : r.cc === 'TR' && !r.banka ? ['warn', 'IBAN geçerli, banka kodu tanımlı değil', 'Banka kodu listede yok; yeni bir banka olabilir (data/banks.json).']
      : ['ok', 'Geçerli IBAN', r.cc === 'TR' ? 'Yapı, uzunluk ve kontrol hanesi doğrulandı.' : `${r.ulke} IBAN'ı doğrulandı (banka çözümlenmez).`];

    const kopya = async (btn, text) => {
      try { await navigator.clipboard.writeText(text); } catch (_) { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
      const o = btn.innerHTML; btn.innerHTML = icon('check', 14) + 'Kopyalandı'; setTimeout(() => btn.innerHTML = o, 1500);
    };

    el.innerHTML =
      `<div class="stack">
        <div class="tabs" id="tabs"><button data-t="coz" class="act">${icon('search', 15)}Çözümle</button><button data-t="toplu">${icon('list', 15)}Toplu çözümle</button><button data-t="yeni">${icon('plus', 15)}IBAN oluştur</button></div>
        <div id="v"></div></div>`;
    const sekmeler = { coz, toplu, yeni };
    $('#tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; PB.$$('#tabs button').forEach(x => x.classList.toggle('act', x === b)); sekmeler[b.dataset.t](); };

    function coz() {
      $('#v').innerHTML =
        `<div class="stack"><section class="calc bar">
          <div class="calc-h"><span class="ci">${icon('bank', 18)}</span><div><b>IBAN</b><small>Yalnızca bu cihazda işlenir</small></div><div class="calc-x"><button id="temiz" aria-label="Temizle" title="Temizle">${icon('trash', 16)}</button></div></div>
          <div class="calc-b"><div class="f w ib-in"><input id="in" inputmode="text" autocomplete="off" spellcheck="false" placeholder="TR00 0000 0000 0000 0000 0000 00" maxlength="40" aria-label="IBAN"></div></div></section>
          <div id="res"></div></div>`;
      const inp = $('#in');
      const goster = () => {
        const r = analiz(inp.value), d = durum(r), res = $('#res');
        if (!d) { res.innerHTML = `<section class="panel empty-s"><div class="ic">${icon('bank', 34, 1.6)}</div><b>Bir IBAN girin</b><span>Banka, geçerlilik ve hesap bilgisi anında çözümlenir.</span></section>`; return; }
        const ik = { ok: '✓', bad: '✕', warn: '!' }[d[0]];
        let h = `<div class="stack"><div class="ib-banner ${d[0]}"><span class="ic">${ik}</span><div><b>${d[1]}</b><span>${d[2] || ''}${r.not ? ' ' + r.not : ''}</span></div></div>`;
        h += '<div class="cols2"><div class="stack">';
        if (r.cc === 'TR' && r.bk) {
          const b = r.banka;
          h += b ? `<div class="ib-bank"><small>Banka</small><h3>${b.kisa}</h3><p>${b.ad}</p><div class="pl"><span>${b.tur}</span><span>IBAN banka kodu ${r.bk}</span><span>EFT kodu ${r.bk.slice(1)}</span></div></div>`
            : `<div class="ib-bank none"><small>Banka</small><h3>Tanımlı değil</h3><p>${r.bk} kodu bankalar listesinde yok.</p></div>`;
        } else if (r.gecerli) h += `<div class="ib-bank none"><small>Ülke</small><h3>${r.ulke}</h3><p>Yurt dışı IBAN'larda banka çözümlenmez, yalnızca doğrulanır.</p></div>`;
        h += `<section class="panel"><h2>Doğrulama</h2>${r.k.map(x => `<div class="chk ${x.durum}"><i>${{ ok: '✓', bad: '✕', warn: '!', na: '–' }[x.durum]}</i><div><b>${x.ad}</b><span>${x.detay}</span></div></div>`).join('')}</section></div>`;
        h += `<div class="stack"><section class="panel"><h2>IBAN</h2><div class="ib-out">${biçim(r.t)}</div>
          <div class="btns" style="margin:0 0 14px"><button class="btn pri" id="k1">${icon('copy', 15)}IBAN'ı kopyala</button>${r.banka ? `<button class="btn" id="k2">${icon('copy', 15)}IBAN + banka</button>` : ''}</div>`;
        if (r.gecerli && r.cc === 'TR') {
          h += `<div class="parts"><div class="part c1"><code>TR</code><span>Ülke</span></div><div class="part c2"><code>${r.t.slice(2, 4)}</code><span>Kontrol</span></div><div class="part c3"><code>${r.bk}</code><span>Banka kodu</span></div><div class="part c5"><code>${r.rez}</code><span>Rezerv</span></div><div class="part c4 grow"><code>${r.hesap}</code><span>Hesap numarası (16 hane)</span></div></div>`;
        }
        h += `<dl class="kv" style="margin-top:14px"><dt>Ülke</dt><dd>${r.ulke || '—'} (${r.cc})</dd><dt>Uzunluk</dt><dd>${r.t.length} karakter</dd>${r.banka ? `<dt>Banka</dt><dd>${r.banka.ad}</dd>` : ''}</dl></section></div></div></div>`;
        res.innerHTML = h;
        $('#k1').onclick = e => kopya(e.currentTarget, biçim(r.t));
        if ($('#k2')) $('#k2').onclick = e => kopya(e.currentTarget, `${biçim(r.t)} - ${r.banka.kisa}`);
      };
      inp.oninput = () => {
        const pos = inp.selectionStart, önce = temiz(inp.value.slice(0, pos)).length;
        inp.value = biçim(temiz(inp.value).slice(0, 34));
        let c = 0, i = 0; for (; i < inp.value.length && c < önce; i++) if (inp.value[i] !== ' ') c++;
        inp.setSelectionRange(i, i); goster();
      };
      $('#temiz').onclick = () => { inp.value = ''; goster(); inp.focus(); };
      goster(); inp.focus();
    }

    function toplu() {
      $('#v').innerHTML =
        `<div class="stack"><section class="panel"><h2>IBAN listesi</h2>
          <textarea id="ta" class="ib-area" spellcheck="false" placeholder="Her satıra bir IBAN yazın veya Excel'den yapıştırın.\nAd Soyad ve IBAN aynı satırdaysa (sekme, ; veya , ile ayrılmış) IBAN otomatik bulunur."></textarea>
          <div class="btns"><button class="btn pri" id="go">${icon('search', 15)}Çözümle</button><button class="btn" id="cl">${icon('trash', 15)}Temizle</button></div><p class="ib-hint">En fazla 500 satır. Veriler yalnızca bu cihazda işlenir.</p></section><div id="tr"></div></div>`;
      $('#cl').onclick = () => { $('#ta').value = ''; $('#tr').innerHTML = ''; };
      $('#go').onclick = () => {
        const satirlar = $('#ta').value.split(/\r?\n/).map(s => s.trim()).filter(Boolean).slice(0, 500);
        if (!satirlar.length) return $('#tr').innerHTML = '<div class="alert">Önce IBAN listesi girin.</div>';
        const rows = satirlar.map((s, i) => {
          const parca = s.split(/[\t;,|]/).map(x => x.trim()), tok = parca.find(x => /^[A-Za-z]{2}\s?\d{2}/.test(x)) || s;
          const r = analiz(tok), d = durum(r);
          return { i: i + 1, r, d, iban: biçim(r.t), banka: r.banka ? r.banka.kisa : r.gecerli && r.cc !== 'TR' ? r.ulke : '', hesap: r.gecerli && r.cc === 'TR' ? r.hesap : '', not: d ? (d[0] === 'ok' ? '' : d[2] || '') : '' };
        });
        const say = k => rows.filter(x => x.d && x.d[0] === k).length;
        const kp = (c, lb, v, ic) => `<div class="kpi" style="--c:${c}"><div class="top"><span class="lb">${lb}</span><span class="ic">${icon(ic, 18)}</span></div><div class="num">${v}</div></div>`;
        $('#tr').innerHTML =
          `<div class="stack"><section class="kpis">${kp('var(--p)', 'Toplam', rows.length, 'list')}${kp('var(--ok)', 'Geçerli', say('ok'), 'check')}${kp('var(--bad)', 'Geçersiz', say('bad'), 'alert')}${kp('var(--gold)', 'Banka tanımsız', say('warn'), 'bank')}</section>
          <section class="panel"><div class="panel-h"><h2>Sonuçlar</h2><div class="actions"><button class="btn" id="kx">${icon('copy', 15)}Excel'e kopyala</button><button class="btn pri" id="dl">${icon('download', 15)}CSV indir</button></div></div>
          <div class="scroll tall"><table class="tbl"><thead><tr><th>#</th><th class="l">IBAN</th><th>Durum</th><th class="l">Banka</th><th class="l">Hesap no</th><th class="l">Açıklama</th></tr></thead><tbody>
          ${rows.map(x => `<tr><td>${x.i}</td><td class="l mono">${x.iban || '—'}</td><td><span class="st ${x.d ? x.d[0] : 'bad'}">${x.d ? (x.d[0] === 'ok' ? 'Geçerli' : x.d[0] === 'warn' ? 'Banka tanımsız' : 'Geçersiz') : 'Boş'}</span></td><td class="l">${x.banka}</td><td class="l mono">${x.hesap}</td><td class="l" style="white-space:normal;color:var(--mut);font-size:12px">${x.not}</td></tr>`).join('')}
          </tbody></table></div></section></div>`;
        const durumAd = x => x.d ? (x.d[0] === 'ok' ? 'Geçerli' : x.d[0] === 'warn' ? 'Banka tanımsız' : 'Geçersiz') : 'Boş';
        $('#kx').onclick = e => kopya(e.currentTarget, rows.map(x => [x.iban, durumAd(x), x.banka, x.hesap].join('\t')).join('\n'));
        $('#dl').onclick = () => {
          const q = v => `"${String(v).replace(/"/g, '""')}"`;
          const csv = '\ufeff' + [['Sıra', 'IBAN', 'Durum', 'Banka', 'Hesap no', 'Açıklama'].map(q).join(';'),
            ...rows.map(x => [q(x.i), q(x.iban), q(durumAd(x)), q(x.banka), x.hesap ? q('="' + x.hesap + '"') : q(''), q(x.not)].join(';'))].join('\r\n');
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
          a.download = 'iban-cozumleme.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        };
      };
    }

    function yeni() {
      const gruplar = {};
      Object.entries(D.bankalar).forEach(([k, b]) => (gruplar[b.tur] = gruplar[b.tur] || []).push([k, b]));
      $('#v').innerHTML =
        `<div class="wrk">
          <aside class="calc"><div class="calc-h"><span class="ci">${icon('plus', 18)}</span><div><b>IBAN oluştur</b><small>Kontrol hanesi hesaplanır</small></div></div>
            <div class="calc-b"><div class="f w"><label>${icon('bank', 13)}Banka</label><select id="bk">${Object.entries(gruplar).map(([t, l]) => `<optgroup label="${t}">${l.map(([k, b]) => `<option value="${k}">${b.kisa} (${k.slice(1)})</option>`).join('')}</optgroup>`).join('')}</select></div>
              <div class="f w"><label>${icon('key', 13)}Hesap numarası (en fazla 16 hane)</label><input id="hn" inputmode="numeric" maxlength="16"></div>
              <p class="ib-hint w">Hesap numarasının başına gerekirse sıfır eklenir. Bu araç yalnızca kontrol hanesini hesaplar; gerçek IBAN için bankanın verdiği IBAN esas alınmalıdır.</p></div></aside>
          <div class="wrk-out"><section class="panel"><h2>Sonuç</h2><div id="yo"><p class="empty">Banka seçip hesap numarasını girin.</p></div></section></div></div>`;
      const hesapla = () => {
        const hn = $('#hn').value.replace(/\D/g, ''); $('#hn').value = hn;
        if (!hn) return $('#yo').innerHTML = '<p class="empty">Banka seçip hesap numarasını girin.</p>';
        const iban = olustur($('#bk').value, hn), r = analiz(iban);
        $('#yo').innerHTML = `<div class="ib-out">${biçim(iban)}</div><div class="ib-banner ${r.gecerli ? 'ok' : 'bad'}"><span class="ic">${r.gecerli ? '✓' : '✕'}</span><div><b>${r.gecerli ? 'Kontrol hanesi doğrulandı' : 'Doğrulama başarısız'}</b><span>${r.banka ? r.banka.ad : ''}</span></div></div>
          <div class="btns"><button class="btn pri" id="yk">${icon('copy', 15)}IBAN'ı kopyala</button></div>`;
        $('#yk').onclick = e => kopya(e.currentTarget, biçim(iban));
      };
      $('#bk').onchange = hesapla; $('#hn').oninput = hesapla;
    }

    coz();
  }
};
