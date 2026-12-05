/* Đặc tả 022, PR 5 – đường học thuật dễ đọc (câu chuyện 5).
 * truong-hoc-thuat.html, mục 05 «Chuẩn đầu ra»:
 *  - bảng căn chỉnh CLO-A…E → hoạt động trong game → bậc Bloom → cách đánh giá, khớp docs/chuan-dau-ra-va-rubric.md
 *    (mục 2 và 2.1), có th scope; dẫn Biggs (1996) về căn chỉnh có chủ đích;
 *  - bảng bốn mức Kirkpatrick (Phản ứng, Học, Hành vi, Kết quả), mỗi mức ghi công cụ đo đang có và tình trạng:
 *    mức 1–2 đã đo ở đợt 10/2026 (phiếu trước–sau, phần A, B, C), mức 3–4 chưa đo;
 *  - khung thảo luận sau mô phỏng theo Lederman (1992);
 *  - ba tài liệu mới nằm trong danh mục APA (Biggs, Kirkpatrick & Kirkpatrick, Lederman), nút «Chép cả» đếm đúng;
 *  - ở 390 px, trang tăng không quá 1 màn so với trước (25,3 màn, đo 05/12/2026); không tràn ngang; VI/EN.
 * thiet-ke-nghien-cuu.html (30,6 màn ở 390 px, chưa có mục lục): thêm mục lục dính một hàng, cuộn ngang,
 *  trỏ đủ các mục; bấm thì tiêu đề mục hiện ra dưới mục lục, không bị che. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const chu = h => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

/* ---- tĩnh: bảng căn chỉnh khớp tài liệu chuẩn đầu ra ---- */
const doc = read('docs/chuan-dau-ra-va-rubric.md');
const bang = tieuDe => {
  const i = doc.indexOf(tieuDe); assert.ok(i >= 0, 'tài liệu có mục ' + tieuDe);
  const dong = doc.slice(i).split('\n').filter(l => /^\|\s*\**CLO-[A-E]/.test(l));
  return dong.slice(0, 5).map(l => l.split('|').slice(1, -1).map(c => c.replace(/\*\*/g, '').trim()));
};
const coChe = bang('# 2 · Ma trận chuẩn đầu ra – Game mô phỏng chính');
const danhGia = bang('## 2.1 · Chỉ số quan sát');
assert.equal(coChe.length, 5, 'tài liệu có đủ CLO-A…E');

const th = read('truong-hoc-thuat.html');
const muc05 = (th.match(/<section id="chuan-dau-ra"[\s\S]*?<\/section>\s*<section id="vietlens"/) || [''])[0];
assert.ok(/<h3 class="af-h3" id="can-chinh"/.test(muc05), 'mục 05 có tiểu mục «căn chỉnh» (#can-chinh)');
const tAl = (muc05.match(/<table class="af-al" id="af-al-clo"[\s\S]*?<\/table>/) || [''])[0];
assert.ok(tAl, 'có bảng căn chỉnh #af-al-clo');
assert.ok((tAl.match(/<th scope="col"/g) || []).length >= 4, 'bảng căn chỉnh có hàng tiêu đề th scope="col"');
for (const [ma, coche, bloom] of coChe) {
  const hang = (tAl.match(new RegExp('<tr><th scope="row"[^>]*>' + ma + '[\\s\\S]*?</tr>')) || [''])[0];
  assert.ok(hang, ma + ': có hàng với th scope="row"');
  const t = chu(hang);
  assert.ok(t.includes(coche), ma + ': hoạt động khớp tài liệu («' + coche + '»)');
  const bloomVi = bloom.split('–').pop().trim();
  assert.ok(t.includes(bloomVi), ma + ': bậc Bloom khớp tài liệu («' + bloomVi + '»)');
  const pp = danhGia.find(r => r[0] === ma)[2].split(';')[0].trim();
  assert.ok(t.includes(pp), ma + ': cách đánh giá khớp tài liệu («' + pp + '»)');
  assert.ok(/data-en="[^"]+"/.test(hang), ma + ': có bản tiếng Anh');
}
assert.ok(/\(Biggs, 1996\)/.test(chu(muc05)), 'lời dẫn bảng căn chỉnh trích (Biggs, 1996)');

