/* «Thử 30 giây» trên trang chủ (đặc tả 022, PR 2; chị chọn hướng B «Đường container», 05/12/2026).
 * Khách chọn một trong bốn đường cho container sầu riêng đầu tiên; kết quả tính bằng chính lõi mô phỏng Hộ Chiếu Sầu Riêng
 * (lab/ho-chieu-sau-rieng-data.js + -engine.js, chỉ tải khi khối sắp vào màn hình hoặc khi bấm), không có công thức riêng.
 * Ván mẫu cố định: vai Cơ sở đóng gói, hạt giống 20261205, vụ 1, tính theo kỳ vọng (DurianEngine.forecast).
 * Chữ mới bơm vào đều có data-en; sau khi bơm gọi clayRefreshLang() để theo ngôn ngữ đang chọn. Không lưu, không gửi gì. */
(function () {
  'use strict';
  var box = document.getElementById('thu-30-giay'); if (!box) return;
  var kq = box.querySelector('.t30-kq'), duong = [].slice.call(box.querySelectorAll('.t30-duong'));
  var CAN = { area: ['mã số vùng trồng', 'a growing-area code'], pack: ['mã cơ sở đóng gói', 'a packing-facility code'],
    freezer: ['kho cấp đông', 'cold storage'], test: ['xét nghiệm dư lượng', 'residue testing'] };
  var dangTai = null, KQ = null;

  function taiLoi() {
    if (dangTai) return dangTai;
    dangTai = new Promise(function (ok, loi) {
      var n = 0;
      ['lab/ho-chieu-sau-rieng-data.js', 'lab/ho-chieu-sau-rieng-engine.js'].forEach(function (src) {
        if (src.indexOf('data') > 0 ? window.DurianData : window.DurianEngine) { if (++n === 2) ok(); return; }
        var s = document.createElement('script'); s.src = src; s.async = false;
        s.onload = function () { if (++n === 2) ok(); }; s.onerror = loi;
        document.head.appendChild(s);
      });
    }).then(tinhHet);
    return dangTai;
  }
  function tinhHet() {
    var D = window.DurianData, E = window.DurianEngine, ST = E.newGame(D, 'packer', 20261205);
    KQ = {};
    duong.forEach(function (b) {
      var id = b.getAttribute('data-k'), ch = D.channels.filter(function (c) { return c.id === id; })[0];
      var alloc = {}; D.channels.forEach(function (c) { alloc[c.id] = c.id === id ? 100 : 0; });
      var f = E.forecast(D, ST, { priority: 'finance', linked: 0, induce: false, alloc: alloc, intel: [], option: 0 });
      var bc = f.byChannel.filter(function (x) { return x.id === id; })[0] || { qty: 0 };
      var tong = f.byChannel.reduce(function (s, x) { return s + x.qty; }, 0);
      KQ[id] = { niemYet: ch.priceMult * f.depotEstimate, qty: bc.qty, tong: tong, cap: ch.cap,
        nhan: tong ? f.revenue * 1000 / tong : 0, lai: f.profit,
        thieu: (ch.needs || []).filter(function (n) { return !(n === 'test' ? ST.assets.test >= 2 : ST.assets[n]); }) };
    });
    window.__bzThu30 = { san: true, kq: KQ };
  }
  function so(x, d) { return x.toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function soEn(x, d) { return x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function el(tag, cls, vi, en) {
    var e = document.createElement(tag); if (cls) e.className = cls;
    if (vi != null) e.textContent = vi; if (en != null) e.setAttribute('data-en', en);
    return e;
  }
  function vsao(id, r) {
    if (r.thieu.length) {
      var vi = r.thieu.map(function (n) { return CAN[n][0]; }).join(' và '), en = r.thieu.map(function (n) { return CAN[n][1]; }).join(' and ');
      return ['Giá niêm yết ' + so(r.niemYet, 1) + ' nghìn/kg là cao, nhưng đường này đòi ' + vi + '. Cơ sở của bạn chưa có, nên lô hàng không qua được và quay về bán ở vựa trong nước.'
        + (id === 'CN' ? ' Yêu cầu này nằm trong Nghị định thư kiểm dịch sầu riêng Việt Nam – Trung Quốc (2022).' : ''),
        'The list price of ' + soEn(r.niemYet, 1) + 'k VND/kg is high, but this route requires ' + en + '. Your facility does not have it yet, so the shipment cannot go through and is sold at a domestic depot instead.'
        + (id === 'CN' ? ' The rule comes from the 2022 Viet Nam–China phytosanitary protocol for durian.' : '')];
    }
    if (r.cap && r.qty < r.tong) return ['Không cần giấy tờ riêng, nhưng đường này chỉ nhận khoảng ' + so(r.cap, 0) + ' tấn mỗi vụ; phần còn lại bán trong nước. Vụ này có lãi, nhưng cửa khẩu có thể ùn tắc hoặc đóng bất ngờ.',
      'No special papers needed, but this route only takes about ' + soEn(r.cap, 0) + ' tonnes a season; the rest is sold at home. You make a profit this season, but border gates can jam or close without warning.'];
    return ['Bán an toàn, nhưng giá ở vựa trong nước chỉ hơn giá mua vào một chút, không đủ bù chi phí cả vụ.',
      'A safe sale, but the domestic depot pays only a little above your purchase price, not enough to cover the season\'s costs.'];
  }
  function hien(b) {
    var id = b.getAttribute('data-k'), r = KQ[id];
    duong.forEach(function (x) {
      x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); x.classList.remove('bi-chan', 'chay');
      x.querySelector('.t30-cont').style.removeProperty('--den');
    });
    void b.offsetWidth;
    b.style.setProperty('--den', r.thieu.length ? '78%' : '100%');
    b.classList.add('chay'); if (r.thieu.length) b.classList.add('bi-chan');
    while (kq.firstChild) kq.removeChild(kq.firstChild);
    if (r.thieu.length) kq.appendChild(el('p', 't30-chan', 'Bị chặn ở cửa khẩu.', 'Stopped at the border.'));
    var dong = el('p', 't30-so');
    dong.appendChild(el('span', null, 'Giá bạn thực nhận: ', 'Price you actually get: '));
    dong.appendChild(el('b', null, so(r.nhan, 1), soEn(r.nhan, 1)));
    dong.appendChild(el('span', null, ' nghìn/kg · lãi vụ: ', 'k VND/kg · season profit: '));
    dong.appendChild(el('b', r.lai >= 0 ? 'lai' : 'lo', (r.lai >= 0 ? '+' : '−') + so(Math.abs(r.lai), 2), (r.lai >= 0 ? '+' : '−') + soEn(Math.abs(r.lai), 2)));
    dong.appendChild(el('span', null, ' tỷ đ', ' bn VND'));
    kq.appendChild(dong);
    var v = vsao(id, r), p = el('p', 't30-vs');
    p.appendChild(el('b', null, 'Vì sao? ', 'Why? ')); p.appendChild(el('span', null, v[0], v[1]));
    kq.appendChild(p);
    var a = el('a', 't30-cta', 'Chơi trọn vòng với lựa chọn này →', 'Play the full round with this choice →');
    a.href = 'lab/ho-chieu-sau-rieng.html?thu=' + id;
    kq.appendChild(a);
    kq.appendChild(el('p', 't30-ng', 'Tính bằng chính lõi mô phỏng của Hộ Chiếu Sầu Riêng: vai Cơ sở đóng gói, vụ 1, theo kỳ vọng (không ngẫu nhiên).',
      'Computed with the Durian Passport simulation core itself: packing-facility role, season 1, expected values (no randomness).'));
    kq.hidden = false;
    if (window.clayRefreshLang) window.clayRefreshLang();
  }
  duong.forEach(function (b) {
    b.addEventListener('click', function () { taiLoi().then(function () { hien(b); }); });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); taiLoi(); } }, { rootMargin: '400px 0px' });
    io.observe(box);
  } else taiLoi();
})();
