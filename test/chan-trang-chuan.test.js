/* Chân trang chuẩn quốc tế, Điều khoản sử dụng, Sơ đồ trang (đặc tả 017, PR 2 – 02/12/2026). Kiểm:
 * - BZ_SITE có hàng pháp lý (Điều khoản, Chính sách dữ liệu, Tiếp cận, Sơ đồ trang) và mạng xã hội (YouTube); tệp có trên đĩa;
 * - dieu-khoan.html, so-do-trang.html: canonical, có trong sitemap.xml và sw.js; Điều khoản trích đúng câu chữ Gói Khám phá và
 *   mã lớp của trang Chính sách (nguyên tắc II), có ngày cập nhật, mục lục neo tới đủ 8 mục, song ngữ;
 * - trên 6 trang (gốc và thư mục con), 1 440 px và 390 px, VI/EN: 5 cột chân trang mang tên 5 nhóm menu, cột 2–5 khớp trang con của
 *   nhóm; hàng pháp lý đủ 3 liên kết (từ 02/12/2026 bỏ «Sơ đồ trang», trang vẫn còn) + dòng © năm hiện tại; mạng xã hội có nhãn, mở tab mới với rel="noopener"; liên kết ≥ 44 px;
 *   nút ngôn ngữ ở chân trang đổi được VI ↔ EN; mọi liên kết nội bộ ở chân trang mở được; không tràn ngang; không lỗi JS;
 * - Sơ đồ trang liệt kê đủ trang của 5 nhóm và hàng pháp lý. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), vm = require('node:vm');
const ROOT = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const m = R('js/bizon-clay-nav.js').match(/var SITE = window\.BZ_SITE = window\.BZ_SITE \|\| (\{[\s\S]*?\n {2}\});/);
assert.ok(m, 'đọc được BZ_SITE');
const SITE = JSON.parse(JSON.stringify(vm.runInNewContext('(' + m[1] + ')')));
assert.deepEqual(SITE.legal.map(l => l.href), ['dieu-khoan.html', 'chinh-sach.html', 'tiep-can.html'], 'hàng pháp lý đủ 3 trang (chị chọn bỏ «Sơ đồ trang» ở chân trang, 02/12/2026)');
for (const l of SITE.legal) assert.ok(fs.existsSync(path.join(ROOT, l.href)) && l.vi && l.en, l.href + ' có trên đĩa, có nhãn VI/EN');
assert.deepEqual(SITE.social.map(x => x.href), ['https://www.youtube.com/@jemappellehuong'], 'mạng xã hội: chỉ kênh YouTube chính thức (thêm kênh khi chị gửi link)');
for (const f of ['dieu-khoan.html', 'so-do-trang.html']) {
  const h = R(f);
  assert.ok(h.includes('<link rel="canonical" href="https://bizonland.com/' + f + '">'), f + ': có canonical');
  assert.ok(R('sitemap.xml').includes('<loc>https://bizonland.com/' + f + '</loc>'), f + ': có trong sitemap.xml');
  assert.ok(R('sw.js').includes("'./" + f + "'"), f + ': có trong danh sách tải trước của sw.js');
}
const dk = R('dieu-khoan.html'), cs = R('chinh-sach.html');
for (const key of ['Discovery Pack (free)', 'Requires a class code (from 2 December 2026)']) {
  const ddOf = s => (s.slice(s.indexOf('data-en="' + key + '"')).match(/<dd data-en="([^"]*)">([\s\S]*?)<\/dd>/) || []).slice(1, 3).join('|');
  assert.equal(ddOf(dk), ddOf(cs), 'Điều khoản trích đúng câu chữ «' + key + '» của trang Chính sách');
}
assert.match(dk, /cập nhật \d{2}\/\d{2}\/\d{4}/, 'Điều khoản có ngày cập nhật');
const ids = ['pham-vi', 'goi-kham-pha', 'du-lieu', 'quyen-tac-gia', 'quy-tac', 'trach-nhiem', 'thay-doi', 'lien-he-dieu-khoan'];
for (const id of ids) { assert.ok(dk.includes('id="' + id + '"') && dk.includes('href="#' + id + '"'), 'Điều khoản: mục lục neo tới #' + id); }
assert.doesNotMatch(dk, /\bAI\b|trí tuệ nhân tạo/, 'Điều khoản không gọi Lumina là AI (nguyên tắc II)');
assert.ok(+(R('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1056, 'sw.js ≥ v1056');

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; let fails = 0;
  const ok = (c, msg) => { if (!c) { fails++; console.error('✗ ' + msg); } };
  const YEAR = String(new Date().getFullYear());
  for (const [pg, w, lang] of [['index.html', 1440, 'vi'], ['bang-chung.html', 390, 'en'], ['dieu-khoan.html', 390, 'vi'], ['so-do-trang.html', 1440, 'en'], ['lab/ie-lab.html', 390, 'vi'], ['truong-giang-vien.html', 1280, 'vi']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } }); const p = await ctx.newPage(); const tag = pg + ' ' + lang + ' ' + w + ' px';
    p.on('pageerror', e => errs.push(tag + ': ' + e.message));
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    await p.route(/\.(woff2?|mp3|m4a|mp4)(\?|$)/, r => r.abort()); await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.goto(BASE + '/' + pg, { waitUntil: 'load', timeout: 60000 }); await p.waitForSelector('#clay-footer h4', { timeout: 20000 }); await p.waitForTimeout(300);
    const d = await p.evaluate(() => {
      const f = document.getElementById('clay-footer');
      const cols = [...f.querySelectorAll('.cf-cols > .cf-col')].map(c => ({ h: c.querySelector('h4').textContent.trim(), a: [...c.querySelectorAll('a')].map(a => a.getAttribute('href')) }));
      const legal = [...f.querySelectorAll('.cf-legal-links a')].map(a => ({ href: a.getAttribute('href'), t: a.textContent.trim(), h: a.getBoundingClientRect().height }));
      const soc = [...f.querySelectorAll('.cf-social a')].map(a => ({ label: a.getAttribute('aria-label'), target: a.target, rel: a.rel, h: a.getBoundingClientRect().height }));
      const small = [...f.querySelectorAll('a,button')].filter(x => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height < 44; }).map(x => x.textContent.trim());
      const internal = [...f.querySelectorAll('a[href]')].map(a => a.href).filter(h => h.startsWith(location.origin));
      return { cols, legal, soc, small, internal, copy: f.textContent, sw: document.documentElement.scrollWidth - innerWidth };
    });
    const groupNames = lang === 'en' ? ['Games', 'Solutions', 'Research', 'Resources', 'About'] : ['Trò chơi', 'Giải pháp', 'Nghiên cứu', 'Tài nguyên', 'Giới thiệu'];
    ok(JSON.stringify(d.cols.map(c => c.h)) === JSON.stringify(groupNames), tag + ': 5 cột mang tên 5 nhóm menu (' + d.cols.map(c => c.h).join(' | ') + ')');
    const rel = h => h.replace(/^(\.\.\/)+/, '');
    for (let i = 1; i < 5; i++) {
      const want = SITE.groups[i].items.map(x => x.href);
      ok(want.every(hf => d.cols[i] && d.cols[i].a.map(rel).includes(hf)), tag + ': cột «' + groupNames[i] + '» có đủ trang con của nhóm');
    }
    ok(JSON.stringify(d.legal.map(l => rel(l.href))) === JSON.stringify(SITE.legal.map(l => l.href)) && d.legal.every(l => l.h >= 44), tag + ': hàng pháp lý đủ 3 liên kết, mỗi liên kết ≥ 44 px');
    ok(d.copy.includes('© ' + YEAR), tag + ': dòng © năm ' + YEAR);
    ok(d.soc.length >= 1 && d.soc.every(s => s.label && s.target === '_blank' && /noopener/.test(s.rel) && s.h >= 44), tag + ': mạng xã hội có nhãn, mở tab mới, rel="noopener", ≥ 44 px');
    ok(!d.small.length, tag + ': mọi liên kết và nút ở chân trang ≥ 44 px (' + d.small.slice(0, 3).join(' | ') + ')');
    ok(d.sw <= 0, tag + ': không tràn ngang (' + d.sw + ' px)');
    const codes = await p.evaluate(async hs => Promise.all([...new Set(hs)].map(h => fetch(h, { method: 'HEAD' }).then(r => r.status + ' ' + h, () => '0 ' + h))), d.internal);
    const hong = codes.filter(c => !c.startsWith('200'));
    ok(!hong.length, tag + ': mọi liên kết nội bộ ở chân trang mở được' + (hong.length ? ' (' + hong.slice(0, 3).join(', ') + ')' : ''));
    {   // ≤ 560 px các cột gập lại, bấm tiêu đề mở; máy tính luôn mở
      const st0 = await p.evaluate(() => [...document.querySelectorAll('#clay-footer .cf-col')].map(d => d.open));
      ok(w <= 560 ? st0.every(o => !o) : st0.every(o => o), tag + ': cột chân trang ' + (w <= 560 ? 'gập sẵn trên điện thoại' : 'luôn mở trên máy tính') + ' (' + st0.join(',') + ')');
      if (w <= 560) {
        await p.click('#clay-footer .cf-col:nth-child(3) summary'); await p.waitForTimeout(100);
        const o = await p.evaluate(() => { const d = document.querySelector('#clay-footer .cf-col:nth-child(3)'); return { open: d.open, h: Math.min(...[...d.querySelectorAll('a')].map(a => a.getBoundingClientRect().height)), sh: d.querySelector('summary').getBoundingClientRect().height }; });
        ok(o.open && o.h >= 44 && o.sh >= 44, tag + ': bấm tiêu đề «Nghiên cứu» thì mở, liên kết và tiêu đề ≥ 44 px');
      }
    }
    if (pg === 'index.html') {   // nút ngôn ngữ ở chân trang
      await p.click('#clay-footer .cf-lang button[data-lang="en"]'); await p.waitForTimeout(250);
      const en = await p.evaluate(() => [document.documentElement.lang, document.querySelector('#clay-footer .cf-cols h4').textContent.trim(), document.querySelector('#clay-footer .cf-lang button[data-lang="en"]').getAttribute('aria-pressed')]);
      ok(en[0] === 'en' && en[1] === 'Games' && en[2] === 'true', tag + ': nút English ở chân trang đổi trang sang tiếng Anh (' + en.join(', ') + ')');
      await p.click('#clay-footer .cf-lang button[data-lang="vi"]'); await p.waitForTimeout(250);
      ok(await p.evaluate(() => document.querySelector('#clay-footer .cf-cols h4').textContent.trim()) === 'Trò chơi', tag + ': nút Tiếng Việt đổi lại');
    }
    if (pg === 'so-do-trang.html') {
      const links = await p.evaluate(() => [...document.querySelectorAll('#so-do a')].map(a => a.getAttribute('href')));
      const want = SITE.groups.flatMap(g => g.items.map(x => x.href)).concat(SITE.legal.map(l => l.href));
      ok(want.every(h => links.includes(h)), tag + ': Sơ đồ trang có đủ ' + want.length + ' trang của 5 nhóm và hàng pháp lý');
      ok(await p.evaluate(() => document.querySelectorAll('#so-do h2').length) === 7 && await p.evaluate(() => document.querySelector('#so-do h2:nth-of-type(1)') !== null), tag + ': 7 khối (Bắt đầu, 5 nhóm, Pháp lý)');
    }
    if (pg === 'dieu-khoan.html') {
      ok(await p.evaluate(() => document.querySelectorAll('h1').length === 1 && document.querySelectorAll('.dk-sec').length === 8), tag + ': 1 h1, 8 mục');
      await p.click('a[href="#trach-nhiem"]'); await p.waitForTimeout(300);
      ok(await p.evaluate(() => { const r = document.getElementById('trach-nhiem').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight / 2; }), tag + ': mục lục nhảy tới đúng mục, không bị thanh menu che');
    }
    await ctx.close();
  }
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
    await p.addInitScript(() => { try { localStorage.setItem('bizon-lang', 'en'); } catch (e) {} });
    await p.goto(BASE + '/dieu-khoan.html', { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(400);
    const t = await p.evaluate(() => [document.querySelector('h1').textContent.trim(), document.title, document.querySelector('#goi-kham-pha h2').textContent.trim()]);
    ok(t[0] === 'Terms of Use' && /^Terms of Use/.test(t[1]) && /Discovery Pack/.test(t[2]), 'dieu-khoan.html EN: ' + t.join(' | '));
    await ctx.close(); }
  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  if (fails) { console.error('chan-trang-chuan: ' + fails + ' lỗi'); process.exit(1); }
  console.log('chan-trang-chuan: đạt');
})().catch(e => { console.error(e); process.exit(1); });
