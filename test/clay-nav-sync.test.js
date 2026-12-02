/* Kiểm thử đồng bộ menu/chân trang đất sét trên các trang cũ (nhóm 1).
 *
 * - css/bizon-clay-chrome.css phải khớp đúng phần :root + #clay-nav + #clay-footer
 *   của css/bizon-clay.css (chạy lại scripts/build-clay-chrome.mjs nếu lệch).
 * - 9 trang đã chuyển: nạp nav/footer đất sét + cầu nối VI/EN, không còn menu,
 *   chân trang hay nút ngôn ngữ cũ.
 */
'use strict';
const test = require('node:test');
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

const PAGES = ['truong-giang-vien.html', 'global.html', 'hub-3d.html', 'khao-sat.html', 'khao-sat-online.html'];
// Trang ở thư mục con: giữ giao diện làm việc riêng, chỉ gắn menu + chân trang chung
const SUBDIR = ['app/release.html', 'app/command-center.html', 'app/instructor-studio.html', 'app/aibis.html',
  'app/blueprint-2030.html', 'lab/ie-lab.html', 'lab/cmr-lab.html', 'lab/cvp-studio.html', 'lab/nha-may-fdi.html'];
// Trang trùng lặp đã gộp → trang chuyển hướng (giữ link cũ)
const MERGED = { 'truong.html': 'universe.html', 'truong-gioi-thieu.html': 'doi-ngu.html',
  'truong-chinh-sach.html': 'chinh-sach.html' };

test('bizon-clay-chrome.css khớp bizon-clay.css', async () => {
  const { buildClayChrome } = await import(path.join(ROOT, 'scripts', 'build-clay-chrome.mjs'));
  assert.strictEqual(read('css/bizon-clay-chrome.css'), buildClayChrome(read('css/bizon-clay.css')),
    'chạy: node scripts/build-clay-chrome.mjs');
});

for (const f of PAGES) {
  test(f + ': menu + chân trang đất sét, không còn vỏ cũ', () => {
    const s = read(f);
    for (const need of ['css/bizon-clay-chrome.css', 'css/clay-tool-skin.css', 'css/clay-legacy.css',
      'js/bizon-clay-i18n.js', 'js/bizon-clay-bridge.js', 'js/bizon-clay-nav.js', 'js/bizon-clay-footer.js']) {
      assert.ok(s.includes(need), f + ' thiếu ' + need);
    }
    for (const old of ['js/site-nav.js', 'js/site-footer.js', 'id="clay-lang-fab"', '<header class="nav"', 'css/bizon-clay.css"']) {
      assert.ok(!s.includes(old), f + ' còn ' + old);
    }
    assert.ok(s.indexOf('js/bizon-clay-bridge.js') < s.indexOf('js/bizon-clay-nav.js'), f + ': bridge phải nạp trước nav');
  });
}

for (const f of SUBDIR) {
  test(f + ': menu + chân trang đất sét (đường dẫn ../), không còn nút English nổi', () => {
    const s = read(f);
    for (const need of ['../css/bizon-clay-chrome.css', '../js/bizon-clay-i18n.js', '../js/bizon-clay-bridge.js',
      '../js/bizon-clay-nav.js', '../js/bizon-clay-footer.js']) assert.ok(s.includes(need), f + ' thiếu ' + need);
    assert.ok(!s.includes('id="clay-lang-fab"'), f + ' còn nút English nổi');
    if (f.startsWith('lab/')) assert.ok(/BIZON_LANG_RELOAD\s*=\s*true/.test(s), f + ' cần BIZON_LANG_RELOAD');
  });
}

for (const [from, to] of Object.entries(MERGED)) {
  test(from + ' chuyển hướng sang ' + to, () => {
    const s = read(from);
    assert.ok(s.includes('http-equiv="refresh"') && s.includes('url=' + to), from + ' thiếu meta refresh');
    assert.ok(s.includes('rel="canonical" href="https://bizonland.com/' + to + '"'), from + ' thiếu canonical');
    assert.ok(s.includes('noindex'), from + ' phải noindex');
    assert.ok(fs.existsSync(path.join(ROOT, to)), to + ' không tồn tại');
  });
}

// Trang ứng dụng/tài liệu ở thư mục gốc: chỉ gắn menu + chân trang chung
const ROOT_TOOLS = ['brand-passport-learning.html', 'Thang Diem Danh Gia.dc.html',
  'Thang Diem Chi Tiet.dc.html', 'Thang Diem Ho Chieu Mini.dc.html', 'Thang Diem Bat Nghiep - Sinh Vien.dc.html',
  'Grading Scale Bat Nghiep - Student EN.dc.html', 'Thang Diem Ho Chieu - Sinh Vien.dc.html', 'Grading Scale Ho Chieu - Student EN.dc.html'];
