/* Giao diện tối đủ tương phản (02/12/2026, chị gửi ảnh trang Giảng viên: ô tính năng nền kem cố định, chữ sáng → không đọc được).
 * Rà bằng công thức tương phản WCAG 2.x trên các trang chính ở chế độ tối, 390 px và 1 280 px: mọi chữ đang hiện phải ≥ 4,5:1
 * (chữ lớn ≥ 3:1) so với nền thật phía sau (cộng dồn các lớp nền bán trong suốt). Bỏ qua chữ nằm trên ảnh nền.
 * Ngoại lệ có chủ đích: ngôi sao vàng trên nền đỏ của lá cờ (biểu tượng quốc kỳ, không phải chữ đọc).
 * Đã sửa: giang-vien (ô tính năng), index (biểu tượng trên viên teal/vàng, nhãn cam nâu), thiet-ke-nghien-cuu (nhãn, viên «đã có»,
 * ô công thức, tiêu đề bảng), am-nhac (nút phát), bao-chi (nút lọc đang chọn, dòng tác giả), truong-hoc-thuat (dấu «!»), .clay-link-i. */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
assert.equal(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), fs.readFileSync(path.join(__dirname, '..', 'academia3d-v2.html'), 'utf8'), 'index.html giống hệt academia3d-v2.html');
const PAGES = ['giang-vien.html', 'index.html', 'thiet-ke-nghien-cuu.html', 'am-nhac.html', 'bao-chi.html', 'truong-hoc-thuat.html', 'bang-chung.html', 'games.html', 'doi-ngu.html', 'dieu-khoan.html', 'tin-tuc.html', 'hoi-dap.html'];   // 02/12/2026: thêm hai trang mới của đặc tả 017 PR 4
const OK_EXCEPT = /^«★» span\.star/;
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let fails = 0;
  for (const W of [390, 1280]) for (const pg of PAGES) {
    const p = await b.newPage({ viewport: { width: W, height: 900 }, colorScheme: 'dark' });
    await p.addInitScript(() => { try { localStorage.setItem('bizon-theme', 'dark'); localStorage.setItem('bizon-lang', 'vi'); } catch (e) {} });
    await p.route(/\.(mp3|mp4|woff2?)(\?|$)/, r => r.abort()); await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.goto(BASE + '/' + pg, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(700);
    const r = await p.evaluate(() => {
    if (document.documentElement.getAttribute('data-theme') !== 'dark') return 'not-dark';
    const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const lum = c => { const f = x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
    const blend = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
    const bgOf = el => { const stack = []; for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.backgroundImage && cs.backgroundImage !== 'none' && !/gradient/.test(cs.backgroundImage)) return null; const c = parse(cs.backgroundColor); if (c && c.a > 0) { stack.push(c); if (c.a >= 1) break; } } let res = { r: 255, g: 255, b: 255, a: 1 }; if (!stack.length) return null; for (let i = stack.length - 1; i >= 0; i--) res = stack[i].a >= 1 ? stack[i] : blend(stack[i], res); return res; };
    const out = []; const seen = new Set();
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) { const n = tw.currentNode, el = n.parentElement; if (!el || !n.textContent.trim() || el.closest('script,style,noscript,svg,canvas,#clay-nav .cn-panel[hidden]')) continue;
      const rc = el.getBoundingClientRect(); if (!rc.width || !rc.height) continue; const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      const fg = parse(cs.color), bg = bgOf(el); if (!fg || !bg) continue; const f = fg.a < 1 ? blend(fg, bg) : fg;
      const L1 = lum(f), L2 = lum(bg), ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
      const fs = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700, large = fs >= 24 || (fs >= 18.66 && bold);
      if (ratio < (large ? 3 : 4.5)) { const key = (el.className || el.tagName) + '|' + n.textContent.trim().slice(0, 30); if (seen.has(key)) continue; seen.add(key); out.push(ratio.toFixed(2) + ' «' + n.textContent.trim().slice(0, 40) + '» ' + el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ' < ' + (el.parentElement && typeof el.parentElement.className === 'string' ? el.parentElement.className.trim().split(/\s+/)[0] : '') + ' fg ' + cs.color + ' bg rgb(' + [bg.r, bg.g, bg.b].map(Math.round) + ')'); }
    }
    return out; });
    if (!Array.isArray(r)) { fails++; console.error('✗ ' + pg + ' ' + W + ' px: không vào được chế độ tối (' + r + ')'); }
    else { const bad = r.filter(x => !OK_EXCEPT.test(x.replace(/^[\d.]+ /, ''))); if (bad.length) { fails++; console.error('✗ ' + pg + ' ' + W + ' px: ' + bad.length + ' chữ thiếu tương phản\n    ' + bad.slice(0, 6).join('\n    ')); } }
    await p.close();
  }
  await b.close();
  if (fails) { console.error('giao-dien-toi-tuong-phan: ' + fails + ' lỗi'); process.exit(1); }
  console.log('giao-dien-toi-tuong-phan: đạt');
})().catch(e => { console.error(e); process.exit(1); });
