/* Menu 5 nhóm vẫn vừa khi chỉ có phông dự phòng rộng. 02/12/2026 (#1287): CI có lượt máy chạy bằng DejaVu Sans (phông web
 * bị chặn trong test, phông dự phòng Arial/Roboto không có), menu tiếng Việt thừa 14 px ở trang chủ ≥ 1 280 px và 18 px ở
 * trang Trò chơi 1 100 px, trong khi máy khác vẫn đạt. Test này ép thanh menu dùng DejaVu Sans để lỗi hiện ra ở mọi máy:
 * - trang chủ và trang Trò chơi, VI và EN, 1 100 · 1 280 · 1 440 px;
 * - 5 nút nhóm nằm trọn trong hộp (không phải cuộn), hộp không chồng cụm nút bên phải.
 * Máy không cài DejaVu Sans thì bỏ qua (Chrome sẽ lùi về phông khác, phép đo không còn nghĩa). */
'use strict';
const { execSync } = require('node:child_process');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let co = false;
try { co = /DejaVu Sans/.test(execSync('fc-list : family', { encoding: 'utf8' })); } catch (e) { co = false; }
if (!co) { console.log('menu-phong-du-phong: bỏ qua (máy không có DejaVu Sans)'); process.exit(0); }
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let fails = 0;
  const ok = (c, m) => { if (!c) { fails++; console.error('✗ ' + m); } };
  for (const pg of ['index.html', 'games.html']) for (const lang of ['vi', 'en']) for (const w of [1100, 1280, 1440]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 } }); const p = await ctx.newPage();
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    await p.route(/\.(woff2?|mp3|m4a|mp4)(\?|$)/, r => r.abort()); await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.goto(BASE + '/' + pg, { waitUntil: 'load', timeout: 60000 });
    await p.addStyleTag({ content: "#clay-nav,#clay-nav *{font-family:'DejaVu Sans' !important}" });
    await p.waitForTimeout(300);
    const d = await p.evaluate(() => {
      const n = document.getElementById('clay-nav'), box = n.querySelector('.cn-links'), br = box.getBoundingClientRect();
      const bt = [...box.querySelectorAll('.cn-gbtn')].map(x => { const r = x.getBoundingClientRect(); return r.left >= br.left - 1 && r.right <= br.right + 1 && r.width > 0; });
      return { n: bt.length, inside: bt.every(Boolean), scroll: box.scrollWidth - box.clientWidth, overlap: br.right - n.querySelector('.cn-right').getBoundingClientRect().left };
    });
    const tag = pg + ' ' + lang + ' ' + w + ' px (DejaVu Sans)';
    ok(d.n === 5 && d.inside && d.scroll <= 1, tag + ': 5 nhóm nằm trọn trên thanh (phần thừa ' + d.scroll + ' px)');
    ok(d.overlap <= 0, tag + ': nhóm không chồng cụm nút phải (' + d.overlap + ' px)');
    await ctx.close();
  }
  await b.close();
  if (fails) { console.error('menu-phong-du-phong: ' + fails + ' lỗi'); process.exit(1); }
  console.log('menu-phong-du-phong: đạt');
})().catch(e => { console.error(e); process.exit(1); });
