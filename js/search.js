// 搜尋頁：讀 search.xml 找標題、標籤和內文。每個詞都要出現才算；標題裡有的排前面。
(function(){
  var part=document.querySelector('.find'),box=document.getElementById('q'),status=part.querySelector('.status'),list=part.querySelector('.hits'),
      items=[].slice.call(list.children),text=null,state='idle';
  // 全形英數和標點當成半形比對；字數不變，位置才對得上
  function fold(s){return s.toLowerCase().replace(/[\uff01-\uff5e]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0xfee0)})}
  function words(){return fold(box.value).split(/\s+/).filter(Boolean)}
  function load(){
    if(state!=='idle')return;state='loading';
    fetch(part.dataset.index).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(xml){
      var doc=new DOMParser().parseFromString(xml,'application/xml');text={};
      [].forEach.call(doc.getElementsByTagName('entry'),function(e){
        var html=e.getElementsByTagName('content')[0].textContent.replace(/<td class="gutter">[\s\S]*?<\/td>/g,'').replace(/<(?:br|\/p|\/li|\/h\d|\/td|\/th|\/tr)\b[^>]*>/g,' ').replace(/<[^>]+>/g,'');
        text[e.getElementsByTagName('url')[0].textContent]=(new DOMParser().parseFromString(html,'text/html').body.textContent||'').replace(/\s+/g,' ').trim();
      });
      state='ready';run();
    }).catch(function(){state='failed';run()});
  }
  function body(li){var u=li.dataset.url;return text&&(text[u]||text[decodeURI(u)])||''}
  function mark(p,s,ks){ // plain text in, matched words wrapped in <mark>
    var re=new RegExp(ks.map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|'),'g'),low=fold(s),at=0,m;
    while(m=re.exec(low)){var x=document.createElement('mark');x.textContent=s.slice(m.index,m.index+m[0].length);p.append(s.slice(at,m.index),x);at=m.index+m[0].length}
    p.append(s.slice(at));
  }
  function run(){
    var ks=words(),hits=[];
    items.forEach(function(li){
      var old=li.querySelector('.snip');if(old)old.remove();
      if(!ks.length){li.hidden=false;return}
      var head=fold(li.dataset.q),b=body(li),low=fold(b),title=fold(li.querySelector('a').textContent);
      li.hidden=!ks.every(function(k){return head.indexOf(k)>-1||low.indexOf(k)>-1});
      if(li.hidden)return;
      hits.push({li:li,score:ks.filter(function(k){return title.indexOf(k)>-1}).length*2+ks.filter(function(k){return head.indexOf(k)>-1}).length});
      var at=ks.map(function(k){return low.indexOf(k)}).filter(function(i){return i>-1})[0];
      if(at===undefined)return;
      var from=Math.max(0,at-30);if(from)from+=/^\w*\s*/.exec(b.slice(from,at))[0].length; // do not start inside a word
      var p=document.createElement('p');p.className='snip';
      mark(p,(from?'…':'')+b.slice(from,from+140)+(from+140<b.length?'…':''),ks);li.appendChild(p);
    });
    // newest first, unless a title matches better
    (ks.length?hits.sort(function(a,b){return b.score-a.score||items.indexOf(a.li)-items.indexOf(b.li)}).map(function(h){return h.li}):items).forEach(function(li){list.appendChild(li)});
    status.hidden=!ks.length;
    var q='「'+box.value.trim()+'」';
    if(ks.length)status.textContent=state==='loading'?'正在讀取文章內容…':(hits.length?'找到 '+hits.length+' 篇符合'+q+'的文章':'找不到符合'+q+'的文章，換個關鍵字試試。')+(state==='failed'?'（內文讀取失敗，這次只找了標題和標籤）':'');
  }
  var wait;
  box.addEventListener('input',function(){load();clearTimeout(wait);wait=setTimeout(function(){run();
    var u=new URL(location.href);if(box.value.trim())u.searchParams.set('q',box.value.trim());else u.searchParams.delete('q');try{history.replaceState(null,'',u)}catch(e){}},120)});
  part.querySelector('form').addEventListener('submit',function(e){e.preventDefault();load();run()});
  var ask=new URLSearchParams(location.search).get('q');
  if(ask){box.value=ask;load();run()}
  // 進這一頁就是要打字，所以游標直接放進格子裡；不捲動，標題和頂列都還看得到（舊網址 #search 由瀏覽器自己捲過去）
  addEventListener('load',function(){[0,300].forEach(function(ms){setTimeout(function(){if(document.activeElement===document.body)box.focus({preventScroll:location.hash!=='#search'||!!ask})},ms)})}); // 兩次：捲到 #search 時瀏覽器有時會把游標拿走
  // 已經在這一頁時，頂列的放大鏡不必重新載入（選單開著時由 js/menu.js 處理）
  document.querySelectorAll('.bar a[href$="/search/"]').forEach(function(a){a.addEventListener('click',function(e){
    if(document.documentElement.classList.contains('is-menu')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();box.focus();
  })});
})();
