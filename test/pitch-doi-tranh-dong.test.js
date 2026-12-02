// Đặc tả 018, PR 1 (02/12/2026): đội C-suite trong Phòng Hội đồng 3D của Phòng luyện pitch.
//  - 5 vai đứng một hàng trước bàn, cùng khoảng cách tới máy quay, quay lưng về máy quay (tờ «di-sau»), tranh động đã tải;
//  - vai được Hội đồng hỏi (trường vai của câu hỏi) bước lên trong vòng sáng, 4 người còn lại mờ đi; sang câu khác thì đổi người;
//  - giảm chuyển động: không bước (đặt thẳng tới chỗ), vẫn đúng người; 360 px không tràn ngang; không lỗi JS; VI/EN.
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const html = R('lab/pitch-goi-von.html');
assert.ok(html.indexOf('../js/tranh-dong-co-dien.js') > 0 && html.indexOf('../js/tranh-dong-co-dien.js') < html.indexOf('pitch-goi-von-3d.js"'), 'nạp tệp tranh động chung trước phòng 3D');
assert.match(html, /p3\.luotVai\(c\.vai\)/, 'gọi luotVai theo vai của câu hỏi');
assert.ok(+R('sw.js').match(/bizon-v(\d+)/)[1] >= 1062, 'sw.js ≥ v1062');
const CAU = require('../lab/pitch-goi-von-data.js').CAU_HOI;

(async () => {
  const b = await chromium.launch();
  let fail = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fail++; };
  const vaoHoiDap = async (p) => { await p.fill('#ten-doi', 'Đội Sen'); await p.click('#nut-bat-dau'); await p.evaluate(() => __pitchTest.tua(100)); await p.click('#nut-ket-thuc'); };
  const choDoi = p => p.waitForFunction(() => { const s = __pitchTest.p3(); return s.doi && s.doi.length === 5 && s.doi.every(d => d.sprite) && !s.doi.some(d => d.dangDi); }, null, { timeout: 30000 }).catch(() => {});
  for (const [lang, w, giam] of [['vi', 360, false], ['en', 1280, false], ['vi', 390, true]]) {
    const tag = lang + ' ' + w + ' px' + (giam ? ' giảm chuyển động' : '');
    const ctx = await b.newContext({ viewport: { width: w, height: 820 }, reducedMotion: giam ? 'reduce' : 'no-preference' });
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    await p.goto(BASE + '/lab/pitch-goi-von.html?ma=K3&3d=1');
    if (!(await p.evaluate(() => window.PitchPhong3D.hoTro()))) { check(false, tag + ': không có WebGL'); await ctx.close(); continue; }
    await vaoHoiDap(p); await choDoi(p);
    let s = await p.evaluate(() => __pitchTest.p3()), st = await p.evaluate(() => __pitchTest.trangThai());
    const c1 = CAU.find(c => c.id === st.cau[0]);
    check(s.doi.length === 5 && ['cmo', 'cfo', 'ceo', 'coo', 'sec'].every((v, i) => s.doi[i].vai === v), tag + ': đủ 5 vai, CEO đứng giữa');
    check(s.doi.every(d => d.sprite && !d.hong), tag + ': tranh động đã tải ' + JSON.stringify(s.doi.map(d => [d.vai, d.sprite, d.hong])));
    check(s.doi.every(d => d.to === 'di-sau'), tag + ': cả đội quay lưng về máy quay, nhìn Hội đồng ' + s.doi.map(d => d.to).join(','));
    const hang = s.doi.filter(d => d.vai !== s.luot);
    check(hang.length === 4 && hang.every(d => Math.abs(d.z - hang[0].z) < 1e-6), tag + ': bốn người đứng hàng cùng khoảng cách tới máy quay');
    check(s.luot === c1.vai.replace(/_(mo|chot)$/, ''), tag + ': câu 1 hỏi vai ' + c1.vai + ' → người bước lên: ' + s.luot);
    const len = s.doi.find(d => d.vai === s.luot);
    check(len && len.vong && len.z < hang[0].z - 1.5 && len.mau === 0xFFFFFF, tag + ': người trả lời đứng trước hàng, trong vòng sáng');
    check(hang.every(d => !d.vong && d.mau !== 0xFFFFFF), tag + ': bốn người còn lại mờ đi');
    // sang câu có vai khác
    let i = 1; while (i < st.cau.length && CAU.find(c => c.id === st.cau[i]).vai.replace(/_(mo|chot)$/, '') === s.luot) { await p.click('#nut-cau-tiep'); i++; }
    if (i < st.cau.length) {
      const truoc = s.luot; await p.click('#nut-cau-tiep');
      const ngay = await p.evaluate(() => __pitchTest.p3());
      if (!giam) check(ngay.doi.some(d => d.dangDi), tag + ': đổi câu thì người cũ, người mới đi bộ (không nhảy chỗ)');
      else check(!ngay.doi.some(d => d.dangDi), tag + ': giảm chuyển động: không bước, đặt thẳng tới chỗ');
      await choDoi(p); s = await p.evaluate(() => __pitchTest.p3());
      const c2 = CAU.find(c => c.id === st.cau[i]);
      check(s.luot === c2.vai.replace(/_(mo|chot)$/, '') && s.luot !== truoc, tag + ': câu ' + (i + 1) + ' đổi người bước lên → ' + s.luot);
      const cu = s.doi.find(d => d.vai === truoc);
      check(cu && Math.abs(cu.z - s.doi.find(d => d.vai !== s.luot && d.vai !== truoc).z) < 1e-6 && cu.to === 'di-sau', tag + ': người trước về hàng, lại quay lưng');
    } else check(false, tag + ': bộ câu K3 không có hai vai khác nhau');
    check(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, tag + ': không tràn ngang');
    check(errs.length === 0, tag + ': không lỗi JS ' + errs.join(' | '));
    await ctx.close();
  }
  await b.close();
  if (fail) { console.error(fail + ' kiểm tra hỏng'); process.exit(1); }
  console.log('pitch-doi-tranh-dong: đạt');
})().catch(e => { console.error(e); process.exit(1); });
