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

export function khoiDong(stage) {
  if (!stage || stage.__bz3d) return stage && stage.__bz3d;
  const sunEl = stage.querySelector('.hp-sun'), baseEl = stage.querySelector('.hp-base');
  if (!sunEl || !baseEl) return null;
  const tt = window.__bzTrangChu3d = { khung: 0, dung: false, mau: {} };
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
    const den = new THREE.DirectionalLight(0xffffff, toi ? 1.1 : 1.5); den.position.set(-300, 600, 800); scene.add(den);
    const hop = el => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight });
    const sun = hop(sunEl), base = hop(baseEl);
    const huy = [];   // vật cần giải phóng khi dựng lại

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
    [[-5.6, 2.6], [-4.8, 3.6], [-3.6, 3.2], [-6, 1.2], [-2.6, 4.2], [-5.2, -2.4], [-4.1, -3.2], [5.4, -2.6], [4.4, -3.6]].forEach(([x, y], i) => {
      const g = new THREE.Group(), th = new THREE.Mesh(new THREE.CylinderGeometry(.06 * S, .08 * S, .35 * S), clay('#8A5A3B'));
      th.rotation.x = Math.PI / 2; th.position.z = .17 * S;
      const tn = new THREE.Mesh(new THREE.SphereGeometry(.3 * S, 10, 8), clay('#4E9A5B')); tn.position.z = .5 * S;
      g.add(th, tn); g.position.set(x * S, y * S, 1); g.scale.setScalar(.8 + (i % 3) * .2); ban.add(g);
    });
    const cang = new THREE.Group(); cang.position.set(4.2 * S, 3.6 * S, 1); ban.add(cang);
    const ke = new THREE.Mesh(new THREE.BoxGeometry(2.4 * S, 1.2 * S, .25 * S), clay('#D7E3E3')); ke.position.z = .12 * S; cang.add(ke);
    for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.5 * S, .24 * S, .24 * S), clay(MAU_CONT[i % 5])); c.position.set((-.8 + (i % 4) * .52) * S, (-.25 + Math.floor(i / 4) % 2 * .3) * S, (.37 + (i > 7 ? .25 : 0)) * S); cang.add(c); }
    const cot = new THREE.Mesh(new THREE.BoxGeometry(.12 * S, .12 * S, 1.6 * S), clay('#E8762D')); cot.position.set(1 * S, .4 * S, .9 * S); cang.add(cot);
    const tay = new THREE.Mesh(new THREE.BoxGeometry(1.4 * S, .1 * S, .1 * S), clay('#E8762D')); tay.position.set(.5 * S, .4 * S, 1.65 * S); cang.add(tay);
    const ghe = Array.from({ length: 4 }, (_, i) => {
      const b = new THREE.Group(), h = new THREE.Mesh(new THREE.BoxGeometry(.6 * S, .22 * S, .14 * S), clay('#8A5A3B'));
      const q = new THREE.Mesh(new THREE.SphereGeometry(.1 * S, 8, 6), clay('#9BC53D')); q.position.z = .14 * S;
      const q2 = q.clone(); q2.position.x = .14 * S; b.add(h, q, q2); ban.add(b); return { b, t: i / 4 };
    });
    const tau = new THREE.Group(), than = new THREE.Mesh(new THREE.BoxGeometry(2 * S, .55 * S, .35 * S), clay('#0F2E30')); than.position.z = .2 * S; tau.add(than);
    for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.3 * S, .3 * S, .22 * S), clay(MAU_CONT[i])); c.position.set((-.6 + i * .3) * S, 0, .48 * S); tau.add(c); }
    ban.add(tau);
    const lap = new THREE.Points(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 50 }, () => new THREE.Vector3())), new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false }));
    ban.add(lap); const ls = Array.from({ length: 50 }, (_, i) => [i / 50, ((i * 37) % 50) / 50 - .5]);

    function ve(t, dt) {
      cau.rotation.y += dt * .12;
      tuyen.forEach(o => { o.t = (o.t + dt * .3) % 1; o.hang.position.copy(o.cu.getPointAt(o.t)); });
      ghe.forEach(o => { o.t = (o.t + dt * .03) % 1; const p = song.getPointAt(o.t), g = song.getTangentAt(o.t); o.b.position.set(p.x, p.y, 1.5 + Math.sin(t * 3 + o.t * 30) * .6); o.b.rotation.z = Math.atan2(g.y, g.x); });
      tau.position.set((5.4 + Math.sin(t * .35) * .5) * S, -.6 * S, 1);
      tay.rotation.z = Math.sin(t * .6) * .5;
      const a = lap.geometry.attributes.position; ls.forEach((l, i) => { l[0] = (l[0] + dt * .05) % 1; const p = song.getPointAt(l[0]); a.setXYZ(i, p.x + l[1] * S * .6, p.y + l[1] * S * .3, 2); }); a.needsUpdate = true;
      ban.rotation.z += ((px * .12) - ban.rotation.z) * .04;
      renderer.render(scene, cam);
    }
    return {
      cv, ve,
      huy() { renderer.setAnimationLoop(null); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); renderer.dispose(); cv.remove(); }
    };
  }

  let last = performance.now();
  function vong() {
    const now = performance.now(), dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
    if (!canh || !thay || an) return;
    canh.ve(now / 1000, dt); tt.khung++;
    if (tt.khung === 1) stage.classList.add('co-3d');
  }
  let raf = 0;
  function chay() { if (raf) return; const f = () => { raf = requestAnimationFrame(f); vong(); }; raf = requestAnimationFrame(f); }
  function dungLai() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function dungLaiCanh() {
    const cu = canh; canh = null; if (cu) cu.huy();
    if (!window.matchMedia('(min-width:1024px)').matches) { stage.classList.remove('co-3d'); return; }
    canh = dung(); if (!canh) stage.classList.remove('co-3d');
  }

  canh = dung(); if (!canh) return null;
  if (coChuot) addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; }, { passive: true });
  new IntersectionObserver(es => { thay = es[0].isIntersecting; tt.dung = !thay; }, { rootMargin: '80px' }).observe(stage);
  document.addEventListener('visibilitychange', () => { an = document.hidden; tt.dung = an; last = performance.now(); });
  let hen = 0; addEventListener('resize', () => { clearTimeout(hen); hen = setTimeout(dungLaiCanh, 250); });
  new MutationObserver(dungLaiCanh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-bang-mau'] });
  chay();
  return stage.__bz3d = { dung: dungLai, tiep: chay, dungLai: dungLaiCanh };
}
