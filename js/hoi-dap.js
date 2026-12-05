/* Dựng trang Hỏi đáp từ window.BZ_FAQ (js/hoi-dap-data.js) – đặc tả 017, PR 4 (02/12/2026).
   Mỗi câu là một <details id="…">; địa chỉ có #id thì mở sẵn câu đó và cuộn tới. Thêm JSON-LD FAQPage
   theo ngôn ngữ đang xem. Nạp SAU bizon-clay-i18n.js và hoi-dap-data.js. */
(function(){
  var G = window.BZ_FAQ, box = document.getElementById('hd-list'), toc = document.getElementById('hd-toc');
  if (!G || !box) return;
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  box.innerHTML = G.map(function(g){
    return '<section class="hd-group" id="' + esc(g.id) + '" aria-labelledby="' + esc(g.id) + '-h">'
      + '<h2 id="' + esc(g.id) + '-h" data-en="' + esc(g.en) + '">' + esc(g.vi) + '</h2>'
      + (g.ghi ? '<p class="hd-ghi"><a href="' + esc(g.ghi.href) + '" data-en="' + esc(g.ghi.en) + '">' + esc(g.ghi.vi) + '</a></p>' : '')
      + g.items.map(function(it){
          return '<details class="hd-q" id="' + esc(it.id) + '"><summary data-en="' + esc(it.en.q) + '">' + esc(it.vi.q) + '</summary>'
            + '<div class="hd-a"><p data-en="' + esc(it.en.a) + '">' + esc(it.vi.a) + '</p>'
            + '<p class="hd-link"><a href="#' + esc(it.id) + '" data-en="Link to this question">Liên kết tới câu này</a></p></div></details>';
        }).join('')
      + '</section>';
  }).join('');
  box.removeAttribute('data-cho-ve');   // bỏ chỗ giữ sẵn (đặc tả 022, PR 4)
  if (toc) toc.innerHTML = G.map(function(g){
    return '<li><a href="#' + esc(g.id) + '" data-en="' + esc(g.en) + '">' + esc(g.vi) + '</a></li>';
  }).join('');

  function mo(){
    var id = decodeURIComponent((location.hash || '').slice(1));
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true;
    el.scrollIntoView({ block:'start' });
    if (el.tagName === 'DETAILS') { var s = el.querySelector('summary'); if (s) s.focus({ preventScroll:true }); }
  }
  window.addEventListener('hashchange', mo);

  function ld(){
    var lang = window.clayCurrentLang ? window.clayCurrentLang() : 'vi';
    var old = document.getElementById('hd-ld'); if (old) old.remove();
    var data = { '@context':'https://schema.org', '@type':'FAQPage', inLanguage: lang, mainEntity: [] };
    G.forEach(function(g){ g.items.forEach(function(it){
      var t = it[lang] || it.vi;
      data.mainEntity.push({ '@type':'Question', name: t.q, acceptedAnswer: { '@type':'Answer', text: t.a } });
    }); });
    var sc = document.createElement('script'); sc.type = 'application/ld+json'; sc.id = 'hd-ld';
    sc.textContent = JSON.stringify(data); document.head.appendChild(sc);
  }
  window.addEventListener('bizon:langchange', ld);
  if (window.clayRefreshLang) window.clayRefreshLang();
  ld();
  mo();
})();
