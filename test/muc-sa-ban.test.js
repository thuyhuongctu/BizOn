/* Đặc tả 018, câu chuyện 3 (PR 3): mục «Sa bàn 3D & logistics» – tìm được mọi sa bàn và nội dung cảng, chuỗi lạnh trong 2 lần bấm.
 * - games.html#sa-ban có 8–10 thẻ, mỗi thẻ có ảnh, tiêu đề, một câu giới thiệu VI/EN và liên kết tới trang có thật;
 * - game trả phí (trang có cổng js/cong-giay-phep.js) ghi «Cần mã lớp»; hai phòng bí mật giữ chữ «bí mật»;
 * - menu nhóm «Trò chơi» có mục «Sa bàn 3D & logistics» kèm mô tả; trang chủ có một dòng liên kết (index = academia3d-v2);
 * - ảnh thẻ là tệp mới (không ghi đè ảnh gốc), WebP nhẹ;
 * - VI/EN, 360 · 390 · 1280 px không tràn ngang, thẻ ≥ 44 px, sáng và tối đọc được. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), co = f => fs.existsSync(path.join(ROOT, f));
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const g = R('games.html');
const sec = g.slice(g.indexOf('<section id="sa-ban"'), g.indexOf('</section>', g.indexOf('<section id="sa-ban"')));
const the = [...sec.matchAll(/<a class="sb-card" href="([^"]+)"><img src="([^"]+)"[\s\S]*?<\/a>/g)].map(m => ({ href: m[1], img: m[2], html: m[0] }));
assert.ok(the.length >= 8 && the.length <= 10, 'mục sa bàn có 8–10 thẻ: ' + the.length);
for (const t of the) {
  const tep = decodeURIComponent(t.href.split('#')[0]);
  assert.ok(co(tep), 'liên kết tới trang có thật: ' + t.href);
  if (t.href.includes('#')) assert.ok(R(tep).includes('id="' + t.href.split('#')[1] + '"'), 'neo có thật: ' + t.href);
  assert.ok(co(t.img), 'ảnh thẻ có thật: ' + t.img);
  assert.equal((t.html.match(/data-en="/g) || []).length >= 3, true, t.href + ': tiêu đề, mô tả, nút có bản EN');
  const traPhi = R(tep).includes('js/cong-giay-phep.js');
  if (traPhi) assert.ok(/data-gia="ma-lop"[^>]*>🔑 Cần mã lớp/.test(t.html), t.href + ': game trả phí ghi «Cần mã lớp»');
  else assert.ok(!/data-gia="ma-lop"/.test(t.html), t.href + ': trang không có cổng thì không ghi «Cần mã lớp»');
}
for (const [h, ten] of [['BizOn%20Game%203D.html', 'Cảng Cái Mép'], ['lab/ho-chieu-sau-rieng-3d.html', 'chuỗi lạnh'], ['huong-dan.html#cang-cai-mep-moi', 'Singapore'],
  ['lab/hanh-trinh-sau-rieng.html', 'Hành trình'], ['lab/day-chuyen-sau-rieng.html', 'Dây chuyền'], ['Pho%20Thi%20Truong%203D.html', 'Phố Thị Trường'],
  ['BizOn%20HQ%20Diorama.html', 'Trụ sở'], ['strategy-table-3d.html', 'bí mật'], ['clay-factory-3d.html', 'bí mật'], ['phim-dua-trai-ra-bien.html', 'Đưa trái ra biển']])
  assert.ok(the.some(t => t.href === h && t.html.includes(ten)), 'có thẻ ' + h + ' («' + ten + '»)');
for (const f of ['hanh-trinh-sau-rieng', 'pho-thi-truong-3d', 'tru-so-diorama', 'ban-hop-3d', 'xuong-gom-3d', 'phim-dua-trai-ra-bien']) {
  const p = 'assets/games/sa-ban/' + f + '.webp', b = fs.readFileSync(path.join(ROOT, p));
  assert.ok(b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' && b.length < 60000, p + ': WebP mới, < 60 KB');
}
const nav = R('js/bizon-clay-nav.js');
assert.match(nav, /\{ href:'games\.html#sa-ban', vi:'Sa bàn 3D & logistics', en:'3D dioramas & logistics', dvi:'[^']+', den:'[^']+' \}/, 'menu «Trò chơi» có mục Sa bàn kèm mô tả');
assert.ok(nav.indexOf("games.html#sa-ban") < nav.indexOf("id:'giai-phap'"), 'mục Sa bàn nằm trong nhóm Trò chơi');
assert.equal(R('index.html'), R('academia3d-v2.html'), 'index.html trùng academia3d-v2.html');
assert.equal((R('index.html').match(/href="games\.html#sa-ban"/g) || []).length, 1, 'trang chủ có đúng một liên kết tới mục Sa bàn');
assert.ok(+(R('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1069, 'sw.js ≥ v1069');

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let fails = 0; const errs = [];
  const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
  for (const [w, lang, theme] of [[360, 'vi', 'light'], [390, 'en', 'dark'], [1280, 'vi', 'dark'], [1280, 'en', 'light']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 860 } });
    await ctx.addInitScript(([l, t]) => { try { localStorage.setItem('bizon-lang', l); localStorage.setItem('bizon-theme', t); } catch (e) {} }, [lang, theme]);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.route(/\.(mp3|m4a|mp4|webm)(\?|$)/, r => r.abort());
    await p.goto(BASE + '/games.html#sa-ban', { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(500);
    const d = await p.evaluate(() => {
      const s = document.getElementById('sa-ban'), a = [...s.querySelectorAll('.sb-card')];
      const lum = c => { const m = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
      const tp = el => { const f = lum(getComputedStyle(el).color), n = lum(getComputedStyle(el.closest('.sb-card')).backgroundColor), [x, y] = f > n ? [f, n] : [n, f]; return (x + 0.05) / (y + 0.05); };
      return { n: a.length, h: Math.min(...a.map(x => x.getBoundingClientRect().height)), sw: document.documentElement.scrollWidth - innerWidth,
        tieuDe: s.querySelector('h2').textContent, the0: a[0].querySelector('.sb-t').textContent, nhan: a[0].querySelector('.sb-n').textContent,
        tpMin: Math.min(...a.flatMap(x => [...x.querySelectorAll('.sb-t,.sb-p,.sb-n,.sb-a')].map(tp))), top: s.getBoundingClientRect().top };
    });
    const tag = w + ' px ' + lang + ' ' + theme;
    ok(d.n === 10 && d.h >= 44, tag + ': 10 thẻ, thẻ cao ≥ 44 px');
    ok(d.sw <= 0, tag + ': không tràn ngang');
    ok(lang === 'en' ? /Follow the goods/.test(d.tieuDe) && /Port/.test(d.the0) && /Class code/.test(d.nhan) : /Theo chân hàng hóa/.test(d.tieuDe) && /Cảng Cái Mép/.test(d.the0) && /Cần mã lớp/.test(d.nhan), tag + ': chữ đúng ngôn ngữ');
    ok(d.tpMin >= 4.5, tag + ': tương phản chữ trên thẻ ≥ 4,5 (' + d.tpMin.toFixed(2) + ')');
    ok(d.top < 400, tag + ': mở #sa-ban thì cuộn tới mục');
    await ctx.close();
  }
  // menu: mở nhóm «Trò chơi» trên máy tính thấy mục Sa bàn
  { const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); await ctx.addInitScript(() => { try { localStorage.setItem('bizon-lang', 'vi'); } catch (e) {} }); const p = await ctx.newPage();
    await p.goto(BASE + '/index.html', { waitUntil: 'load', timeout: 60000 }); await p.click('.cn-gbtn[data-g="tro-choi"]'); await p.waitForTimeout(150);
    const m = await p.evaluate(() => { const a = document.querySelector('#cn-drop-tro-choi a[href="games.html#sa-ban"]'); return a ? a.textContent : null; });
    ok(m && /Sa bàn 3D & logistics/.test(m) && /Cảng Cái Mép/.test(m), 'menu Trò chơi có mục Sa bàn kèm mô tả («' + m + '»)'); await ctx.close(); }
  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  if (fails) { console.error('muc-sa-ban: ' + fails + ' lỗi'); process.exit(1); }
  console.log('muc-sa-ban: đạt');
})().catch(e => { console.error(e); process.exit(1); });
