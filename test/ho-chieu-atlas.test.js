/* Hộ Chiếu Sầu Riêng – Atlas giao thương (đặc tả 014, PR 1).
 * Phần Node: lockReason (5 lý do khóa), atlasState (go / idle / lock, tỷ trọng chuẩn hóa như engine, nội địa chỉ ở chú giải),
 * atlasSvg VI/EN. Phần tĩnh: ba bản nạp lab/ho-chieu-sau-rieng-atlas.js, bundle 3D có asset và hai chỗ gắn ảnh bản đồ,
 * sw.js cache tệp mới. Phần trình duyệt (BIZON_URL): bản gọn và bản lớp học hiện bản đồ, đổi thanh trượt thì tuyến đổi,
 * EN, 360 px không tràn ngang; bản 3D gắn ảnh SVG lên «Bàn chia kênh» và thẻ «Kênh». */
'use strict';
const path = require('path');
const fs = require('fs');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium;
try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
let fails = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails++; };
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const E = require('../lab/ho-chieu-sau-rieng-engine.js');
const D = require('../lab/ho-chieu-sau-rieng-data.js');
let A = null;
try { A = require('../lab/ho-chieu-sau-rieng-atlas.js'); } catch (e) { check(false, 'có mô-đun lab/ho-chieu-sau-rieng-atlas.js'); }

