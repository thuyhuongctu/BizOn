/* Dựng danh sách tin từ window.BZ_NEWS (js/tin-tuc-data.js) – đặc tả 017, PR 4 (02/12/2026).
   Dùng ở hai chỗ:
   - tin-tuc.html: <ul id="tt-list"> đủ tin + bộ lọc <div id="tt-loc"> (nút aria-pressed, đọc/ghi ?loai=);
   - trang chủ: <ul id="hp-tin-moi" data-so="3"> chỉ 3 tin đầu.
   Chữ song ngữ dùng data-en để bizon-clay-i18n.js đổi; nạp SAU bizon-clay-i18n.js và tin-tuc-data.js. */
(function(){
  var NEWS = window.BZ_NEWS, TYPES = window.BZ_NEWS_TYPES;
  if (!NEWS || !TYPES) return;
  var THANG = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function type(id){ for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i]; return { id:id, vi:id, en:id }; }
  function ngayVi(d){ var p = d.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function ngayEn(d){ var p = d.split('-'); return (+p[2]) + ' ' + THANG[+p[1] - 1] + ' ' + p[0]; }
  /* Tin đã sắp mới nhất trước trong tệp dữ liệu; sắp lại cho chắc (ngày giảm dần, giữ thứ tự khi trùng ngày) */
  var list = NEWS.map(function(n, i){ return { n:n, i:i }; })
    .sort(function(a, b){ return a.n.ngay < b.n.ngay ? 1 : a.n.ngay > b.n.ngay ? -1 : a.i - b.i; })
    .map(function(x){ return x.n; });
  window.BZ_NEWS_SORTED = list;

  function card(n, h){
    var t = type(n.loai);
    return '<li class="tt-item" id="tin-' + esc(n.id) + '" data-loai="' + esc(n.loai) + '"><article>'
      + '<p class="tt-meta"><time datetime="' + esc(n.ngay) + '" data-en="' + esc(ngayEn(n.ngay)) + '">' + esc(ngayVi(n.ngay)) + '</time>'
      + '<span class="tt-loai tt-' + esc(n.loai) + '" data-en="' + esc(t.en) + '">' + esc(t.vi) + '</span></p>'
      + '<' + h + ' class="tt-t"><a href="' + esc(n.href) + '" data-en="' + esc(n.en.t) + '">' + esc(n.vi.t) + '</a></' + h + '>'
      + '<p class="tt-s" data-en="' + esc(n.en.s) + '">' + esc(n.vi.s) + '</p>'
      + '</article></li>';
  }

  /* Trang chủ: 3 tin đầu */
  var hp = document.getElementById('hp-tin-moi');
  if (hp) {
    var so = parseInt(hp.getAttribute('data-so'), 10) || 3;
    hp.innerHTML = list.slice(0, so).map(function(n){ return card(n, 'h3'); }).join('');
  }

  /* Trang Tin tức: đủ tin + bộ lọc */
  var box = document.getElementById('tt-list'), loc = document.getElementById('tt-loc');
  if (box) {
    box.innerHTML = list.map(function(n){ return card(n, 'h2'); }).join('');
    box.removeAttribute('data-cho-ve');   // bỏ chỗ giữ sẵn (đặc tả 022, PR 4)
    var empty = document.getElementById('tt-empty');
    if (loc) {
      var btns = [{ id:'', vi:'Tất cả', en:'All' }].concat(TYPES);
      loc.innerHTML = btns.map(function(b){
        return '<button type="button" class="tt-btn" data-loai="' + esc(b.id) + '" aria-pressed="false" data-en="' + esc(b.en) + '">' + esc(b.vi) + '</button>';
      }).join('');
      var chon = function(id, ghi){
        var ok = false;
        for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) ok = true;
        if (!ok) id = '';
        loc.querySelectorAll('.tt-btn').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-loai') === id)); });
        var con = 0;
        box.querySelectorAll('.tt-item').forEach(function(li){
          var hien = !id || li.getAttribute('data-loai') === id;
          li.hidden = !hien; if (hien) con++;
        });
        if (empty) empty.hidden = con > 0;
        var st = document.getElementById('tt-dem');
        if (st) { st.setAttribute('data-en', con + (con === 1 ? ' item' : ' items')); st.setAttribute('data-vi', con + ' tin'); st.textContent = con + ' tin'; }
        if (ghi && window.history && history.replaceState) {
          var u = new URL(location.href);
          if (id) u.searchParams.set('loai', id); else u.searchParams.delete('loai');
          history.replaceState(null, '', u.pathname + u.search + u.hash);
        }
        if (window.clayRefreshLang) window.clayRefreshLang();
      };
      loc.addEventListener('click', function(e){
        var b = e.target.closest ? e.target.closest('.tt-btn') : null;
        if (b) chon(b.getAttribute('data-loai'), true);
      });
      var q = '';
      try { q = new URLSearchParams(location.search).get('loai') || ''; } catch (e) {}
      chon(q, false);
    }
  }
  if (window.clayRefreshLang) window.clayRefreshLang();
})();
