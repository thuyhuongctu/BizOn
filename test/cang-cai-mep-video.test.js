// 03/12/2026 (chị: «phần nào có trong kế hoạch cũ thì triển khai»): phương án B ngày 22/11/2026 – gắn video «Cảng Cái Mép»
// vào thẻ kiến thức của khu cảng trong Bật Nghiệp 3D. Kiểm:
// - mọi thẻ (sa bàn + các thẻ kiến thức) có nút «▶ Xem video» ≥ 44 px; bấm thì ảnh đầu thẻ đổi thành video có điều khiển, phát ngay;
// - VI: bản giọng tác giả cang-cai-mep-vi-v2-720p + phụ đề VI; EN: cang-cai-mep-en-720p + phụ đề EN; tải lười (preload none trước khi bấm);
// - đóng thẻ thì video dừng; không tràn ngang; không lỗi JS;
// - thẻ «Cầu cảng nước sâu» dùng số liệu 2026 có nguồn (48 tuyến container quốc tế/tuần, hơn 20 tuyến tàu mẹ đi thẳng).
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const R = f => path.join(__dirname, '..', f), read = f => fs.readFileSync(R(f), 'utf8');
const mod = read('js/cang-cai-mep-3d.js');
const VID = { vi: ['assets/video/cang-cai-mep-vi-v2-720p.mp4', 'assets/video/subs/cang-cai-mep-vi-v2.vi.vtt'], en: ['assets/video/cang-cai-mep-en-720p.mp4', 'assets/video/subs/cang-cai-mep-en.en.vtt'] };
for (const [v, s] of Object.values(VID)) { assert.ok(fs.existsSync(R(v)) && fs.existsSync(R(s)), 'tệp video và phụ đề có thật: ' + v); assert.ok(mod.includes("'" + v + "'") && mod.includes("'" + s + "'"), 'mô-đun cảng dùng ' + v); }
const khong = read('scripts/release/khong-deploy.txt').split('\n').map(x => x.trim());
assert.ok(!khong.includes(VID.vi[0]) && !khong.includes(VID.en[0]), 'hai bản 720p được triển khai lên trang');
assert.match(mod, /48 tuyến container quốc tế mỗi tuần/, 'thẻ cầu cảng có số tuyến 2026');
assert.match(mod, /48 international container services a week/, 'bản EN có số tuyến 2026');
assert.match(mod, /VIMC\/SGGP \(3\/2026\)/, 'dòng nguồn có VIMC/SGGP 3/2026');
assert.ok(!/cang-cai-mep/.test(read('js/engine.js')), 'không chạm luật chơi');
assert.ok(+(/CACHE = 'bizon-v(\d+)'/.exec(read('sw.js')) || [])[1] >= 1072, 'sw.js ≥ v1072');

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    for (const [lang, w, h] of [['vi', 390, 844], ['en', 1280, 800]]) {
      const tag = lang + ' ' + w;
      const ctx = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' });
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
      await p.addInitScript(l => { try { localStorage.clear(); localStorage.setItem('bizon-lang', l); localStorage.setItem('bizon-tour-seen', '1'); } catch (e) {}
        window.__phat = 0; window.__dung = 0;
        HTMLMediaElement.prototype.play = function () { window.__phat++; return Promise.resolve(); };
        HTMLMediaElement.prototype.pause = function () { window.__dung++; }; }, lang);
      await p.route(/\.(woff2?|mp3|m4a|mp4|glb)(\?|$)/, r => r.abort());
      await p.goto(BASE + '/BizOn%20Game%203D.html?diorama=1', { waitUntil: 'commit', timeout: 60000 });
      await p.waitForFunction(() => window.__caiMep && window.__caiMep.port, null, { timeout: 90000 });
      await p.waitForFunction(() => document.body.classList.contains('login3d'), null, { timeout: 45000 }).catch(() => {});
      for (let i = 0; i < 40 && await p.evaluate(() => document.body.classList.contains('login3d')); i++) { await p.evaluate(() => { const d = document.getElementById('l3Demo'); d && d.click(); }); await p.waitForTimeout(1000); }
      await p.waitForTimeout(1500);
      await p.evaluate(() => { const x = [...document.querySelectorAll('#zones button')].find(x => /Cái Mép/.test(x.textContent)); x && x.click(); });   // bay tới khu cảng như người chơi
      await p.waitForFunction(() => !/\b(room|arena|login3d|evt)\b/.test(document.body.className), null, { timeout: 20000 });
      const nut = await p.evaluate(() => { const K = window.__caiMep, out = [];
        for (const k of ['saban', ...K.keys]) { K.open(k); const n = document.querySelector('#cmCard .cm-vid'); out.push(n ? { h: n.getBoundingClientRect().height, t: n.textContent, type: n.type } : null); }
        return out; });
      assert.ok(nut.length >= 6, tag + ': thẻ sa bàn và mọi thẻ kiến thức (' + nut.length + ')');
      for (const n of nut) {
        assert.ok(n && n.h >= 44 && n.type === 'button', tag + ': thẻ có nút xem video ≥ 44 px (' + JSON.stringify(n) + ' body=' + await p.evaluate(() => document.body.className) + ')');
        assert.match(n.t, lang === 'en' ? /Watch the video «Cái Mép Port» \(86 s\)/ : /Xem video «Cảng Cái Mép» \(91 giây\)/, tag + ': chữ nút đúng ngôn ngữ, đúng thời lượng');
      }
      const truoc = await p.evaluate(() => ({ video: !!document.querySelector('#cmCard video'), img: !!document.querySelector('#cmCard img.cm-img') }));
      assert.ok(!truoc.video && truoc.img, tag + ': chưa bấm thì chỉ có ảnh, chưa tải video');
      await p.click('#cmCard .cm-vid'); await p.waitForTimeout(200);
      const sau = await p.evaluate(() => { const v = document.querySelector('#cmCard video'), t = v && v.querySelector('track');
        return v && { src: v.getAttribute('src'), ctl: v.controls, inl: v.hasAttribute('playsinline'), poster: v.getAttribute('poster'), tr: t && t.getAttribute('src'), lang: t && t.srclang, def: t && t.default,
          img: !!document.querySelector('#cmCard img.cm-img'), nut: !!document.querySelector('#cmCard .cm-vid'), phat: window.__phat, w: v.getBoundingClientRect().width, cw: document.getElementById('cmCard').clientWidth }; });
      assert.ok(sau, tag + ': bấm nút thì có video');
      assert.equal(sau.src, VID[lang][0], tag + ': đúng tệp video theo ngôn ngữ');
      assert.equal(sau.tr, VID[lang][1], tag + ': đúng phụ đề'); assert.ok(sau.def && sau.lang === lang, tag + ': phụ đề bật sẵn, đúng ngôn ngữ');
      assert.ok(sau.ctl && sau.inl && sau.poster && fs.existsSync(R(sau.poster)), tag + ': có điều khiển, phát trong trang, có ảnh bìa có thật');
      assert.ok(!sau.img && !sau.nut && sau.phat === 1, tag + ': video thay ảnh đầu thẻ, nút ẩn, phát ngay');
      assert.ok(sau.w <= sau.cw + 28.5, tag + ': video vừa khung thẻ');
      await p.click('#cmCard .cm-x'); await p.waitForTimeout(100);
      assert.ok(await p.evaluate(() => window.__dung >= 1 && document.getElementById('cmCard').hidden), tag + ': đóng thẻ thì video dừng');
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1, tag + ': không tràn ngang');
      assert.deepEqual(errs, [], tag + ': không lỗi JS');
      await ctx.close();
    }
    console.log('cang-cai-mep-video: đạt');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