/* ---- tĩnh: bảng Kirkpatrick ---- */
assert.ok(/<h3 class="af-h3" id="kirkpatrick"/.test(muc05), 'mục 05 có tiểu mục Kirkpatrick (#kirkpatrick)');
const tK = (muc05.match(/<table class="af-al" id="af-al-kp"[\s\S]*?<\/table>/) || [''])[0];
assert.ok(tK, 'có bảng Kirkpatrick #af-al-kp');
const MUC = [['Phản ứng', 'Đã đo'], ['Học', 'Đã đo'], ['Hành vi', 'Chưa đo'], ['Kết quả', 'Chưa đo']];
const hangK = [...tK.matchAll(/<tr><th scope="row"[\s\S]*?<\/tr>/g)].map(m => m[0]);
assert.equal(hangK.length, 4, 'bảng Kirkpatrick có đúng 4 mức');
MUC.forEach(([ten, tt], i) => {
  const t = chu(hangK[i]);
  assert.ok(t.includes(ten), 'mức ' + (i + 1) + ' là «' + ten + '»');
  assert.ok(new RegExp('class="af-tt ' + (tt === 'Đã đo' ? 'co' : 'chua') + '"').test(hangK[i]) && t.includes(tt), 'mức ' + (i + 1) + ': tình trạng «' + tt + '»');
});
assert.ok(/Phần C/.test(chu(hangK[0])) && /NPS/.test(chu(hangK[0])), 'mức Phản ứng nêu công cụ đo: phần C của phiếu, NPS');
assert.ok(/Phần A/.test(chu(hangK[1])) && /Phần B/.test(chu(hangK[1])) && /rubric/i.test(chu(hangK[1])), 'mức Học nêu phần A, B và rubric');
assert.ok(/T3/.test(chu(hangK[2])), 'mức Hành vi trỏ tới lần đo T3 của thiết kế nghiên cứu');
assert.ok(/\(Kirkpatrick &amp; Kirkpatrick, 2006\)|\(Kirkpatrick & Kirkpatrick, 2006\)/.test(muc05), 'trích (Kirkpatrick & Kirkpatrick, 2006)');
assert.ok(/\(Lederman, 1992\)/.test(chu(muc05)), 'khung thảo luận sau mô phỏng trích (Lederman, 1992)');

/* ---- tĩnh: danh mục và nút chép ---- */
const refs = (th.match(/<ol class="af-refs">[\s\S]*?<\/ol>/) || [''])[0];
const soRef = (refs.match(/<li>/g) || []).length;
assert.ok(/Biggs, J\. \(1996\)\. Enhancing teaching through constructive alignment\. <i>Higher Education, 32<\/i>\(3\), 347–364\. <a href="https:\/\/doi\.org\/10\.1007\/BF00138871"/.test(refs), 'danh mục có Biggs (1996), DOI đúng');
assert.ok(/Kirkpatrick, D\. L\., &amp; Kirkpatrick, J\. D\. \(2006\)\. <i>Evaluating training programs: The four levels<\/i> \(3rd ed\.\)\. Berrett-Koehler\./.test(refs), 'danh mục có Kirkpatrick & Kirkpatrick (2006)');
assert.ok(/Lederman, L\. C\. \(1992\)\. Debriefing: Toward a systematic assessment of theory and practice\. <i>Simulation &amp; Gaming, 23<\/i>\(2\), 145–160\. <a href="https:\/\/doi\.org\/10\.1177\/1046878192232003"/.test(refs), 'danh mục có Lederman (1992), DOI đúng');
assert.ok(th.includes('data-en="Copy all ' + soRef + '">Chép cả ' + soRef + '<') && th.includes('Đã chép ' + soRef + ' tài liệu'), 'nút «Chép cả» đếm đúng ' + soRef + ' tài liệu');

