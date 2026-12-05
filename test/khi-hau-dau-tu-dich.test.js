/* 05/12/2026: rà bản dịch tiếng Việt của khi-hau-dau-tu.html theo bản tiếng Anh (chị hỏi «dịch chính xác chưa»).
 * Giữ các thuật ngữ đã thống nhất để không quay lại cách dịch cũ:
 *  - «Supported» → «Dữ liệu ủng hộ giả thuyết» (không «Được ủng hộ»); «s.e.» → «sai số chuẩn»; «interaction β» → «hệ số tương tác β»;
 *  - «financial slack» → «dư địa tài chính» (không «tiền dư»); «market-seeking…» → «tìm kiếm thị trường…»;
 *  - «panel» → «thẻ» (tránh nhầm với «Bảng 2»); tiêu đề nói «biến đổi khí hậu», khớp ô trích dẫn. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const h = read('khi-hau-dau-tu.html');
const vi = h.replace(/data-en(-html|-content|-aria)?="[^"]*"/g, '');
const dem = (s, re) => (s.match(re) || []).length;
assert.equal(dem(vi, /Được ủng hộ/g), 0, 'không còn «Được ủng hộ»');
assert.equal(dem(vi, />Dữ liệu ủng hộ giả thuyết\. /g), 4, 'bốn giả thuyết ghi «Dữ liệu ủng hộ giả thuyết»');
assert.equal(dem(vi, />sai số chuẩn 0,/g), 4, 's.e. dịch là «sai số chuẩn»');
assert.equal(dem(vi, />hệ số tương tác β = /g), 3, '«interaction β» dịch là «hệ số tương tác β»');
assert.equal(dem(vi, /tiền dư/gi), 0, '«financial slack» không dịch là «tiền dư»');
assert.ok(/>H4 Dư địa tài chính</.test(vi), 'thẻ H4 là «Dư địa tài chính»');
assert.equal(dem(vi, /Điều kiện cho FDI tìm kiếm (thị trường|hiệu quả|tài nguyên|tài sản chiến lược)</g), 4, 'bốn nhóm điều kiện FDI dùng «tìm kiếm»');
assert.ok(/Mỗi thẻ ghi hệ số trong Bảng 2/.test(vi), '«panel» dịch là «thẻ»');
const tieuDe = (h.match(/<h1[^>]*>([^<]*)<\/h1>/) || [])[1];
assert.ok(/biến đổi khí hậu/.test(tieuDe), 'tiêu đề nói «biến đổi khí hậu»');
global.window = {}; require('../js/trich-dan-data.js');
assert.equal(global.window.BZ_TRICH_DAN['khi-hau-dau-tu'].vi, tieuDe, 'ô trích dẫn dùng đúng tiêu đề trang');
console.log('✓ khi-hau-dau-tu-dich đạt');
