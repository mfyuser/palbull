(function () {
  const ECC = [
    [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]
  ];
  const BLK = [
    [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
    [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
    [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
    [-1, 1, 1, 2, 4, 4, 6, 6, 8, 8, 11, 11, 16, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]
  ];
  const LEVELS = { L: 0, M: 1, Q: 2, H: 3 }, FMT = [1, 0, 3, 2];

  const rawModules = v => {
    let r = (16 * v + 128) * v + 64;
    if (v >= 2) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v >= 7) r -= 36; }
    return r;
  };
  const dataWords = (v, l) => Math.floor(rawModules(v) / 8) - ECC[l][v] * BLK[l][v];
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
  const divisor = d => {
    const r = new Array(d).fill(0); r[d - 1] = 1; let root = 1;
    for (let i = 0; i < d; i++) { for (let j = 0; j < d; j++) { r[j] = mul(r[j], root); if (j + 1 < d) r[j] ^= r[j + 1]; } root = mul(root, 2); }
    return r;
  };
  const remainder = (data, div) => {
    const r = new Array(div.length).fill(0);
    for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => r[i] ^= mul(c, f)); }
    return r;
  };
  const utf8 = s => [...new TextEncoder().encode(s)];

  function build(bytes, level, minVer) {
    const l = LEVELS[level] ?? 1;
    let ver = Math.max(1, minVer || 1);
    for (;; ver++) {
      if (ver > 40) throw new Error('Veri çok uzun');
      if ((4 + (ver < 10 ? 8 : 16) + bytes.length * 8) <= dataWords(ver, l) * 8) break;
    }
    const bits = [], put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
    put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    const cap = dataWords(ver, l) * 8;
    put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
    const words = []; for (let i = 0; i < bits.length; i += 8) words.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let p = 0xec; words.length < cap / 8; p ^= 0xec ^ 0x11) words.push(p);

    const nb = BLK[l][ver], el = ECC[l][ver], raw = Math.floor(rawModules(ver) / 8), ns = nb - raw % nb, sl = Math.floor(raw / nb), div = divisor(el);
    const blocks = []; let k = 0;
    for (let i = 0; i < nb; i++) {
      const d = words.slice(k, k + sl - el + (i < ns ? 0 : 1)); k += d.length;
      const e = remainder(d, div); if (i < ns) d.push(0); blocks.push(d.concat(e));
    }
    const out = [];
    for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== sl - el || j >= ns) out.push(b[i]); });

    const n = ver * 4 + 17, mod = Array.from({ length: n }, () => new Array(n).fill(false)), fn = Array.from({ length: n }, () => new Array(n).fill(false));
    const set = (x, y, v) => { mod[y][x] = v; fn[y][x] = true; };
    for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
        if (x >= 0 && x < n && y >= 0 && y < n) set(x, y, d !== 2 && d !== 4);
      }
    };
    finder(3, 3); finder(n - 4, 3); finder(3, n - 4);
    if (ver > 1) {
      const na = Math.floor(ver / 7) + 2, step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2, pos = [6];
      for (let p = n - 7; pos.length < na; p -= step) pos.splice(1, 0, p);
      pos.forEach((a, i) => pos.forEach((b, j) => {
        if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) return;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }));
    }
    const drawFormat = mask => {
      const d = (FMT[l] << 3) | mask; let r = d;
      for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = ((d << 10) | r) ^ 0x5412, g = i => ((b >>> i) & 1) !== 0;
      for (let i = 0; i <= 5; i++) set(8, i, g(i));
      set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
      for (let i = 0; i < 8; i++) set(n - 1 - i, 8, g(i));
      for (let i = 8; i < 15; i++) set(8, n - 15 + i, g(i));
      set(8, n - 8, true);
    };
    drawFormat(0);
    if (ver >= 7) {
      let r = ver; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
      const b = (ver << 12) | r;
      for (let i = 0; i < 18; i++) { const v = ((b >>> i) & 1) !== 0, a = n - 11 + i % 3, c = Math.floor(i / 3); set(a, c, v); set(c, a, v); }
    }
    let bi = 0;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, y = ((right + 1) & 2) === 0 ? n - 1 - vert : vert;
        if (!fn[y][x] && bi < out.length * 8) { mod[y][x] = ((out[bi >>> 3] >>> (7 - (bi & 7))) & 1) !== 0; bi++; }
      }
    }
    const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
      (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
    const apply = m => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fn[y][x] && MASKS[m](x, y)) mod[y][x] = !mod[y][x]; };
    const penalty = () => {
      let p = 0;
      const runs = line => {
        let s = 0, c = 1;
        for (let i = 1; i <= n; i++) { if (i < n && line[i] === line[i - 1]) c++; else { if (c >= 5) s += c - 2; c = 1; } }
        return s;
      };
      const pat = line => {
        let s = 0; const str = line.map(v => v ? 1 : 0).join('');
        for (const re of ['10111010000', '00001011101']) { let i = -1; while ((i = str.indexOf(re, i + 1)) >= 0) s += 40; }
        return s;
      };
      for (let y = 0; y < n; y++) { p += runs(mod[y]) + pat(mod[y]); }
      for (let x = 0; x < n; x++) { const col = mod.map(r => r[x]); p += runs(col) + pat(col); }
      for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const c = mod[y][x]; if (c === mod[y][x + 1] && c === mod[y + 1][x] && c === mod[y + 1][x + 1]) p += 3; }
      let dark = 0; mod.forEach(r => r.forEach(v => { if (v) dark++; }));
      p += (Math.ceil(Math.abs(dark * 20 - n * n * 10) / (n * n)) - 1) * 10;
      return p;
    };
    let best = 0, bp = Infinity;
    for (let m = 0; m < 8; m++) { apply(m); drawFormat(m); const p = penalty(); if (p < bp) { bp = p; best = m; } apply(m); }
    apply(best); drawFormat(best);
    return { n, ver, get: (x, y) => x >= 0 && y >= 0 && x < n && y < n && mod[y][x], bytes: bytes.length, cap: dataWords(ver, l) - (ver < 10 ? 2 : 3) };
  }

  const make = (text, level = 'M') => build(utf8(text), level);

  const svg = (m, o = {}) => {
    const q = o.margin ?? 4, s = m.n + q * 2, fg = o.fg || '#000', bg = o.bg || '#fff', r = o.round ? .38 : 0;
    let d = '';
    for (let y = 0; y < m.n; y++) for (let x = 0; x < m.n; x++) if (m.get(x, y)) d += `M${x + q} ${y + q}h1v1h-1z`;
    const dots = o.round
      ? Array.from({ length: m.n * m.n }, (_, i) => [i % m.n, Math.floor(i / m.n)]).filter(([x, y]) => m.get(x, y)).map(([x, y]) => `<rect x="${x + q + .06}" y="${y + q + .06}" width=".88" height=".88" rx="${r}"/>`).join('')
      : `<path d="${d}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${o.size || s * 8}" height="${o.size || s * 8}" shape-rendering="${o.round ? 'geometricPrecision' : 'crispEdges'}"><rect width="${s}" height="${s}" fill="${bg}"/><g fill="${fg}">${dots}</g></svg>`;
  };

  const draw = (m, cv, o = {}) => {
    const q = o.margin ?? 4, size = o.size || 512, cell = Math.floor(size / (m.n + q * 2)), px = cell * (m.n + q * 2);
    cv.width = cv.height = px;
    const c = cv.getContext('2d');
    c.fillStyle = o.bg || '#fff'; c.fillRect(0, 0, px, px); c.fillStyle = o.fg || '#000';
    for (let y = 0; y < m.n; y++) for (let x = 0; x < m.n; x++) if (m.get(x, y)) {
      const X = (x + q) * cell, Y = (y + q) * cell;
      if (o.round) { c.beginPath(); c.roundRect(X + cell * .06, Y + cell * .06, cell * .88, cell * .88, cell * .38); c.fill(); } else c.fillRect(X, Y, cell, cell);
    }
  };

  window.PB = window.PB || {};
  PB.qr = { make, svg, draw };
})();
