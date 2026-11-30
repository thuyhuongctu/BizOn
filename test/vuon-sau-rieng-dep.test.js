/* Hộ Chiếu Sầu Riêng 3D – vườn sầu riêng đất sét (30/11/2026).
 * Cây sầu riêng dựng chung một hàm (durianGrove) cho cây trên đảo và đồi vườn bậc thang PUC:
 *   tán nhiều cụm bo tròn, vật liệu mịn (không chia mặt), mặt dưới lá màu đồng, trái gai treo dưới tán, ụ đất ở đồi vườn;
 *   thềm đồi có mép cỏ bo tròn, ống tưới nhỏ giọt, bụi cỏ, sọt trái mới hái.
 * Phần tĩnh: template có durianGrove, đồi vườn gọi durianGrove; bundle khớp nguồn.
 * Phần trình duyệt (BIZON_URL): đồi vườn có 33 cây (9 + 11 + 13), tán dùng vật liệu mịn, có trái và mặt dưới lá,
 * cây trên đảo không có ụ đất; không lỗi JS. */
'use strict';
const path = require('path');
const fs = require('fs');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium;
try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
let fails = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails++; };
const lines = fs.readFileSync(path.join(__dirname, '..', 'lab/ho-chieu-sau-rieng-3d.html'), 'utf8').split('\n');
const tpl = JSON.parse(lines[lines.findIndex(l => l.trim() === '<script type="__bundler/template">') + 1]);

check(/durianGrove\(pts, o\)/.test(tpl) && /this\.orchardGrove = this\.durianGrove\(grove/.test(tpl), 'template: một hàm dựng cây sầu riêng dùng chung cho đảo và đồi vườn PUC');
check(!/IcosahedronGeometry\(1\.1 \* k, 1\)/.test(tpl), 'đồi vườn không còn cây «quả cầu cắm que» kiểu cũ');
check(/TorusGeometry\(r - 0\.05, 0\.22/.test(tpl) && /TorusGeometry\(r - 1\.25, 0\.03/.test(tpl), 'thềm đồi có mép cỏ bo tròn và ống tưới nhỏ giọt');

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 } });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '/lab/ho-chieu-sau-rieng-3d.html?test=1', { waitUntil: 'load', timeout: 120000 });
    const ready = await p.waitForFunction(() => window.__hsr3d && window.__hsr3d.state.ready && window.__hsr3d.scene, null, { timeout: 120000 }).then(() => true, () => false);
    check(ready, 'bản 3D sẵn sàng');
    if (ready) {
      const r = await p.evaluate(() => {
        const h = window.__hsr3d, g = h.orchardGrove; if (!g) return null;
        const ims = []; h.scene.traverse(o => { if (o.isInstancedMesh) ims.push(o); });
        const grovesOnIsland = ims.filter(m => m.geometry === h.grovGeo.trunk && m !== g.trunk);
        return {
          n: g.n, smooth: g.leaves.every(m => !m.material.flatShading), fruit: g.fruit.count, under: !!g.under, mound: !!g.mound,
          island: grovesOnIsland.length === 1 ? grovesOnIsland[0].count : -1,
          islandMound: ims.some(m => m.geometry === h.grovGeo.mound && m !== g.mound)
        };
      });
      check(!!r, 'có đồi vườn dựng bằng durianGrove (window.__hsr3d.orchardGrove)');
      if (r) {
        check(r.n === 33, 'đồi vườn bậc thang có 33 cây trên 3 thềm (9 + 11 + 13): ' + r.n);
        check(r.smooth, 'tán cây dùng vật liệu mịn (chất đất sét), không chia mặt');
        check(r.fruit >= r.n * 3 && r.under, 'mỗi cây có ít nhất 3 trái treo dưới tán và mặt dưới lá màu đồng');
        check(r.mound && !r.islandMound, 'cây đồi vườn đứng trên ụ đất; cây trên đảo không có ụ');
        check(r.island > 50, 'cây trên đảo dùng cùng mẫu cây sầu riêng (' + r.island + ' cây)');
      }
    }
    check(errs.length === 0, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
    await ctx.close();
  } finally { await browser.close(); }
  console.log(fails ? '\n' + fails + ' kiểm tra hỏng' : '\nvuon-sau-rieng-dep: ok');
  process.exit(fails ? 1 : 0);
})();