if (A) {
  // --- lockReason: 5 lý do ---
  const pk = E.newGame(D, 'packer', 7);
  check(A.lockReason(D, pk, 'CN', {}).code === 'code' && /mã vùng trồng/.test(A.lockReason(D, pk, 'CN', {}).vi) && /vụ sau/.test(A.lockReason(D, pk, 'CN', {}).vi), 'chính ngạch thiếu mã: «Cần mã vùng trồng và mã đóng gói … vụ sau»');
  check(A.lockReason(D, pk, 'FROZEN', {}).code === 'freezer' && A.lockReason(D, pk, 'JP', {}).code === 'test', 'đông lạnh thiếu hầm đông; Nhật thiếu kiểm nghiệm');
  const ok = JSON.parse(JSON.stringify(pk)); ok.assets.area = true; ok.assets.pack = true; ok.assets.test = 1;
  check(A.lockReason(D, ok, 'CN', {}) === null && A.lockReason(D, ok, 'JP', {}) === null, 'đủ mã và kiểm nghiệm: chính ngạch, Nhật mở');
  check(A.lockReason(D, ok, 'JP', { closeJP: true }).code === 'closed', 'biến cố đóng Nhật: lý do «cửa đóng do biến cố»');
  const sus = JSON.parse(JSON.stringify(ok)); sus.suspendedUntil = sus.n;
  check(A.lockReason(D, sus, 'CN', {}).code === 'suspended', 'mã bị tạm dừng vụ này');
  const D2 = JSON.parse(JSON.stringify(D)); D2.seasons[0].borderCut = 1;
  check(A.lockReason(D2, pk, 'BORDER', {}).code === 'border' && A.lockReason(D, pk, 'BORDER', {}) === null, 'cửa khẩu đóng khi borderCut = 1');
  check(A.lockReason(D, pk, 'TW', {}) === null && A.lockReason(D, pk, 'DOM', {}) === null, 'Đài Loan, nội địa luôn mở');

  // --- atlasState ---
  const t1 = JSON.parse(JSON.stringify(pk)); t1.assets.test = 1;
  const s1 = A.atlasState(D, t1, { BORDER: 40, TW: 30, JP: 20, DOM: 10 }, {});
  const by = id => s1.routes.find(r => r.id === id);
  check(s1.routes.length === 5 && !s1.routes.some(r => r.id === 'DOM'), '5 tuyến xuất khẩu; nội địa không vẽ tuyến');
  check(by('BORDER').status === 'go' && Math.abs(by('BORDER').share - 0.4) < 1e-9 && by('TW').status === 'go' && by('JP').status === 'go', 'tiểu ngạch, Đài Loan, Nhật có hàng: tô vàng');
  check(by('BORDER').width > by('TW').width && by('TW').width > by('JP').width, 'nét càng dày tỷ trọng càng lớn');
  check(by('CN').status === 'lock' && by('FROZEN').status === 'lock' && by('CN').reason.code === 'code', 'chính ngạch, đông lạnh khóa, kèm lý do');
  check(Math.abs(s1.dom - 0.1) < 1e-9 && s1.ask.map(a => a.id).join(',') === 'SG,EU', 'nội địa 10 % ở chú giải; Singapore và châu Âu đang hỏi');
  const s2 = A.atlasState(D, pk, { DOM: 100 }, {});
  check(!s2.routes.some(r => r.status === 'go') && s2.dom === 1 && s2.routes.find(r => r.id === 'BORDER').status === 'idle', '100 % nội địa: không tuyến nào vàng; cửa mở mà chưa gửi là «idle»');
  const s3 = A.atlasState(D, ok, { CN: 50, JP: 50 }, { closeJP: true });
  check(s3.routes.find(r => r.id === 'JP').status === 'lock' && Math.abs(s3.routes.find(r => r.id === 'CN').share - 1) < 1e-9, 'Nhật đóng do biến cố: tỷ trọng chuẩn hóa lại trên các cửa còn mở như engine');
  const norm = E.normalizeAlloc({ BORDER: 40, TW: 30, DOM: 10 }, ['BORDER', 'TW', 'DOM']);
  const s4 = A.atlasState(D, pk, { BORDER: 40, TW: 30, DOM: 10 }, {});
  check(Math.abs(s4.routes.find(r => r.id === 'BORDER').share - norm.BORDER) < 1e-9 && Math.abs(s4.dom - norm.DOM) < 1e-9, 'tỷ trọng giống hệt normalizeAlloc của engine');

  // --- SVG / HTML ---
  const svgVi = A.atlasSvg(D, s1, 'vi'), svgEn = A.atlasSvg(D, s1, 'en');
  check(/^<svg [^>]*role="img"/.test(svgVi) && /<title id="atlas-t">Atlas giao thương/.test(svgVi) && /<title id="atlas-t">Trade atlas/.test(svgEn), 'SVG có role="img", tiêu đề VI/EN');
  check(/data-ch="BORDER" data-st="go"/.test(svgVi) && /data-ch="CN" data-st="lock"/.test(svgVi) && /stroke-dasharray/.test(svgVi), 'SVG: tuyến vàng và tuyến khóa nét đứt');
  check(/Quảng Châu/.test(svgVi) && /Guangzhou/.test(svgEn) && /Singapore/.test(svgVi) && /Châu Âu/.test(svgVi) && /Europe/.test(svgEn), 'nhãn điểm đến VI/EN, có điểm «đang hỏi»');
  check(!/Quảng Châu/.test(A.atlasSvg(D, s1, 'vi', { compact: true })), 'bản gọn cho texture 3D bỏ nhãn chữ');
  const html = A.atlasHtml(D, t1, { BORDER: 40, TW: 30, JP: 20, DOM: 10 }, {}, 'vi');
  check(/<figure class="durian-atlas" data-dom="10">/.test(html) && /data-ch="DOM" data-st="go"/.test(html) && /🔒 Cần hầm đông/.test(html), 'khối HTML: chú giải, danh sách tuyến, lý do khóa, nội địa 10 %');
  check(!/<script|on\w+=/i.test(html), 'khối HTML không có script hay thuộc tính sự kiện');
}

