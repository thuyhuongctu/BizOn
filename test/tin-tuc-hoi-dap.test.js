/* Tin tức, Hỏi đáp và khối «Tin mới» trên trang chủ (đặc tả 017, PR 4 – 02/12/2026). Kiểm:
 * - BZ_NEWS (js/tin-tuc-data.js): 10–15 tin, id không trùng, ngày giảm dần, loại thuộc 5 loại, đủ VI/EN, liên kết nội bộ mở được
 *   (tệp có trên đĩa, neo #id có trong tệp đích); viên tin ở đầu trang chủ có tin cùng địa chỉ, cùng khoảng ngày tu/den;
 * - BZ_FAQ (js/hoi-dap-data.js): đúng 4 nhóm Sinh viên, Giảng viên, Trường & giấy phép, Kỹ thuật & dữ liệu; id không trùng;
 *   câu trả lời về miễn phí và mã lớp chép đúng câu chữ trang Chính sách (nguyên tắc II), cả VI lẫn EN;
 * - hai trang có canonical, có trong sitemap.xml và sw.js (cùng 5 tệp js/css), có trong nhóm «Tài nguyên» của menu;
 *   Hướng dẫn và Trường & Giảng viên có liên kết «Xem toàn bộ Hỏi đáp»;
 * - trình duyệt: lọc «Âm nhạc» chỉ còn tin âm nhạc và có «The Symphony of Decisions», ghi ?loai=; mở bằng ?loai= lọc sẵn;
 *   hoi-dap.html#giay-phep-1 mở sẵn đúng câu và cuộn tới; JSON-LD FAQPage; khối «Tin mới» trên trang chủ khớp 3 tin đầu;
 *   VI/EN, 390 px và 1 280 px không tràn ngang, nút ≥ 44 px, 1 h1, không lỗi JS. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), vm = require('node:vm');
const ROOT = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const box = { window: {} }; vm.runInNewContext(R('js/tin-tuc-data.js'), box); vm.runInNewContext(R('js/hoi-dap-data.js'), box);
const NEWS = JSON.parse(JSON.stringify(box.window.BZ_NEWS)), TYPES = JSON.parse(JSON.stringify(box.window.BZ_NEWS_TYPES));
const FAQ = JSON.parse(JSON.stringify(box.window.BZ_FAQ));

/* ---- Nguồn tin ---- */
assert.deepEqual(TYPES.map(t => t.id), ['tinh-nang', 'lop-hoc', 'am-nhac', 'nghien-cuu', 'bao-chi'], '5 loại tin');
assert.ok(NEWS.length >= 10, 'có ít nhất 10 tin (' + NEWS.length + '; bản đầu 15 tin, thêm dần)');
assert.equal(new Set(NEWS.map(n => n.id)).size, NEWS.length, 'id tin không trùng');
for (let i = 0; i < NEWS.length; i++) {
  const n = NEWS[i];
  assert.match(n.ngay, /^\d{4}-\d{2}-\d{2}$/, n.id + ': ngày dạng YYYY-MM-DD');
  if (i) assert.ok(NEWS[i - 1].ngay >= n.ngay, n.id + ': tin mới nhất đứng trước');
  assert.ok(TYPES.some(t => t.id === n.loai), n.id + ': loại hợp lệ');
  assert.ok(n.vi.t && n.vi.s && n.en.t && n.en.s, n.id + ': đủ tiêu đề và tóm tắt VI/EN');
  assert.doesNotMatch(n.vi.s + n.en.s, /\bAI\b|trí tuệ nhân tạo/, n.id + ': không gọi Lumina hay đối thủ ảo là AI');
  const [file, hash] = n.href.split('#');
  assert.ok(fs.existsSync(path.join(ROOT, file.split('?')[0])), n.id + ': ' + file + ' có trên đĩa');
  if (hash) assert.ok(R(file).includes('id="' + hash + '"'), n.id + ': ' + file + ' có neo #' + hash);
  if (n.tu || n.den) assert.ok(n.tu < n.den, n.id + ': tu trước den');
}
assert.ok(NEWS.some(n => n.loai === 'am-nhac' && /Symphony of Decisions/.test(n.vi.t)), 'có tin âm nhạc «The Symphony of Decisions»');
const home = R('index.html');
for (const m of home.matchAll(/<a class="hp-news[^"]*" id="([^"]+)" href="([^"]+)" data-tu="([^"]+)" data-den="([^"]+)"/g)) {
  const n = NEWS.find(x => x.href === m[2]);
  assert.ok(n, 'viên tin #' + m[1] + ' có tin cùng địa chỉ trong BZ_NEWS');
  assert.ok(n.tu === m[3] && n.den === m[4], 'viên tin #' + m[1] + ': khoảng ngày khớp BZ_NEWS (' + n.tu + '–' + n.den + ')');
}
assert.equal(home, R('academia3d-v2.html'), 'index.html giống hệt academia3d-v2.html');
assert.ok(home.includes('id="hp-tin-moi"') && home.includes('href="tin-tuc.html"'), 'trang chủ có khối «Tin mới» và liên kết Tin tức');

