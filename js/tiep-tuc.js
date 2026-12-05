/* Dải «Tiếp tục hành trình» (đặc tả 022, PR 4) – trang chủ và games.html.
 * Đọc hộ chiếu hành trình 3 bậc trên máy (localStorage 'bizon-journey', do js/journey-store.js ghi). Chỉ đọc: không ghi,
 * không gửi mạng. Chạy ĐỒNG BỘ ngay sau <div id="bz-tiep-tuc"> để dải có mặt từ lần vẽ đầu (không xô lệch trang).
 * Chữ tạo bằng textContent (tên đội có thể là bất cứ gì); bản tiếng Anh nằm ở data-en, js/bizon-clay-i18n.js đổi khi cần.
 * Liên kết sâu giống js/journey-card.js (gameLink, bản 2D trước): test/tiep-tuc-hanh-trinh.test.js so khớp hai bên. */
(function () {
  'use strict';
  var box = document.getElementById('bz-tiep-tuc'); if (!box) return;
  var p = null;
  try { p = JSON.parse(localStorage.getItem('bizon-journey') || 'null'); } catch (e) { p = null; }
  var TIERS = ['t1', 't2', 't3'], OK = ['pending', 'playing', 'done'];
  if (!p || typeof p !== 'object' || typeof p.journeyId !== 'string' || !p.journeyId || !p.tiers) return;
  for (var i = 0; i < 3; i++) { var t = p.tiers[TIERS[i]]; if (!t || OK.indexOf(t.status) < 0) return; }

  var GAME = { t1: 'ben-phu-sa.html', t2: 'game.html', t3: { durian: 'lab/ho-chieu-sau-rieng-v2.html', brand: 'brand-passport-v2.html' } };
  var TEN = { t1: ['Bến Phù Sa', 'Bến Phù Sa'], t2: ['Bật Nghiệp', 'Bật Nghiệp'], t3: { durian: ['Hộ Chiếu Sầu Riêng', 'Durian Passport'], brand: ['Hộ Chiếu Thương Hiệu', 'Brand Passport'] } };
  var next = null;
  for (var k = 0; k < 3; k++) if (p.tiers[TIERS[k]].status !== 'done') { next = TIERS[k]; break; }
  var variant = p.tiers.t3.variant === 'brand' ? 'brand' : 'durian';

  function el(tag, cls, vi, en) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (vi != null) e.textContent = vi;
    if (en != null) e.setAttribute('data-en', en);
    return e;
  }
  var icon = el('span', 'bz-tt-i'); icon.setAttribute('aria-hidden', 'true'); icon.textContent = next ? '🧭' : '🏁';
  var text = el('div', 'bz-tt-text');
  var nut = el('div', 'bz-tt-nut');
  var team = typeof p.teamName === 'string' && p.teamName ? p.teamName : 'Đội của tôi';
  if (next) {
    var n = TIERS.indexOf(next) + 1;
    var ten = next === 't3' ? TEN.t3[variant] : TEN[next];
    var base = next === 't3' ? GAME.t3[variant] : GAME[next];
    text.appendChild(el('span', 'bz-tt-k', 'Tiếp tục hành trình', 'Continue your journey'));
    var dong = el('span', 'bz-tt-d');
    dong.appendChild(el('b', null, team));
    dong.appendChild(document.createTextNode(' · '));
    dong.appendChild(el('span', null, 'Bậc ' + n + ': ' + ten[0], 'Level ' + n + ': ' + ten[1]));
    text.appendChild(dong);
    var choi = el('a', 'bz-tt-choi', 'Chơi tiếp →', 'Continue →');
    choi.href = encodeURI(base) + '?journey=' + encodeURIComponent(p.journeyId);
    nut.appendChild(choi);
  } else {
    text.appendChild(el('span', 'bz-tt-k', 'Hành trình 3 bậc', '3-level journey'));
    var xong = el('span', 'bz-tt-d');
    xong.appendChild(el('b', null, team));
    xong.appendChild(document.createTextNode(' · '));
    xong.appendChild(el('span', null, 'đã đi xong cả ba bậc. Chúc mừng!', 'finished all three levels. Congratulations!'));
    text.appendChild(xong);
  }
  var xem = el('a', 'bz-tt-xem', 'Xem hộ chiếu', 'View passport'); xem.href = 'hanh-trinh.html';
  nut.appendChild(xem);
  box.appendChild(icon); box.appendChild(text); box.appendChild(nut);
  box.setAttribute('aria-label', 'Tiếp tục hành trình'); box.setAttribute('data-en-aria', 'Continue your journey');
  box.setAttribute('role', 'region');
  box.hidden = false;
})();
