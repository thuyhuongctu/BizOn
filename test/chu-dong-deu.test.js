/* Chữ đồng đều giữa các trang (02/12/2026). Trước đây tiêu đề mục (h2) lệch từ 28 tới 52 px tùy trang (Bằng chứng 28, Giảng viên 34,
 * Kho nhạc 36, Đội ngũ 38, Trò chơi 42, trang chủ 52), đoạn dẫn ngay dưới tiêu đề lệch 13–17 px. Nay mọi trang dùng chung hai
 * biến trong css/bizon-clay.css: --clay-fs-h2 (clamp 28–40 px) và --clay-fs-lead (16 px). Kiểm ở 12 trang chính, 1 440 px và 390 px:
 * - mọi tiêu đề mục lớn (h2 ≥ 26 px, không nằm trong thẻ con, không phải tiêu đề băng rôn đầu trang) có đúng cỡ của --clay-fs-h2;
 * - đoạn văn đứng ngay sau tiêu đề ấy cỡ 16 px;
 * - không lỗi JS; trang không tràn ngang. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const css = R('css/bizon-clay.css');
assert.match(css, /--clay-fs-h2:clamp\(28px,3\.4vw,40px\);--clay-fs-lead:16px;/, 'bizon-clay.css có thang chữ chung');
assert.match(R('css/bizon-clay-chrome.css'), /--clay-fs-h2:/, 'bizon-clay-chrome.css sinh lại, có thang chữ chung');
assert.equal(R('index.html'), R('academia3d-v2.html'), 'index.html giống hệt academia3d-v2.html');
const PAGES = ['index.html', 'universe.html', 'games.html', 'hanh-trinh.html', 'giang-vien.html', 'lop-hoc.html', 'truong-hoc-thuat.html',
  'bang-chung.html', 'doi-ngu.html', 'giai-phap.html', 'am-nhac.html', 'thu-vien.html'];
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; let fails = 0;
  const ok = (c, m) => { if (!c) { fails++; console.error('✗ ' + m); } };
  for (const w of [1440, 390]) for (const pg of PAGES) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(pg + ' ' + w + ': ' + e.message));
    await p.addInitScript(() => { try { localStorage.setItem('bizon-lang', 'vi'); } catch (e) {} });
    await p.route(/\.(woff2?|mp3|m4a|mp4)(\?|$)/, r => r.abort()); await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.goto(BASE + '/' + pg, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(500);
    const d = await p.evaluate(() => {
      const probe = document.createElement('h2'); probe.style.cssText = 'position:absolute;visibility:hidden;font-size:var(--clay-fs-h2)'; document.body.appendChild(probe);
      const want = parseFloat(getComputedStyle(probe).fontSize); probe.remove();
      const bad = [], leads = [];
      for (const h of document.querySelectorAll('h2')) {
        if (h.closest('#clay-nav,#clay-footer,dialog,article,[hidden]') || h.id === 'am-title' || !h.getBoundingClientRect().width) continue;
        const fs = parseFloat(getComputedStyle(h).fontSize); if (fs < 26) continue;
        if (Math.abs(fs - want) > 0.5) bad.push(fs + 'px «' + h.textContent.trim().slice(0, 40) + '»');
        const n = h.nextElementSibling;
        if (n && n.tagName === 'P' && n.textContent.trim().length > 40) { const lf = parseFloat(getComputedStyle(n).fontSize); if (Math.abs(lf - 16) > 0.5) leads.push(lf + 'px «' + n.textContent.trim().slice(0, 40) + '»'); }
      }
      return { want, bad, leads, sw: document.documentElement.scrollWidth - innerWidth };
    });
    const tag = pg + ' ' + w + ' px';
    ok(!d.bad.length, tag + ': tiêu đề mục lệch cỡ ' + d.want + 'px: ' + d.bad.join('; '));
    ok(!d.leads.length, tag + ': đoạn dẫn không phải 16px: ' + d.leads.join('; '));
    ok(d.sw <= 0, tag + ': trang tràn ngang ' + d.sw + ' px');
    await ctx.close();
  }
  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  if (fails) { console.error('chu-dong-deu: ' + fails + ' lỗi'); process.exit(1); }
  console.log('chu-dong-deu: đạt');
})().catch(e => { console.error(e); process.exit(1); });
