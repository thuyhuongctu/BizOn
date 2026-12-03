/* BizOn – Tranh động cho các cảnh three.js kiểu cũ (biến toàn cục THREE, không module). © 2026 Đỗ Thùy Hương & Phan Anh Tú.
 * Đặc tả specs/018-doi-c-suite-di-cung (02/12/2026). Năm vai đội đi, đứng bằng ĐÚNG bộ tờ sprite «-v2» của Bến BizOn
 * (assets/character/tranh-dong/<vai>-<động tác>-v2.webp + .json); luật chọn tờ và nhịp bước theo js/ben-bizon-tranh-dong.js
 * và skill .claude/skills/nhan-vat-di-chuyen. Không vẽ tờ mới, không dùng mô hình có xương, không gọi mạng ngoài trang.
 *
 *   • Tấm tranh dựng đứng, luôn quay mặt về máy quay. Hướng nhân vật (huong, rad; 0 = nhìn về +z) so với hướng về máy quay
 *     quyết định tờ: quay lưng → «di-sau», nghiêng → «di-ngang» (đi sang trái thì lật gương), nhìn về máy quay → «di-truoc».
 *   • Đang đi: 24 khung/giây nhân theo tốc độ / 1,15 (kẹp 0,6–1,7), tốc độ chuẩn 1,15 đơn vị/giây × hệ số cảnh.
 *   • Đứng: nhinMay(true) thì thở bằng tờ «dung» (phát qua lại); không thì giữ khung chân khép nhất của tờ theo hướng (đứng quay lưng…).
 *   • Ảnh gốc tĩnh (assets/character/solid/<vai>.webp) hiện trước; tờ sprite tải xong thì thay; tải hỏng thì giữ ảnh tĩnh.
 *   • Giảm chuyển động: khung đầu, không thở, diToi() đặt thẳng tới đích.
 * Dùng: <script src="js/tranh-dong-co-dien.js"></script>, rồi BizOnTranhDong.tao(THREE, 'cfo', { heSo: 3.6, goc: '../' })   (goc: đường dẫn tới gốc trang web) →
 *   { root, dat(x, z, huong), diToi(x, z, xong), quay(huong), nhinMay(b), sang(b), capNhat(dt, camera), thongSo(), huy() } */
