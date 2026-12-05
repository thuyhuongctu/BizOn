/* Đặc tả 022, PR 1 – bằng chứng trung thực, kiểm được (câu chuyện 1).
 * Rà ngày 05/12/2026 (specs/022-chuan-hoc-thuat-kham-pha/danh-gia-tong-the.md, mục A) thấy năm chỗ nói quá hoặc lỗi thời.
 * Chị chọn (05/12/2026): ghi đúng thực tế về đạo đức và dữ liệu; sửa chữ «đăng ký trước» và soạn hồ sơ OSF; không có tài trợ ngoài.
 * Test đọc chữ hiển thị (bỏ thẻ) và chữ tiếng Anh trong data-en để hai bản cùng đúng. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const chu = h => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

const bc = read('bang-chung.html'), th = read('truong-hoc-thuat.html'), tk = read('thiet-ke-nghien-cuu.html'), dn = read('doi-ngu.html');
const bcT = chu(bc), thT = chu(th), tkT = chu(tk), dnT = chu(dn);

/* 1. Ô số liệu ở bang-chung nói đúng điều nó đo */
const o1 = (bc.match(/<div class="bc-stat"[^>]*>[\s\S]*?\+0,90[\s\S]*?<\/div><\/div>/) || [''])[0];
assert.ok(o1, 'còn ô số liệu +0,90');
assert.ok(/chênh lệch/.test(chu(o1)) && !/tăng|tiến bộ/.test(chu(o1)), 'ô +0,90 gọi là chênh lệch điểm giữa các vòng, không gọi là tăng/tiến bộ: «' + chu(o1).trim() + '»');
assert.ok(/tham gia/.test(chu(o1)) && /participation/.test(o1), 'ô +0,90 nói điểm có tính cả tham gia (VI và EN)');
const o2 = (bc.match(/<div class="bc-stat"[^>]*>[\s\S]*?r ≈ 0,31[\s\S]*?<\/div><\/div>/) || [''])[0];
assert.ok(/0,00.{0,4}0,57/.test(chu(o2)) && /n = 40/.test(chu(o2)) && /0\.00.{0,4}0\.57/.test(o2), 'ô r ghi khoảng tin cậy 95 % và n (VI và EN): «' + chu(o2).trim() + '»');
assert.ok(!/khớp với chu trình học qua trải nghiệm/.test(bcT) && !/fits the learning-by-experience cycle/.test(bc), 'không đọc điểm tăng là «khớp/xác nhận» chu trình Kolb');

/* 2. Mục giới hạn có kết quả tháng 10, điểm nhóm, đạo đức, tài trợ */
const gh = chu((bc.match(/Giới hạn của bằng chứng hiện có<\/[\s\S]*?<\/section>/) || [''])[0]);
assert.ok(/−0,02/.test(gh) && /trần/.test(gh), 'giới hạn có kết quả trước–sau tháng 10 (d = −0,02, điểm chạm trần)');
assert.ok(/không độc lập/.test(gh) && /nhóm/.test(gh), 'giới hạn nói điểm chấm theo nhóm nên không độc lập');
assert.ok(!/Bước kế tiếp đã chuẩn bị xong/.test(bcT), 'bỏ dòng «Bước kế tiếp đã chuẩn bị xong» (đã chạy rồi)');
for (const [ten, t] of [['bang-chung', bcT], ['truong-hoc-thuat', thT]]) {
  assert.ok(/hồi cứu/.test(t) && /chưa qua hội đồng đạo đức/.test(t), ten + ': ghi dữ liệu là phân tích hồi cứu, chưa qua hội đồng đạo đức');
}
for (const [ten, t, h] of [['bang-chung', bcT, bc], ['doi-ngu', dnT, dn], ['thiet-ke-nghien-cuu', tkT, tk]]) {
  assert.ok(/Không nhận tài trợ bên ngoài/.test(t) && /No external funding/.test(h), ten + ': có lời khai tài trợ (VI và EN)');
  assert.ok(/người phát triển BizOn/.test(t), ten + ': có lời khai xung đột lợi ích');
}
assert.ok(/chưa được công bố/.test(chu((bc.match(/UM Kendari × ĐH Cần Thơ[\s\S]*?<\/p>/) || [''])[0])), 'thẻ lớp Kendari nói rõ kết quả chưa công bố');

