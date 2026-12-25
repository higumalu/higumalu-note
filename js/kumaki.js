// 設計稿以外的行為：首頁按 Enter 查全文、圖片開大圖、小圖不放大、留言。
(function(){
  function all(s,x){return [].slice.call((x||document).querySelectorAll(s))}

  // 首頁的搜尋框只比對標題和標籤；按 Enter 或點連結就到搜尋頁查內文。
  var form=document.querySelector('.home .search');
  if(form){
    var box=form.querySelector('input'),status=document.querySelector('.status');
    var full=function(){return form.getAttribute('action')+'?q='+encodeURIComponent(box.value.trim())};
    form.addEventListener('submit',function(){location.href=box.value.trim()?full():form.getAttribute('action')});
    var offer=function(){
      if(status.hidden||!box.value.trim()||status.querySelector('a'))return;
      var a=document.createElement('a');a.href=full();a.textContent='連內文一起找';status.append(' ',a);
    };
    new MutationObserver(offer).observe(status,{childList:true,attributes:true});offer();
  }

  // 比欄位窄的圖維持原本大小，不拉大
  all('.prose img').forEach(function(i){
    function fit(){var w=i.naturalWidth;if(w&&w<700&&!/\.svg(\?|$)/.test(i.src))i.classList.add('is-small')}
    if(i.complete)fit();else i.addEventListener('load',fit);
  });

  // 開大圖：點一下看整張，再點一下看原尺寸；左右鍵換圖，Esc 關閉
  var links=all('.prose a[data-zoom]');
  if(links.length&&window.HTMLDialogElement){
    var d=document.createElement('dialog'),n=0;d.className='zoom';d.tabIndex=-1;d.setAttribute('aria-label','圖片');
    d.innerHTML='<div class="zoom-view"><img alt=""></div><p class="zoom-bar"><span class="zoom-text"></span><button type="button" data-go="-1">上一張</button><button type="button" data-go="1">下一張</button><button type="button" data-go="0">關閉</button></p>';
    var img=d.querySelector('img'),view=d.firstChild;
    var show=function(i){
      n=(i+links.length)%links.length;var src=links[n].querySelector('img');
      d.classList.remove('is-real');img.src=links[n].href;img.alt=src.alt;
      d.querySelector('.zoom-text').textContent=links.length>1?(n+1)+' / '+links.length:'';
    };
    all('button',d).forEach(function(b){if(b.dataset.go!=='0')b.hidden=links.length<2;b.addEventListener('click',function(){if(b.dataset.go==='0')d.close();else show(n+ +b.dataset.go)})});
    view.addEventListener('click',function(e){if(e.target===img)d.classList.toggle('is-real');else d.close()});
    d.addEventListener('keydown',function(e){if(links.length>1&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&!d.classList.contains('is-real')){e.preventDefault();show(n+(e.key==='ArrowLeft'?-1:1))}});
    d.addEventListener('close',function(){links[n].focus({preventScroll:true})});
    links.forEach(function(a,i){a.addEventListener('click',function(e){
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
      e.preventDefault();if(!d.isConnected)document.body.appendChild(d);show(i);d.showModal();d.focus({preventScroll:true});
    })});
  }

  // 目錄很長時，讀到哪一節就把那一項捲進目錄看得到的範圍
  var toc=document.querySelector('.toc');
  if(toc&&window.MutationObserver)new MutationObserver(function(){
    var a=toc.querySelector('a[aria-current]');if(!a||!toc.open)return;
    [toc,toc.querySelector('nav')].forEach(function(x){
      if(x.scrollHeight<=x.clientHeight+1)return;
      var r=a.getBoundingClientRect(),q=x.getBoundingClientRect();
      if(r.top<q.top+40||r.bottom>q.bottom-40)x.scrollTop+=r.top-q.top-x.clientHeight/3;
    });
  }).observe(toc,{subtree:true,attributes:true,attributeFilter:['aria-current']});

  // 行內公式不會斷行：比欄位寬的自成一行、可左右捲動，手機上整頁才不會跟著變寬
  function fitMath(){all('.prose .MathJax_CHTML').forEach(function(m){
    if(m.closest('.MathJax_Display,.MJXc-display'))return;
    m.classList.remove('is-wide');var box=m.closest('p,li,td,th,h2,h3,h4');
    if(box&&!box.closest('table')&&m.getBoundingClientRect().right>box.getBoundingClientRect().right+1)m.classList.add('is-wide');
  })}
  addEventListener('load',function(){if(window.MathJax&&MathJax.Hub){MathJax.Hub.Queue(fitMath);matchMedia('(max-width:640px)').addEventListener('change',fitMath);screen.orientation&&screen.orientation.addEventListener('change',function(){setTimeout(fitMath,200)})}});

  // 留言（Gitalk），只有 _config.yml 啟用時頁面上才有這一塊
  var talk=document.getElementById('comments');
  if(talk){
    var open=function(){if(!window.Gitalk)return;var o=JSON.parse(talk.dataset.gitalk);o.id=decodeURI(location.pathname);talk.textContent='';new window.Gitalk(o).render('comments')};
    talk.querySelector('button').addEventListener('click',open);
    if(talk.dataset.auto==='true')addEventListener('load',open);
  }
})();
