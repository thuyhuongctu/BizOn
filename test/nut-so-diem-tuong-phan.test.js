// 02/12/2026: trang Trường & Giảng viên, khối cuối (nền xanh): nút «Mở Sổ điểm» (.cta2 .btn-line) có nền kem từ css/clay-tool-skin.css
// nhưng chữ trắng nên mất chữ (chị chụp màn điện thoại). Kiểm tương phản chữ/nền của mọi nút trong khối cuối ≥ 4,5, sáng và tối, 390 px và 1 280 px.
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const { chromium } = require('playwright');
assert.ok(+fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8').match(/bizon-v(\d+)/)[1] >= 1063, 'sw.js ≥ v1063');
(async () => {
  const b = await chromium.launch(); let fail = 0;
  for (const [w, theme] of [[390, 'light'], [390, 'dark'], [1280, 'light']]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.addInitScript(t => { try { localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-theme', t); } catch (e) {} }, theme);
    await p.route(/\.(woff2?|mp3|mp4)(\?|$)/, r => r.abort());
    await p.goto(BASE + '/truong-giang-vien.html', { waitUntil: 'load' }); await p.waitForTimeout(400);
    await p.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
    const r = await p.evaluate(() => {
      const rgb = s => (s.match(/[\d.]+/g) || []).map(Number);
      const lum = c => { const v = c.slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
      const nen = el => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] === undefined || c[3] > 0.5)) return c; } return [255, 255, 255]; };
      return [...document.querySelectorAll('.cta2 .btn')].map(a => { const f = lum(rgb(getComputedStyle(a).color)), g = lum(nen(a)); return { t: a.textContent.trim(), k: (Math.max(f, g) + 0.05) / (Math.min(f, g) + 0.05) }; });
    });
    for (const x of r) { const ok = x.k >= 4.5; console.log((ok ? '  ✓ ' : '  ✗ ') + w + ' ' + theme + ': «' + x.t + '» tương phản ' + x.k.toFixed(2)); if (!ok) fail++; }
    if (r.length < 2) { console.log('  ✗ thiếu nút trong khối cuối'); fail++; }
    await p.close();
  }
  await b.close();
  if (fail) { console.error(fail + ' kiểm tra hỏng'); process.exit(1); }
  console.log('nut-so-diem-tuong-phan: đạt');
})().catch(e => { console.error(e); process.exit(1); });
