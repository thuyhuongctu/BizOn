// Skill nhan-vat-di-chuyen (.claude/skills/nhan-vat-di-chuyen/, 30/11/2026): hướng dẫn cho nhân vật BizOn đứng, đi, quay hướng trong
// cảnh 3D và video, viết từ mã của kho. Kiểm: có đầu tệp đúng, mọi tệp và thư mục được dẫn đều tồn tại, và các con số chép từ mã
// (tốc độ đi, chạy, chiều cao, ngưỡng góc) vẫn khớp mã; mã đổi mà quên sửa skill thì test này báo.
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const R = f => path.join(__dirname, '..', f), read = f => fs.readFileSync(R(f), 'utf8');
const skill = read('.claude/skills/nhan-vat-di-chuyen/SKILL.md');
assert.match(skill, /^---\nname: nhan-vat-di-chuyen\ndescription: "/);
assert.match(skill, /\nuser-invocable: true\n---\n/);
for (const f of ['js/ben-bizon-tranh-dong.js', 'js/di-chuyen-3d.js', 'js/ben-bizon-dang-di.js', 'bizon-characters.js', 'scripts/3d/tach-nen-sprite.py',
  'scripts/3d/thu-dau-sprite.py', 'scripts/3d/xoa-nen-sot.py', 'docs/prompt-nhan-vat-3d.md', 'assets/models/SOURCES.md', 'assets/character/tranh-dong',
  'assets/character/advisors', 'assets/dragon/teo-soi', 'assets/models/nhan-vat']) {
  assert.ok(skill.includes(f), 'skill chưa dẫn ' + f); assert.ok(fs.existsSync(R(f)), 'skill dẫn tệp không có: ' + f);
}
const ben = read('js/ben-bizon.js'), td = read('js/ben-bizon-tranh-dong.js');
assert.match(ben, /TOC_DI = 1\.15, TOC_CHAY = 2\.1\b/); assert.ok(skill.includes('1,15 đơn vị mỗi giây') && skill.includes('**2,1**'), 'tốc độ đi, chạy lệch mã');
assert.match(ben, /CAO_TRANH = \{ ceo: 1\.2, cfo: 1\.12, cmo: 1\.2, coo: 1\.12, sec: 1\.1, lumina: 1\.14, tu: 1\.18 \}/);
assert.ok(skill.includes('CEO 1,2 · CFO 1,12 · CMO 1,2 · COO 1,12 · Thư ký 1,1 · Lumina 1,14 · thầy Tu Phan 1,18'), 'chiều cao lệch mã');
assert.match(td, /Math\.PI \* 0\.27[\s\S]*Math\.PI \* 0\.73/); assert.ok(skill.includes('`0,27π` và `0,73π`'), 'ngưỡng góc lệch mã');
assert.match(td, /Math\.max\(0\.6, Math\.min\(1\.7, toc \/ tocDi\)\)/); assert.ok(skill.includes('kẹp trong 0,6–1,7'), 'khoảng kẹp nhịp khung lệch mã');
for (const k of ['ceo-dung', 'ceo-di-truoc', 'ceo-di-ngang', 'ceo-di-sau', 'lumina-noi', 'tu-noi']) {
  const j = JSON.parse(read('assets/character/tranh-dong/' + k + '.json')); assert.equal(j.cao, 256, k + ': khung cao 256 px');
  assert.equal(j.fps, /-di-/.test(k) ? 24 : 8, k + ': fps');
}
assert.ok(!/claude|anthropic/i.test(skill), 'không ghi tên công cụ AI trong skill');
assert.ok(+(/CACHE = 'bizon-v(\d+)'/.exec(read('sw.js')) || [])[1] >= 1045, 'sw.js ≥ v1045');
console.log('nhan-vat-di-chuyen-skill: ok');
