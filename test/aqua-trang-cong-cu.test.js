/* Đặc tả 020, PR 4 – trang công cụ theo áo Aqua và chữ không rớt một từ cuối dòng (câu chuyện 5).
 * Tĩnh: css/clay-tool-skin.css, css/clay-legacy.css không còn màu đất sét viết cứng ngoài var(--clay-*, dự phòng);
 * css/bizon-clay.css có text-wrap balance (tiêu đề) / pretty (đoạn văn) bằng :where.
 * Trình duyệt: 3 trang công cụ ở Aqua có nền #F2F9F9 và bộ chọn giao diện, ở Đất sét về nền #FBF4E8;
 * game.html (không nạp chrome) giữ màu cũ; 10 trang chính ở 390 và 1 440 px: không tiêu đề h1–h3 nào có dòng cuối chỉ một từ. */
'use strict';
const path = require('path');
const fs = require('fs');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium;
try { chromium = require('playwright').chromium; } catch (e) {
  try { chromium = require('playwright-core').chromium; } catch (e2) { console.error('aqua-trang-cong-cu: cần playwright'); process.exit(1); }
}
let fails = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails++; };
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const boChuThich = s => s.replace(/\/\*[\s\S]*?\*\//g, '');

for (const f of ['css/clay-tool-skin.css', 'css/clay-legacy.css']) {
  const s = boChuThich(read(f)).replace(/var\(--clay-[a-z0-9-]+,#[0-9A-Fa-f]{6}\)/g, '');
  const con = (s.match(/#(FFFBF4|F3E6CF|FBF4E8|033337|006687|FFF3DA|3E5A5C)\b/gi) || []);
  check(con.length === 0, f + ': không còn màu đất sét viết cứng ngoài var(--clay-*)' + (con.length ? ' (' + con.join(', ') + ')' : ''));
}
const css = read('css/bizon-clay.css');
check(/\.clay :where\(h1,h2,h3[^)]*\)\{text-wrap:balance\}/.test(css) && /\.clay :where\(p,li[^)]*\)\{text-wrap:pretty\}/.test(css), 'bizon-clay.css: text-wrap balance cho tiêu đề, pretty cho đoạn văn (bằng :where)');
check(+((read('sw.js').match(/bizon-v(\d+)/) || [])[1] || 0) >= 1084, 'sw.js CACHE ≥ bizon-v1084');

const CONG_CU = ['truong-giang-vien.html', 'khao-sat.html', 'khao-sat-online.html'];
const PAGES = ['index.html', 'games.html', 'giai-phap.html', 'giang-vien.html', 'truong-hoc-thuat.html', 'bang-chung.html', 'tin-tuc.html', 'hoi-dap.html', 'doi-ngu.html', 'lien-he.html'];

(async () => {
  const b = await chromium.launch();
  try {
    for (const f of CONG_CU) for (const [bang, nen] of [[null, 'rgb(242, 249, 249)'], ['dat-set', 'rgb(251, 244, 232)']]) {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
      const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(e.message));
      await pg.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
      await pg.addInitScript(v => { try { localStorage.clear(); localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-theme', 'light'); if (v) localStorage.setItem('bizon-bang-mau', v); } catch (e) {} }, bang);
      await pg.goto(BASE + '/' + f, { waitUntil: 'load' }); await pg.waitForTimeout(600);
      const r = await pg.evaluate(() => ({ html: getComputedStyle(document.documentElement).backgroundColor, body: getComputedStyle(document.body).backgroundColor,
        chon: document.querySelectorAll('#clay-footer .cf-mau [data-bang]').length }));
      const nenThat = r.body !== 'rgba(0, 0, 0, 0)' ? r.body : r.html;
      check(nenThat === nen, f + ' ' + (bang ? 'Đất sét' : 'Aqua') + ': nền ' + nenThat);
      check(r.chon === 2, f + ': có bộ chọn giao diện ở chân trang');
      check(errors.length === 0, f + ': không lỗi JS' + (errors.length ? ' – ' + errors[0] : ''));
      await ctx.close();
    }
    {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
      const pg = await ctx.newPage();
      await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('bizon-lang', 'vi'); } catch (e) {} });
      await pg.goto(BASE + '/game.html', { waitUntil: 'domcontentloaded' }); await pg.waitForTimeout(800);
      const p = await pg.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--paper').trim().toUpperCase());
      check(p === '#FBF4E8', 'game.html (không nạp chrome) giữ màu đất sét (--paper ' + p + ')');
      await ctx.close();
    }
    for (const w of [390, 1440]) for (const f of PAGES) {
      const ctx = await b.newContext({ viewport: { width: w, height: 900 }, serviceWorkers: 'block' });
      const pg = await ctx.newPage();
      await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-theme', 'light'); } catch (e) {} });
      await pg.goto(BASE + '/' + f, { waitUntil: 'load' }); await pg.waitForTimeout(500);
      const mo = await pg.evaluate(() => {
        const out = [];
        for (const el of document.querySelectorAll('main h1, main h2, main h3, body > section h1, body > section h2, .clay h1, .clay h2, .clay h3')) {
          if (el.closest('#clay-nav,#clay-footer,[hidden]')) continue;
          const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          const r0 = el.getBoundingClientRect(); if (r0.width < 20) continue;
          const txt = el.textContent.trim().replace(/\s+/g, ' '); const words = txt.split(' '); if (words.length < 4) continue;
          /* tìm nút chữ cuối cùng có nội dung, đo hai từ cuối */
          const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let last = null; while (w.nextNode()) if (w.currentNode.textContent.trim()) last = w.currentNode;
          if (!last) continue;
          const t = last.textContent.replace(/\s+$/, ''); const i = t.lastIndexOf(' '); if (i < 1) continue;
          const rg = document.createRange(); rg.setStart(last, i + 1); rg.setEnd(last, t.length); const rLast = rg.getClientRects()[0];
          const rg2 = document.createRange(); const j = t.lastIndexOf(' ', i - 1); rg2.setStart(last, Math.max(0, j + 1)); rg2.setEnd(last, i); const rPrev = rg2.getClientRects()[0];
          if (rLast && rPrev && rLast.top - rPrev.top > rLast.height / 2) out.push(txt.slice(0, 50));
        }
        return out;
      });
      check(mo.length === 0, f + ' ' + w + ' px: không tiêu đề nào rớt một từ xuống dòng cuối' + (mo.length ? ' (' + mo.slice(0, 3).join(' | ') + ')' : ''));
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(fails ? '\n✗ ' + fails + ' mục hỏng' : '\n✓ aqua-trang-cong-cu đạt');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
