/* BizOn – Bến BizOn 3D, «chế độ nền» (đặc tả 021, PR 4, 04/12/2026). © 2026 Đỗ Thùy Hương & Phan Anh Tú.
 * Năm vai đội (CEO, CFO, CMO, COO, Thư ký) tự đi dạo trên bến bằng tranh động, cho dải «Bến BizOn 3D» trên trang chủ.
 * Không có người chơi, không có điều khiển. Mỗi vai chọn một điểm tới, đi thẳng với tốc độ đúng sải chân (1,15 đơn vị/giây,
 * skill nhan-vat-di-chuyen), tới nơi thì đứng 2–5 giây. Thỉnh thoảng vai đi tới đứng cạnh một vai khác như đang trao đổi.
 * Bước tiếp theo không đi được (mép bến, vật cản) thì đổi điểm tới.
 * Mã thuần, không gọi DOM: trang gọi capNhat(dt, camX, camZ) mỗi khung hình. Test gọi được với một hàm tạo tranh giả. */

export const VAI_DAO = ['ceo', 'cfo', 'cmo', 'coo', 'sec'];

/* tao(id) → { root (Object3D), capNhat(dt, tocDo, huong, camX, camZ), huy() }
 * diDuoc(x, z) → true nếu đứng được; diem: [{x, z}] các điểm tới; ngauNhien: hàm 0..1 (test truyền hàm có hạt giống) */
export function taoNguoiDao({ tao, diDuoc, diem, toc = 1.15, ngauNhien = Math.random, ids = VAI_DAO }) {
  const chon = a => a[Math.floor(ngauNhien() * a.length) % a.length];
  const nguoi = ids.map((id, i) => {
    const d = diem[(i * 3) % diem.length], t = tao(id);
    const n = { id, t, x: d.x + (i - 2) * 0.7, z: d.z, huong: 0, dich: null, cho: 0.4 + i * 0.5, dangDi: false, quang: 0 };
    if (!diDuoc(n.x, n.z)) { n.x = d.x; n.z = d.z; }
    t.root.position.set(n.x, 0, n.z);
    return n;
  });

  function diemMoi(n) {
    if (ngauNhien() < 0.3) {   // tới đứng cạnh một vai khác
      const ban = chon(nguoi.filter(o => o !== n));
      const goc = ngauNhien() * Math.PI * 2, x = ban.x + Math.cos(goc) * 0.9, z = ban.z + Math.sin(goc) * 0.9;
      if (diDuoc(x, z)) return { x, z };
    }
    for (let k = 0; k < 6; k++) {
      const d = chon(diem), x = d.x + (ngauNhien() - .5) * 1.6, z = d.z + (ngauNhien() - .5) * 1.6;
      if (diDuoc(x, z) && Math.hypot(x - n.x, z - n.z) > 2) return { x, z };
    }
    return null;
  }

  function capNhat(dt, camX, camZ) {
    for (const n of nguoi) {
      if (n.cho > 0) { n.cho -= dt; n.dangDi = false; }
      else if (!n.dich) { n.dich = diemMoi(n); if (!n.dich) n.cho = 1; }
      if (n.dich && n.cho <= 0) {
        const dx = n.dich.x - n.x, dz = n.dich.z - n.z, kc = Math.hypot(dx, dz), buoc = toc * dt;
        if (kc <= buoc) { n.x = n.dich.x; n.z = n.dich.z; n.dich = null; n.cho = 2 + ngauNhien() * 3; n.dangDi = false; }
        else {
          const nx = n.x + dx / kc * buoc, nz = n.z + dz / kc * buoc;
          if (diDuoc(nx, nz)) { n.x = nx; n.z = nz; n.huong = Math.atan2(dx, dz); n.dangDi = true; n.quang += buoc; }
          else { n.dich = null; n.cho = 0.5; n.dangDi = false; }
        }
      }
      n.t.root.position.set(n.x, 0, n.z);
      n.t.capNhat(dt, n.dangDi ? toc : 0, n.huong, camX, camZ);
    }
  }
  return { nguoi, capNhat, huy() { nguoi.forEach(n => n.t.huy && n.t.huy()); } };
}