(function (root) {
  'use strict';
  var THU_MUC = 'assets/character/tranh-dong/';
  var VAI = ['ceo', 'cfo', 'cmo', 'coo', 'sec'];
  var CAO_TRANH = { ceo: 1.2, cfo: 1.12, cmo: 1.2, coo: 1.12, sec: 1.1 };   // như CAO_TRANH của Bến BizOn
  var TEN = {
    ceo: { vi: 'CEO Minh Long', en: 'CEO Minh Long' }, cfo: { vi: 'CFO Thu Hà', en: 'CFO Thu Hà' },
    cmo: { vi: 'CMO Mạnh Chi', en: 'CMO Mạnh Chi' }, coo: { vi: 'COO Bảo Ngọc', en: 'COO Bảo Ngọc' },
    sec: { vi: 'Thư ký Gia Hân', en: 'Secretary Gia Hân' }
  };
  var TOC_DI = 1.15, NGUONG_SAU = 0.27, NGUONG_TRUOC = 0.73;
  function gocGan(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }

  // ---------- hàm thuần (test trong Node: require('js/tranh-dong-co-dien.js').core) ----------
  var core = {
    VAI: VAI, CAO_TRANH: CAO_TRANH, TEN: TEN, TOC_DI: TOC_DI,
    tep: function (id, t, goc) { return (goc || '') + THU_MUC + id + '-' + t + '-v2'; },
    anhTinh: function (id, goc) { return (goc || '') + 'assets/character/solid/' + id + '.webp'; },
    /* huong: hướng nhân vật nhìn; veMay: hướng từ nhân vật về máy quay. lech = 0 khi quay lưng, ±π khi nhìn về máy quay. */
    chonTo: function (huong, veMay) {
      var lech = gocGan(huong - (veMay + Math.PI)), a = Math.abs(lech);
      var t = a < Math.PI * NGUONG_SAU ? 'di-sau' : a > Math.PI * NGUONG_TRUOC ? 'di-truoc' : 'di-ngang';
      return { to: t, lat: t === 'di-ngang' ? (lech < 0 ? 1 : -1) : 1 };
    },
    nhip: function (toc, tocChuan) { return Math.max(0.6, Math.min(1.7, toc / (tocChuan || TOC_DI))); },
    khungCua: function (j, k) { var K = j.khung; if (!j.quaLai || K < 3) return ((k % K) + K) % K; var m = k % (2 * K - 2); return m < K ? m : 2 * K - 2 - m; },
    caoCanh: function (id, heSo) { return (CAO_TRANH[id] || 1.15) * 1.05 * (heSo || 1); },
    /* Dáng đứng trên tờ đi: khung có hai bàn chân khép nhất (doRong[k] = bề ngang vùng chân của khung k, px). Khung đầu của
       tờ đi thường đang sải bước, đứng yên bằng khung ấy trông như đi dở (Bàn họp 3D, 03/12/2026). */
    khungChanKhep: function (doRong) {
      var k = 0; for (var i = 1; i < (doRong || []).length; i++) if (doRong[i] < doRong[k]) k = i; return k;
    }
  };

  // Đo bề ngang vùng chân (12 % dưới cùng của phần có hình) ở mỗi khung của một tờ sprite. Lỗi (ảnh chưa giải mã…) thì trả [].
  function doChan(img, j) {
    try {
      var cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
      var c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0);
      var out = [], W = j.rong, H = j.cao;
      for (var k = 0; k < j.khung; k++) {
        var d = c.getImageData((k % j.cot) * W, Math.floor(k / j.cot) * H, W, H).data, day = -1;
        for (var y = H - 1; y >= 0 && day < 0; y--) for (var x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 100) { day = y; break; }
        var tr = W, ph = -1, tren = Math.max(0, day - Math.round(H * 0.12));
        for (var y2 = tren; y2 <= day; y2++) for (var x2 = 0; x2 < W; x2 += 2) if (d[(y2 * W + x2) * 4 + 3] > 100) { if (x2 < tr) tr = x2; if (x2 > ph) ph = x2; }
        out.push(day < 0 ? W : ph - tr);
      }
      return out;
    } catch (e) { return []; }
  }

  function tao(THREE, id, opts) {
    opts = opts || {};
    var goc = opts.goc || '', heSo = opts.heSo || 1, cao = core.caoCanh(id, heSo), tocDi = TOC_DI * heSo;
    var giam = opts.giam != null ? !!opts.giam : !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var g = new THREE.Group(); g.name = 'tranh-dong-' + id;
    var vl = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, toneMapped: false, depthWrite: true });
    var tam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), vl); tam.visible = false; tam.renderOrder = 2; g.add(tam);
    var bong = new THREE.Mesh(new THREE.CircleGeometry(0.2 * heSo, 20), new THREE.MeshBasicMaterial({ color: 0x2a2010, transparent: true, opacity: 0.22, depthWrite: false }));
    bong.rotation.x = -Math.PI / 2; bong.position.y = 0.02 * heSo; bong.scale.y = 0.6; g.add(bong);
    var nap = new THREE.TextureLoader(), to = {}, dangNap = {}, tinh = null, coSprite = false, hong = false;
    var huong = 0, dich = null, xongCb = null, nhin = false, toHien = 'di-sau', lat = 1, dem = 0, khung = 0, dangDi = false, toc = 0;

    function datKich(r) { tam.scale.set(cao * r, cao, 1); tam.position.y = cao / 2; }
    // ảnh tĩnh trước
    nap.load(opts.anh || core.anhTinh(id, goc), function (tx) {
      if (coSprite) { tx.dispose(); return; }
      tx.colorSpace = THREE.SRGBColorSpace; tinh = tx; vl.map = tx; vl.needsUpdate = true;
      datKich(tx.image && tx.image.width ? tx.image.width / tx.image.height : 0.5); tam.visible = true;
    }, undefined, function () {});
    function napTo(t) {
      if (dangNap[t]) return dangNap[t];
      if (typeof fetch !== 'function') return (dangNap[t] = Promise.reject(new Error('khong co fetch')));
      dangNap[t] = fetch(core.tep(id, t, goc) + '.json').then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
        .then(function (j) { return new Promise(function (ok, loi) {
          nap.load(core.tep(id, t, goc) + '.webp', function (tx) {
            tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping;
            to[t] = { t: tx, j: j, dung: t.indexOf('di-') === 0 ? core.khungChanKhep(doChan(tx.image, j)) : 0 }; ok();
          }, undefined, loi);
        }); });
      return dangNap[t];
    }
    var dau = opts.nhinMay ? ['dung', 'di-sau'] : ['di-sau', 'dung'];
    nhin = !!opts.nhinMay;
    Promise.all(dau.map(napTo)).then(function () { coSprite = true; if (tinh) { tinh.dispose(); tinh = null; } ve(toHien, lat, 0); tam.visible = true; })
      .catch(function () { hong = true; });

    function ve(t, l, k) {
      var s = to[t]; if (!s) return;
      var j = s.j, n = core.khungCua(j, k), cot = n % j.cot, hang = Math.floor(n / j.cot);
      if (vl.map !== s.t) { vl.map = s.t; vl.needsUpdate = true; datKich(j.rong / j.cao); }
      s.t.repeat.set(l / j.cot, 1 / j.hang); s.t.offset.set((l > 0 ? cot : cot + 1) / j.cot, 1 - (hang + 1) / j.hang);
      toHien = t; lat = l; khung = n;
    }
    function coSan(t) { if (to[t]) return t; napTo(t).catch(function () {}); return to['di-sau'] ? 'di-sau' : to.dung ? 'dung' : null; }

    var api = {
      root: g, id: id, cao: cao,
      get sanSang() { return coSprite; }, get hong() { return hong; }, get dangDi() { return dangDi; },
      dat: function (x, z, h) { g.position.set(x, 0, z); if (h != null) huong = h; dich = null; dangDi = false; return api; },
      quay: function (h) { huong = h; return api; },
      nhinMay: function (b) { nhin = !!b; return api; },
      diToi: function (x, z, xong) {
        xongCb = xong || null;
        if (giam) { g.position.set(x, 0, z); dich = null; dangDi = false; if (xongCb) { var c = xongCb; xongCb = null; c(); } return api; }
        dich = { x: x, z: z }; dangDi = true; return api;   // đang đi ngay từ lúc nhận lệnh, không đợi khung hình kế
      },
      sang: function (on) { vl.color.setHex(on ? 0xFFFFFF : 0x8E8A84); vl.needsUpdate = true; return api; },
      /* dt: giây; camera: máy quay three.js. Trả true khi còn chuyển động (cần vẽ tiếp). */
      capNhat: function (dt, camera) {
        dt = Math.min(dt || 0, 0.1);
        var cp = camera.position, veMay = Math.atan2(cp.x - g.position.x, cp.z - g.position.z);
        tam.rotation.y = veMay;
        if (dich) {
          var dx = dich.x - g.position.x, dz = dich.z - g.position.z, d = Math.hypot(dx, dz), buoc = tocDi * dt;
          if (d <= buoc || d < 1e-4) {
            g.position.x = dich.x; g.position.z = dich.z; dich = null; dangDi = false; toc = 0;
            if (xongCb) { var c = xongCb; xongCb = null; c(); }
          } else { huong = Math.atan2(dx, dz); g.position.x += dx / d * buoc; g.position.z += dz / d * buoc; dangDi = true; toc = tocDi; }
        } else { dangDi = false; toc = 0; }
        if (!coSprite) return dangDi;
        var c2 = core.chonTo(huong, veMay), t = c2.to, l = c2.lat;
        if (dangDi) {
          var tt = coSan(t); if (tt !== t) l = 1; t = tt || toHien;
          if (t !== toHien) dem = toHien.indexOf('di-') === 0 && to[t] ? dem % to[t].j.khung : 0;
          if (!giam) dem += dt * to[t].j.fps * core.nhip(toc, tocDi);
        } else if (nhin && to.dung) {
          if (toHien !== 'dung') dem = 0; else if (!giam) dem += dt * to.dung.j.fps;
          t = 'dung'; l = 1; if (giam) dem = 0;
        } else {
          var t3 = coSan(t); if (t3 !== t) l = 1; t = t3 || toHien; dem = (to[t] && to[t].dung) || 0;   // đứng: khung chân khép của tờ theo hướng (vd đứng quay lưng)
        }
        ve(t, l, Math.floor(dem));
        return dangDi || (nhin && !giam);
      },
      thongSo: function () { return { id: id, to: toHien, lat: lat, khung: khung, dangDi: dangDi, sprite: coSprite, hong: hong, x: g.position.x, z: g.position.z, mau: vl.color.getHex(), cao: cao, anh: vl.map ? (vl.map === tinh ? 'tinh' : 'sprite') : null, hien: tam.visible, bong: !!bong.parent }; },
      huy: function () { Object.keys(to).forEach(function (k) { to[k].t.dispose(); }); if (tinh) tinh.dispose(); vl.dispose(); tam.geometry.dispose(); bong.geometry.dispose(); bong.material.dispose(); }
    };
    return api;
  }

  if (typeof module === 'object' && module.exports) { module.exports = { core: core }; return; }
  root.BizOnTranhDong = { core: core, tao: tao, VAI: VAI, TEN: TEN };
})(typeof self !== 'undefined' ? self : this);
