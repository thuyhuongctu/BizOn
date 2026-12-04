/* Đặc tả 021 – bản phác «kết hợp A + B, giữ ba nhân vật» (04/12/2026).
   Dựng một canvas nằm SAU ảnh nhân vật trong .hp-stage của trang chủ thật:
   - B: địa cầu giao thương thay chỗ mặt trời trống đồng (.hp-sun), cùng tâm, cùng bán kính;
   - A: sa bàn sông ra biển thay bệ tròn (.hp-base) dưới chân Lumina, thầy Tu Phan, Tèo Soi.
   Máy quay trực giao theo điểm ảnh nên vật 3D khớp đúng chỗ của hình cũ. Chỉ dùng để chụp ảnh cho chị chọn. */
import * as THREE from 'three';

export async function khoiDong(stage, goc) {
  const cs = getComputedStyle(document.documentElement);
  const C = n => new THREE.Color(cs.getPropertyValue(n).trim() || '#888');
  const clay = (c, r = .85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, side: THREE.DoubleSide });
  const R0 = stage.getBoundingClientRect(), W = R0.width, H = R0.height;
  const rel = el => { const r = el.getBoundingClientRect(); return { x: r.left - R0.left + r.width / 2, y: r.top - R0.top + r.height / 2, w: r.width, h: r.height }; };
  const sunEl = stage.querySelector('.hp-sun'), baseEl = stage.querySelector('.hp-base');
  const sun = rel(sunEl), base = rel(baseEl);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H);
  const cv = renderer.domElement; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  stage.prepend(cv); sunEl.style.visibility = 'hidden'; baseEl.style.visibility = 'hidden';
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, W, 0, -H, -2000, 2000); cam.position.z = 1000;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9dede, 1.7));
  const den = new THREE.DirectionalLight(0xffffff, 1.5); den.position.set(-300, 600, 800); scene.add(den);
  const P = (x, y) => new THREE.Vector3(x, -y, 0);

  /* ---- B: địa cầu ở chỗ mặt trời ---- */
  const R = sun.w / 2, cau = new THREE.Group(); cau.position.copy(P(sun.x, sun.y)); scene.add(cau);
  cau.add(new THREE.Mesh(new THREE.SphereGeometry(R * .985, 64, 48), clay(new THREE.Color('#F7DFA6'), .9)));
  const topo = await (await fetch(goc + 'js/vendor/countries-110m.json')).json();
  await Promise.all([goc + 'js/vendor/d3.min.js', goc + 'js/vendor/topojson-client.min.js'].map(src => new Promise(ok => { const s = document.createElement('script'); s.src = src; s.onload = ok; document.head.appendChild(s); })));
  const MW = 720, MH = 360, mc = document.createElement('canvas'); mc.width = MW; mc.height = MH; const ctx = mc.getContext('2d');
  const proj = d3.geoEquirectangular().scale(MW / (2 * Math.PI)).translate([MW / 2, MH / 2]);
  ctx.beginPath(); d3.geoPath(proj, ctx)(topojson.feature(topo, topo.objects.countries)); ctx.fill();
  const img = ctx.getImageData(0, 0, MW, MH).data, pts = [];
  const v3 = (lat, lon, r = R) => { const p = (90 - lat) * Math.PI / 180, l = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(p) * Math.cos(l), r * Math.cos(p), r * Math.sin(p) * Math.sin(l)); };
  for (let lat = -58; lat < 80; lat += 2.2) { const st = 2.2 / Math.max(.25, Math.cos(lat * Math.PI / 180)); for (let lon = -180; lon < 180; lon += st) { const [x, y] = proj([lon, lat]); if (img[(Math.floor(y) * MW + Math.floor(x)) * 4 + 3] > 0) pts.push(v3(lat, lon, R * 1.004)); } }
  cau.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(pts), new THREE.PointsMaterial({ color: new THREE.Color('#B8862F'), size: 3.2, sizeAttenuation: false })));
  const ct = [10.03, 105.78], hubs = [[1.35, 103.82], [35.68, 139.69], [37.57, 126.98], [52.52, 13.4], [40.71, -74], [25.2, 55.27], [-1.29, 36.82]];
  const nha = new THREE.Mesh(new THREE.SphereGeometry(R * .035, 14, 10), clay(C('--clay-orange'), .4)); nha.position.copy(v3(...ct, R * 1.01)); cau.add(nha);
  const arcs = hubs.map(([la, lo], i) => {
    const a = v3(...ct, R), b = v3(la, lo, R), m = a.clone().add(b).multiplyScalar(.5); m.setLength(R + a.distanceTo(b) * .32);
    const cu = new THREE.QuadraticBezierCurve3(a, m, b);
    cau.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(cu.getPoints(64)), new THREE.LineBasicMaterial({ color: C('--clay-teal'), transparent: true, opacity: .75 })));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(R * .022, 10, 8), clay(C('--clay-teal'), .4)); dot.position.copy(v3(la, lo, R * 1.01)); cau.add(dot);
    const pk = new THREE.Mesh(new THREE.SphereGeometry(R * .02, 8, 6), new THREE.MeshBasicMaterial({ color: C('--clay-orange') })); cau.add(pk);
    return { cu, pk, t: i / hubs.length };
  });
  cau.rotation.set(.3, Math.PI - .2, 0);

  /* ---- A: sa bàn ở chỗ bệ tròn ---- */
  const BR = base.w / 2, nghieng = -Math.acos(Math.min(.98, base.h / base.w * 1.6));
  const ban = new THREE.Group(); ban.position.copy(P(base.x, base.y + base.h * .08)); ban.rotation.x = nghieng; scene.add(ban);
  const day = 22, mat = new THREE.Mesh(new THREE.CylinderGeometry(BR, BR * .97, day, 72), clay(new THREE.Color('#E9C98F')));
  mat.rotation.x = Math.PI / 2; mat.position.z = -day / 2; ban.add(mat);
  const co = new THREE.Mesh(new THREE.CircleGeometry(BR * .96, 72), clay(new THREE.Color('#BFE3B4'))); co.position.z = .5; ban.add(co);
  const S = BR / 7;   // 1 đơn vị sa bàn demo A = S điểm ảnh; trục: x ngang, y sâu (lên trên màn), z cao
  const song = new THREE.CatmullRomCurve3([[-6.6, -1.2], [-4, 1.4], [-1.5, .4], [1.2, 2.2], [3.6, 1.1], [6.6, 2]].map(([x, y]) => new THREE.Vector3(x * S, y * S, 1)));
  const sp = song.getSpacedPoints(140), pos = [], idx = [];
  sp.forEach((p, i) => { const t = song.getTangentAt(i / 140), n = new THREE.Vector3(-t.y, t.x, 0).multiplyScalar(S * (.45 + .3 * i / 140)); pos.push(p.x + n.x, p.y + n.y, 1.2, p.x - n.x, p.y - n.y, 1.2); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setIndex(idx); sg.computeVertexNormals();
  ban.add(new THREE.Mesh(sg, clay(C('--clay-c1'), .35)));
  const cay = (x, y, s = 1) => { const g = new THREE.Group(); const th = new THREE.Mesh(new THREE.CylinderGeometry(.06 * S, .08 * S, .35 * S), clay('#8A5A3B')); th.rotation.x = Math.PI / 2; th.position.z = .17 * S; const tn = new THREE.Mesh(new THREE.SphereGeometry(.3 * S, 10, 8), clay('#4E9A5B')); tn.position.z = .5 * S; g.add(th, tn); g.position.set(x * S, y * S, 1); g.scale.setScalar(s); ban.add(g); };
  [[-5.6, 2.6], [-4.8, 3.6], [-3.6, 3.2], [-6, 1.2], [-2.6, 4.2], [-5.2, -2.4], [-4.1, -3.2], [5.4, -2.6], [4.4, -3.6]].forEach(([x, y], i) => cay(x, y, .8 + (i % 3) * .2));
  const mau = ['#E8762D', '#0E6A6F', '#FDA127', '#85CED1', '#D9534F'];
  const cang = new THREE.Group(); cang.position.set(4.2 * S, 3.6 * S, 1); ban.add(cang);
  const ke = new THREE.Mesh(new THREE.BoxGeometry(2.4 * S, 1.2 * S, .25 * S), clay('#D7E3E3')); ke.position.z = .12 * S; cang.add(ke);
  for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.5 * S, .24 * S, .24 * S), clay(mau[i % 5])); c.position.set((-.8 + (i % 4) * .52) * S, (-.25 + Math.floor(i / 4) % 2 * .3) * S, (.37 + (i > 7 ? .25 : 0)) * S); cang.add(c); }
  const cau2 = new THREE.Mesh(new THREE.BoxGeometry(.12 * S, .12 * S, 1.6 * S), clay('#E8762D')); cau2.position.set(1 * S, .4 * S, .9 * S); cang.add(cau2);
  const tay = new THREE.Mesh(new THREE.BoxGeometry(1.4 * S, .1 * S, .1 * S), clay('#E8762D')); tay.position.set(.5 * S, .4 * S, 1.65 * S); cang.add(tay);
  const ghe = Array.from({ length: 4 }, (_, i) => { const b = new THREE.Group(); const h = new THREE.Mesh(new THREE.BoxGeometry(.6 * S, .22 * S, .14 * S), clay('#8A5A3B')); const q = new THREE.Mesh(new THREE.SphereGeometry(.1 * S, 8, 6), clay('#9BC53D')); q.position.z = .14 * S; const q2 = q.clone(); q2.position.x = .14 * S; b.add(h, q, q2); ban.add(b); return { b, t: i / 4 }; });
  const tau = new THREE.Group(); const than = new THREE.Mesh(new THREE.BoxGeometry(2 * S, .55 * S, .35 * S), clay('#0F2E30')); than.position.z = .2 * S; tau.add(than);
  for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.3 * S, .3 * S, .22 * S), clay(mau[i])); c.position.set((-.6 + i * .3) * S, 0, .48 * S); tau.add(c); }
  ban.add(tau);
  const lap = new THREE.Points(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 50 }, () => new THREE.Vector3())), new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false }));
  ban.add(lap); const ls = Array.from({ length: 50 }, () => [Math.random(), Math.random() - .5]);

  let px = 0, last = performance.now();
  addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; });
  renderer.setAnimationLoop(() => {
    const now = performance.now(), dt = Math.max(0, Math.min(.05, (now - last) / 1000)), t = now / 1000; last = now;
    cau.rotation.y += dt * .12;
    arcs.forEach(o => { o.t = (o.t + dt * .3) % 1; o.pk.position.copy(o.cu.getPointAt(o.t)); });
    ghe.forEach(o => { o.t = (o.t + dt * .03) % 1; const p = song.getPointAt(o.t), g = song.getTangentAt(o.t); o.b.position.set(p.x, p.y, 1.5 + Math.sin(t * 3 + o.t * 30) * .6); o.b.rotation.z = Math.atan2(g.y, g.x); });
    tau.position.set((5.4 + Math.sin(t * .35) * .5) * S, (-.6) * S, 1);
    tay.rotation.z = Math.sin(t * .6) * .5;
    const a = lap.geometry.attributes.position; ls.forEach((l, i) => { l[0] = (l[0] + dt * .05) % 1; const p = song.getPointAt(l[0]); a.setXYZ(i, p.x + l[1] * S * .6, p.y + l[1] * S * .3, 2); }); a.needsUpdate = true;
    ban.rotation.z += ((px * .12) - ban.rotation.z) * .04;
    renderer.render(scene, cam); window.__daVe = (window.__daVe || 0) + 1;
  });
}
