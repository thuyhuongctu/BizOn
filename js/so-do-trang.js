/* Sơ đồ trang (đặc tả 017, PR 2 – 02/12/2026): dựng danh sách từ window.BZ_SITE (js/bizon-clay-nav.js),
   cùng nguồn với menu và chân trang, nên thêm trang vào menu là trang này tự có. Nạp SAU bizon-clay-nav.js. */
(function(){
  var S = window.BZ_SITE, box = document.getElementById('so-do');
  if (!S || !box) return;
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  function item(it){
    return '<li><a href="'+esc(it.href)+'"><b data-en="'+esc(it.en)+'">'+esc(it.vi)+'</b>'
      + (it.dvi ? '<span data-en="'+esc(it.den)+'">'+esc(it.dvi)+'</span>' : '') + '</a></li>';
  }
  function block(vi, en, items){
    return '<section class="clay-card"><h2 data-en="'+esc(en)+'">'+esc(vi)+'</h2><ul>' + items.map(item).join('') + '</ul></section>';
  }
  box.innerHTML = block('Bắt đầu', 'Start', [S.home, { href: S.cta.href, vi: S.cta.vi, en: S.cta.en }])
    + S.groups.map(function(g){ return block(g.vi, g.en, g.items); }).join('')
    + block('Pháp lý', 'Legal', S.legal);
  if (window.clayRefreshLang) window.clayRefreshLang();
})();
