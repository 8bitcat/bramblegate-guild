// Penslarna. En målarduk (Duk) i spelets bildpunkter, färgräkningen och Drömgårdens palett – allt som figurerna,
// kartorna och möblerna i js/form.js bygger på. Laddas före modulerna och nås som window.ARK.
window.ARK = (() => {
  // ---------- färger är heltal 0xRRGGBB ----------
  const delar = (f) => [f >> 16 & 255, f >> 8 & 255, f & 255];
  const ihop = ([r, g, b]) => r << 16 | g << 8 | b;
  const mul = (farg, k) => ihop(delar(farg).map((v) => Math.min(255, v * k) | 0));
  const mix = (fran, till, andel) => { const k = andel < 0 ? 0 : andel > 1 ? 1 : andel, t = delar(till); return ihop(delar(fran).map((v, i) => v + (t[i] - v) * k | 0)); };
  const css = (farg) => `#${(farg & 0xffffff).toString(16).padStart(6, '0')}`;

  // slump ur ett frö: samma frö ger alltid samma figur
  const hash = (x, y, fro = 0) => {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(fro | 0, 2147483647)) | 0;
    n = Math.imul(n ^ n >>> 13, 1274126177);
    return ((n ^ n >>> 16) >>> 0) / 0xffffffff;
  };
  function rng(fro) {
    let lage = fro | 0;
    return function nasta() {
      lage = lage + 0x6D2B79F5 | 0;
      let v = Math.imul(lage ^ lage >>> 15, 1 | lage);
      v ^= v + Math.imul(v ^ v >>> 7, 61 | v);
      return ((v ^ v >>> 14) >>> 0) / 2 ** 32;
    };
  }

  // Paletten som ramper, ljus → mörk. Konturen är den mörkaste tonen, som alla ytterkanter dras mot.
  const RAMPER = {
    gras: 'a8d65a 86c04a 67a63e 4c8a36 386c2e', jord: 'd8a868 b98450 96643c 74482c 52301e', sand: 'f2dca0 e2c27e c8a062 a07c48',
    tra: 'e8b878 c98e52 a46a3a 7c4a2a 56321e', tak: 'e8705a c8503e a03a32 762a2a', skiffer: '8cb0c0 6a8ea4 4e6e86 364e68',
    sten: 'd8d0c0 b0a898 8a8278 645e58 443e3c', vatten: 'a8e4f0 6cc4e4 3e9ad0 2a70b0 1e4c84', vitt: 'fff8ec f0e4cc d8c8ac',
    gul: 'fff0a0 f6d050 d8a030 a87020', rod: 'ff9a84 e8604c c23e3a 8c2636', bla: 'b8d8ff 5a90dc 3d6cb8 284a88',
    lila: 'e0b8f0 a874d0 7a4ca8 52307c', papper: 'fff4dc f2e0b8 e0c890 c8a468 9c7a48',
  };
  const HY = ['ffe0c0 f4c098 d8986e', 'ffe8d8 f6d2c0 daa898', 'f0b880 d8945c b0703c', 'c88a5c a86a40 804c2c', '8c5a3c 6c4028 4c2c1c'];
  const ramp = (rad) => rad.split(' ').map((h) => parseInt(h, 16));
  const PAL = Object.fromEntries(Object.entries(RAMPER).map(([namn, rad]) => [namn, ramp(rad)]));
  PAL.hud = HY.map(ramp); PAL.kontur = 0x2a1c1e;

  // ---------- duken ----------
  const TOM = -1, SKUGGA = 0x1e1a14;
  class Duk {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Int32Array(w * h).fill(TOM); this.tack = new Float32Array(w * h); }
    ute(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h; }
    get(x, y) { return this.ute(x, y) ? TOM : this.d[y * this.w + x]; }
    px(x, y, farg, tackning = 1) {
      const kx = Math.floor(x), ky = Math.floor(y);
      if (farg == null || farg < 0 || this.ute(kx, ky)) return;
      const i = ky * this.w + kx;
      if (tackning >= 1) { this.d[i] = farg; this.tack[i] = 1; }
      else if (this.d[i] === TOM) { this.d[i] = farg; this.tack[i] = Math.max(this.tack[i], tackning); }
      else this.d[i] = mix(this.d[i], farg, tackning);
    }
    rect(x, y, bredd, hojd, farg, tackning) { for (let rad = 0; rad < hojd; rad++) for (let kol = 0; kol < bredd; kol++) this.px(x + kol, y + rad, farg, tackning); }
    ram(x, y, bredd, hojd, farg) { this.rect(x, y, bredd, 1, farg); this.rect(x, y + hojd - 1, bredd, 1, farg); this.rect(x, y, 1, hojd, farg); this.rect(x + bredd - 1, y, 1, hojd, farg); }
    linje(x0, y0, x1, y1, farg) {
      const steg = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      for (let i = 0; i <= steg; i++) this.px(Math.round(x0 + (x1 - x0) * i / steg), Math.round(y0 + (y1 - y0) * i / steg), farg);
    }
    // varje punkt inom en ellips
    * inom(rx, ry) { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if (x * x / (rx * rx + 0.5) + y * y / (ry * ry + 0.5) <= 1) yield [x, y]; }
    ellips(mx, my, rx, ry, farg, tackning) { for (const [x, y] of this.inom(rx, ry)) this.px(mx + x, my + y, farg, tackning); }
    skugga(mx, my, rx, ry, styrka = 0.28) { for (const [x, y] of this.inom(rx, ry)) this.px(mx + x, my + y, SKUGGA, styrka); }
    // sel-out: varje tom punkt intill figuren får en mörk ton av den granne den stöter mot (under, över, vänster, höger)
    kontur() {
      const { w, h, d, tack } = this, fast = (i) => d[i] !== TOM && tack[i] >= 0.99, nya = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (d[i] !== TOM) continue;
        const granne = y + 1 < h && fast(i + w) ? i + w : y > 0 && fast(i - w) ? i - w : x > 0 && fast(i - 1) ? i - 1 : x + 1 < w && fast(i + 1) ? i + 1 : -1;
        if (granne >= 0) nya.push(i, mix(mul(d[granne], 0.42), PAL.kontur, 0.4));
      }
      for (let n = 0; n < nya.length; n += 2) { d[nya[n]] = nya[n + 1]; tack[nya[n]] = 1; }
    }
    canvas() {
      const bild = document.createElement('canvas'); bild.width = this.w; bild.height = this.h;
      const yta = bild.getContext('2d'), data = yta.createImageData(this.w, this.h), ut = new DataView(data.data.buffer);
      this.d.forEach((farg, i) => { if (farg !== TOM) ut.setUint32(i * 4, (farg << 8 | Math.round((this.tack[i] || 1) * 255)) >>> 0); });
      yta.putImageData(data, 0, 0);
      return bild;
    }
  }
  return { PAL, Pix: (w, h) => new Duk(w, h), css, mul, mix, hash, rng };
})();
