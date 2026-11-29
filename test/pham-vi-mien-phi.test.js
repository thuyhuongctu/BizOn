/* Phạm vi miễn phí (đặc tả 013, câu chuyện 1, Hương duyệt 29/11/2026). Kiểm:
 * - LICENSE (VI và EN), README, Chính sách, Giải pháp nêu cùng một «Gói Khám phá»: Arcade, Bến Phù Sa, video và trailer,
 *   Bằng chứng, Học thuật, CVP Lab, Bản đồ tiên quyết; phần còn lại cần mã lớp từ 04/01/2027; giấy phép chuyển tiếp đến 30/6/2027;
 * - không trang công khai nào còn hứa «mỗi cơ sở dùng thử một học kỳ», «cả hai ứng dụng miễn phí»; lời mời cuối video chỉ hứa Bến Phù Sa;
 * - thẻ game trên trang chủ, games.html (Lab), vao-lop.html, hub-3d.html (danh sách và nhãn trong cảnh 3D) có nhãn
 *   «Miễn phí» hoặc «Cần mã lớp» đúng từng game, song ngữ; không tràn ngang ở 360 px; không lỗi JS;
 * - hiến chương nguyên tắc II theo chính sách mới, phiên bản 1.1.0. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';

// 1. Cùng một Gói Khám phá ở bốn nơi
const GOI_VI = ['Arcade', 'Bến Phù Sa', 'video', 'Bằng chứng', 'Học thuật', 'CVP Lab', 'Bản đồ tiên quyết'];
const GOI_EN = ['Arcade', 'Bến Phù Sa', 'video', 'Evidence', 'Academic', 'CVP Lab', 'Prerequisite Map'];
const lic = R('LICENSE'), licVi = lic.slice(0, lic.indexOf('ENGLISH SUMMARY')), licEn = lic.slice(lic.indexOf('ENGLISH SUMMARY'));
assert.match(licVi, /GÓI KHÁM PHÁ/, 'LICENSE có mục Gói Khám phá');
for (const g of GOI_VI) assert.ok(licVi.includes(g), 'LICENSE (VI) có ' + g);
for (const g of GOI_EN) assert.ok(licEn.includes(g), 'LICENSE (EN) có ' + g);
assert.ok(licVi.includes('04/01/2027') && licVi.includes('30/6/2027') && licEn.includes('4 January 2027') && licEn.includes('30 June 2027'), 'LICENSE ghi ngày hiệu lực và hạn chuyển tiếp');
assert.match(licVi, /mã dùng thử/, 'LICENSE nói cách xin mã dùng thử');
assert.doesNotMatch(lic, /GIẢNG DẠY PHI THƯƠNG MẠI|NON-COMMERCIAL classroom teaching/, 'bỏ quyền dùng mọi game cho giảng dạy phi thương mại');
for (const f of ['README.md', 'chinh-sach.html', 'giai-phap.html']) {
  const s = R(f);
  assert.match(s, /Gói Khám phá|Discovery Pack/, f + ': gọi tên Gói Khám phá');
  for (const g of ['Arcade', 'Bến Phù Sa', 'CVP Lab']) assert.ok(s.includes(g), f + ': có ' + g);
  assert.ok(s.includes('04/01/2027') || s.includes('4 January 2027'), f + ': có ngày bật');
}
const cs = R('chinh-sach.html');
for (const g of GOI_VI) assert.ok(cs.includes(g), 'chinh-sach.html (VI) có ' + g);
for (const g of GOI_EN) assert.ok(cs.includes(g), 'chinh-sach.html (EN) có ' + g);
assert.ok(cs.includes('30/6/2027'), 'chinh-sach.html: giấy phép chuyển tiếp');

// 2. Không còn lời hứa cũ
const CU = [/mỗi cơ sở (được )?dùng thử/i, /học kỳ dùng thử/i, /dùng thử một học kỳ (tại|cho) (mọi|hai)/i, /hai trụ cột được dùng thử/i,
  /trial semester/i, /one trial semester/i, /Cả hai ứng dụng miễn phí/i, /Both apps are free/i, /Miễn phí cho người học/i,
  /«Chơi thử miễn phí tại bizonland\.com»/, /✅ Miễn phí, không quảng cáo/, /\((dùng thử|trial)\)/];
const CONG_KHAI = ['LICENSE', 'README.md', 'chinh-sach.html', 'giai-phap.html', 'js/site-ui.js', 'dinh-huong.html', 'lien-he.html',
  'huong-dan-cai-dat.html', 'hub-3d.html', 'js/ben-bizon.js', 'docs/huong-dan-ch-play.md', 'docs/youtube/giong-kenh.md', 'docs/youtube/ho-so-dang-8-video.md'];
for (const f of CONG_KHAI) { const s = R(f); for (const re of CU) assert.ok(!re.test(s), f + ': còn lời hứa cũ ' + re); }
assert.ok(R('docs/youtube/giong-kenh.md').includes('«Chơi thử miễn phí Bến Phù Sa tại bizonland.com»'), 'lời mời cuối video chỉ hứa Bến Phù Sa');
assert.match(R('huong-dan-cai-dat.html'), /EnQuiz miễn phí/, 'hướng dẫn cài đặt: chỉ EnQuiz miễn phí trọn gói');
const ht = R('.specify/memory/constitution.md');
assert.ok(ht.includes('Gói Khám phá') && !/dùng thử một học kỳ, dùng tiếp/.test(ht) && /\*\*Phiên bản\*\*: 1\.1\.0/.test(ht), 'hiến chương theo chính sách mới, 1.1.0');
assert.ok(+(R('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1023, 'sw.js tăng phiên bản');
assert.ok(fs.readFileSync(path.join(ROOT, 'index.html')).equals(fs.readFileSync(path.join(ROOT, 'academia3d-v2.html'))), 'index.html trùng byte academia3d-v2.html');
const bb = R('js/ben-bizon.js');
for (const id of ['hc-thuong-hieu', 'bat-nghiep', 'hc-sau-rieng', 'hanh-trinh']) assert.match(bb, new RegExp("id: '" + id + "'[^\\n]*nhan: MA_LOP"), 'Bến BizOn 3D: ' + id + ' mang nhãn «Cần mã lớp»');
for (const id of ['ben-phu-sa', 'arcade']) assert.match(bb, new RegExp("id: '" + id + "'[^\\n]*nhan: MIEN_PHI"), 'Bến BizOn 3D: ' + id + ' mang nhãn «Miễn phí»');

// 3. Nhãn trên thẻ game, mở thật trong trình duyệt
const MONG = {
  'index.html': { 'ben-phu-sa-3d.html': 'mien-phi', 'BizOn Game 3D.html': 'ma-lop', 'Ho Chieu Thuong Hieu 3D.html': 'ma-lop', 'lab/ho-chieu-sau-rieng-3d.html': 'ma-lop', 'hanh-trinh.html': 'ma-lop' },
  'games.html': { 'lab/cmr-lab.html': 'ma-lop', 'lab/cvp-studio.html': 'mien-phi', 'lab/nha-may-fdi.html': 'ma-lop' },
  'vao-lop.html': { 'ben-phu-sa.html': 'mien-phi', 'BizOn%20Game%203D.html': 'ma-lop', 'brand-passport.html': 'ma-lop', 'lab/ho-chieu-sau-rieng-v2.html': 'ma-lop' },
  'hub-3d.html': { 'ben-phu-sa-3d.html': 'mien-phi', 'BizOn Game 3D.html': 'ma-lop', 'Ho Chieu Thuong Hieu 3D.html': 'ma-lop', 'lab/ho-chieu-sau-rieng-3d.html': 'ma-lop', 'games.html': 'mien-phi', 'hanh-trinh.html': 'ma-lop' }
};
const CHU = { 'mien-phi': [/Miễn phí/, /Free/], 'ma-lop': [/Cần mã lớp/, /Class code/] };
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let fails = 0;
  const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
  const errs = [];
  for (const url of Object.keys(MONG)) for (const en of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 360, height: 760 } });
    await ctx.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, en ? 'en' : 'vi');
    const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(url + ': ' + e.message));
    await pg.route(/\.(mp3|m4a|mp4|glb)(\?|$)/, r => r.abort());
    await pg.goto(BASE + '/' + url + (en ? '?lang=en' : ''), { waitUntil: 'load', timeout: 60000 }); await pg.waitForTimeout(600);
    const r = await pg.evaluate(hrefs => {
      const out = {};
      for (const h of hrefs) {
        // nhãn nằm trong thẻ chứa liên kết: phần tử gần nhất có [data-gia] đi lên từ liên kết, hoặc trong chính thẻ
        const a = [...document.querySelectorAll('a[href]')].find(x => x.getAttribute('href') === h && (x.querySelector('[data-gia]') || x.closest('[data-the-game]') || x.parentElement.querySelector(':scope > [data-gia]')));
        if (!a) { out[h] = null; continue; }
        const the = a.querySelector('[data-gia]') ? a : (a.closest('[data-the-game]') || a.parentElement);
        const n = the.querySelectorAll('[data-gia]'); const e = n[0];
        out[h] = e ? { gia: e.dataset.gia, chu: e.textContent.trim(), so: n.length, thay: e.getBoundingClientRect().width > 0 } : { so: 0 };
      }
      return { out, sw: document.documentElement.scrollWidth - innerWidth };
    }, Object.keys(MONG[url]));
    const tag = url + (en ? ' EN' : '');
    for (const [h, gia] of Object.entries(MONG[url])) {
      const x = r.out[h];
      ok(!!x && x.so === 1 && x.gia === gia && x.thay && CHU[gia][en ? 1 : 0].test(x.chu), tag + ': ' + h + ' → «' + (x && x.chu) + '»');
    }
    ok(r.sw <= 1, tag + ': không tràn ngang ở 360 px');
    await ctx.close();
  }
  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  if (fails) { console.error('pham-vi-mien-phi: ' + fails + ' lỗi'); process.exit(1); }
  console.log('pham-vi-mien-phi: ok');
})().catch(e => { console.error(e); process.exit(1); });
