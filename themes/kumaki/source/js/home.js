// 來自設計稿 home.html 的行內腳本
(function(){
  var btns=[].slice.call(document.querySelectorAll('.topics button')),box=document.getElementById('q'),
      status=document.querySelector('.status'),long=[].slice.call(document.querySelectorAll('.rows>li')),lead=document.querySelector('.is-lead'),notes=[].slice.call(document.querySelectorAll('.log li')),
      more=[].slice.call(document.querySelectorAll('.log details')),topic='';
  function run(){
    var s=box.value.trim().toLowerCase(),hits=0;
    long.forEach(function(li){var ok=(!topic||li.dataset.t===topic)&&(!s||li.dataset.q.indexOf(s)>-1);li.hidden=!ok;if(ok)hits+=li.querySelectorAll('ol li').length||1});
    if(!s&&!topic)lead.hidden=true; // 沒有篩選時，最新一篇已經在首屏
    notes.forEach(function(li){var ok=!s||li.dataset.q.indexOf(s)>-1;li.hidden=!ok;if(ok&&s&&!topic)hits++});
    document.querySelectorAll('.log').forEach(function(x){x.hidden=!!topic||!x.querySelector('li:not([hidden])')});
    more.forEach(function(d){d.open=!!s});
    status.hidden=!s;
    if(s)status.textContent=hits?'找到 '+hits+' 篇符合「'+box.value.trim()+'」的文章':'找不到符合「'+box.value.trim()+'」的文章，換個關鍵字試試。';
  }
  var swap=document.getElementById('swap'),pic=document.getElementById('pic');
  swap.hidden=false;swap.addEventListener('click',function(){Covers.swap(pic,swap)});
  addEventListener('load',function(){setTimeout(Covers.ready,600)});
  function pick(b){topic=b.dataset.f;btns.forEach(function(x){x.setAttribute('aria-pressed',x===b)});run()}
  btns.forEach(function(b){b.addEventListener('click',function(){pick(b)})});
  box.addEventListener('input',run);
  // pydicomRT 與學生時期是頁面下方的段落，篩選或搜尋時會收起來：先回到「全部」再捲過去
  function open(hash){
    var to=/^#(pydicomrt|student)$/.test(hash)&&document.getElementById(hash.slice(1));if(!to)return;
    if(topic||box.value){box.value='';pick(btns[0])}
    to.scrollIntoView();
  }
  document.querySelectorAll('.topics a').forEach(function(a){a.addEventListener('click',function(){open(a.hash)})});
  addEventListener('hashchange',function(){open(location.hash)});
  // 文章頁的標籤與主題連過來時（?q= 或 ?topic=），直接套用
  var ask=new URLSearchParams(location.search),from=btns.filter(function(b){return b.dataset.f&&b.dataset.f===ask.get('topic')})[0];
  if(from)pick(from);if(ask.get('q')){box.value=ask.get('q');run()}
  open(location.hash);
  document.querySelector('.search').addEventListener('submit',function(e){e.preventDefault()});
  function focusSearch(){if(location.hash==='#search')box.focus()}
  addEventListener('hashchange',focusSearch);
  addEventListener('load',function(){if(!ask.get('q'))setTimeout(focusSearch,0)}); // 等瀏覽器捲到 #search 之後再聚焦，不然會被取消
  document.querySelectorAll('a[href="#search"]').forEach(function(a){a.addEventListener('click',function(){setTimeout(function(){box.focus()},0)})});
})();