// --- tĩnh: ba bản nạp mô-đun, bundle 3D, sw.js ---
const p2d = read('lab/ho-chieu-sau-rieng.html'), pv2 = read('lab/ho-chieu-sau-rieng-v2.html'), dp2 = read('js/dp2-ui.js'), sw = read('sw.js');
check(p2d.includes('<script src="ho-chieu-sau-rieng-atlas.js"></script>') && /DurianAtlas\.atlasHtml\(/.test(p2d), 'bản lớp học nạp atlas và vẽ bản đồ ở mục chia kênh');
check(pv2.includes('<script src="ho-chieu-sau-rieng-atlas.js"></script>') && /DurianAtlas\.atlasHtml\(/.test(dp2), 'bản gọn nạp atlas và vẽ bản đồ ở bước chia kênh');
check(sw.includes("'./lab/ho-chieu-sau-rieng-atlas.js'"), 'sw.js cache lab/ho-chieu-sau-rieng-atlas.js');
const rb = read('scripts/release/rebundle-ho-chieu-sau-rieng-3d.mjs');
const m = rb.match(/'([0-9a-f-]{36})': 'lab\/ho-chieu-sau-rieng-atlas\.js'/);
check(!!m, 'công cụ đóng gói 3D có asset atlas');
const lines = read('lab/ho-chieu-sau-rieng-3d.html').split('\n');
const tpl = JSON.parse(lines[lines.findIndex(l => l.trim() === '<script type="__bundler/template">') + 1]);
check(!!m && tpl.includes('<script src="' + m[1] + '"'), 'template 3D nạp asset atlas');
check((tpl.match(/src="\{\{ atlasSrc \}\}"/g) || []).length >= 2 && /out\.atlasSrc = /.test(tpl), 'bản 3D gắn ảnh bản đồ ở «Bàn chia kênh» và thẻ «Kênh»');

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    // --- bản gọn ---
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(e.message)); pg.on('dialog', d => d.accept());
    await pg.addInitScript(() => { try { if (!sessionStorage.getItem('atl')) { localStorage.clear(); sessionStorage.setItem('atl', '1'); } localStorage.setItem('bizon-lang', sessionStorage.getItem('atlang') || 'vi'); localStorage.setItem('durian_mode', 'chitiet'); } catch (e) {} });   // test thanh trượt: chế độ «Chia chi tiết» (đặc tả 014)
    await pg.route(/\.(woff2?|mp3|m4a)(\?|$)/, r => r.abort());
    await pg.goto(BASE + '/lab/ho-chieu-sau-rieng-v2.html', { waitUntil: 'load', timeout: 60000 });
    await pg.waitForFunction(() => window.DP2 && DP2.phase() === 'start', null, { timeout: 20000 });
    await pg.fill('input[name=cls]', 'KT330H-ATLAS'); await pg.fill('input[name=team]', 'team_09');
    await pg.click('[data-act=role][data-v=packer]'); await pg.click('#dp2-login button[type=submit]');
    await pg.waitForSelector('#dp2-commit');
    const g1 = await pg.evaluate(() => ({ fig: !!document.querySelector('.durian-atlas svg'), cn: (document.querySelector('.durian-atlas path[data-ch=CN]') || {}).dataset, css: !!document.getElementById('durian-atlas-css') }));
    check(g1.fig && g1.cn && g1.cn.st === 'lock' && g1.css, 'bản gọn: bản đồ có mặt, chính ngạch khóa (cơ sở đóng gói chưa có mã vùng trồng)');
    await pg.evaluate(() => { const r = document.querySelector('input[data-ch=BORDER]'); r.value = 60; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
    await pg.waitForSelector('.durian-atlas path[data-ch=BORDER][data-st=go]', { timeout: 5000 }).catch(() => {});
    check(await pg.evaluate(() => !!document.querySelector('.durian-atlas path[data-ch=BORDER][data-st=go]') && /\d+ %/.test(document.querySelector('.durian-atlas-list li[data-ch=BORDER] .vl').textContent)), 'bản gọn: kéo tiểu ngạch lên 60 thì tuyến Lạng Sơn tô vàng, danh sách ghi %');
    // --- bản lớp học (mở cùng ván) ---
    await pg.goto(BASE + '/lab/ho-chieu-sau-rieng.html?resume=1', { waitUntil: 'load', timeout: 60000 });
    await pg.waitForSelector('.durian-atlas svg', { timeout: 20000 }).catch(() => {});
    check(await pg.evaluate(() => !!document.querySelector('.durian-atlas path[data-ch=BORDER][data-st=go]') && document.querySelector('.durian-atlas path[data-ch=FROZEN]').dataset.st === 'lock'), 'bản lớp học: cùng ván, tuyến tiểu ngạch vàng, đông lạnh khóa');
    await pg.evaluate(() => { const r = document.querySelector('input[data-ch=TW]'); r.value = 40; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
    await pg.waitForSelector('.durian-atlas path[data-ch=TW][data-st=go]', { timeout: 5000 }).catch(() => {});
    check(await pg.evaluate(() => !!document.querySelector('.durian-atlas path[data-ch=TW][data-st=go]')), 'bản lớp học: kéo Đài Loan thì tuyến Cao Hùng tô vàng');
    check(errors.length === 0, 'bản gọn và bản lớp học không lỗi JS' + (errors.length ? ': ' + errors[0] : ''));
    // --- EN và điện thoại ---
    await pg.evaluate(() => { sessionStorage.setItem('atlang', 'en'); localStorage.setItem('bizon-lang', 'en'); });
    await pg.goto(BASE + '/lab/ho-chieu-sau-rieng-v2.html', { waitUntil: 'load', timeout: 60000 });
    await pg.waitForSelector('[data-act=resume]', { timeout: 15000 }).catch(() => {});
    if (await pg.$('[data-act=resume]')) await pg.click('[data-act=resume]');
    await pg.waitForSelector('.durian-atlas svg', { timeout: 15000 }).catch(() => {});
    check(await pg.evaluate(() => /Trade atlas/.test((document.querySelector('.durian-atlas svg title') || {}).textContent || '') && /Domestic/.test(document.querySelector('.durian-atlas').textContent)), 'EN: tiêu đề và chú giải bản đồ bằng tiếng Anh');
    for (const w of [360, 390]) {
      await pg.setViewportSize({ width: w, height: 800 }); await pg.waitForTimeout(150);
      check(await pg.evaluate(() => { const sv = document.querySelector('.durian-atlas svg'); return !!sv && document.documentElement.scrollWidth <= innerWidth + 1 && sv.getBoundingClientRect().width <= innerWidth; }), w + ' px: bản đồ vừa khung, trang không tràn ngang');
    }
    await ctx.close();

    // --- bản 3D ---
    const c3 = await browser.newContext({ viewport: { width: 1280, height: 760 } });
    const p3 = await c3.newPage(); const e3 = []; p3.on('pageerror', e => e3.push(e.message));
    await p3.goto(BASE + '/lab/ho-chieu-sau-rieng-3d.html?test=1', { waitUntil: 'load', timeout: 120000 });
    const ready = await p3.waitForFunction(() => window.__hsr3d && window.__hsr3d.state.ready && window.DurianAtlas, null, { timeout: 120000 }).then(() => true, () => false);
    check(ready, 'bản 3D sẵn sàng và có DurianAtlas');
    if (ready) {
      await p3.evaluate(() => { window.__hsr3d.joinBusiness('packer'); });
      await p3.waitForFunction(() => window.__hsr3d.state.phase === 'team', null, { timeout: 15000 }).catch(() => {});
      await p3.evaluate(() => { window.__hsr3d.startGame(); });
      await p3.waitForFunction(() => window.__hsr3d.state.phase === 'play', null, { timeout: 20000 }).catch(() => {});
      await p3.evaluate(() => window.__hsr3d.setAlloc('BORDER', 70));
      await p3.waitForTimeout(400);
      const r3 = await p3.evaluate(() => { const im = document.querySelector('[data-obj="board-map"] img[data-atlas]'); if (!im) return null; const svg = decodeURIComponent(im.getAttribute('src').replace(/^data:image\/svg\+xml;charset=utf-8,/, '')); return { data: /^data:image\/svg\+xml/.test(im.getAttribute('src')), go: /data-ch="BORDER" data-st="go"/.test(svg), lock: /data-ch="CN" data-st="lock"/.test(svg), alt: im.getAttribute('alt') }; });
      check(!!r3 && r3.data && r3.go && r3.lock && /atlas/i.test(r3.alt || ''), 'bản 3D: «Bàn chia kênh» có ảnh bản đồ SVG, tuyến tiểu ngạch vàng sau khi chia 70 %, chính ngạch khóa');
    }
    check(e3.length === 0, 'bản 3D không lỗi JS' + (e3.length ? ': ' + e3[0] : ''));
    await c3.close();
  } finally { await browser.close(); }
  console.log(fails ? '\n' + fails + ' kiểm tra hỏng' : '\nho-chieu-atlas: ok');
  process.exit(fails ? 1 : 0);
})();