/* ---- Hỏi đáp ---- */
assert.deepEqual(FAQ.map(g => g.vi), ['Sinh viên', 'Giảng viên', 'Trường & giấy phép', 'Kỹ thuật & dữ liệu'], '4 nhóm câu hỏi');
const ids = FAQ.flatMap(g => g.items.map(i => i.id));
assert.equal(new Set(ids).size, ids.length, 'id câu hỏi không trùng');
for (const g of FAQ) for (const it of g.items) {
  assert.ok(it.id.startsWith(g.id + '-'), it.id + ': neo bắt đầu bằng tên nhóm');
  assert.ok(it.vi.q && it.vi.a && it.en.q && it.en.a, it.id + ': đủ hỏi/đáp VI/EN');
  assert.ok(fs.existsSync(path.join(ROOT, it.nguon.split('#')[0])), it.id + ': trang nguồn có trên đĩa');
}
const cs = R('chinh-sach.html');
const dec = s => s.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'");
const ddOf = key => { const m = cs.slice(cs.indexOf('data-en="' + key + '"')).match(/<dd data-en="([^"]*)">([\s\S]*?)<\/dd>/); return { en: dec(m[1]), vi: dec(m[2]).trim() }; };
const q = id => FAQ.flatMap(g => g.items).find(i => i.id === id);
const free = ddOf('Discovery Pack (free)'), code = ddOf('Requires a class code (from 2 December 2026)');
assert.equal(q('giay-phep-1').vi.a, free.vi, 'Hỏi đáp «miễn phí» (VI) chép đúng trang Chính sách');
assert.equal(q('giay-phep-1').en.a, free.en, 'Hỏi đáp «miễn phí» (EN) chép đúng trang Chính sách');
assert.ok(code.vi.startsWith(q('giay-phep-2').vi.a.replace('Từ 02/12/2026: ', '')), 'Hỏi đáp «mã lớp» (VI) chép đúng trang Chính sách');
assert.ok(code.en.startsWith(q('giay-phep-2').en.a.replace('From 2 December 2026: ', '')), 'Hỏi đáp «mã lớp» (EN) chép đúng trang Chính sách');
assert.ok(code.vi.includes(q('giay-phep-4').vi.a.split(' Liên hệ')[0]), 'Hỏi đáp «dùng thử» chép đúng trang Chính sách');

