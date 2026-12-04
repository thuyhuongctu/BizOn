/* Đặc tả 020, PR 3 – màu viết cứng ở 10 trang chính theo kịp áo Aqua (câu chuyện 4).
 * Quét màu nền tính toán của mọi phần tử nhìn thấy: ở Aqua sáng không còn nền kem của bảng Đất sét
 * (#FBF4E8, #FFFBF4, #F3E6CF, #FFF3DA), ở Aqua tối không còn nền nâu «đất sét đêm» (#1E1915, #2B241E, #16120F, #302820).
 * Ở Đất sét, các khối vừa chuyển sang biến vẫn đúng màu cũ (kem sáng, nâu đêm). Không lỗi JS. */
'use strict';
const path = require('path');
const fs = require('fs');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium;
try { chromium = require('playwright').chromium; } catch (e) {
  try { chromium = require('playwright-core').chromium; } catch (e2) { console.error('aqua-mau-viet-cung: cần playwright'); process.exit(1); }
}
let fails = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails++; };
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

const css = read('css/bizon-clay.css');
check(/:root\{[\s\S]*?--clay-glass:rgba\(255,251,244,\.85\)[\s\S]*?--clay-glass-dac:rgba\(255,251,244,\.95\)/.test(css), ':root khai --clay-glass / --clay-glass-dac (kem trong, như cũ)');
const aqua = (css.match(/\/\* === Aqua Splash 2027 \(bắt đầu\)[\s\S]*?\(hết\) === \*\//) || [''])[0];
check(/--clay-glass:rgba\(255,255,255,\.85\)/.test(aqua), 'Aqua sáng: --clay-glass trắng trong');
check(!/rgba\(255,251,244/.test(read('index.html').replace(/<!--[\s\S]*?-->/g, '')), 'index.html không còn rgba(255,251,244,…) viết cứng');
check(read('index.html') === read('academia3d-v2.html'), 'index.html trùng byte academia3d-v2.html');
check(!/background:rgba\(255,251,244/.test(read('giang-vien.html')), 'giang-vien.html không còn nền kem viết cứng');
check(+((read('sw.js').match(/bizon-v(\d+)/) || [])[1] || 0) >= 1083, 'sw.js CACHE ≥ bizon-v1083');

const PAGES = ['index.html', 'games.html', 'giai-phap.html', 'giang-vien.html', 'truong-hoc-thuat.html', 'bang-chung.html', 'tin-tuc.html', 'hoi-dap.html', 'doi-ngu.html', 'lien-he.html'];
const KEM = { light: ['#FBF4E8', '#FFFBF4', '#F3E6CF', '#FFF3DA'], dark: ['#1E1915', '#2B241E', '#16120F', '#302820'] };

async function quet(pg, list) {
  return pg.evaluate(list => {
    const hex = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const a = m[1].split(',').map(Number); if (a.length > 3 && a[3] < 0.5) return null;
      return '#' + a.slice(0, 3).map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase(); };
    const out = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue;
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const h = hex(cs.backgroundColor); if (h && list.includes(h)) out.push(h + ' ' + el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''));
    }
    return out;
  }, list);
}

(async () => {
  const b = await chromium.launch();
  try {
    for (const theme of ['light', 'dark']) for (const f of PAGES) {
      const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme, serviceWorkers: 'block' });
      const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(e.message));
      await pg.addInitScript(t => { try { localStorage.clear(); localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-theme', t); } catch (e) {} }, theme);
      await pg.goto(BASE + '/' + f, { waitUntil: 'load' }); await pg.waitForTimeout(500);
      const sot = await quet(pg, KEM[theme]);
      check(sot.length === 0, f + ' Aqua ' + (theme === 'light' ? 'sáng' : 'tối') + ': không còn nền đất sét' + (sot.length ? ' (' + sot.length + ': ' + [...new Set(sot)].slice(0, 4).join(' | ') + ')' : ''));
      check(errors.length === 0, f + ': không lỗi JS' + (errors.length ? ' – ' + errors[0] : ''));
      await ctx.close();
    }
    /* Đất sét: các khối vừa chuyển sang biến vẫn đúng màu cũ */
    const MAU = { light: ['rgba(255, 251, 244, 0.85)', 'rgba(255, 251, 244, 0.95)'], dark: ['rgb(43, 36, 30)', 'rgba(43, 36, 30, 0.92)'] };
    for (const theme of ['light', 'dark']) {
      const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme, serviceWorkers: 'block' });
      const pg = await ctx.newPage();
      await pg.addInitScript(t => { try { localStorage.clear(); localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-theme', t); localStorage.setItem('bizon-bang-mau', 'dat-set'); } catch (e) {} }, theme);
      await pg.goto(BASE + '/index.html', { waitUntil: 'load' }); await pg.waitForTimeout(400);
      const r = await pg.evaluate(() => ({ pill: getComputedStyle(document.querySelector('a.hp-pill')).backgroundColor, lv: getComputedStyle(document.querySelector('.hp-game-lv')).backgroundColor }));
      check(r.pill === MAU[theme][0] && r.lv === MAU[theme][1], 'Đất sét ' + (theme === 'light' ? 'sáng' : 'tối') + ': viên liên kết và nhãn bậc giữ màu cũ (' + r.pill + ', ' + r.lv + ')');
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(fails ? '\n✗ ' + fails + ' mục hỏng' : '\n✓ aqua-mau-viet-cung đạt');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
