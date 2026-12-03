/* BizOn — Sa bàn đất sét cho Phòng Hội đồng pitch 3D (lab/pitch-goi-von-3d.js).
 * © 2026 PGS.TS. Phan Anh Tú & NCS. Đỗ Thùy Hương. Bảo lưu mọi quyền.
 *
 * 03/12/2026 (đặc tả 019, câu chuyện 2): thay sàn và tường phẳng bằng một sa bàn đất sét kiểu MV «The Symphony of Decisions».
 *   Đế sa bàn ba lớp, sàn gỗ, tường sau có hai cửa sổ nhìn ra sông Hậu, hai tường bên cắt vát (nhìn thấy bên trong như mô hình),
 *   bục Hội đồng, thảm sân khấu cho đội, màn chiếu đổi theo phần trình bày, giàn đèn rọi người đang nói, hai khán đài khán giả
 *   đất sét, cây xanh, đồng hồ, chuông của Lumina và bảng tên sa bàn ở mép trước.
 * Không đổi toạ độ có sẵn của phòng: bàn Hội đồng z = 0, ghế z = −2,1, đội z = 4,6 (x −6…6), Lumina x = −9,6.
 * Chỉ dùng hình khối của Three.js lõi (không tải mô hình, không tải ảnh): nhẹ, chạy được ở bản không mạng.
 *
 * Dùng: PitchSaBan3D.dung(THREE, scene, { lang, doan, tinh, bong }) → { chieu, den, voTay, capNhat, ngonNgu, thongSo }
 *   chieu(i)      màn chiếu hiện phần trình bày thứ i của opts.doan (D.DOAN); 'hoi' → «Hỏi đáp»; null → tên phòng.
 *   den(i)        giàn đèn rọi vị trí thứ i của hàng đội (−1: tắt).
 *   voTay()       khán giả nhún vỗ tay 2,4 giây.
 *   capNhat(t)    gọi mỗi khung; trả true khi còn chuyển động (đèn, khán giả).
 */