/* ---- tĩnh: mục lục trang thiết kế nghiên cứu ---- */
const tk = read('thiet-ke-nghien-cuu.html');
const toc = (tk.match(/<nav class="rd-toc"[\s\S]*?<\/nav>/) || [''])[0];
assert.ok(toc && /aria-label="Mục lục trang" data-en-aria="Page contents"/.test(toc), 'thiet-ke-nghien-cuu có <nav class="rd-toc"> có nhãn VI/EN');
const ids = [...tk.matchAll(/<section class="rd-sec" id="([^"]+)"/g)].map(m => m[1]);
const hrefs = [...toc.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
assert.ok(ids.length >= 8, 'trang có ít nhất 8 mục có id');
assert.deepEqual(hrefs, ids, 'mục lục trỏ đủ và đúng thứ tự các mục');
assert.ok(!/<script/.test(toc), 'mục lục không cần script');

const sw = read('sw.js');
assert.ok(+((sw.match(/bizon-v(\d+)/) || [])[1]) >= 1096, 'sw.js nâng CACHE (≥ v1096)');

/* ---- trình duyệt ---- */
(async () => {
  const b = await chromium.launch();
  const mo = async (trang, { w = 390, lang = 'vi' } = {}) => {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 }, serviceWorkers: 'block' });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    await p.goto(BASE + '/' + trang, { waitUntil: 'load' }); await p.waitForTimeout(600);
    return { ctx, p, errs };
  };
  try {
    {
      const { ctx, p, errs } = await mo('truong-hoc-thuat.html');
      const r = await p.evaluate(() => ({ man: document.documentElement.scrollHeight / innerHeight, tran: document.documentElement.scrollWidth > innerWidth, chu: [...document.querySelectorAll('.af-al td, .af-al th')].map(e => parseFloat(getComputedStyle(e).fontSize)) }));
      assert.ok(r.man <= 25.3 + 1, 'truong-hoc-thuat 390 px: tăng không quá 1 màn (' + r.man.toFixed(1) + ' màn, trước là 25,3)');
      assert.ok(!r.tran, 'truong-hoc-thuat 390 px: không tràn ngang');
      assert.ok(Math.min(...r.chu) >= 13, 'chữ trong hai bảng ≥ 13 px (nhỏ nhất ' + Math.min(...r.chu) + ')');
      assert.deepEqual(errs, [], 'truong-hoc-thuat: không lỗi JS');
      await ctx.close();
    }
    {
      const { ctx, p, errs } = await mo('truong-hoc-thuat.html', { w: 1440, lang: 'en' });
      const r = await p.evaluate(() => ({ kp: document.querySelector('#kirkpatrick').textContent, hang: document.querySelector('#af-al-kp tbody tr th').textContent, tt: document.querySelector('#af-al-kp .af-tt').textContent }));
      assert.ok(/Kirkpatrick/.test(r.kp) && /Reaction/.test(r.hang) && /Measured/.test(r.tt), 'EN: bảng Kirkpatrick bằng tiếng Anh («' + r.hang + '», «' + r.tt + '»)');
      assert.deepEqual(errs, [], 'truong-hoc-thuat EN: không lỗi JS');
      await ctx.close();
    }
    for (const w of [390, 1440]) {
      const { ctx, p, errs } = await mo('thiet-ke-nghien-cuu.html', { w });
      const r0 = await p.evaluate(() => { const t = document.querySelector('.rd-toc'); return { cao: t.getBoundingClientRect().height, tran: document.documentElement.scrollWidth > innerWidth }; });
      assert.ok(r0.cao <= 64, w + ' px: mục lục gọn một hàng (cao ' + r0.cao.toFixed(0) + ' px)');
      assert.ok(!r0.tran, w + ' px: không tràn ngang');
      await p.evaluate(() => scrollTo(0, 4000)); await p.waitForTimeout(200);
      const r1 = await p.evaluate(() => { const t = document.querySelector('.rd-toc').getBoundingClientRect(); return { top: t.top, bottom: t.bottom }; });
      assert.ok(r1.top >= 0 && r1.bottom <= 200, w + ' px: cuộn xuống thì mục lục vẫn dính ở đầu màn (top ' + r1.top.toFixed(0) + ')');
      await p.click('.rd-toc a[href="#phan-tich"]'); await p.waitForTimeout(900);
      const r2 = await p.evaluate(() => { const h = document.querySelector('#phan-tich .rd-h2').getBoundingClientRect(); const t = document.querySelector('.rd-toc').getBoundingClientRect(); return { h: h.top, toc: t.bottom, cur: document.querySelector('.rd-toc a[href="#phan-tich"]').getAttribute('aria-current') }; });
      assert.ok(r2.h >= r2.toc && r2.h < innerHeightGuess(w), w + ' px: bấm mục lục thì tiêu đề mục hiện ngay dưới mục lục (tiêu đề ' + r2.h.toFixed(0) + ', đáy mục lục ' + r2.toc.toFixed(0) + ')');
      assert.deepEqual(errs, [], 'thiet-ke-nghien-cuu: không lỗi JS');
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log('✓ can-chinh-kirkpatrick đạt');
})().catch(e => { console.error(e); process.exit(1); });
function innerHeightGuess(w) { return w > 500 ? 900 : 844; }
