// 全螢幕選單。打開時沿著網站的斜線從右邊蓋過來（手機和直放的視窗從下面升上來），底下是這一頁的畫；過 0.4 秒，一句英文短句自己一個字母一個字母打出來（每個 30 毫秒），每次打開換一句。
// 關上：右上的叉、Esc、瀏覽器的上一頁，或點一下右邊的畫。做法是打開時在瀏覽紀錄加一筆 {menu:1}，關上就退回去；在選單裡點連結也先退回去再走，所以紀錄裡不會多出東西。
// 打開和關上時在 document 發 kumaki:menu，首頁的換圖（slides.js）聽到就停下或繼續。
(function(){
  var root=document.documentElement,menu=document.getElementById('menu'),bar=document.querySelector('.bar'),btn=document.querySelector('.menu-btn');
  if(!menu||!btn)return;
  var calm=matchMedia('(prefers-reduced-motion:reduce)'),TALL='(max-width:559px),(max-aspect-ratio:5/4)',say=menu.querySelector('.say'),pic=menu.querySelector('.pic'),shown=false,anims=[],still=[],drift=null,dock=null,typing=0,leaving=0,then=null,going=false,byKeys=false,y=0,tail=null,said=null,typed=0,carried='',pace=300;
  var START=400,LETTER=30,PAUSE=260; // 毫秒：開始前、每個字母、短句和作者之間

  /* ================= 開和關 ================= */
  function place(on){ // 捲軸收起來以後，頂列和後面的頁面都留在原位
    root.style.setProperty('--sbw',on?innerWidth-root.clientWidth+'px':'');
    // 按鈕停靠在文章的目錄列上時（dn-docked），打開選單它們會回到頂列。目錄列上先留一份不能按的，選單蓋過去之前、退開之後看起來都沒有動過
    if(on&&root.classList.contains('dn-docked')){
      dock=document.createElement('div');dock.className='menu-dock';dock.setAttribute('aria-hidden','true');
      bar.querySelectorAll('.dn-btn,.menu-btn').forEach(function(x){dock.appendChild(x.cloneNode(true))});document.body.appendChild(dock);
    }else if(!on&&dock){dock.remove();dock=null}
    root.classList.toggle('is-menu',on);
    document.dispatchEvent(new CustomEvent('kumaki:menu',{detail:{keys:byKeys}})); // keys：讀者正在用鍵盤
  }
  function open(fast,keys,from){ // keys：用鍵盤打開的，焦點直接到第一個連結；用滑鼠或手指打開的，焦點在選單本身，不畫框
    if(shown)return;settle();shown=true;byKeys=!!keys;
    if(window.DayNight&&DayNight.finish)DayNight.finish();
    y=scrollY;place(true);paint(from);
    menu.hidden=false;menu.scrollTop=0;menu.classList.add('is-open');
    [].forEach.call(document.body.children,function(x){if(x!==bar&&x!==menu&&!x.inert&&!/^(SCRIPT|STYLE)$/.test(x.tagName)){x.inert=true;still.push(x)}});
    mark();write(from);ready();
    (keys?menu.querySelector('a'):menu).focus({preventScroll:true});
    if(!fast){play(true);menu.querySelectorAll('.menu-main a').forEach(fetchFirst)}
  }
  function close(fast,to){
    if(!shown)return;shown=false;if(left)left.shot=1; // 從別的頁面帶來的選單退開時，點了都不算（from-menu.ejs：hold）
    if(window.DayNight&&DayNight.finish)DayNight.finish();
    cancelAnimationFrame(typing);clearTimeout(typing);
    still.forEach(function(x){x.inert=false});still=[];
    mark();if(!to)btn.focus({preventScroll:true});
    if(fast)settle();else play(false);
  }
  function mark(){btn.setAttribute('aria-expanded',shown);btn.setAttribute('aria-label',shown?'關閉選單':'打開選單');btn.title=shown?'關閉選單':'選單'}
  // 把進行中的動畫收掉，停在該停的樣子
  function settle(){
    anims.forEach(function(a){a.onfinish=null;a.cancel()});anims=[];
    var s=document.querySelector('.menu-sweep');if(s)s.remove();
    menu.classList.remove('is-coming');
    if(!shown&&!menu.hidden){if(drift)drift.cancel();drift=null;menu.hidden=true;menu.classList.remove('is-open');pic.textContent='';place(false);root.style.scrollBehavior='';if(tail)tail.remove();tail=null}
  }

  /* ================= 斜著進場 ================= */
  // 角度永遠是網站那一個（每往下 5 往右 2）。橫的視窗從右邊進來；手機和直放的視窗和首屏一樣，從下面升上來
  function play(on){
    if(calm.matches||!menu.animate){settle();return}
    var W=innerWidth,H=innerHeight,tall=matchMedia(TALL).matches,lean=.4*(tall?W:H),far=tall?H:W,mid=anims.length&&getComputedStyle(menu).clipPath; // 演到一半就反悔：從現在的位置往回走
    anims.forEach(function(a){a.onfinish=null;a.cancel()});anims=[];
    function cut(v){return 'polygon('+(tall?[[0,v],[W,v+lean],[W,H+lean],[0,H+lean]]:[[v,0],[W+lean,0],[W+lean,H],[v+lean,H]]).map(function(p){return p[0]+'px '+p[1]+'px'}).join(',')+')'}
    function put(v){return tall?'translateY('+v+'px) skewY(21.8014deg)':'translateX('+v+'px) skewX(21.8014deg)'}
    var from=mid&&mid!=='none'?mid:cut(on?far:-lean),ease=on?'cubic-bezier(.3,.55,.15,1)':'cubic-bezier(.4,.1,.3,1)',ms=on?400:pace,box=document.querySelector('.menu-sweep');
    menu.classList.toggle('is-coming',on);
    if(!box){box=document.createElement('span');box.className='menu-sweep';box.setAttribute('aria-hidden','true');box.innerHTML='<i></i><i></i>';document.body.appendChild(box)}
    var gap=Math.max(26,far*.05);
    [].forEach.call(box.children,function(f,i){ // 走在前面的兩片：越外面的走得越早，最後三條邊收在一起
      var a=put(far+4),b=put(-lean-(2-i)*gap);
      f.style[tall?'height':'width']=far+lean+gap*2+'px';
      anims.push(f.animate([{transform:on?a:b},{transform:on?b:a}],{duration:ms,delay:on?i*45:(2-i)*30,easing:ease,fill:'both'}));
    });
    var main=menu.animate([{clipPath:from},{clipPath:cut(on?-lean:far)}],{duration:ms,delay:on?90:0,easing:ease,fill:'both'});
    anims.push(main);
    if(y>0){var up='0 '+-Math.min(y,bar.offsetHeight)+'px';anims.push(bar.animate([{translate:on?up:'0 0'},{translate:on?'0 0':up}],{duration:on?250:200,delay:on?240:0,easing:on?'ease-out':'ease-in',fill:'both'}))} // 頁面捲下去時，頂列從上緣滑下來，關上時再收回去
    if(on)glide(tall);else if(drift){drift.playbackRate=-3.5;drift.play()}
    (on?main:anims[0]).onfinish=settle;
  }
  // 首頁和選單是同一張畫，但是捲軸收掉以後選單比較寬，畫會往右跳一下。所以先對準首頁那一張，等色片走過去，再慢慢移到定位；關上時先移回去
  function glide(tall){
    if(drift)drift.cancel();drift=null;
    var a=document.querySelector('.home .hero .pic picture:last-of-type img'),b=pic.querySelector('img');
    if(tall||!a||!b)return;
    a=a.getBoundingClientRect();var r=b.getBoundingClientRect(),x=a.right-r.right,k=a.width/r.width;
    if(!r.width||!x&&k===1||Math.abs(x)>60)return;
    drift=b.animate([{transform:'translateX('+x+'px) scale('+k+')'},{transform:'none'}],{duration:460,delay:320,easing:'cubic-bezier(.35,0,.2,1)',fill:'both'});
  }

  /* ================= 畫 ================= */
  // 這一頁的畫。文章頁平常只載矮的橫幅，打開選單才需要整張；還沒到之前先看到模糊的底色
  function file(k){var m=getComputedStyle(menu).getPropertyValue('--wash').match(/^url\("?(.*)wash-(.+?)\.webp/);return m?m[1]+'hero-'+m[2]+'-'+k+'.webp':''}
  function paint(from){
    if(navigator.connection&&navigator.connection.saveData)return;
    var p=document.createElement('picture'),s=document.createElement('source'),i=document.createElement('img');
    s.media=TALL;s.srcset=file('m');i.alt='';i.decoding='async';
    p.appendChild(s);p.appendChild(i);i.src=file('d');if(!i.src)return;
    if(!i.complete&&!from){i.className='is-new';i.onload=function(){i.className=''};i.onerror=function(){i.remove()}} // 不用 decode()：還在載入時轉了方向，它會算失敗
    pic.replaceChildren(p);
  }
  function early(){ // 滑鼠靠近按鈕就先載
    btn.removeEventListener('pointerenter',early);btn.removeEventListener('focus',early);
    if(navigator.connection&&navigator.connection.saveData)return;
    new Image().src=file(matchMedia(TALL).matches?'m':'d');
  }
  btn.addEventListener('pointerenter',early);btn.addEventListener('focus',early);

  /* ================= 短句 ================= */
  // 每個字母各自一格，一開始就全部排好，只是看不見；現出來時行和字距都不會動。讀螢幕的軟體讀旁邊那份完整的
  // 斜體 f 的頭伸到後面那一格裡，空格看起來就不見了（If you 變成 Ifyou），所以 f 後面的空格寬一點（.gap）。I 和 a 不單獨留在行尾（.stay）
  function spell(p,text){p.textContent='';return text.split('').map(function(c,i){var b=document.createElement('b');b.textContent=c;if(c===' ')b.className=text[i-1]==='f'?'gap':/^ ?[IAa]$/.test(text.slice(i<2?0:i-2,i))?'stay':'';p.appendChild(b);return b})}
  function write(from){ // from：從別的頁面帶過來的短句，和已經打到第幾個字母
    if(!window.Quote){say.hidden=true;return} // 短句的檔案沒載到，選單照樣能用
    var q=said=from&&from.quote||Quote.pick(innerHeight<700?64:999),by=q.author+', '+q.work,one=say.querySelector('.say-text'),two=say.querySelector('.say-by');
    say.className='say'+(q.text.length<=36?' is-short':q.text.length>90?' is-long':'');
    say.querySelector('blockquote p').textContent=q.text;say.querySelector('figcaption').textContent=by;
    var a=spell(one,q.text),b=spell(two,by),all=a.concat(b),n=0,old=say.querySelector('.caret'),work=document.createElement('span');if(old)old.remove();
    work.className='say-work';b.slice(q.author.length+2).forEach(function(x){work.appendChild(x)});two.appendChild(work); // 一行放不下時，作品名稱整個到下一行
    if(calm.matches){all.forEach(function(x){x.classList.add('on')});return}
    var mark=document.createElement('span');mark.className='caret';one.parentNode.appendChild(mark);
    function caret(i){ // 游標是另外一條線，跟著量到的位置走，不碰字母本身。空格可能正好在行尾，所以停在下一個字母前面
      var c=all[i],next=!c||c.textContent===' '?all[i+1]:null,x=(next||c).getBoundingClientRect(),o=one.parentNode.getBoundingClientRect(),z=parseFloat(getComputedStyle(next||c).fontSize);
      mark.style.fontSize=z+'px';mark.style.transform='translate('+((next?x.left-z*.04:x.right+z*.05)-o.left).toFixed(1)+'px,'+(x.bottom-o.top-z*(i<a.length?1.13:1.17)).toFixed(1)+'px)';
    }
    caret(-1);say.classList.add('is-idle');
    var t0=performance.now()+START,last=performance.now();typed=0;
    if(from)t0=last-from.typed*LETTER-(from.typed>a.length?PAUSE:0);
    (function step(){
      var tick=performance.now();if(/\bdn-run\b/.test(root.className))t0+=tick-last;last=tick; // 日夜切換時先停一下：舊畫面是一張靜止的圖，兩邊的字才會一樣
      var t=tick-t0,now=t<0?0:Math.floor(t/LETTER)+1;
      if(now>a.length)now=Math.max(a.length,Math.floor((t-PAUSE)/LETTER)+1);
      now=Math.min(now,all.length);
      if(now>n){
        for(;n<now;n++)all[n].classList.add('on');typed=n;
        caret(n-1);say.classList.remove('is-idle');
      }
      if(n<all.length)typing=requestAnimationFrame(step);else say.classList.add('is-done');
    })();
  }
  // 字型平常用不到，頁面載完、瀏覽器有空時才拿，第一次打開就是對的字
  addEventListener('load',function(){(window.requestIdleCallback||setTimeout)(function(){if(document.fonts)document.fonts.load('italic 500 30px Alegreya').catch(function(){})})});

  /* ================= 瀏覽紀錄 ================= */
  function marked(){return !!(history.state&&history.state.menu)}
  function ask(keys){ // 按按鈕打開
    if(leaving)return;
    try{history.pushState(Object.assign({},history.state,{menu:1}),'')}catch(e){}
    open(false,keys);
  }
  function done(to){drop();close(false,!!to);step(to)} // 按按鈕、Esc、點畫或點同一頁的連結而關上
  function step(to){ // 退回打開選單以前那一筆，然後做 to
    then=to||null;if(leaving)return;
    if(marked()){leaving=setTimeout(back,600);history.back()}else back(); // 沒有退回去的瀏覽器：0.6 秒後照樣往下走
  }
  function back(){clearTimeout(leaving);leaving=0;going=false;var f=then;then=null;if(f)setTimeout(f,0)} // 瀏覽器發完 popstate 還會把頁面捲回原來的地方，所以晚一步
  addEventListener('popstate',function(){if(marked())open();else{if(!going){drop();close()}back()}});
  addEventListener('pageswap',function(e){var v=e.viewTransition,no=function(){};if(v){[v.ready,v.finished,v.updateCallbackDone].forEach(function(x){if(x)x.catch(no)});var a=e.activation&&e.activation.entry,to=a&&a.url?new URL(a.url):null;if(!carried||to&&to.pathname+to.search!==carried)v.skipTransition()}}); // 途中改去別的地方：不演
  addEventListener('pagehide',function(){if(!tail)carry();carried='';going=false;close(true,true)});         // 回到這一頁時，選單不會還蓋著
  addEventListener('pageshow',function(e){if(e.persisted)drop();if(marked()&&!shown)open(true)}); // 在開著選單時重新整理

  function land(){ // 連結指的就是這一頁：搜尋頁把游標放進格子，其他的回到最上面。選單還蓋著的時候就先捲好
    var box=document.getElementById('q');root.style.scrollBehavior='auto';
    if(box)box.focus();else scrollTo(0,0);
    if(menu.hidden)root.style.scrollBehavior='';
  }
  /* ================= 去別的頁面 ================= */
  // 選單一直蓋到新的一頁畫好，再像關選單那樣沿著斜線退開。新的一頁在 head.ejs 開頭接手，有兩種做法：
  //   一、瀏覽器把開著的選單拍下來帶過去（跨頁的 View Transitions），退開的動作在 css/menu.css 的 from-menu
  //   二、不會拍、或拍了不顯示的（Firefox 162 換頁以後，舊的那張圖是空的）：新的一頁一出現就開著同一份選單、同一句短句，再用平常的動作關上
  function ready(){ // 兩頁都要答應（@view-transition）才會拍，所以只在選單開著時加上，平常換頁不受影響。到點連結時才加，Chrome 會來不及
    if(tail||calm.matches||!('onpageswap' in window)||CSS.supports('-moz-appearance','none'))return;
    tail=document.createElement('span');tail.className='menu-tail';tail.setAttribute('aria-hidden','true');tail.innerHTML='<style>@view-transition{navigation:auto}</style><i></i><i></i>';document.body.appendChild(tail);
  }
  function drop(){carried='';try{sessionStorage.removeItem('kumaki-menu')}catch(e){}} // 選單關掉了，或改去別的地方：下一頁不用再蓋著
  function carry(u){ // 第二種做法要帶著短句和這張畫的顏色：下一頁的畫可能不同。名片、RSS 不是部落格的頁面，直接換過去
    if(u)drop();
    if(u&&!calm.matches&&u.origin===location.origin&&/\/$/.test(u.pathname)&&!u.pathname.indexOf(bar.querySelector('.logo a').pathname))carried=u.pathname+u.search;
    if(!carried)return;
    var m={at:Date.now(),to:carried,shot:tail?1:0},v=getComputedStyle(menu);
    if(!tail){m.quote=said;m.typed=typed;m.css=[].filter.call(root.style,function(k){return !k.indexOf('--')}).concat('--press','--halo').map(function(k){return k+':'+(v.getPropertyValue(k)||'transparent')}).join(';');m.logo=getComputedStyle(bar.querySelector('.logo img')).filter}
    try{sessionStorage.setItem('kumaki-menu',JSON.stringify(m))}catch(e){carried=''}
  }
  var left=window.MenuLeft;
  function drawn(go){ // 等新的一頁看得到的圖都解開、畫面也順了（連續兩格都不超過 34 毫秒）才開始，動畫才不會一頓一頓的。最多等半秒
    var end=performance.now()+500,ok=false,last=0,smooth=0;
    Promise.all([].filter.call(document.images,function(i){var b=i.getBoundingClientRect();return b.width&&b.top<innerHeight&&b.bottom>0&&i.decode}).map(function(i){return i.decode().catch(function(){})})).then(function(){ok=true});
    requestAnimationFrame(function look(t){smooth=ok&&t-last<34?smooth+1:0;last=t;if(smooth>1||performance.now()>end)go();else requestAnimationFrame(look)});
  }
  if(left&&left.shot)left.ready.then(function(){drawn(left.go)});
  else if(left&&root.classList.contains('from-page')){ // 沒有 from-page：等太久，頁面已經自己出現了
    root.classList.remove('is-menu');open(true,false,left);left.go();
    drawn(function(){
      if(!shown||going||carried||marked())return; // 讀者已經自己關上、又打開，或點了下一個連結
      y=scrollY;pace=460;close(false,true);pace=300;var box=document.getElementById('q');if(box)box.focus({preventScroll:true});else{var d=document.body;d.tabIndex=-1;d.focus({preventScroll:true});d.blur();d.removeAttribute('tabindex')} // 之後按 Tab 從頁首開始
    });
  }
  // 選單打開時先拿主要的頁面，其他的等滑鼠靠近才拿，點下去就不必等網路
  var warm={};
  function fetchFirst(a){if(warm[a.href]||a.hasAttribute('aria-current')||!window.fetch||navigator.connection&&navigator.connection.saveData)return;warm[a.href]=1;fetch(a.href,{priority:'low'}).catch(function(){})}
  menu.addEventListener('pointerover',function(e){var a=e.target.closest('.menu-main a,.menu-more a');if(a)fetchFirst(a)});

  function follow(e){
    var a=shown&&e.target.closest('a[href]');
    if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target&&a.target!=='_self')return;
    var u=new URL(a.href),here=u.origin===location.origin&&u.pathname===location.pathname&&(!u.search||u.search===location.search);
    e.preventDefault();
    if(here&&!u.hash){a.blur();y=document.getElementById('q')?y:0;close(false,true);land();done(function(){requestAnimationFrame(function(){setTimeout(land,0)})});return} // Chrome 退回上一筆以後還會再捲一次，所以等下一格
    // 先退一步再走，和直接點頁面上的連結一樣：新的一頁按上一頁，會馬上回到剛才讀的地方。別的頁面載入以前，選單一直蓋著
    going=true;step(function(){if(here){a.blur();root.style.scrollBehavior='auto';y=1e4;close(false,true)}else carry(u);location.href=u.href});
  }
  menu.addEventListener('click',follow);bar.addEventListener('click',follow);
  // 點一下畫也會關上。從文字那邊按住拖過來的（選取文字）不算
  var onPic=false;menu.addEventListener('pointerdown',function(e){onPic=!e.target.closest('.menu-text')});
  menu.addEventListener('click',function(e){if(shown&&onPic&&!e.target.closest('.menu-text')&&getSelection().isCollapsed)done()});

  btn.addEventListener('click',function(e){if(shown)done();else ask(!e.detail)}); // detail 是 0：用 Enter 或空白鍵按的
  document.addEventListener('click',function(e){if(anims.length&&e.target.closest&&e.target.closest('.dn-btn'))settle()},true); // 還在開或關時按了日夜：先到位，光才走在對的畫面上
  document.addEventListener('keydown',function(e){
    if(!shown)return;
    if(e.key==='Escape'){e.preventDefault();done();return}
    if(e.key!=='Tab')return;byKeys=true;
    var f=[].filter.call(document.querySelectorAll('.bar a[href],.bar button,.menu a[href]'),function(x){return x.offsetWidth&&getComputedStyle(x).visibility==='visible'}),at=document.activeElement,i=f.indexOf(at);
    if(at===menu){e.preventDefault();(e.shiftKey?btn:menu.querySelector('a')).focus()}
    else if(e.shiftKey?i<=0:i===f.length-1||i<0){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}
  });
})();
