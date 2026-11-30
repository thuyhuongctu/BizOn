// 30/11/2026: «The Symphony of Decisions · BizOn Land Anthem» (4:03), đặt ở assets/audio/
// để Chansonia (chansonia.jemappellehuong.com) phát trực tiếp như các bài BizOn khác.
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const R = f => path.join(__dirname, '..', f);
const F = 'assets/audio/the-symphony-of-decisions.mp3';
assert.ok(fs.existsSync(R(F)), 'có tệp nhạc');
assert.equal(fs.readFileSync(R(F)).subarray(0, 3).toString('latin1'), 'ID3', 'MP3 hợp lệ');
const kb = fs.statSync(R(F)).size / 1024;
assert.ok(kb > 3000 && kb < 9000, 'dung lượng hợp lý cho một bài ~4:03');
assert.ok(+(/CACHE = 'bizon-v(\d+)'/.exec(fs.readFileSync(R('sw.js'), 'utf8')) || [])[1] >= 1039, 'sw.js ≥ v1039');
console.log('nhac-the-symphony-of-decisions-mp3: đạt');
