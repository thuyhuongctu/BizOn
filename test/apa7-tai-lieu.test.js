/* Đặc tả 022, PR 3 – danh mục tài liệu tham khảo theo một chuẩn APA 7 (câu chuyện 3, SC-005).
 * Rà ngày 05/12/2026: chỗ ghi «doi:», chỗ ghi https://doi.org; danh mục không theo ABC nhưng lời chú gọi theo số thứ tự;
 * mục thiếu năm; ma trận Bloom dùng bản sửa đổi mà chỉ liệt kê Bloom 1956; nhiều tài liệu có trong danh mục mà bài không trích.
 * Kiểm trên truong-hoc-thuat.html, thiet-ke-nghien-cuu.html, dinh-huong.html (danh mục) và khi-hau-dau-tu.html (một nguồn):
 *  - DOI hiện dạng https://doi.org/…, không còn «doi:»;
 *  - danh mục theo ABC của họ tác giả đầu (cùng tác giả thì theo năm);
 *  - mục nào cũng có năm «(YYYY)» hoặc «(n.d.)»;
 *  - họ của tác giả đầu mỗi mục đều xuất hiện trong phần thân bài (được trích);
 *  - lời chú không gọi tài liệu theo số thứ tự. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const chu = h => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const DANH_MUC = {
  'truong-hoc-thuat.html': /<ol class="af-refs">[\s\S]*?<\/ol>/,
  'thiet-ke-nghien-cuu.html': /<ol class="rd-refs"[^>]*>[\s\S]*?<\/ol>/,
  'dinh-huong.html': /<ul class="dh-refs">[\s\S]*?<\/ul>/
};
const hoDau = t => t.replace(/^[•\s]+/, '').split(/[,(]/)[0].trim().split(/\s+/)[0];
for (const [trang, rx] of Object.entries(DANH_MUC)) {
  const h = read(trang), m = h.match(rx);
  assert.ok(m, trang + ': tìm thấy danh mục tài liệu');
  const muc = [...m[0].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(x => chu(x[1]).replace(/^•\s*/, '').replace(/\s*(Chép|Đã chép)\s*/g, ' ').trim());
  assert.ok(muc.length >= 8, trang + ': có ít nhất 8 tài liệu (' + muc.length + ')');
  assert.ok(!/\bdoi:\s*10\./i.test(chu(m[0])), trang + ': không còn dạng «doi:10…», dùng https://doi.org/');
  for (const a of m[0].matchAll(/<a [^>]*href="https:\/\/doi\.org\/([^"]+)"[^>]*>([^<]*)<\/a>/g)) assert.equal(a[2], 'https://doi.org/' + a[1], trang + ': liên kết DOI hiện đúng địa chỉ (' + a[2] + ')');
  for (const t of muc) assert.ok(/\((\d{4}[a-z]?|n\.d\.)(, [^)]*)?\)/.test(t), trang + ': có năm «' + t.slice(0, 70) + '»');
  const khoa = muc.map(t => t.toLocaleLowerCase('vi'));
  for (let i = 1; i < khoa.length; i++) assert.ok(khoa[i - 1].localeCompare(khoa[i], 'vi') <= 0, trang + ': theo ABC – «' + muc[i - 1].slice(0, 40) + '» trước «' + muc[i].slice(0, 40) + '»');
  const than = chu(h.replace(m[0], ''));
  for (const t of muc) { const ho = hoDau(t); assert.ok(than.includes(ho), trang + ': «' + ho + '» được trích trong bài'); }
  assert.ok(!/tài liệu (số )?\d+[–-]\d+|items? \d+[–-]\d+/i.test(than), trang + ': lời chú không gọi tài liệu theo số thứ tự');
}
const th = read('truong-hoc-thuat.html');
assert.ok(/Anderson, L\. W\., &amp; Krathwohl, D\. R\. (\(Eds\.\)\. )?\(2001\)/.test(th) && /Anderson &amp; Krathwohl, 2001/.test(th), 'truong-hoc-thuat: thang Bloom sửa đổi có Anderson & Krathwohl (2001), trong danh mục và trong bài');
assert.ok(/Advance online publication/.test(read('khi-hau-dau-tu.html')), 'khi-hau-dau-tu: bài báo đăng trước số in ghi «Advance online publication»');
console.log('✓ apa7-tai-lieu đạt');