/* 3. Báo chí không nằm dưới tiêu đề «bằng chứng» */
assert.ok(!/class="bc-press"/.test(bc), 'bang-chung không còn thẻ bài báo');
assert.ok(!/evidence of the academic grounding|minh chứng cho nền tảng học thuật/.test(bc), 'không gọi báo chí là bằng chứng học thuật');
assert.ok(/<a [^>]*href="bao-chi\.html"/.test(bc), 'có dòng dẫn sang bao-chi.html');

/* 4. Lời cam kết đạo đức khớp cách thu thật */
assert.ok(!/hai ô đồng thuận riêng/.test(thT) && !/Không thu thông tin định danh/.test(thT), 'truong-hoc-thuat: không còn hứa hai ô đồng thuận riêng và không thu định danh');
assert.ok(/một ô đồng thuận/.test(thT) && /email/.test(thT) && /mỗi vòng/.test(thT), 'truong-hoc-thuat: mô tả một ô đồng thuận, email đăng nhập, gửi mỗi vòng');
const g9 = chu((th.match(/Giới hạn của bằng chứng hiện có<\/[\s\S]*?<\/section>/) || [''])[0]);
assert.ok(/−0,02/.test(g9) && !/đang được chuẩn bị/.test(g9), 'truong-hoc-thuat mục 09: có kết quả tháng 10, bỏ «đang được chuẩn bị»');
assert.ok(/một ô đồng thuận/.test(tkT), 'thiet-ke-nghien-cuu: nói rõ phiếu hiện nay có một ô đồng thuận');

/* 5. Bài mẫu tự nhất quán: giá vòng 3 là một con số */
const mau = (th.match(/<blockquote id="af-sample">[\s\S]*?<\/blockquote>/) || [''])[0];
const v3 = new Set([...chu(mau).matchAll(/vòng 3[^.;]*?(\d+) nghìn/gi)].map(m => m[1]));
assert.ok(v3.size === 1, 'các bài mẫu cùng một giá vòng 3 (' + [...v3] + ')');
assert.ok(!/biên lãi xuống dưới 4 nghìn mỗi suất\. Qua vòng 2–4, mọi mức giá dưới 24 nghìn đều lỗ/.test(mau), 'bài mẫu xuất sắc không còn tự mâu thuẫn (biên lãi dương mà lại «lỗ»)');

/* 6. Đăng ký trước, mã bản thảo */
assert.ok(/chưa đăng ký/.test(tkT) && /not yet registered/.test(tk), 'thiet-ke-nghien-cuu: tiêu đề nói kế hoạch phân tích chưa đăng ký (VI và EN)');
assert.ok(!/Đăng ký trước khi mở lớp đầu tiên/.test(tkT), 'bỏ tiêu đề «Đăng ký trước khi mở lớp đầu tiên»');
assert.ok(fs.existsSync(path.join(__dirname, '..', 'docs/nghien-cuu/osf-dang-ky-truoc.md')), 'có hồ sơ OSF soạn sẵn');

/* 7. Liên kết mở được với người ngoài */
for (const [ten, h] of [['bang-chung', bc], ['truong-hoc-thuat', th], ['thiet-ke-nghien-cuu', tk], ['doi-ngu', dn]]) {
  assert.ok(!/github\.com\/thuyhuongctu\/BizOn\//.test(h), ten + ': không trỏ vào kho riêng tư thuyhuongctu/BizOn');
}
assert.ok(/github\.com\/thuyhuongctu\/BizOn-Site\/blob\/main\/CITATION\.cff/.test(dn), 'doi-ngu: CITATION.cff trỏ sang kho công khai BizOn-Site');
assert.ok(!/bốn kho công khai/.test(dnT) && !/four public repositories/.test(dn), 'doi-ngu: bỏ câu «bốn kho công khai»');
const cff = read('CITATION.cff');
assert.ok(!/cố vấn AI/.test(cff) && !/thuyhuongctu\/BizOn\/blob/.test(cff), 'CITATION.cff: không gọi Lumina là AI, giấy phép trỏ kho công khai');

assert.ok(+(read('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1092, 'sw.js ≥ bizon-v1092');
console.log('✓ bang-chung-trung-thuc đạt');
