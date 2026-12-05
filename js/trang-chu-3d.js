/* Trang chủ – hero 3D (đặc tả 021, PR 1, 04/12/2026).
   Một canvas nằm SAU ảnh trong .hp-stage; ảnh Lumina, thầy Tu Phan, Tèo Soi, tem và hộ chiếu giữ nguyên.
   - Địa cầu giao thương thay chỗ mặt trời trống đồng (.hp-sun): cùng tâm, cùng cỡ, quay chậm, tuyến từ Cần Thơ
     tới 7 thị trường Go Global, có chấm hàng chạy dọc tuyến.
   - Sa bàn «sông ra biển» thay chỗ bệ tròn (.hp-base): vườn, sông có ghe chở trái, cảng có container và cẩu, tàu.
   Máy quay trực giao theo điểm ảnh của sân khấu nên vật 3D khớp đúng chỗ hình cũ.
   Trang chủ chỉ nạp tệp này khi đủ điều kiện (≥ 1 024 px, có WebGL, không giảm chuyển động, không Tiết kiệm dữ liệu,
   không 2G/3G) và sau khi trang đã tải xong; xem đoạn nạp lười cuối index.html.
   Ngừng vẽ khi khuất màn hình hoặc tab ẩn. Đổi giao diện (Aqua / Đất sét, sáng / tối) hay đổi cỡ cửa sổ thì dựng lại. */
import * as THREE from 'three';
import DAT from './trang-chu-3d-dat.js';

const CAN_THO = [10.03, 105.78];
const THI_TRUONG = [[1.35, 103.82], [35.68, 139.69], [37.57, 126.98], [52.52, 13.4], [40.71, -74.0], [25.2, 55.27], [-1.29, 36.82]];   // 7 nước trung tâm của Go Global
const MAU_CONT = ['#E8762D', '#0E6A6F', '#FDA127', '#85CED1', '#D9534F'];
/* PR 2: bốn nơi bấm được trên cảnh, mỗi nơi một nhãn liên kết thật (VI/EN) */
const NOI = [
  { id: 'vuon', url: 'lab/ho-chieu-sau-rieng.html', vi: 'Vườn sầu riêng', en: 'Durian orchard', aVi: 'Vườn sầu riêng: mở game Hộ Chiếu Sầu Riêng', aEn: 'Durian orchard: open the Durian Passport game' },
  { id: 'ben', url: 'ben-phu-sa.html', vi: 'Bến Phù Sa', en: 'Phù Sa Wharf', aVi: 'Bến Phù Sa: mở game Bến Phù Sa, miễn phí', aEn: 'Phù Sa Wharf: open the free Bến Phù Sa game' },
  { id: 'cang', url: 'BizOn%20Game%203D.html', vi: 'Cảng Cái Mép', en: 'Cái Mép Port', aVi: 'Cảng Cái Mép: mở Bật Nghiệp 3D', aEn: 'Cái Mép Port: open Bật Nghiệp 3D' },
  { id: 'cau', url: 'global.html', vi: 'Go Global', en: 'Go Global', aVi: 'Go Global: mở game 7 thị trường', aEn: 'Go Global: open the 7-market game' }
];

