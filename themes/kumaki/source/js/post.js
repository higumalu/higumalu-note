// 來自設計稿 post.html 的行內腳本
(function(){
  var toc=document.querySelector('.toc'),now=document.querySelector('.toc-now'),wide=matchMedia('(min-width:1000px)'),
      links=[].slice.call(toc.querySelectorAll('a')),heads=links.map(function(a){return document.getElementById(decodeURIComponent(a.hash.slice(1)))}),cur=-1,tick=false;
  function spy(){tick=false;var i=-1;heads.forEach(function(h,k){if(h&&h.getBoundingClientRect().top<140)i=k});
    if(i===cur)return;links.forEach(function(a,k){if(k===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
    now.textContent=i<0?'':links[i].textContent;cur=i}
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(spy)}},{passive:true});spy();
  wide.addEventListener('change',function(){toc.open=wide.matches});
  toc.addEventListener('click',function(e){if(e.target.closest('a')&&!wide.matches)toc.open=false});
  // Scrollable boxes must be reachable by keyboard.
  document.querySelectorAll('.prose .table-container, .prose figure.highlight').forEach(function(x,i){if(x.scrollWidth>x.clientWidth){x.tabIndex=0;x.setAttribute('role','region');x.setAttribute('aria-label',(x.matches('figure')?'程式碼 ':'表格 ')+(i+1)+'，可左右捲動')}});
})();