for (const f of ROOT_TOOLS) {
  test(f + ': menu + chân trang đất sét', () => {
    const s = read(f);
    for (const need of ['css/bizon-clay-chrome.css', 'js/bizon-clay-i18n.js', 'js/bizon-clay-bridge.js', 'js/bizon-clay-nav.js', 'js/bizon-clay-footer.js'])
      assert.ok(s.includes(need), f + ' thiếu ' + need);
    const alt = s.match(/BIZON_LANG_ALT = (\{[^;]+\});/);
    if (alt) for (const target of Object.values(JSON.parse(alt[1])))
      assert.ok(fs.existsSync(path.join(ROOT, decodeURI(target))), f + ': bản ngôn ngữ kia không tồn tại ' + target);
  });
}

test('nav/footer đất sét không tự gắn khi trang nằm trong khung (iframe)', () => {
  for (const f of ['js/bizon-clay-nav.js', 'js/bizon-clay-footer.js'])
    assert.ok(/window\.top !== window\.self/.test(read(f)), f + ' thiếu chặn iframe');
});

test('nội dung gộp có mặt ở trang giữ lại', () => {
  const uni = read('universe.html'), dn = read('doi-ngu.html'), cs = read('chinh-sach.html');
  for (const id of ['hoc-phan', 'cau-hoi']) assert.ok(uni.includes('id="' + id + '"'), 'universe thiếu #' + id);
  for (const id of ['vi-sao', 'nguon-goc', 'trich-dan']) assert.ok(dn.includes('id="' + id + '"'), 'doi-ngu thiếu #' + id);
  for (const id of ['quan-tri-du-lieu', 'nguyen-tac', 'thu-gi', 'dong-thuan', 'rut-lui', 'shtt', 'con-mo'])
    assert.ok(cs.includes('id="' + id + '"'), 'chinh-sach thiếu #' + id);
});

test('nav/footer đất sét gắn tiền tố gốc cho trang thư mục con', () => {
  for (const f of ['js/bizon-clay-nav.js', 'js/bizon-clay-footer.js']) {
    const s = read(f);
    assert.ok(/currentScript/.test(s) && /BASE \+ h/.test(s), f + ' thiếu xử lý BASE');
  }
});

test('sw.js lưu sẵn tệp mới', () => {
  const sw = read('sw.js');
  for (const f of ['./css/bizon-clay-chrome.css', './css/clay-legacy.css', './js/bizon-clay-bridge.js']) {
    assert.ok(sw.includes("'" + f + "'"), 'sw.js thiếu ' + f);
  }
});

test('Góc giảng viên: trang riêng gom công cụ, có lối vào trên menu + chân trang', () => {
  const s = read('giang-vien.html');
  assert.ok(!s.includes('http-equiv="refresh"'), 'giang-vien.html không còn là trang chuyển hướng');
  for (const need of ['js/bizon-clay-nav.js', 'js/bizon-clay-footer.js', 'id="bang-dieu-khien"', 'id="thang-diem"'])
    assert.ok(s.includes(need), 'giang-vien.html thiếu ' + need);
  const links = [...s.matchAll(/<a [^>]*href="([^"#]+)/g)].map(m => decodeURI(m[1]));
  for (const tool of ['Trang Giang Vien.dc.html', 'app/instructor-studio.html', 'instructor-grading.html', 'truong-giang-vien.html'])
    assert.ok(links.includes(tool), 'giang-vien.html thiếu thẻ ' + tool);
  for (const l of links.filter(x => !/^https:\/\//.test(x))) assert.ok(fs.existsSync(path.join(ROOT, l)), 'giang-vien.html trỏ tệp không tồn tại: ' + l);
  for (const l of links.filter(x => /^https?:\/\//.test(x))) assert.match(l, /^https:\/\//, 'liên kết ngoài phải là https: ' + l);
  assert.ok(/href:'giang-vien\.html'/.test(read('js/bizon-clay-nav.js')), 'menu thiếu mục Giảng viên');
  // chân trang đọc 5 nhóm menu từ BZ_SITE (đặc tả 017): «Cho giảng viên» nằm ở cột Giải pháp
  assert.ok(/href:'giang-vien\.html'/.test(read('js/bizon-clay-nav.js')) && read('js/bizon-clay-footer.js').includes('SITE.groups.map'), 'chân trang thiếu Góc giảng viên');
  assert.ok(read('sw.js').includes("'./giang-vien.html'"), 'sw.js thiếu giang-vien.html');
});
