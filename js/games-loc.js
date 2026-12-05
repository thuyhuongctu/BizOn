/* Lọc nhanh trên games.html (đặc tả 022, PR 4).
 * Mỗi mục trang có data-nhom (chinh, sa-ban, lab, nhanh, cong-cu, ngoai) và data-muc (bộ chọn các thẻ để đếm).
 * Bấm chip: chỉ hiện mục cùng nhóm («Tất cả» hiện hết), ghi ?loc= lên URL, đọc số mục đang hiện qua aria-live.
 * Chỉ đọc và đổi DOM của trang này; không lưu gì, không gửi gì. */
(function () {
  'use strict';
  var bar = document.querySelector('.ar-loc'); if (!bar) return;
  var chips = [].slice.call(bar.querySelectorAll('.ar-chip'));
  var secs = [].slice.call(document.querySelectorAll('main section[data-nhom]'));
  var demEl = document.getElementById('loc-dem');
  var HOP = chips.map(function (c) { return c.getAttribute('data-loc'); });

  function dem() {
    var n = 0;
    secs.forEach(function (s) { if (!s.hidden) n += s.querySelectorAll(s.getAttribute('data-muc')).length; });
    if (demEl) demEl.textContent = n;
  }
  function chon(loc, ghiUrl) {
    if (HOP.indexOf(loc) < 0) loc = '';
    chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-loc') === loc ? 'true' : 'false'); });
    secs.forEach(function (s) { s.hidden = !!loc && s.getAttribute('data-nhom') !== loc; });
    var ps = document.getElementById('ar-ps'); if (ps) ps.hidden = !!loc;   // dải CH Play chỉ hiện ở «Tất cả»
    dem();
    if (ghiUrl) {
      try {
        var u = new URL(location.href);
        if (loc) u.searchParams.set('loc', loc); else u.searchParams.delete('loc');
        history.replaceState(history.state, '', u.pathname + u.search + u.hash);
      } catch (e) {}
    }
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chon(c.getAttribute('data-loc'), true);
      /* đã cuộn qua thanh lọc thì đưa đầu danh sách về ngay dưới thanh */
      var top = bar.getBoundingClientRect().top;
      if (top <= parseFloat(getComputedStyle(bar).top) + 1) {
        var first = secs.filter(function (s) { return !s.hidden; })[0];
        if (first) window.scrollTo(0, first.getBoundingClientRect().top + window.scrollY - bar.getBoundingClientRect().bottom - 12);
      }
    });
  });
  var q = null; try { q = new URLSearchParams(location.search).get('loc'); } catch (e) {}
  /* games-clay.js vẽ thẻ game khi DOMContentLoaded: đếm sau khi vẽ xong */
  function batDau() { chon(q || '', false); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(batDau, 0); });
  else setTimeout(batDau, 0);
  window.addEventListener('load', dem);
})();
