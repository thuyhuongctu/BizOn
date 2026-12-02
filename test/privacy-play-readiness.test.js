const fs = require('node:fs');
const assert = require('node:assert/strict');

const policy = fs.readFileSync('chinh-sach.html', 'utf8');
const dataSafety = fs.readFileSync('docs/release/GOOGLE_PLAY_DATA_SAFETY_DRAFT.md', 'utf8');
const manifest = fs.readFileSync('android/app/src/main/AndroidManifest.xml', 'utf8');

assert.match(policy, /local-first/i);
assert.match(policy, /local-only/i);
assert.match(policy, /mã lớp|class code/i);
assert.match(policy, /chủ động|explicit user action/i);
assert.match(policy, /GitHub Pages/);
assert.match(policy, /Supabase/);
assert.match(policy, /Internet access only|quyền Internet/i);
assert.match(policy, /bricoleur@bizonland\.com/);
assert.match(policy, /cập nhật \d{2}\/\d{2}\/2026|updated [A-Z][a-z]+ \d{1,2}, 2026/);   // 02/12/2026: cập nhật vì bật khóa mã lớp sớm
assert.match(policy, /user-agent|chẩn đoán|diagnostic|crash log/i);
assert.match(policy, /12 tháng|12 months/i);
assert.match(policy, /90 ngày|90 days/i);
assert.match(policy, /yêu cầu xóa|request deletion/i);
assert.doesNotMatch(policy, /không bao giờ được gửi đi đâu|never transmitted anywhere/i);
assert.doesNotMatch(policy, /Google Fonts/);

assert.match(dataSafety, /vn\.bizon\.simulation/);
assert.match(dataSafety, /working paper|not a submitted declaration/i);
assert.match(dataSafety, /collection is optional/i);
assert.match(dataSafety, /Do not state|Assertions not yet allowed/i);
assert.match(dataSafety, /Play App Signing SHA-256/);
assert.match(dataSafety, /deletion process|deletion operations/i);

const permissions = [...manifest.matchAll(/<uses-permission[^>]+android:name="([^"]+)"/g)].map(match => match[1]);
assert.deepEqual(permissions, ['android.permission.INTERNET']);

console.log('Privacy and Play readiness contract passed');