(function (root) {
  'use strict';

  const MAU = {
    kem: 0xF4ECDD, kemDam: 0xE8DCC4, go: 0xC89B6D, goDam: 0x8A6242, dat: 0xE07A5F, datDam: 0xB85C44, ngoc: 0x2A7F7A, ngocDam: 0x1E5C59,
    vang: 0xC9A24A, do: 0x8C2F39, xanhLa: 0x6E9F4E, xanhLaDam: 0x4E7A3A, muc: 0x1F2A44, da: 0xE2B48C,
  };
  const XD = [-6, -3, 0, 3, 6];

  function dung(THREE, scene, opts) {
    const o = opts || {};
    let lang = o.lang === 'en' ? 'en' : 'vi';
    const tinh = !!o.tinh, bong = !!o.bong;
    const nhom = new THREE.Group(); nhom.name = 'sa-ban'; scene.add(nhom);
    const vat = [];   // mọi mesh để bật bóng
    const matCache = {};
    // Mặt đất sét: nhám, không kim loại, có vân lấm tấm (bump) để không trông như nhựa
    const van = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
      g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128);
      let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 900; i++) { const v = 100 + Math.floor(r() * 56); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(r() * 128, r() * 128, 0.6 + r() * 1.6, 0, 7); g.fill(); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
    })();
    function dat(mau, them) {
      const k = mau + (them ? JSON.stringify(them) : '');
      if (!matCache[k]) matCache[k] = new THREE.MeshStandardMaterial(Object.assign({ color: mau, roughness: 0.88, metalness: 0, bumpMap: van, bumpScale: 0.6 }, them || {}));
      return matCache[k];
    }
    function them(m, x, y, z, cha) { m.position.set(x, y, z); (cha || nhom).add(m); if (m.isMesh) vat.push(m); return m; }
    function hop(w, h, d, mau, x, y, z, cha) { return them(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), dat(mau)), x, y, z, cha); }
    function tru(r1, r2, h, mau, x, y, z, cha, seg) { return them(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 20), dat(mau)), x, y, z, cha); }
    function cau(r, mau, x, y, z, cha) { return them(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), dat(mau)), x, y, z, cha); }
    /** Khối chữ nhật bo góc, đùn theo trục y (đế, sàn, thảm). */
    function khoiBo(w, d, cao, r, mau, y, mat) {
      const s = new THREE.Shape(), x0 = -w / 2, z0 = -d / 2;
      s.moveTo(x0 + r, z0); s.lineTo(x0 + w - r, z0); s.quadraticCurveTo(x0 + w, z0, x0 + w, z0 + r);
      s.lineTo(x0 + w, z0 + d - r); s.quadraticCurveTo(x0 + w, z0 + d, x0 + w - r, z0 + d);
      s.lineTo(x0 + r, z0 + d); s.quadraticCurveTo(x0, z0 + d, x0, z0 + d - r); s.lineTo(x0, z0 + r); s.quadraticCurveTo(x0, z0, x0 + r, z0);
      const bev = Math.min(0.18, cao * 0.3);
      const g = new THREE.ExtrudeGeometry(s, { depth: cao - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 10 });
      g.rotateX(Math.PI / 2); g.translate(0, cao - bev, 0);
      const m = new THREE.Mesh(g, mat || dat(mau)); m.position.y = y; nhom.add(m); vat.push(m); return m;
    }
    function veTex(w, h, ve) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); ve(g, w, h);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, g, t };
    }
    const FONT = '"Plus Jakarta Sans", system-ui, sans-serif';

    // Nền phía sau sa bàn: dải kem ấm sang xanh ngọc nhạt
    const nen = veTex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#F7EBD3'); gr.addColorStop(0.6, '#EBDCC0'); gr.addColorStop(1, '#BFD8CF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const nenCu = scene.background; scene.background = nen.t;

    // ── Đế sa bàn ba lớp và sàn gỗ ──
    const W = 34, D = 20.6, ZG = 2.9;   // tâm sàn z = 2,9 (từ −7,4 đến 13,2)
    const de3 = khoiBo(W + 1.4, D + 1.4, 0.55, 1.4, MAU.ngocDam, -2.05); de3.position.z = ZG;
    const de2 = khoiBo(W + 0.8, D + 0.8, 1.0, 1.2, MAU.datDam, -1.5); de2.position.z = ZG;
    const vanGo = veTex(512, 512, (g, w, h) => {
      g.fillStyle = '#CFA273'; g.fillRect(0, 0, w, h);
      let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 8; i++) {
        const y = i * 64; g.fillStyle = `hsl(30, ${38 + r() * 10}%, ${58 + r() * 8}%)`; g.fillRect(0, y + 2, w, 60);
        g.fillStyle = 'rgba(110,70,40,.35)'; g.fillRect(0, y, w, 2);
        const n = (r() * w) | 0; g.fillRect(n, y, 2, 64);
        g.strokeStyle = 'rgba(120,80,50,.12)'; g.lineWidth = 1; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, y + 10 + k * 13 + r() * 4); g.bezierCurveTo(w * 0.3, y + 8 + k * 13 + r() * 6, w * 0.6, y + 14 + k * 13, w, y + 10 + k * 13 + r() * 4); g.stroke(); }
      }
    });
    vanGo.t.wrapS = vanGo.t.wrapT = THREE.RepeatWrapping; vanGo.t.repeat.set(4, 3);
    const san = khoiBo(W, D, 0.5, 1, MAU.go, -0.5, new THREE.MeshStandardMaterial({ map: vanGo.t, roughness: 0.82, metalness: 0, bumpMap: van, bumpScale: 0.4 }));
    san.position.z = ZG; san.receiveShadow = true;

    // ── Tường sau, hai cửa sổ nhìn ra sông Hậu ──
    const ZT = -6.7, CAO = 11.4;
    hop(W - 0.4, CAO, 0.6, MAU.kem, 0, CAO / 2, ZT);
    hop(W - 0.4, 1.5, 0.75, MAU.dat, 0, 0.75, ZT + 0.05);                 // ốp chân tường đất nung
    hop(W - 0.4, 0.22, 0.85, MAU.vang, 0, 1.55, ZT + 0.06);
    tru(0.35, 0.35, W - 0.4, MAU.kemDam, 0, CAO, ZT, null, 16).rotation.z = Math.PI / 2;   // gờ trên tường bo tròn
    const song = veTex(512, 384, (g, w, h) => {
      const tr = g.createLinearGradient(0, 0, 0, h * 0.55); tr.addColorStop(0, '#9FD3E0'); tr.addColorStop(1, '#F6E3B8'); g.fillStyle = tr; g.fillRect(0, 0, w, h * 0.55);
      g.fillStyle = '#F2C96B'; g.beginPath(); g.arc(w * 0.72, h * 0.32, 34, 0, 7); g.fill();
      g.fillStyle = '#FFFFFF'; [[90, 70, 46], [140, 62, 34], [330, 95, 40], [375, 88, 28]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
      g.fillStyle = '#6E9F4E'; g.fillRect(0, h * 0.5, w, h * 0.08);                                   // bờ bên kia
      const ns = g.createLinearGradient(0, h * 0.56, 0, h); ns.addColorStop(0, '#C9A06A'); ns.addColorStop(1, '#A8794A'); g.fillStyle = ns; g.fillRect(0, h * 0.56, w, h * 0.44);   // nước phù sa
      g.strokeStyle = 'rgba(255,240,210,.55)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = h * 0.62 + i * 17; g.beginPath(); g.moveTo(20 + (i * 53) % 200, y); g.lineTo(120 + (i * 53) % 200, y); g.stroke(); }
      function dua(x, y, s) { g.strokeStyle = '#7B5B3E'; g.lineWidth = 6 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10 * s, y - 60 * s, x + 4 * s, y - 110 * s); g.stroke();
        g.fillStyle = '#4E7A3A'; for (let a = 0; a < 6; a++) { const t = a / 6 * Math.PI * 2; g.beginPath(); g.ellipse(x + 4 * s + Math.cos(t) * 26 * s, y - 112 * s + Math.sin(t) * 9 * s, 30 * s, 7 * s, t, 0, 7); g.fill(); } }
      dua(40, h * 0.56, 1); dua(470, h * 0.57, 0.9); dua(430, h * 0.55, 0.7);
      g.fillStyle = '#8C2F39'; g.beginPath(); g.moveTo(180, h * 0.74); g.lineTo(300, h * 0.74); g.lineTo(285, h * 0.79); g.lineTo(195, h * 0.79); g.fill();   // ghe
      g.fillStyle = '#F4ECDD'; g.fillRect(215, h * 0.69, 50, h * 0.05); g.fillStyle = '#C9A24A'; g.fillRect(225, h * 0.66, 30, h * 0.03);
    });
    [-12.4, 12.4].forEach(x => {
      const kinh = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.4), new THREE.MeshBasicMaterial({ map: song.t }));
      them(kinh, x, 6.3, ZT + 0.33);
      hop(4.9, 0.32, 0.5, MAU.ngoc, x, 4.45, ZT + 0.35); hop(4.9, 0.32, 0.5, MAU.ngoc, x, 8.15, ZT + 0.35);
      hop(0.32, 3.7, 0.5, MAU.ngoc, x - 2.3, 6.3, ZT + 0.35); hop(0.32, 3.7, 0.5, MAU.ngoc, x + 2.3, 6.3, ZT + 0.35);
      hop(0.18, 3.4, 0.4, MAU.ngoc, x, 6.3, ZT + 0.35); hop(5.4, 0.3, 0.9, MAU.kemDam, x, 4.2, ZT + 0.5);   // song cửa, bậu cửa
    });

    // Cờ đuôi nheo căng trên tường (màu BizOn)
    const MAU_CO = [MAU.dat, MAU.vang, MAU.ngoc, MAU.kem, MAU.do];
    [[-16, -6.6], [6.6, 16]].forEach(([a, b], k) => {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, x = a + (b - a) * u, y = 11.0 - Math.sin(u * Math.PI) * 0.5;
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.45, 0, 0, 0.45, 0, 0, 0, -0.9, 0], 3)); g.computeVertexNormals();
        them(new THREE.Mesh(g, dat(MAU_CO[(i + k) % MAU_CO.length], { side: THREE.DoubleSide })), x, y, ZT + 0.4);
      }
    });

    // Đồng hồ (Lumina giữ giờ)
    const dh = veTex(256, 256, (g) => {
      g.fillStyle = '#FBF9F4'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#1F2A44'; g.lineWidth = 6;
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); g.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); g.stroke(); }
      g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 62); g.stroke();
      g.strokeStyle = '#E07A5F'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(178, 150); g.stroke();
    });
    tru(0.95, 0.95, 0.3, MAU.dat, -8.3, 8.6, ZT + 0.45, null, 32).rotation.x = Math.PI / 2;
    them(new THREE.Mesh(new THREE.CircleGeometry(0.78, 32), new THREE.MeshBasicMaterial({ map: dh.t })), -8.3, 8.6, ZT + 0.62);

    // ── Hai tường bên cắt vát: cao ở phía sau, thấp dần ra mép trước ──
    function tuongBen(x) {
      const s = new THREE.Shape(); const zs = ZT, zt = ZG + D / 2 - 0.6;
      s.moveTo(zs, 0); s.lineTo(zt, 0); s.lineTo(zt, 1.3); s.quadraticCurveTo(zt - 6, 2.4, zs + 3, CAO - 1.2); s.lineTo(zs, CAO); s.lineTo(zs, 0);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2, curveSegments: 16 });
      g.rotateY(-Math.PI / 2); g.translate(0.3, 0, 0);
      const m = new THREE.Mesh(g, dat(MAU.kemDam)); m.position.x = x; nhom.add(m); vat.push(m); return m;
    }
    tuongBen(-W / 2 + 0.3); tuongBen(W / 2 - 0.3);

    // ── Bục Hội đồng: bàn, chai nước, xấp giấy ──
    const buc = khoiBo(19, 6.6, 0.32, 0.6, MAU.goDam, 0); buc.position.z = -2.5;
    hop(19.2, 0.12, 0.3, MAU.vang, 0, 0.3, 0.85);
    [-4.6, 0, 4.6].forEach(x => {
      const chai = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.7, 14), new THREE.MeshStandardMaterial({ color: 0x9FD3E0, roughness: 0.2, transparent: true, opacity: 0.75 }));
      them(chai, x + 1.5, 2.75, 0.5); tru(0.1, 0.1, 0.14, MAU.ngoc, x + 1.5, 3.17, 0.5);
      hop(1.1, 0.08, 0.8, 0xFBF9F4, x - 1.4, 2.44, 0.6).rotation.y = 0.15; hop(1.1, 0.08, 0.8, 0xF2E6CF, x - 1.35, 2.52, 0.62).rotation.y = -0.08;
    });

    // ── Chuông và bục nhỏ của Lumina ──
    tru(0.55, 0.7, 1.7, MAU.ngoc, -8.0, 0.85, 1.7); tru(0.75, 0.75, 0.16, MAU.ngocDam, -8.0, 1.78, 1.7);
    const chuong = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), dat(MAU.vang, { metalness: 0.35, roughness: 0.4 }));
    them(chuong, -8.0, 1.86, 1.7); cau(0.08, MAU.vang, -8.0, 2.24, 1.7);

    // ── Thảm sân khấu cho đội và lối đi ──
    const tham = khoiBo(16.4, 3.6, 0.035, 0.8, MAU.do, -0.02); tham.position.z = 4.3;
    const vien = khoiBo(16.9, 4.1, 0.03, 1.0, MAU.vang, -0.03); vien.position.z = 4.3;
    const loi = khoiBo(3.2, 6.6, 0.035, 0.3, MAU.dat, -0.02); loi.position.z = 9.3;
    tham.receiveShadow = vien.receiveShadow = loi.receiveShadow = true;

    // ── Màn chiếu trên giá (bên phải), đổi theo phần trình bày ──
    const doan = Array.isArray(o.doan) ? o.doan : [];
    const mc = veTex(768, 432, () => {});
    let chieuHien = null;
    function veManHinh() {
      const g = mc.g, w = 768, h = 432; g.clearRect(0, 0, w, h);
      g.fillStyle = '#FBF9F4'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#033337'; g.fillRect(0, 0, w, 86);
      g.fillStyle = '#C9A24A'; g.fillRect(0, 86, w, 8);
      g.fillStyle = '#FBF9F4'; g.font = `800 34px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'left';
      g.fillText('BizOn · Pitch', 32, 44);
      g.textAlign = 'right'; g.font = `700 26px ${FONT}`;
      let tieuDe, phu, so = '';
      if (chieuHien === 'hoi') { tieuDe = lang === 'en' ? 'Q&A with the board' : 'Hỏi đáp với Hội đồng'; phu = lang === 'en' ? 'One minute per question' : 'Mỗi câu một phút'; so = '?'; }
      else if (typeof chieuHien === 'number' && doan[chieuHien]) {
        const d = doan[chieuHien]; tieuDe = d[lang] || d.vi; phu = (d.vai || '').toUpperCase() + ' · ' + (d.giay || '') + (lang === 'en' ? ' s' : ' giây'); so = (chieuHien + 1) + '/' + doan.length;
      } else { tieuDe = lang === 'en' ? 'Investment Board room' : 'Phòng Hội đồng đầu tư'; phu = lang === 'en' ? 'Team pitch · 7 minutes' : 'Đội trình bày · 7 phút'; }
      g.fillText(so, w - 32, 44);
      g.textAlign = 'left'; g.fillStyle = '#1F2A44'; g.font = `800 50px ${FONT}`;
      // xuống dòng theo bề rộng
      const chu = String(tieuDe).split(' '), dong = []; let cur = '';
      chu.forEach(c => { const thu = cur ? cur + ' ' + c : c; if (g.measureText(thu).width > w - 64) { dong.push(cur); cur = c; } else cur = thu; }); if (cur) dong.push(cur);
      dong.slice(0, 3).forEach((d, i) => g.fillText(d, 32, 170 + i * 62));
      g.fillStyle = '#E07A5F'; g.font = `700 30px ${FONT}`; g.fillText(phu, 32, h - 52);
      // thanh tiến độ sáu phần
      if (doan.length) for (let i = 0; i < doan.length; i++) { g.fillStyle = (typeof chieuHien === 'number' && i <= chieuHien) || chieuHien === 'hoi' ? '#2A7F7A' : '#E8DCC4'; g.fillRect(32 + i * ((w - 64) / doan.length), h - 22, (w - 64) / doan.length - 8, 10); }
      mc.t.needsUpdate = true;
    }
    const gia = new THREE.Group(); gia.position.set(11.6, 0, 2.2); gia.rotation.y = -0.52; nhom.add(gia);
    hop(6.9, 4.1, 0.3, MAU.muc, 0, 4.75, 0, gia);
    const man = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 3.66), new THREE.MeshBasicMaterial({ map: mc.t, toneMapped: false })); them(man, 0, 4.75, 0.16, gia);
    [-2.6, 2.6].forEach(x => { tru(0.12, 0.12, 2.8, MAU.muc, x, 1.4, 0, gia); tru(0.5, 0.6, 0.2, MAU.muc, x, 0.1, 0, gia); });
    veManHinh();

    // ── Giàn đèn trên sân khấu và nón sáng rọi người nói ──
    const ZD = 4.3, YD = 12.6;
    tru(0.16, 0.16, W - 1.6, 0x4A4A55, 0, YD, ZD, null, 10).rotation.z = Math.PI / 2;   // giàn treo, gác lên hai tường bên (không cột chắn tầm nhìn)
    const non = [];
    XD.forEach((x) => {
      const lon = tru(0.32, 0.45, 0.8, 0x2C2C34, x, YD - 0.55, ZD); lon.rotation.x = 0.35;
      const g = new THREE.ConeGeometry(1.5, YD - 1, 28, 1, true); g.translate(0, -(YD - 1) / 2, 0);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xFFE9B0, transparent: true, opacity: 0, depthWrite: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending }));
      m.position.set(x, YD - 0.9, ZD); m.rotation.x = 0.17; nhom.add(m);
      const quang = new THREE.Mesh(new THREE.CircleGeometry(1.5, 36), new THREE.MeshBasicMaterial({ color: 0xFFE9B0, transparent: true, opacity: 0, depthWrite: false }));
      quang.rotation.x = -Math.PI / 2; quang.position.set(x, 0.08, 2.6); nhom.add(quang);
      non.push({ m, quang, muc: 0, dich: 0 });
    });

    // ── Hai khán đài khán giả đất sét ──
    const khan = [];
    const AO = [MAU.dat, MAU.ngoc, MAU.vang, 0x6C8EBF, 0xA86FA8, MAU.xanhLa, 0xD9875F, 0x4B6584];
    const DA = [0xE2B48C, 0xC99A6E, 0xF0C9A0, 0xB98560];
    let ai = 0;
    [-1, 1].forEach(ben => {
      const kd = new THREE.Group(); kd.position.set(ben * 12.6, 0, 7.6); kd.rotation.y = ben * 1.05;   // khán đài trái quay sang +x, phải sang −x, hơi chếch về sân khấu nhom.add(kd);
      [0, 1].forEach(tang => {
        hop(6.2, 0.5 + tang * 0.9, 1.5, tang ? MAU.goDam : MAU.go, 0, (0.5 + tang * 0.9) / 2, tang * 1.5 - 0.4, kd);
        for (let k = 0; k < 4; k++) {
          const x = -2.25 + k * 1.5 + (tang ? 0.5 : 0), y0 = 0.5 + tang * 0.9, z = tang * 1.5 - 0.4;
          const nguoi = new THREE.Group(); nguoi.position.set(x, y0, z); kd.add(nguoi);
          const than = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.55, 6, 14), dat(AO[ai % AO.length])); than.position.y = 0.7; nguoi.add(than); vat.push(than);
          const dau = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 14), dat(DA[ai % DA.length])); dau.position.y = 1.62; nguoi.add(dau); vat.push(dau);
          const toc = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), dat(ai % 3 ? 0x2B211C : 0x4A3426)); toc.position.y = 1.68; toc.rotation.x = -0.25; nguoi.add(toc);
          [-0.13, 0.13].forEach(ex => { const mat = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), dat(0x1A1A1A)); mat.position.set(ex, 1.64, -0.34); nguoi.add(mat); });
          khan.push({ g: nguoi, pha: ai * 1.7, y0 }); ai++;
        }
      });
    });
    let voTayLuc = -1;

    // ── Cây xanh trong chậu đất nung ──
    function cay(x, z, s, kieu) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); nhom.add(g);
      tru(0.75, 0.55, 1.2, MAU.dat, 0, 0.6, 0, g); tru(0.8, 0.8, 0.18, MAU.datDam, 0, 1.2, 0, g);
      if (kieu === 'chuoi') {
        tru(0.12, 0.16, 2.6, MAU.xanhLaDam, 0, 2.4, 0, g);
        for (let i = 0; i < 6; i++) {
          const la = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), dat(i % 2 ? MAU.xanhLa : 0x7DB25A)); la.scale.set(0.28, 0.08, 1.15);
          const a = i / 6 * Math.PI * 2; la.position.set(Math.sin(a) * 0.8, 3.5 + (i % 3) * 0.25, Math.cos(a) * 0.8); la.rotation.set(0.5, a, 0); g.add(la); vat.push(la);
        }
      } else {
        [[0, 2.3, 0, 0.9], [0.45, 3.0, 0.2, 0.7], [-0.4, 3.1, -0.15, 0.65], [0, 3.7, 0, 0.55]].forEach(([a, b, c, r], i) => cau(r, i % 2 ? MAU.xanhLa : MAU.xanhLaDam, a, b, c, g));
      }
      return g;
    }
    cay(-15.4, -5.3, 1.1, 'chuoi'); cay(15.4, -5.3, 1.1, 'tron'); cay(-15.6, 12.0, 0.85, 'tron'); cay(15.6, 12.0, 0.85, 'chuoi');
    cay(-7.8, -5.7, 0.7, 'tron'); cay(7.8, -5.7, 0.7, 'tron');

    // ── Bảng tên sa bàn ở mép trước đế ──
    const bt = veTex(1024, 128, () => {});
    function veBangTen() {
      const g = bt.g; g.clearRect(0, 0, 1024, 128); g.fillStyle = '#C9A24A'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#FBF9F4'; g.fillRect(8, 8, 1008, 112);
      g.fillStyle = '#033337'; g.font = `800 52px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(lang === 'en' ? 'BizOn Land · Investment Board room' : 'BizOn Land · Phòng Hội đồng đầu tư', 512, 66, 980); bt.t.needsUpdate = true;
    }
    veBangTen();
    const bang = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 0.9), new THREE.MeshBasicMaterial({ map: bt.t })); them(bang, 0, -1.0, ZG + D / 2 + 0.62);

    // Bóng đổ: chỉ khi trang bật (máy tính, hoạt cảnh). Điện thoại: bỏ để giữ khung hình.
    vat.forEach(m => { m.castShadow = bong; m.receiveShadow = bong; });
    san.castShadow = false;

    function chieu(x) { chieuHien = x === 'hoi' ? 'hoi' : (typeof x === 'number' && x >= 0 ? x : null); veManHinh(); }
    function den(i) { non.forEach((n, k) => { n.dich = k === i ? 1 : 0; if (tinh) n.muc = n.dich; }); apDen(); }
    function apDen() { non.forEach(n => { n.m.material.opacity = 0.055 * n.muc; n.quang.material.opacity = 0.28 * n.muc; n.m.visible = n.quang.visible = n.muc > 0.001; }); }
    function voTay() { voTayLuc = 0; }
    let tTruoc = null;
    function capNhat(t) {
      const dt = tTruoc == null ? 0 : Math.min(0.1, Math.max(0, t - tTruoc)); tTruoc = t;
      let dong = false;
      non.forEach(n => { if (Math.abs(n.dich - n.muc) > 0.002) { n.muc += Math.sign(n.dich - n.muc) * Math.min(Math.abs(n.dich - n.muc), dt * 2.5); dong = true; } else n.muc = n.dich; });
      apDen();
      if (tinh) return dong;
      if (voTayLuc >= 0) { voTayLuc += dt; if (voTayLuc > 2.4) voTayLuc = -1; dong = true; }
      khan.forEach(k => {
        const nhun = voTayLuc >= 0 ? Math.abs(Math.sin((voTayLuc * 7) + k.pha)) * 0.28 * (1 - voTayLuc / 2.4) : 0;
        k.g.position.y = k.y0 + nhun; k.g.rotation.z = Math.sin(t * 0.9 + k.pha) * 0.03;
      });
      return dong;
    }
    function ngonNgu(l) { lang = l === 'en' ? 'en' : 'vi'; veManHinh(); veBangTen(); }
    function thongSo() {
      return { co: true, chieu: chieuHien, den: non.findIndex(n => n.dich > 0), khanGia: khan.length, cay: 6, voTay: voTayLuc >= 0, bong, mesh: vat.length };
    }
    function huy() { scene.background = nenCu; nhom.parent && nhom.parent.remove(nhom); }
    return { nhom, chieu, den, voTay, capNhat, ngonNgu, thongSo, huy };
  }

  root.PitchSaBan3D = { dung, XD };
})(typeof self !== 'undefined' ? self : this);