/* ---- Đăng ký trang ---- */
const sw = R('sw.js'), sm = R('sitemap.xml'), nav = R('js/bizon-clay-nav.js');
for (const f of ['tin-tuc.html', 'hoi-dap.html']) {
  assert.ok(R(f).includes('<link rel="canonical" href="https://bizonland.com/' + f + '">'), f + ': có canonical');
  assert.ok(sm.includes('<loc>https://bizonland.com/' + f + '</loc>'), f + ': có trong sitemap.xml');
  assert.ok(nav.includes("href:'" + f + "'"), f + ': có trong menu (BZ_SITE)');
}
for (const f of ['tin-tuc.html', 'hoi-dap.html', 'js/tin-tuc-data.js', 'js/tin-tuc.js', 'css/tin-tuc.css', 'js/hoi-dap-data.js', 'js/hoi-dap.js'])
  assert.ok(sw.includes("'./" + f + "'"), f + ': có trong danh sách tải trước của sw.js');
assert.ok(+(sw.match(/bizon-v(\d+)/) || [])[1] >= 1059, 'sw.js ≥ v1059');
assert.ok(/href:'tin-tuc\.html'[\s\S]*?href:'hoi-dap\.html'[\s\S]*?\]\},\s*\{ id:'gioi-thieu'/.test(nav.slice(nav.indexOf("id:'tai-nguyen'"))), 'Tin tức, Hỏi đáp nằm trong nhóm «Tài nguyên»');
for (const f of ['huong-dan.html', 'truong-giang-vien.html']) assert.ok(R(f).includes('href="hoi-dap.html"'), f + ': có liên kết «Xem toàn bộ Hỏi đáp»');

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; let fails = 0;
  const ok = (c, msg) => { if (!c) { fails++; console.error('✗ ' + msg); } };
  const open = async (url, w, lang) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 844 } }); const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(url + ' ' + lang + ': ' + e.message));
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    await p.route(/\.(woff2?|mp3|m4a|mp4)(\?|$)/, r => r.abort()); await p.route(/supabase\.co|goatcounter/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.goto(BASE + '/' + url, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(400);
    return { p, ctx };
  };
  const sorted = NEWS.slice().sort((a, b) => (a.ngay < b.ngay ? 1 : a.ngay > b.ngay ? -1 : 0));

  for (const [w, lang] of [[390, 'vi'], [1280, 'en']]) {
    const tag = 'tin-tuc ' + lang + ' ' + w + ' px';
    const { p, ctx } = await open('tin-tuc.html', w, lang);
    const vis = () => p.evaluate(() => [...document.querySelectorAll('#tt-list .tt-item')].filter(li => !li.hidden).map(li => ({ loai: li.dataset.loai, t: li.querySelector('.tt-t').textContent.trim(), d: li.querySelector('time').getAttribute('datetime') })));
    let v = await vis();
    ok(v.length === NEWS.length && v[0].d === sorted[0].ngay, tag + ': đủ ' + NEWS.length + ' tin, mới nhất đứng đầu');
    ok(v[0].t === sorted[0][lang].t, tag + ': tiêu đề theo ngôn ngữ đang xem');
    const btns = await p.evaluate(() => [...document.querySelectorAll('#tt-loc .tt-btn')].map(b => ({ t: b.textContent.trim(), h: b.getBoundingClientRect().height, pr: b.getAttribute('aria-pressed') })));
    ok(btns.length === 6 && btns.every(x => x.h >= 44) && btns[0].pr === 'true', tag + ': 6 nút lọc ≥ 44 px, «Tất cả» đang chọn');
    await p.click('#tt-loc .tt-btn[data-loai="am-nhac"]'); v = await vis();
    ok(v.length >= 1 && v.every(x => x.loai === 'am-nhac') && v.some(x => /Symphony of Decisions/.test(x.t)), tag + ': lọc «Âm nhạc» chỉ còn tin âm nhạc, có The Symphony of Decisions');
    ok(await p.evaluate(() => document.querySelector('.tt-btn[data-loai="am-nhac"]').getAttribute('aria-pressed') === 'true' && location.search === '?loai=am-nhac'), tag + ': nút được chọn có aria-pressed, địa chỉ ghi ?loai=am-nhac');
    ok(await p.evaluate(() => document.querySelectorAll('h1').length === 1 && document.documentElement.scrollWidth <= innerWidth), tag + ': 1 h1, không tràn ngang');
    if (lang === 'en') ok(btns.some(x => x.t === 'Music') && /^\d{1,2} [A-Z][a-z]{2} \d{4}$/.test(await p.evaluate(() => document.querySelector('#tt-list time').textContent.trim())), tag + ': nút và ngày bằng tiếng Anh');
    await ctx.close();
  }
  {
    const { p, ctx } = await open('tin-tuc.html?loai=bao-chi', 390, 'vi');
    const v = await p.evaluate(() => [...document.querySelectorAll('#tt-list .tt-item')].filter(li => !li.hidden).map(li => li.dataset.loai));
    ok(v.length === NEWS.filter(n => n.loai === 'bao-chi').length && v.every(x => x === 'bao-chi'), 'tin-tuc ?loai=bao-chi: mở là lọc sẵn tin báo chí');
    await ctx.close();
  }
  for (const [w, lang] of [[390, 'vi'], [1280, 'en']]) {
    const tag = 'hoi-dap ' + lang + ' ' + w + ' px';
    const { p, ctx } = await open('hoi-dap.html#giay-phep-1', w, lang);
    await p.waitForTimeout(300);
    const d = await p.evaluate(() => {
      const el = document.getElementById('giay-phep-1'), r = el.getBoundingClientRect();
      let ld = null; try { ld = JSON.parse(document.getElementById('hd-ld').textContent); } catch (e) {}
      return { open: el.open, top: r.top, ih: innerHeight, others: [...document.querySelectorAll('details.hd-q[open]')].length,
        groups: [...document.querySelectorAll('.hd-group h2')].map(h => h.textContent.trim()), n: document.querySelectorAll('details.hd-q').length,
        q: el.querySelector('summary').textContent.trim(), h1: document.querySelectorAll('h1').length, sw: document.documentElement.scrollWidth - innerWidth,
        small: [...document.querySelectorAll('.hd-q summary,.hd-toc a')].filter(x => x.getBoundingClientRect().height < 44).length, ld };
    });
    ok(d.open && d.others === 1, tag + ': #giay-phep-1 mở sẵn, các câu khác đóng');
    ok(d.top >= 0 && d.top < d.ih / 2, tag + ': cuộn tới câu #giay-phep-1 (top ' + Math.round(d.top) + ')');
    ok(d.groups.length === 4 && d.n === ids.length, tag + ': 4 nhóm, ' + ids.length + ' câu');
    ok(d.q === (lang === 'en' ? 'Is BizOn free?' : 'BizOn có miễn phí không?'), tag + ': câu hỏi theo ngôn ngữ đang xem');
    ok(d.ld && d.ld['@type'] === 'FAQPage' && d.ld.mainEntity.length === ids.length && d.ld.inLanguage === lang, tag + ': JSON-LD FAQPage đủ câu, đúng ngôn ngữ');
    ok(d.h1 === 1 && d.sw <= 0 && !d.small, tag + ': 1 h1, không tràn ngang, vùng bấm ≥ 44 px');
    await ctx.close();
  }
  for (const [w, lang] of [[390, 'vi'], [1440, 'en']]) {
    const tag = 'trang chủ ' + lang + ' ' + w + ' px';
    const { p, ctx } = await open('index.html', w, lang);
    const t = await p.evaluate(() => [...document.querySelectorAll('#hp-tin-moi .tt-t')].map(x => x.textContent.trim()));
    ok(t.length === 3 && t.every((x, i) => x === sorted[i][lang].t), tag + ': khối «Tin mới» khớp 3 tin đầu của trang Tin tức (' + t.join(' | ') + ')');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tag + ': không tràn ngang');
    await ctx.close();
  }
  await b.close();
  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  if (fails) { console.error(fails + ' kiểm tra hỏng'); process.exit(1); }
  console.log('✓ tin-tuc-hoi-dap: Tin tức, Hỏi đáp, khối Tin mới trên trang chủ');
})().catch(e => { console.error(e); process.exit(1); });