export function khoiDong(stage) {
  if (!stage || stage.__bz3d) return stage && stage.__bz3d;
  const sunEl = stage.querySelector('.hp-sun'), baseEl = stage.querySelector('.hp-base');
  if (!sunEl || !baseEl) return null;
  const tt = window.__bzTrangChu3d = { khung: 0, dung: false, mau: {}, chon: null };
  const coChuot = matchMedia('(hover:hover) and (pointer:fine)').matches;
  let canh = null, thay = true, an = document.hidden, px = 0;

  function mauBien(ten, du) { const v = getComputedStyle(document.documentElement).getPropertyValue(ten).trim(); return new THREE.Color(v || du); }

  function dung() {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (W < 50 || H < 50) return null;
    const toi = document.documentElement.getAttribute('data-theme') === 'dark';
    const M = {
      teal: mauBien('--clay-teal', '#0E6A6F'), cam: mauBien('--clay-orange', '#E8762D'), song: mauBien('--clay-c1', '#85CED1'),
      cau: new THREE.Color(toi ? '#D8B46A' : '#F7DFA6'), dat: new THREE.Color(toi ? '#8E6A2C' : '#B8862F'),
      be: new THREE.Color(toi ? '#C99A5C' : '#E9C98F'), co: new THREE.Color(toi ? '#7FAF84' : '#BFE3B4')
    };
    tt.mau = { song: '#' + M.song.getHexString(), cau: '#' + M.cau.getHexString() };
    const clay = (c, r = .85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, side: THREE.DoubleSide });
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(W, H, false);
    const cv = renderer.domElement; cv.className = 'hp-3d'; cv.setAttribute('aria-hidden', 'true');
    stage.insertBefore(cv, stage.firstChild);
    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(0, W, 0, -H, -3000, 3000); cam.position.z = 1500;
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9dede, toi ? 1.1 : 1.7));
    const anhSang = new THREE.DirectionalLight(0xffffff, toi ? 1.1 : 1.5); anhSang.position.set(-300, 600, 800); scene.add(anhSang);
    const hop = el => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight });
    const sun = hop(sunEl), base = hop(baseEl);
    const huy = [];   // vật cần giải phóng khi dựng lại
    let den = 0; const DEN = new THREE.MeshBasicMaterial({ color: 0xFFC46B });   // PR 3: đèn chỉ thắp ở chế độ tối
    const thapDen = (cha, x, y, z, r) => { if (!toi) return; const d = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), DEN); d.position.set(x, y, z); cha.add(d); den++; return d; };

    /* ---- Địa cầu ---- */
    const R = sun.w / 2, cau = new THREE.Group(); cau.position.set(sun.x, -sun.y, 0); scene.add(cau);
    const v3 = (lat, lon, r = R) => { const p = (90 - lat) * Math.PI / 180, l = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(p) * Math.cos(l), r * Math.cos(p), r * Math.sin(p) * Math.sin(l)); };
    cau.add(new THREE.Mesh(new THREE.SphereGeometry(R * .985, 64, 48), clay(M.cau, .9)));
    const pts = []; for (let i = 0; i < DAT.length; i += 2) pts.push(v3(DAT[i] / 10, DAT[i + 1] / 10, R * 1.004));
    cau.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(pts), new THREE.PointsMaterial({ color: M.dat, size: Math.max(2, R / 70), sizeAttenuation: false })));
    const nha = new THREE.Mesh(new THREE.SphereGeometry(R * .035, 14, 10), clay(M.cam, .4)); nha.position.copy(v3(...CAN_THO, R * 1.01)); cau.add(nha);
    const tuyen = THI_TRUONG.map(([la, lo], i) => {
      const a = v3(...CAN_THO, R), b = v3(la, lo, R), m = a.clone().add(b).multiplyScalar(.5); m.setLength(R + a.distanceTo(b) * .32);
      const cu = new THREE.QuadraticBezierCurve3(a, m, b);
      cau.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(cu.getPoints(64)), new THREE.LineBasicMaterial({ color: M.teal, transparent: true, opacity: .8 })));
      const d = new THREE.Mesh(new THREE.SphereGeometry(R * .022, 10, 8), clay(M.teal, .4)); d.position.copy(v3(la, lo, R * 1.01)); cau.add(d);
      if (toi) { const p = v3(la, lo, R * 1.025); thapDen(cau, p.x, p.y, p.z, R * .018); }
      const hang = new THREE.Mesh(new THREE.SphereGeometry(R * .02, 8, 6), new THREE.MeshBasicMaterial({ color: M.cam })); cau.add(hang);
      return { cu, hang, t: i / THI_TRUONG.length };
    });
    cau.rotation.set(.3, Math.PI - .2, 0);

    /* ---- Sa bàn ---- */
    const BR = base.w / 2, nghieng = -Math.acos(Math.min(.98, base.h / base.w * 1.6));
    const ban = new THREE.Group(); ban.position.set(base.x, -(base.y + base.h * .08), 0); ban.rotation.x = nghieng; scene.add(ban);
    const day = BR * .09, mat = new THREE.Mesh(new THREE.CylinderGeometry(BR, BR * .97, day, 72), clay(M.be));
    mat.rotation.x = Math.PI / 2; mat.position.z = -day / 2; ban.add(mat);
    const co = new THREE.Mesh(new THREE.CircleGeometry(BR * .96, 72), clay(M.co)); co.position.z = .5; ban.add(co);
    const S = BR / 7;
    const song = new THREE.CatmullRomCurve3([[-6.6, -1.2], [-4, 1.4], [-1.5, .4], [1.2, 2.2], [3.6, 1.1], [6.6, 2]].map(([x, y]) => new THREE.Vector3(x * S, y * S, 1)));
    const sp = song.getSpacedPoints(140), pos = [], idx = [];
    sp.forEach((p, i) => { const t = song.getTangentAt(i / 140), n = new THREE.Vector3(-t.y, t.x, 0).multiplyScalar(S * (.45 + .3 * i / 140)); pos.push(p.x + n.x, p.y + n.y, 1.2, p.x - n.x, p.y - n.y, 1.2); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setIndex(idx); sg.computeVertexNormals();
    ban.add(new THREE.Mesh(sg, clay(M.song, .35)));
    const vuon = new THREE.Group(); ban.add(vuon);
    [[-5.4, -1.4], [-4.5, -2.6], [-3.3, -3.5], [-6.1, -0.2], [-2.2, -4.4], [-5.6, 2.6], [-3.6, 3.4], [1.4, 4.6], [-1.2, 4.4]].forEach(([x, y], i) => {
      const g = new THREE.Group(), th = new THREE.Mesh(new THREE.CylinderGeometry(.06 * S, .08 * S, .35 * S), clay('#8A5A3B'));
      th.rotation.x = Math.PI / 2; th.position.z = .17 * S;
      const tn = new THREE.Mesh(new THREE.SphereGeometry(.3 * S, 10, 8), clay('#4E9A5B')); tn.position.z = .5 * S;
      g.add(th, tn); g.position.set(x * S, y * S, 1); g.scale.setScalar(.8 + (i % 3) * .2); (i < 5 ? vuon : ban).add(g);
    });
    const benG = new THREE.Group(); benG.position.set(-2.9 * S, -0.3 * S, 1); ban.add(benG);
    const san = new THREE.Mesh(new THREE.BoxGeometry(.9 * S, 1.1 * S, .14 * S), clay('#B07A4E')); san.position.z = .2 * S; benG.add(san);
    [[-.38, -.48], [.38, -.48], [-.38, .48], [.38, .48]].forEach(([x, y]) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.05 * S, .05 * S, .4 * S), clay('#7A5236')); c.rotation.x = Math.PI / 2; c.position.set(x * S, y * S, .12 * S); benG.add(c); });
    const ma = new THREE.Mesh(new THREE.BoxGeometry(.5 * S, .5 * S, .06 * S), clay(M.cam)); ma.position.set(0, -.1 * S, .55 * S); ma.rotation.x = Math.PI / 2; benG.add(ma);   // bảng tên bến
    const cang = new THREE.Group(); cang.position.set(5.1 * S, 0.9 * S, 1); ban.add(cang);
    const ke = new THREE.Mesh(new THREE.BoxGeometry(2.4 * S, 1.2 * S, .25 * S), clay('#D7E3E3')); ke.position.z = .12 * S; cang.add(ke);
    for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.5 * S, .24 * S, .24 * S), clay(MAU_CONT[i % 5])); c.position.set((-.8 + (i % 4) * .52) * S, (-.25 + Math.floor(i / 4) % 2 * .3) * S, (.37 + (i > 7 ? .25 : 0)) * S); cang.add(c); }
    const cot = new THREE.Mesh(new THREE.BoxGeometry(.12 * S, .12 * S, 1.6 * S), clay('#E8762D')); cot.position.set(1 * S, .4 * S, .9 * S); cang.add(cot);
    const tay = new THREE.Mesh(new THREE.BoxGeometry(1.4 * S, .1 * S, .1 * S), clay('#E8762D')); tay.position.set(.5 * S, .4 * S, 1.65 * S); cang.add(tay);
    const moc = new THREE.Group(); moc.position.set(-.55 * S, 0, 0); tay.add(moc);   // PR 3: container treo dưới đầu tay cẩu, nâng lên hạ xuống
    const dayCau = new THREE.Mesh(new THREE.BoxGeometry(.02 * S, .02 * S, 1), clay("#333333")); moc.add(dayCau);
    const hangMoc = new THREE.Mesh(new THREE.BoxGeometry(.5 * S, .24 * S, .24 * S), clay(MAU_CONT[2])); moc.add(hangMoc);
    thapDen(cot, 0, 0, .85 * S, .09 * S); thapDen(ke, -1 * S, -.5 * S, .2 * S, .07 * S); thapDen(ke, 1 * S, -.5 * S, .2 * S, .07 * S);
    const ghe = Array.from({ length: 4 }, (_, i) => {
      const b = new THREE.Group(), h = new THREE.Mesh(new THREE.BoxGeometry(.6 * S, .22 * S, .14 * S), clay('#8A5A3B'));
      const q = new THREE.Mesh(new THREE.SphereGeometry(.1 * S, 8, 6), clay('#9BC53D')); q.position.z = .14 * S;
      const q2 = q.clone(); q2.position.x = .14 * S; b.add(h, q, q2); thapDen(b, -.24 * S, 0, .2 * S, .05 * S); ban.add(b); return { b, t: i / 4 };
    });
    const tau = new THREE.Group(), than = new THREE.Mesh(new THREE.BoxGeometry(2 * S, .55 * S, .35 * S), clay('#0F2E30')); than.position.z = .2 * S; tau.add(than);
    for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.3 * S, .3 * S, .22 * S), clay(MAU_CONT[i])); c.position.set((-.6 + i * .3) * S, 0, .48 * S); tau.add(c); }
    ban.add(tau); thapDen(tau, .8 * S, 0, .5 * S, .06 * S);
    const duongTau = new THREE.CatmullRomCurve3([[4.0, -1.1], [5.4, -2.4], [5.1, -3.9], [3.9, -5.1]].map(([x, y]) => new THREE.Vector3(x * S, y * S, 1)));   // từ cảng ra mép sa bàn
    if (toi) { const pl = new THREE.PointLight(0xFFB347, 1.2, BR * 1.2, 1.4); pl.position.set(5.1 * S, 1 * S, 1.6 * S); ban.add(pl); }
    const lap = new THREE.Points(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 50 }, () => new THREE.Vector3())), new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false }));
    ban.add(lap); const ls = Array.from({ length: 50 }, (_, i) => [i / 50, ((i * 37) % 50) / 50 - .5]);

    const neo = (cha, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); cha.add(o); return o; };
    const neoCau = new THREE.Object3D(); neoCau.position.set(sun.x, -(sun.y - R * 1.02), 0); scene.add(neoCau);
    const noi = {
      vuon: { g: vuon, neo: neo(vuon, -4.4 * S, -2.6 * S, 1.2 * S), z0: 0 },
      ben: { g: benG, neo: neo(benG, 0, 0, 1.3 * S), z0: benG.position.z },
      cang: { g: cang, neo: neo(cang, .4 * S, .4 * S, 2.3 * S), z0: cang.position.z },
      cau: { g: cau, neo: neoCau }
    };
    let chon = null;
    const tia = new THREE.Raycaster(), ndc = new THREE.Vector2(), tam = new THREE.Vector3();
    function nhinTai(x, y) {   // x, y theo điểm ảnh của sân khấu
      ndc.set(x / W * 2 - 1, -(y / H) * 2 + 1); tia.setFromCamera(ndc, cam);
      let gan = null, kc = Infinity;
      for (const id in noi) {   // kiểm trúng theo chỗ gốc (chưa nhô lên), để con trỏ không trượt khỏi nơi vừa nhô
        const n = noi[id], z = n.g.position.z, sc = n.g.scale.x;
        if (id === 'cau') n.g.scale.setScalar(1); else n.g.position.z = n.z0;
        n.g.updateMatrixWorld(true);
        const h = tia.intersectObject(n.g, true)[0]; if (h && h.distance < kc) { kc = h.distance; gan = id; }
        if (id === 'cau') n.g.scale.setScalar(sc); else n.g.position.z = z;
        n.g.updateMatrixWorld(true);
      }
      return gan;
    }
    const viTri = id => { noi[id].neo.getWorldPosition(tam); return { x: tam.x, y: -tam.y }; };
    const hop3 = new THREE.Box3();
    function diemThu(id, mo) {   // tìm một điểm trên mô hình không bị ảnh hay nhãn che (để test rê chuột); mo(x, y) → phần tử ở đó
      hop3.setFromObject(noi[id].g); const c = [];
      for (const x of [hop3.min.x, hop3.max.x]) for (const y of [hop3.min.y, hop3.max.y]) for (const z of [hop3.min.z, hop3.max.z]) c.push(new THREE.Vector3(x, y, z));
      const xs = c.map(v => v.x), ys = c.map(v => -v.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) {
        const x = x0 + (x1 - x0) * i / 12, y = y0 + (y1 - y0) * j / 12, e = mo(x, y);
        if (e && e.tagName !== 'IMG' && !(e.closest && e.closest('a')) && nhinTai(x, y) === id) return { x, y };
      }
      return null;
    }

    function ve(t, dt) {
      for (const id in noi) {
        const n = noi[id], len = chon === id ? 1 : 0;
        if (id === 'cau') { const s = cau.scale.x + ((1 + len * .04) - cau.scale.x) * .15; cau.scale.setScalar(s); }
        else n.g.position.z += ((n.z0 + len * .35 * S) - n.g.position.z) * .15;
      }
      cau.rotation.y += dt * .12;
      tuyen.forEach(o => { o.t = (o.t + dt * .3) % 1; o.hang.position.copy(o.cu.getPointAt(o.t)); });
      ghe.forEach(o => { o.t = (o.t + dt * .03) % 1; const p = song.getPointAt(o.t), g = song.getTangentAt(o.t); o.b.position.set(p.x, p.y, 1.5 + Math.sin(t * 3 + o.t * 30) * .6); o.b.rotation.z = Math.atan2(g.y, g.x); });
      const u = (1 - Math.cos(t * Math.PI / 12)) / 2, uu = Math.min(.999, Math.max(.001, u)), di = Math.sin(t * Math.PI / 12) >= 0;   // 24 giây một vòng ra khơi rồi về
      const pt = duongTau.getPointAt(uu), tg = duongTau.getTangentAt(uu); tau.position.set(pt.x, pt.y, 1); tau.rotation.z = Math.atan2(tg.y, tg.x) + (di ? 0 : Math.PI);
      tay.rotation.z = Math.sin(t * .6) * .5;
      const nang = (Math.sin(t * .9) + 1) / 2; moc.position.z = -(.25 + nang * .9) * S; dayCau.scale.z = (.25 + nang * .9) * S; dayCau.position.z = (.25 + nang * .9) * S / 2;
      cau.position.x = sun.x + lechCau;
      const a = lap.geometry.attributes.position; ls.forEach((l, i) => { l[0] = (l[0] + dt * .05) % 1; const p = song.getPointAt(l[0]); a.setXYZ(i, p.x + l[1] * S * .6, p.y + l[1] * S * .3, 2); }); a.needsUpdate = true;
      ban.rotation.z += ((px * .12) - ban.rotation.z) * .04;
      renderer.render(scene, cam);
    }
    let lechCau = 0;
    const trangThai = () => { const w = new THREE.Vector3(); hangMoc.getWorldPosition(w); const tl = tau.position; return { moc: -w.y, tau: [tl.x, tl.y], tauR: Math.hypot(tl.x, tl.y) / BR }; };
    return {
      den, trangThai, lechCau: v => { lechCau = v; },
      cv, ve, nhinTai, viTri, diemThu, chon: id => { chon = id; },
      huy() { renderer.setAnimationLoop(null); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); renderer.dispose(); cv.remove(); }
    };
  }

  let last = performance.now();
  function vong() {
    const now = performance.now(), dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
    if (!canh || !thay || an) return;
    chieuSau(now / 1000); canh.ve(now / 1000, dt); viTriNhan(); tt.khung++;
    if (tt.khung === 1) stage.classList.add('co-3d');
  }
  let raf = 0;
  function chay() { if (raf) return; const f = () => { raf = requestAnimationFrame(f); vong(); }; raf = requestAnimationFrame(f); }
  function dungLai() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function dungLaiCanh() {
    const cu = canh; canh = null; if (cu) cu.huy();
    if (!window.matchMedia('(min-width:1024px)').matches) { stage.classList.remove('co-3d'); return; }
    canh = dung(); if (!canh) stage.classList.remove('co-3d'); else { canh.chon(tt.chon || null); tt.den = canh.den; }
  }

  canh = dung(); if (!canh) return null;

  /* PR 2: nhãn liên kết thật cho bốn nơi; rê chuột hoặc Tab tới thì nơi đó nhô lên và nhãn sáng lên; bấm vào mô hình thì mở game */
  const lop = document.createElement('nav'); lop.className = 'hp-3d-nhan';
  lop.setAttribute('aria-label', 'Vào game từ sa bàn'); lop.setAttribute('data-en-aria', 'Enter a game from the diorama');
  const nhan = {};
  NOI.forEach(n => {
    const a = document.createElement('a'); a.href = n.url; a.dataset.noi = n.id; a.textContent = n.vi;
    a.setAttribute('data-en', n.en); a.setAttribute('aria-label', n.aVi); a.setAttribute('data-en-aria', n.aEn);
    a.addEventListener('focus', () => datChon(n.id, false)); a.addEventListener('blur', () => datChon(null, false));
    lop.appendChild(a); nhan[n.id] = a;
  });
  stage.appendChild(lop); if (window.clayRefreshLang) window.clayRefreshLang();
  let chonId = null;
  function datChon(id, chuot) {
    chonId = id; tt.chon = id; if (canh) canh.chon(id);
    for (const k in nhan) nhan[k].classList.toggle('sang', k === id);
    stage.style.cursor = id && chuot ? 'pointer' : '';
  }
  tt.diem = id => { const r = stage.getBoundingClientRect(), d = canh.diemThu(id, (x, y) => document.elementFromPoint(r.left + x, r.top + y)); return d && { x: r.left + d.x, y: r.top + d.y }; };
  function viTriNhan() { if (!canh) return; for (const k in nhan) { const v = canh.viTri(k); nhan[k].style.transform = 'translate(' + Math.round(v.x) + 'px,' + Math.round(v.y) + 'px) translate(-50%,-100%)'; } }
  if (coChuot) {
    stage.addEventListener('pointermove', e => {
      if (!canh) return;
      if (doTeo(e.clientX, e.clientY) || e.target.tagName === 'IMG') return datChon(null, true);
      if (e.target.closest && e.target.closest('.hp-3d-nhan')) return datChon(e.target.dataset.noi || null, false);
      const r = stage.getBoundingClientRect(); datChon(canh.nhinTai(e.clientX - r.left, e.clientY - r.top), true);
    });
    stage.addEventListener('pointerleave', () => { trongTeo = false; datChon(null, true); });
    stage.addEventListener('click', e => {
      if (!chonId || e.target.tagName === 'IMG' || (e.target.closest && e.target.closest('a, .bz-tranh-dong'))) return;
      const n = NOI.find(x => x.id === chonId); if (n) location.href = n.url;
    });
  }
  let py = 0;
  if (coChuot) addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  /* PR 3: chiều sâu theo chuột (nhân vật gần dịch nhiều, tem và hộ chiếu ở xa dịch ít, địa cầu xa nhất ≤ 4 px);
     Lumina và thầy Tu Phan đung đưa rất nhẹ (cố vấn không nhún nhảy); rê chuột vào Tèo Soi thì Tèo vỗ cánh một nhịp. */
  const lopAnh = () => [...stage.querySelectorAll(':scope > img, :scope > .bz-tranh-dong')];
  const sau = el => /anh-tu|huong-ao-dai|teo/.test(el.getAttribute('src') || '') || el.classList.contains('bz-tranh-dong') ? 12 : 6;
  const coVan = el => /anh-tu|huong-ao-dai/.test(el.getAttribute('src') || '');
  let dx = 0, dy = 0; tt.lech = { cau: 0 }; tt.vo = 0;
  function chieuSau(t) {
    if (!coChuot) return;
    dx += (px - dx) * .08; dy += (py - dy) * .08;
    lopAnh().forEach((el, i) => {
      const k = sau(el); el.style.translate = (dx * k).toFixed(2) + 'px ' + (dy * k * .5).toFixed(2) + 'px';
      if (coVan(el)) { el.style.transformOrigin = '50% 100%'; el.style.rotate = (Math.sin(t * .5 + i * 1.7) * .8).toFixed(3) + 'deg'; }
    });
    tt.lech.cau = dx * 4; if (canh) canh.lechCau(tt.lech.cau);
  }
  function voCanh(el) {
    if (!el || el.__dangVo || !el.animate) return; el.__dangVo = true; tt.vo++;
    const a = el.animate([{ scale: '1 1' }, { scale: '1.06 .94' }, { scale: '.96 1.05' }, { scale: '1.03 .98' }, { scale: '1 1' }], { duration: 650, easing: 'ease-out' });
    a.onfinish = a.oncancel = () => { el.__dangVo = false; };
  }
  /* Khung tranh động của Tèo không nhận chuột (pointer-events: none), nên dò theo vị trí: con trỏ vừa vào khung Tèo thì vỗ cánh */
  const teo = () => { const sp = stage.querySelector(':scope > .bz-tranh-dong'); return sp && sp.offsetWidth ? sp : stage.querySelector(':scope > img[data-tranh-dong]'); };
  let trongTeo = false;
  function doTeo(x, y) {
    const el = teo(); if (!el) return false;
    const r = el.getBoundingClientRect(), vao = x >= r.left + r.width * .15 && x <= r.right - r.width * .15 && y >= r.top + r.height * .1 && y <= r.bottom - r.height * .05;
    if (vao && !trongTeo) voCanh(el); trongTeo = vao; return vao;
  }
  tt.dong = () => canh.trangThai();
  tt.den = canh.den;
  new IntersectionObserver(es => { thay = es[0].isIntersecting; tt.dung = !thay; }, { rootMargin: '80px' }).observe(stage);
  document.addEventListener('visibilitychange', () => { an = document.hidden; tt.dung = an; last = performance.now(); });
  let hen = 0; addEventListener('resize', () => { clearTimeout(hen); hen = setTimeout(dungLaiCanh, 250); });
  new MutationObserver(dungLaiCanh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-bang-mau'] });
  chay();
  return stage.__bz3d = { dung: dungLai, tiep: chay, dungLai: dungLaiCanh };
}
