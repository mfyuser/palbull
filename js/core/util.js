window.PB = {
  pages: {},
  data: {},
  AYLAR: ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],
  cleanups: []
};

PB.$ = (sel, root = document) => root.querySelector(sel);
PB.$$ = (sel, root = document) => [...root.querySelectorAll(sel)];
PB.num = (v, d = 2) => v.toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
PB.cleanup = fn => PB.cleanups.push(fn);
PB.runCleanups = () => { PB.cleanups.splice(0).forEach(fn => { try { fn(); } catch (e) { console.error(e); } }); };
PB.every = (fn, ms) => { const id = setInterval(fn, ms); PB.cleanup(() => clearInterval(id)); };
PB.on = (target, ev, fn) => { target.addEventListener(ev, fn); PB.cleanup(() => target.removeEventListener(ev, fn)); };

const ICONS = {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  steps: '<path d="M3 20h5v-5h5v-5h5V5h3"/>',
  steps2: '<path d="M3 20h4v-4h4v-4h4V8h6"/><path d="M18 3v4M16 5h4"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  bank: '<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-7 10 7z"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  dash: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  mods: '<rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2"/>',
  usd: '<path d="M12 2v20M17 6.5C16 5 14.3 4.5 12 4.5c-2.8 0-4.5 1.2-4.5 3.2s1.7 2.8 4.5 3.3 4.5 1.3 4.5 3.3-1.7 3.2-4.5 3.2c-2.4 0-4.2-.6-5.2-2.2"/>',
  eur: '<path d="M17 5.5A7 7 0 1 0 17 18.5M4 10h9M4 14h9"/>',
  swap: '<path d="M7 7h13l-4-4M17 17H4l4 4"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',

  calculator: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8.5 7h7"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
  receipt: '<path d="M6 2.5h12v19l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H19v4"/><path d="M4 7.5V18a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H6.5A2.5 2.5 0 0 1 4 7.5z"/><circle cx="16" cy="14.5" r="1"/>',
  coins: '<circle cx="12" cy="12" r="9"/><path d="M10 7v10M10 12.5l5-2M10 15.5l5-2"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
  tag: '<path d="M3.5 12.5V4.5h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.3"/>',
  scale: '<path d="M12 3v18M7 21h10M5 7h14"/><path d="M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',

  chart: '<path d="M4 20V4M4 20h16"/><rect x="7.5" y="12" width="3" height="5.5" rx=".6"/><rect x="13" y="7.5" width="3" height="10" rx=".6"/>',
  pie: '<path d="M12 3v9h9"/><path d="M20.5 15A9 9 0 1 1 9 3.5"/>',
  trenddown: '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
  gauge: '<path d="M4.5 18a8.5 8.5 0 1 1 15 0"/><path d="M12 14l4-5"/><circle cx="12" cy="14.5" r="1"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',

  flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4.2.2 1.3.8 2 1.6 2.4C10.2 8 10.5 5.5 12 3z"/>',
  meter: '<circle cx="12" cy="12" r="9"/><rect x="7.5" y="9.5" width="9" height="5" rx="1"/><path d="M12 5v2.5"/>',
  bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
  thermometer: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
  droplet: '<path d="M12 3c3.5 4.2 6 7.2 6 10.5a6 6 0 0 1-12 0C6 10.2 8.5 7.2 12 3z"/>',

  home: '<path d="M3 11l9-7.5 9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-6h4v6"/>',
  building: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7.5h.01M15 7.5h.01M9 11.5h.01M15 11.5h.01M9 15.5h.01M15 15.5h.01"/><path d="M10 21v-3h4v3"/>',
  pin: '<path d="M12 21.5c4-4.5 6.5-7.8 6.5-11.2a6.5 6.5 0 0 0-13 0c0 3.4 2.5 6.7 6.5 11.2z"/><circle cx="12" cy="10" r="2.3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.3-5.2 6.5-5.2s5.7 1.7 6.5 5.2"/><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18.5 14.8c1.7.7 2.8 2.3 3.2 5"/>',

  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/><path d="M19 20c0 1.5-2 2-5 2"/>',
  message: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',

  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  file: '<path d="M14 2.5H7a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 2.5V8h5M9 13h6M9 17h6"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 8.5V5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
  print: '<path d="M7 9V3h10v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',

  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16 9.5"/>',
  alert: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  shield: '<path d="M12 2.5l8 3v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3M21 14v.01M14 21h3M21 17v4h-4M17 17h.01"/>',
  wifi: '<path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  text: '<path d="M5 6V4.5h14V6M12 4.5v15M9 19.5h6"/>',
  whatsapp: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-.9.8a4 4 0 0 1-1.8-1.8l.8-.9-1-2z"/>',
  contact: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10.5" r="2.2"/><path d="M5.5 17c.6-2 2-3 3.5-3s2.9 1 3.5 3M14.5 9.5h4M14.5 13h4"/>',
  trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><path d="M7.5 11h.01M10 7.5h.01M14.5 7.5h.01"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-8 8"/>',
  locate: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 9-9M16 7l3 3"/>',
  sparkles: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  barcode: '<path d="M4 5v14M7 5v14M11 5v14M14 5v14M18 5v14M20.5 5v14"/>'
};
PB.icon = (name, size = 22, sw = 1.8) =>
  `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;

PB.loadData = async () => {
  const get = async f => {
    const r = await fetch('data/' + f, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`data/${f} bulunamadı (${r.status}). Dosya yüklenmemiş olabilir.`);
    const t = await r.text();
    try { return JSON.parse(t); }
    catch (e) {
      const m = /line (\d+)/.exec(e.message) || null, p = /position (\d+)/.exec(e.message);
      const line = m ? m[1] : p ? t.slice(0, +p[1]).split('\n').length : null;
      throw new Error(`data/${f} dosyasında yazım hatası${line ? ` (yaklaşık ${line}. satır, bir önceki satıra da bakın)` : ''}. Virgül, tırnak ve parantezleri kontrol edin.`);
    }
  };
  const [config, prices, limits] = await Promise.all([get('config.json'), get('prices.json'), get('limits.json')]);
  let katsayi = { varsayilan: { ofid: 9150, dk21: 1, dk300: 1 }, iller: {}, kcalKwh: 860 };
  try { katsayi = await get('katsayi.json'); } catch (e) { console.warn('katsayi.json okunamadı, varsayılan kullanılacak:', e.message); }
  Object.assign(PB.data, { config, prices, limits, katsayi });
};

// gun verilirse ve o güne özel fiyat ("gunler") varsa o kullanılır.
PB.price = (il, year, month0, gun) => {
  const a = PB.data.prices[il]?.[year]?.[String(month0 + 1).padStart(2, '0')];
  const p = (gun && a?.gunler?.[String(gun).padStart(2, '0')]) || a;
  return { k1: p?.k1 || 0, k2: p?.k2 || 0 };
};

PB.limit = (il, year) => PB.data.limits[il][year] || PB.data.limits[il];

const loaded = {};
PB.script = url => loaded[url] || (loaded[url] = new Promise((ok, fail) => {
  const s = document.createElement('script');
  s.src = url; s.onload = ok; s.onerror = () => { delete loaded[url]; fail(new Error('Yüklenemedi: ' + url)); };
  document.head.appendChild(s);
}));

PB.parseDate = v => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
  return m ? new Date(+m[1], m[2] - 1, +m[3]) : null;
};
PB.alert = (el, msg, kind = '') => { el.innerHTML = msg ? `<div class="alert ${kind}">${msg}</div>` : ''; };

PB.katsayi = (il, year, month0, basinc = '21') => {
  const k = PB.data.katsayi, ay = String(month0 + 1).padStart(2, '0');
  const v = k.iller?.[il]?.[year]?.[ay], d = v || k.varsayilan;
  return { ust: +d.ofid, hacim: +d['dk' + basinc], tanimli: !!v };
};

PB.flag = cc => `https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.2.3/flags/1x1/${cc}.svg`;

// Modül açık mı? data/config.json içinde "aktif": false yazılan modül devre dışıdır (yazılmazsa açıktır).
PB.aktif = id => { const m = PB.meta && PB.meta(id); return !m || m.aktif !== false; };

PB.k2 = (t = '2. KADEME') => `<span class="k2w"><i class="lg">PALBull</i>${t}</span>`;

PB.toast = msg => {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.innerHTML = PB.icon('info', 16) + msg; t.classList.add('on');
  clearTimeout(PB.toast.t); PB.toast.t = setTimeout(() => t.classList.remove('on'), 2200);
};

PB.fav = {
  KEY: 'pb-fav', MAX: 3,
  list() {
    try { const l = JSON.parse(localStorage.getItem(this.KEY)); return Array.isArray(l) ? l.filter(id => PB.meta(id)).slice(0, this.MAX) : []; } catch (e) { return []; }
  },
  has(id) { return this.list().includes(id); },
  toggle(id) {
    let l = this.list();
    if (l.includes(id)) l = l.filter(x => x !== id);
    else if (l.length >= this.MAX) { PB.toast(`En fazla ${this.MAX} favori ekleyebilirsiniz`); return false; }
    else l.push(id);
    try { localStorage.setItem(this.KEY, JSON.stringify(l)); } catch (e) {}
    dispatchEvent(new Event('pb-fav'));
    return true;
  }
};
