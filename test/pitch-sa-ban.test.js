// Đặc tả 019 · câu chuyện 2: sa bàn đất sét cho Phòng Hội đồng pitch 3D (lab/pitch-sa-ban-3d.js).
//  - Mô-đun chỉ dùng hình khối Three.js lõi: không tải mô hình, không gọi mạng; sw.js lưu sẵn.
//  - Phòng pitch nạp sa bàn trước mô-đun phòng; ?saban=0 về phòng phẳng cũ.
//  - Vào hỏi đáp: sa bàn dựng xong, màn chiếu báo «Hỏi đáp», có khán giả và cây; đội lên nói thì đèn rọi đúng vị trí.
//  - Bản EN đổi chữ màn chiếu; 360 px không tràn ngang, không lỗi JS.
//  - Trang dựng hoạt cảnh nạp sa bàn, kịch bản có sự kiện màn chiếu (6 phần + hỏi đáp) và khán giả vỗ tay lúc kết.
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

const sb = R('lab/pitch-sa-ban-3d.js');
assert.ok(!/GLTFLoader|\.glb|fetch\(|XMLHttpRequest|TextureLoader/.test(sb), 'sa bàn không tải mô hình, ảnh hay gọi mạng');
assert.match(sb, /root\.PitchSaBan3D\s*=/, 'xuất PitchSaBan3D');
const m3d = R('lab/pitch-goi-von-3d.js');
assert.match(m3d, /PitchSaBan3D/, 'phòng 3D dùng sa bàn khi có');
assert.match(m3d, /opts\.saBan !== false/, 'opts.saBan = false thì bỏ sa bàn');
assert.match(m3d, /trinhChieu\(x\)/, 'API trinhChieu');
const html = R('lab/pitch-goi-von.html');
assert.ok(html.indexOf('pitch-sa-ban-3d.js') > 0 && html.indexOf('pitch-sa-ban-3d.js') < html.indexOf('pitch-goi-von-3d.js'), 'trang nạp sa bàn trước mô-đun phòng');
assert.match(html, /saban=0/, 'có lối tắt ?saban=0');
const sw = R('sw.js');
assert.ok(sw.includes("'./lab/pitch-sa-ban-3d.js'"), 'sw.js lưu sẵn sa bàn');
const v = +sw.match(/bizon-v(\d+)/)[1];
assert.ok(v >= 1078, 'sw.js phải ≥ bizon-v1078, đang ' + v);
const canh = R('scripts/video/hoat-canh-pitch/canh.html'), dung = R('scripts/video/dung-hoat-canh-pitch.mjs');
assert.match(canh, /pitch-sa-ban-3d\.js/, 'trang dựng hoạt cảnh nạp sa bàn');
assert.match(canh, /loai === 'chieu'/); assert.match(canh, /loai === 'votay'/);
assert.match(dung, /loai: 'chieu', i: iD/); assert.match(dung, /loai: 'chieu', i: 'hoi'/); assert.match(dung, /loai: 'votay'/);

(async () => {
  const b = await chromium.launch();
  let fail = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fail++; };
  const vaoHoiDap = async (p) => { await p.fill('#ten-doi', 'Đội Sen'); await p.click('#nut-bat-dau'); await p.evaluate(() => __pitchTest.tua(100)); await p.click('#nut-ket-thuc'); };
  const cho3D = p => p.waitForFunction(() => { const s = window.__pitchTest && __pitchTest.p3(); return s && s.sanSang && s.khung > 0; }, null, { timeout: 30000 }).catch(() => {});

  for (const lang of ['vi', 'en']) {
    const p = await b.newPage({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    await p.goto(BASE + '/lab/pitch-goi-von.html?ma=K3&3d=1');
    if (!(await p.evaluate(() => window.PitchPhong3D.hoTro()))) { check(false, 'trình duyệt test không có WebGL'); await p.close(); continue; }
    check(await p.evaluate(() => typeof window.PitchSaBan3D === 'object'), lang + ': trang có PitchSaBan3D');
    await vaoHoiDap(p); await cho3D(p);
    const s = await p.evaluate(() => __pitchTest.p3());
    check(s.saBan && s.saBan.co, lang + ': phòng hỏi đáp dựng sa bàn ' + JSON.stringify(s.saBan));
    check(s.saBan && s.saBan.chieu === 'hoi', lang + ': màn chiếu báo phần Hỏi đáp');
    check(s.saBan && s.saBan.khanGia >= 12 && s.saBan.cay >= 4, lang + ': có khán giả và cây xanh');
    check(s.saBan && s.saBan.bong === false, lang + ': điện thoại (360 px, cảm ứng giả lập) không bật bóng đổ — ' + (s.saBan && s.saBan.bong));
    // đèn rọi theo người trả lời (luotVai do câu hỏi đặt)
    const vt = ['cmo', 'cfo', 'ceo', 'coo', 'sec'].indexOf(s.luot);
    check(s.saBan && s.saBan.den === vt, lang + ': đèn rọi vị trí người đang trả lời (' + s.luot + ' → ' + (s.saBan && s.saBan.den) + ')');
    const chu = await p.evaluate(() => { const c = document.getElementById('phong-3d'); return c.width > 0; });
    check(chu, lang + ': canvas có kích thước');
    check(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, lang + ': 360 px không tràn ngang');
    check(errs.length === 0, lang + ': không lỗi JS ' + errs.join(' | '));
    await p.close();
  }

  // ?saban=0: phòng phẳng cũ
  {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '/lab/pitch-goi-von.html?ma=K3&3d=1&saban=0');
    if (await p.evaluate(() => window.PitchPhong3D.hoTro())) {
      await vaoHoiDap(p); await cho3D(p);
      const s = await p.evaluate(() => __pitchTest.p3());
      check(s.sanSang && s.saBan === null, '?saban=0: không dựng sa bàn, phòng vẫn chạy');
    }
    check(errs.length === 0, '?saban=0: không lỗi JS ' + errs.join(' | '));
    await p.close();
  }

  // Máy tính: có bóng đổ; mount trực tiếp: đổi phần trình chiếu, vỗ tay
  {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '/lab/pitch-goi-von.html?ma=K3&3d=1');
    if (await p.evaluate(() => window.PitchPhong3D.hoTro())) {
      await vaoHoiDap(p); await cho3D(p);
      const s = await p.evaluate(() => __pitchTest.p3());
      check(s.saBan && s.saBan.bong === true, 'máy tính: bật bóng đổ');
      const r = await p.evaluate(async () => {
        await window.PitchPhong3D.napThree('../js/vendor/three.min.js');
        const c = document.createElement('canvas'); c.style.cssText = 'width:640px;height:360px'; document.body.appendChild(c);
        const D = window.PitchData;
        const m = window.PitchPhong3D.mount(c, { hoiDong: D.HOI_DONG, lumina: null, lang: 'vi', goc: '../', doan: D.DOAN, doi: false });
        m.trinhChieu(2); const a = m.trangThai().saBan.chieu;
        m.voTay(); const vt = m.trangThai().saBan.voTay;
        m.luotVai('cfo'); const den = m.trangThai().saBan.den;
        m.trinhChieu(null); const b0 = m.trangThai().saBan.chieu;
        m.dispose(); return { a, vt, den, b0 };
      });
      check(r.a === 2 && r.b0 === null, 'màn chiếu đổi theo phần trình bày ' + JSON.stringify(r));
      check(r.vt === true, 'khán giả vỗ tay khi gọi voTay()');
      check(r.den === 1, 'luotVai(cfo) → đèn rọi vị trí 1');
    }
    check(errs.length === 0, 'máy tính: không lỗi JS ' + errs.join(' | '));
    await p.close();
  }

  await b.close();
  if (fail) { console.log(fail + ' kiểm tra hỏng'); process.exit(1); }
  console.log('pitch-sa-ban: đạt');
})().catch(e => { console.error(e); process.exit(1); });
