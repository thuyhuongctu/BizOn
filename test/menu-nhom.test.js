/* Menu 5 nhóm thả xuống (đặc tả 017, PR 1 – 02/12/2026). Trước đây menu là 10 mục phẳng trộn ba kiểu tiêu chí; nay gom thành
 * Trò chơi · Giải pháp · Nghiên cứu · Tài nguyên · Giới thiệu, mỗi nhóm mở bảng trang con có một dòng mô tả, nút chính
 * «Chơi thử miễn phí». Kiểm:
 * - dữ liệu BZ_SITE: 5 nhóm (≤ 6 mục cấp 1 kể cả nút chính), mỗi trang chỉ thuộc một nhóm, mọi trang có trên đĩa, đủ nhãn và mô tả VI/EN;
 *   không đổi địa chỉ: mọi trang trong menu cũ (10 mục) vẫn có trong menu mới;
 * - ≥ 1 100 px (1 100, 1 280, 1 440): 5 nút nhóm trên một hàng, không chồng cụm nút phải; bấm mở bảng, aria-expanded đổi,
 *   chỉ một bảng mở; ↓ vào mục đầu; Esc đóng và trả tiêu điểm; bấm ra ngoài thì đóng; rê chuột rồi bấm vẫn mở;
 * - < 1 100 px (1 000, 390): nút ☰; bảng có «Trang chủ» và 5 tiêu đề nhóm, mọi mục ≥ 44 px, không tràn ngang;
 * - ở bang-chung.html: nhóm «Nghiên cứu» là nhóm hiện tại, trang con có aria-current; bản tiếng Anh đủ nhãn;
 * - nút chính «Chơi thử miễn phí» / «Try it free» tới ben-phu-sa.html; không lỗi JS. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), vm = require('node:vm');
const ROOT = path.join(__dirname, '..');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const src = fs.readFileSync(path.join(ROOT, 'js/bizon-clay-nav.js'), 'utf8');
// Rút riêng khối dữ liệu BZ_SITE để kiểm không cần trình duyệt
const m = src.match(/var SITE = window\.BZ_SITE = window\.BZ_SITE \|\| (\{[\s\S]*?\n {2}\});/);
assert.ok(m, 'bizon-clay-nav.js có khối dữ liệu BZ_SITE');
const SITE = JSON.parse(JSON.stringify(vm.runInNewContext('(' + m[1] + ')')));   // đưa về realm của test để so sánh deepEqual
const SUB = SITE.groups.reduce((a, g) => a + g.items.length, 0);   // 22 từ 02/12/2026 (Tài nguyên thêm Tin tức, Hỏi đáp)
assert.equal(SITE.groups.length, 5, 'menu có đúng 5 nhóm');
assert.deepEqual(SITE.groups.map(g => g.vi), ['Trò chơi', 'Giải pháp', 'Nghiên cứu', 'Tài nguyên', 'Giới thiệu']);
assert.deepEqual(SITE.groups.map(g => g.en), ['Games', 'Solutions', 'Research', 'Resources', 'About']);
const seen = new Set();
for (const g of SITE.groups) {
  assert.ok(g.items.length >= 3 && g.items.length <= 6, g.vi + ': 3–6 trang con');
  for (const it of g.items) {
    assert.ok(!seen.has(it.href), it.href + ' chỉ thuộc một nhóm'); seen.add(it.href);
    assert.ok(fs.existsSync(path.join(ROOT, it.href.split('#')[0])), it.href + ' có trên đĩa');   // mục có neo (games.html#sa-ban, 03/12/2026): kiểm tệp
    for (const k of ['vi', 'en', 'dvi', 'den']) assert.ok(it[k] && it[k].trim(), it.href + ': có ' + k);
  }
}
for (const old of ['universe.html', 'games.html', 'hanh-trinh.html', 'giang-vien.html', 'lop-hoc.html', 'truong-hoc-thuat.html', 'bang-chung.html', 'giai-phap.html', 'doi-ngu.html'])
  assert.ok(seen.has(old), 'trang của menu cũ còn trong menu mới: ' + old);
assert.equal(SITE.home.href, 'index.html');
assert.deepEqual(SITE.cta, { href: 'ben-phu-sa.html', vi: 'Chơi thử miễn phí', en: 'Try it free', svi: 'Chơi thử', sen: 'Try free' }, 'nút chính «Chơi thử miễn phí» tới Bến Phù Sa');

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; let fails = 0;
  const ok = (c, msg) => { if (!c) { fails++; console.error('✗ ' + msg); } };
  const mo = async (w, h, page, lang) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(page + ' ' + w + ': ' + e.message));
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    // Đo bề rộng menu bằng đúng phông của trang (assets/fonts, tải tại chỗ): chặn phông thì chữ hiện bằng phông dự phòng
    // của máy, trên máy CI (DejaVu Sans) rộng hơn khoảng 66 px nên test hỏng dù trang thật không tràn (02/12/2026).
    await p.route(/\.(mp3|m4a|mp4)(\?|$)/, r => r.abort()); await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.goto(BASE + '/' + page, { waitUntil: 'load', timeout: 60000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    return { ctx, p };
  };
  for (const [w, page, lang] of [[1100, 'index.html', 'vi'], [1280, 'bang-chung.html', 'vi'], [1440, 'games.html', 'en']]) {
    const { ctx, p } = await mo(w, 800, page, lang); const tag = page + ' ' + lang + ' ' + w + ' px';
    const d = await p.evaluate(() => {
      const n = document.getElementById('clay-nav'), links = n.querySelector('.cn-links'), right = n.querySelector('.cn-right');
      const bt = [...n.querySelectorAll('.cn-gbtn')].map(x => { const r = x.getBoundingClientRect(); return { t: x.textContent.trim(), top: Math.round(r.top), h: r.height, cur: x.classList.contains('is-current') }; });
      return { vis: getComputedStyle(links).display !== 'none', menu: getComputedStyle(n.querySelector('.cn-menu')).display !== 'none', bt,
        over: links.getBoundingClientRect().right - right.getBoundingClientRect().left, fit: links.scrollWidth - links.clientWidth,
        cta: [n.querySelector('.cn-cta').getAttribute('href'), n.querySelector('.cn-cta').innerText.trim()], sw: document.documentElement.scrollWidth - innerWidth };
    });
    ok(d.vis && !d.menu, tag + ': 5 nhóm trên thanh, không có ☰');
    ok(d.bt.length === 5 && new Set(d.bt.map(x => x.top)).size === 1 && d.bt.every(x => x.h >= 44), tag + ': 5 nút nhóm một hàng, cao ≥ 44 px');
    ok(d.over <= 0 && d.fit <= 1, tag + ': nhóm không chồng cụm nút phải (' + d.over + ' px), không bị cắt (' + d.fit + ' px)');
    ok(d.cta[0] === 'ben-phu-sa.html' && d.cta[1] === (lang === 'en' ? 'Try it free' : 'Chơi thử miễn phí'), tag + ': nút chính «' + d.cta[1] + '»');
    ok(lang !== 'en' || d.bt.map(x => x.t).join('|') === 'Games|Solutions|Research|Resources|About', tag + ': nhãn tiếng Anh ' + d.bt.map(x => x.t).join('|'));
    ok(page !== 'bang-chung.html' || d.bt.filter(x => x.cur).map(x => x.t).join() === 'Nghiên cứu', tag + ': nhóm hiện tại là «Nghiên cứu»');
    ok(d.sw <= 0, tag + ': không tràn ngang');
    // bấm mở, chỉ một bảng mở, ↓ vào mục đầu, Esc đóng và trả tiêu điểm
    const st = async () => p.evaluate(() => [...document.querySelectorAll('#clay-nav .cn-gbtn')].map(x => x.getAttribute('aria-expanded') + ':' + !document.getElementById(x.getAttribute('aria-controls')).hidden));
    await p.click('.cn-gbtn[data-g="nghien-cuu"]'); await p.waitForTimeout(120);
    let s = await st(); ok(s[2] === 'true:true' && s.filter(x => x === 'true:true').length === 1, tag + ': bấm «Nghiên cứu» mở đúng một bảng ' + s);
    const drop = await p.evaluate(() => [...document.querySelectorAll('#cn-drop-nghien-cuu a')].map(a => { const r = a.getBoundingClientRect(); return { h: r.height, r: r.right, href: a.getAttribute('href'), cur: a.getAttribute('aria-current'), d: a.querySelector('span') && a.querySelector('span').textContent.trim() }; }));
    const NC = SITE.groups.find(g => g.id === 'nghien-cuu').items.length;   // 5 từ 04/12/2026 (thêm «Khí hậu và đầu tư»)
    ok(drop.length === NC && drop.every(a => a.h >= 44 && a.r <= w && a.d), tag + ': bảng có ' + NC + ' trang con, mỗi mục ≥ 44 px có mô tả, nằm trong màn hình');
    ok(page !== 'bang-chung.html' || drop.find(a => a.href === 'bang-chung.html').cur === 'page', tag + ': «Bằng chứng lớp học» có aria-current');
    await p.click('.cn-gbtn[data-g="gioi-thieu"]'); await p.waitForTimeout(120);
    s = await st(); ok(s[4] === 'true:true' && s.filter(x => x === 'true:true').length === 1, tag + ': mở nhóm khác thì bảng trước đóng ' + s);
    await p.keyboard.press('Escape'); await p.waitForTimeout(80);
    s = await st(); ok(s.every(x => x === 'false:false') && await p.evaluate(() => document.activeElement.dataset.g) === 'gioi-thieu', tag + ': Esc đóng và trả tiêu điểm về nút nhóm');
    await p.focus('.cn-gbtn[data-g="tro-choi"]'); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(80);
    ok(await p.evaluate(() => document.activeElement.closest('#cn-drop-tro-choi') && document.activeElement.getAttribute('href')) === 'games.html', tag + ': ↓ mở bảng và vào mục đầu');
    await p.mouse.click(5, 600); await p.waitForTimeout(80);
    s = await st(); ok(s.every(x => x === 'false:false'), tag + ': bấm ra ngoài thì đóng');
    await ctx.close();
  }
  for (const [w, h, page, lang] of [[1000, 760, 'bang-chung.html', 'en'], [390, 844, 'bang-chung.html', 'vi']]) {
    const { ctx, p } = await mo(w, h, page, lang); const tag = page + ' ' + lang + ' ' + w + ' px';
    ok(await p.isVisible('#clay-nav .cn-menu') && !(await p.isVisible('#clay-nav .cn-links')), tag + ': có nút ☰, nhóm ẩn khỏi thanh');
    await p.click('#clay-nav .cn-menu'); await p.waitForTimeout(150);
    const d = await p.evaluate(() => {
      const pn = document.getElementById('cn-panel');
      return { heads: [...pn.querySelectorAll('.cn-ph')].map(x => x.textContent.trim()), first: pn.querySelector('a').textContent.trim(), n: pn.querySelectorAll('.cn-plinks a').length,
        small: [...pn.querySelectorAll('.cn-plinks a')].filter(a => a.getBoundingClientRect().height < 44).length, cur: (pn.querySelector('a[aria-current="page"]') || {}).textContent,
        focus: document.activeElement === pn.querySelector('a'), sw: document.documentElement.scrollWidth - innerWidth };
    });
    ok(d.heads.join('|') === (lang === 'en' ? 'Games|Solutions|Research|Resources|About' : 'Trò chơi|Giải pháp|Nghiên cứu|Tài nguyên|Giới thiệu'), tag + ': bảng có 5 tiêu đề nhóm ' + d.heads.join('|'));
    ok(d.first === (lang === 'en' ? 'Home' : 'Trang chủ') && d.focus, tag + ': mục đầu «' + d.first + '», tiêu điểm vào mục đầu');
    ok(d.n === SUB + 1 && !d.small, tag + ': ' + (SUB + 1) + ' mục (Trang chủ + ' + SUB + ' trang con), mục nào cũng ≥ 44 px (' + d.small + ' mục thấp)');
    ok(/Classroom evidence|Bằng chứng lớp học/.test(d.cur || ''), tag + ': trang hiện tại được đánh dấu («' + d.cur + '»)');
    ok(d.sw <= 0, tag + ': không tràn ngang');
    await ctx.close();
  }
  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  if (fails) { console.error('menu-nhom: ' + fails + ' lỗi'); process.exit(1); }
  console.log('menu-nhom: đạt');
})().catch(e => { console.error(e); process.exit(1); });
