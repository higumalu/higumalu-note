/* 日夜。放在 <head> 同步載入：第一次繪製前就決定好白天或夜晚，不會閃。
   決定順序：讀者按過的選擇（localStorage）→ 系統設定。?theme=dark|light 可暫時指定（截圖用，不記住）。
   按下按鈕，一天的光走過頁面（畫面上不多畫任何東西，只有光在變）：
     天黑（2.4 秒）日光由右往左退，經過三層色片時一片一片亮起來，越來越低、越來越暖：金、玫瑰、紫；
                   夜色從右邊跟上，邊緣和網站的斜線同角度，寬而柔，像影子的邊。
     天亮（1.9 秒）同一道斜邊從右邊進來：先是冷藍的微光，再轉暖，最後是清楚的白天。
     文章捲進內文時用短版（1.1 秒），也淡一點。
   做法：View Transitions 把舊頁和新頁各拍成一層，新頁那層帶一道斜的柔邊滑進來；光是幾條斜的漸層從右往左平移。
   全程只動 transform（translate）和 opacity。不支援的瀏覽器用同樣的光疊在頁面上。任何一步出錯，主題照樣會換。 */
(function(){
  var KEY='higuma-theme',root=document.documentElement,sys=matchMedia('(prefers-color-scheme:dark)'),calm=matchMedia('(prefers-reduced-motion:reduce)');
  var T=.4,SIN=.92848,COS=.37139; // 斜面 "\"：每往下 5 往右 2；漸層方向取它的法線（68.2deg）
  var now,run=null,forced=(location.search.match(/[?&]theme=(dark|light)/)||[])[1];

  function saved(){try{var v=localStorage.getItem(KEY);return v==='dark'||v==='light'?v:null}catch(e){return null}}
  function save(v){try{localStorage.setItem(KEY,v)}catch(e){}}
  function want(){return forced||saved()||(sys.matches?'dark':'light')}
  function label(){
    var b=document.querySelector('.dn-btn');if(!b)return;
    var t=now==='dark'?'切換成亮色':'切換成暗色';b.setAttribute('aria-label',t);b.title=t;
  }
  function chrome(){ // 手機瀏覽器外框的顏色
    var m=document.querySelector('meta[name=theme-color]'),v=root.style.getPropertyValue(now==='dark'?'--n-bar':'--bar').match(/\d+ \d+ \d+/);
    if(m)m.content=v?'rgb('+v[0].replace(/ /g,',')+')':now==='dark'?'#141a36':'#263256';
  }
  function put(v){
    now=v;root.setAttribute('data-theme',v);chrome();label();
  }
  put(want());
  if(window.CoversDark)CoversDark.onchange=chrome;

  /* ================= 幾何 ================= */
  function scene(to){
    var W=root.clientWidth,H=innerHeight,menu=document.querySelector('.menu.is-open'),hero=menu||document.querySelector('.hero'),box=hero&&hero.getBoundingClientRect(); // 選單開著時，光走過的是選單
    var small=!box||box.bottom<H*.5,phone=matchMedia('(max-width:559px),(max-aspect-ratio:5/4)').matches;
    var S={W:W,H:H,set:to==='dark',small:small,phone:phone,box:box,hero:hero,wedge:document.querySelector(menu?'.menu-side':'.wedge'),words:menu?MENU:WORDS,film:hero?hero.querySelectorAll('.film i'):[],dim:root.getAttribute('data-ink')==='light',ms:small?1100:to==='dark'?2400:1900};
    S.soft=small?Math.max(110,W*.15):Math.max(130,W*.19);  // 柔邊的一半寬
    S.pad=T*H+2*S.soft;S.U=W+T*H*.5;                      // U：光走一趟的尺度，窄而高的手機把斜度也算進去
    return S;
  }
  function clamp(x){return x<0?0:x>1?1:x}
  function step(a,b,x){x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
  function sine(x){return .5-.5*Math.cos(Math.PI*clamp(x))}
  function frames(n,f){var k=[];for(var i=0;i<=n;i++){var o=f(i/n);o.offset=i/n;k.push(o)}return k}

  /* 以下的 x 都是「那條斜線在視窗半高處的 x」。
     edgeAt：新頁柔邊的中線。lightAt：天黑時日光的中心，走在夜色前面。天亮時光跟著柔邊走，邊走完了光還繼續往左散。 */
  function edgeAt(S,p){
    var a=S.W+S.pad/2,b=-S.pad/2;
    if(S.small)return a-S.soft*.7+((S.set?b-S.soft*.1:b-S.U*.3)-a+S.soft*.7)*(sine(p)*.55+p*.45);
    if(S.set)return a+(b-a)*Math.pow(sine((p-.12)/1.24)/sine(.88/1.24),1.1);
    return a-S.soft*.45+(b-S.U*.5-a+S.soft*.45)*(sine(p)*.45+p*.55);
  }
  function lightAt(S,p){return S.W+S.U*.62-S.U*2.15*(1-Math.pow(1-p,1.5))} // 從畫面外進來，所以第一格不會跳一下

  /* 斜的柔邊：高 h、柔邊半寬 soft 的漸層遮罩；at 是柔邊在盒子頂端開始的 x。hide=true 時反過來，由實轉透 */
  function edgeMask(h,soft,at,hide){
    var o=[],i,x,v;for(i=0;i<=12;i++){x=i/12;v=x*x*x*(x*(6*x-15)+10);o.push('rgb(0 0 0/'+(hide?1-v:v).toFixed(3)+') '+(COS*h+SIN*(at+2*soft*x)).toFixed(1)+'px')}
    return 'linear-gradient(68.2deg,'+o.join(',')+')';
  }

  /* ================= 光 ================= */
  /* 一道斜的漸層，比視窗寬。stops：[離錨點幾個 U, 'r g b', 不透明度]，由左到右。
     漸層很柔，所以做成四分之一大小再放大：一樣好看，記憶體和重畫只要十六分之一。錨點要在 x 時，平移 x+off。 */
  var K=4;
  function ribbon(S,name,stops){
    var x0=stops[0][0]*S.U,x1=stops[stops.length-1][0]*S.U,n=el('dn-stage dn-'+name),h=Math.ceil(S.H/K);
    n.style.width=Math.ceil((x1-x0+T*S.H)/K)+'px';n.style.height=h+'px';n.style.viewTransitionName='dn-'+name;
    n.style.background='linear-gradient(68.2deg,'+stops.map(function(s){return 'rgb('+s[1]+'/'+(+s[2]).toFixed(3)+') '+(COS*h+SIN*(s[0]*S.U-x0)/K).toFixed(1)+'px'}).join(',')+')';
    return {name:'dn-'+name,node:n,off:x0-T*S.H/2};
  }
  function el(c){var x=document.createElement('div');x.className=c;x.setAttribute('aria-hidden','true');document.body.appendChild(x);return x}
  function lights(S){
    var q=S.small?.62:1;
    if(S.set)return [
      // 日光：前面是很淡的暖白，中心最亮，後面轉成玫瑰。本來就暗、偏藍的畫改用玫瑰到紫的光：金色疊在藍色片上會變灰
      ribbon(S,'glow',S.dim?[[-.8,'255 206 196',0],[-.4,'246 178 186',.14*q],[-.06,'250 170 160',.36*q],[.14,'240 146 172',.38*q],[.38,'206 124 196',.32*q],[.75,'150 110 200',0]]
        :[[-.8,'255 226 200',0],[-.42,'255 218 184',.2*q],[-.08,'255 204 142',.52*q],[.1,'255 184 134',.5*q],[.32,'248 164 152',.3*q],[.62,'226 150 170',0]]),
      // 暮色：正片疊底，玫瑰、紫、靛
      ribbon(S,'dusk',S.dim?[[-.1,'255 232 236',0],[.16,'240 200 226',.5*q],[.42,'206 164 224',.8*q],[.7,'160 136 214',.92*q],[1,'116 110 190',.96*q],[1.9,'90 90 170',.96*q]]
        :[[-.14,'255 226 206',0],[.1,'252 204 190',.5*q],[.32,'234 164 180',.8*q],[.6,'166 128 194',.92*q],[.95,'98 88 160',.96*q],[1.9,'70 70 140',.96*q]])];
    return [
      // 晨光（覆疊，照亮底下的東西而不是蓋上一層霧）：前面冷藍，邊上薔薇，後面轉成淡金，然後清朗
      ribbon(S,'glow',S.dim?[[-.6,'196 200 236',0],[-.3,'200 202 236',.3*q],[-.08,'214 204 240',.5*q],[.12,'244 200 226',.56*q],[.34,'240 198 236',.4*q],[.58,'226 204 244',.18*q],[.82,'224 214 246',0]]
        :[[-.6,'200 204 234',0],[-.3,'204 204 234',.26*q],[-.1,'214 206 238',.44*q],[.12,'255 204 212',.66*q],[.34,'255 214 182',.56*q],[.58,'255 226 200',.26*q],[.82,'255 236 218',0]]),
      // 剛亮的地方還帶一點夜的藍紫（正片疊底）
      ribbon(S,'dusk',[[-.34,'150 160 226',0],[-.12,'150 160 226',.7*q],[.08,'190 178 230',.72*q],[.28,'244 206 220',.5*q],[.5,'255 236 232',.2*q],[.7,'255 246 242',0]])];
  }
  /* 三層色片像彩色玻璃：光從後面經過時，一片一片亮起來。位置直接量畫面上的 .film，所以電腦、手機、文章頁都準。由外到裡 */
  function panes(S){
    if(S.small||S.film.length<3)return [];
    var b=S.box,h=Math.round(b.height+(parseFloat(getComputedStyle(S.hero).getPropertyValue('--fh'))||0)),w=S.wedge.getBoundingClientRect(),st=[],i,o=[];
    for(i=0;i<3;i++)st.push(S.phone?SIN*(w.top-b.top+S.film[i].parentNode.offsetTop+S.film[i].offsetTop)+COS*S.W:SIN*(b.left+S.film[i].offsetLeft+S.film[i].offsetWidth)+COS*h);
    var tone=S.set?['255 248 228','255 228 206','255 204 188']:['214 230 255','255 226 230','255 234 196'],k=S.dim?.55:1;
    for(i=0;i<3;i++){
      var n=el('dn-stage dn-pane'),c=function(a){return 'rgb('+tone[i]+'/'+(a*k).toFixed(3)+') '},from=st[i],to=i<2?st[i+1]:S.phone?from+h:0,g;
      // 亮的一側靠著色片的邊，往裡慢慢淡
      if(S.phone)g='201.8deg,transparent '+(from-.5)+'px,'+c(.6)+(from+.5)+'px,'+c(i<2?.42:0)+(i<2?to-.5:from+(to-from)*.6)+'px,transparent '+(i<2?to+.5:to)+'px';
      else g='68.2deg,transparent '+(i<2?to-.5:0)+'px,'+c(i<2?.4:0)+(i<2?to+.5:from*.12)+'px,'+c(.6)+(from-.5)+'px,transparent '+(from+.5)+'px';
      n.style.top=b.top+'px';n.style.width=S.W+'px';n.style.height=h+'px';n.style.background='linear-gradient('+g+')';n.style.viewTransitionName='dn-p'+(i+1);
      o.push({name:'dn-p'+(i+1),node:n});
    }
    return o;
  }
  function paneAt(S,i,p){ // 第 i 片（由外到裡）在 p 時的亮度
    if(S.set){var m=[.3,.42,.55][i];return p<m?step(m-.2,m,p):1-step(m,m+.34,p)}
    var a=[.28,.38,.48][i];return step(a,a+.2,p)*(1-step(a+.2,.98,p));
  }

  var WORDS=[['.bar','dn-w1','dn-n1'],['.hero .text','dn-w2','dn-n2'],['.hero .foot','dn-w3','dn-n3'],['.picbar','dn-w4','dn-n4']]; // 首屏的字自成一層：光從字後面過，字一直是清楚的
  var MENU=[['.bar','dn-w1','dn-n1'],['.menu-text','dn-w2','dn-n2']]; // 選單開著時，字是選單的字；底下首屏的字不能自成一層，不然會浮到選單上面
  function nameWords(S,i){ // i：1 舊頁、2 新頁、0 收掉
    if(S.small)return;
    S.words.forEach(function(x){var e=document.querySelector(x[0]);if(e)e.style.viewTransitionName=i?x[i]:''});
    var b=document.querySelector('.dn-btn');if(b)b.style.viewTransitionName=i?'dn-btn':'';
  }

  // 斜邊的換景只給 Chromium。Safari 結束時會閃回舊畫面，Firefox 的字會左右跳動（一層圖的外框和內容各自平移，兩邊沒有同步），它們改用 playPlain
  var SMOOTH='userAgentData' in navigator;
  function playVT(S){
    var R={done:false,anims:[],nodes:[]},btn=document.querySelector('.dn-btn'),ink=btn&&getComputedStyle(btn).color,halo=btn&&getComputedStyle(btn).getPropertyValue('--halo'),L,P;
    function A(k,name,part){R.anims.push(root.animate(k,{duration:S.ms,fill:'both',easing:'linear',pseudoElement:'::view-transition-'+(part||'group')+'('+name+')'}))}
    root.classList.add('dn-run');if(!S.set)root.classList.add('dn-rise');
    root.style.viewTransitionName='dn-old';nameWords(S,1);
    R.end=function(){
      if(R.done)return;R.done=true;if(run===R)run=null;clearTimeout(R.guard);
      R.anims.forEach(function(a){try{a.cancel()}catch(e){}});R.nodes.forEach(function(n){n.remove()});
      root.classList.remove('dn-run','dn-rise');root.style.viewTransitionName='';nameWords(S,0);if(btn){btn.style.color=btn.style.transition='';btn.style.removeProperty('--halo')}
    };
    R.guard=setTimeout(function(){R.end()},S.ms+2500);
    var vt=document.startViewTransition(function(){
      put(now);if(R.done)return;
      root.style.viewTransitionName='dn-new';if(btn&&!S.small){btn.style.transition='none';btn.style.color=ink;btn.style.setProperty('--halo',halo)}
      nameWords(S,2);
      P=panes(S);L=lights(S);L.concat(P).forEach(function(x){R.nodes.push(x.node)});
    });
    R.stop=function(){R.end();try{vt.skipTransition()}catch(e){}};
    vt.updateCallbackDone.catch(function(){put(now)});
    vt.finished.then(R.end,R.end);
    vt.ready.then(function(){
      if(R.done)return;
      var n=44,g='::view-transition-group(',rules='';
      /* 一層圖帶著斜柔邊移動：外層（group）帶遮罩平移，內層反方向補回來，所以圖不動、只有邊在走。兩者都是 translate，由合成器執行 */
      function sweep(name,r,soft,hide){
        // 位置一律落在 8 px 的格子上，格子之間再走 steps(8)：每一步都是整數像素，字在移動中也不會糊
        var up=function(v){return Math.ceil(v/8)*8},P=up(T*r.height+2*soft),w=up(r.width),mid=T*(r.top+r.height/2-S.H/2),k=frames(n,function(p){
          var x=Math.round((edgeAt(S,p)+mid-r.left-P/2-(hide?r.width-soft*.6:0))/8)*8;
          return {x:hide?Math.max(-w-P,Math.min(0,x)):Math.max(-P,Math.min(w,x))}});
        var m=edgeMask(r.height,soft,hide?r.width:0,hide);
        rules+='html.dn-run'+g+name+'){width:'+(r.width+P)+'px!important;-webkit-mask-image:'+m+';mask-image:'+m+'}'+
          'html.dn-run::view-transition-image-pair('+name+'){inset:0 auto auto 0;width:'+r.width+'px;height:100%}';
        A(k.map(function(f){return {translate:f.x+'px 0px',offset:f.offset,easing:'steps(8)'}}),name);
        A(k.map(function(f){return {translate:-f.x+'px 0px',offset:f.offset,easing:'steps(8)'}}),name,'image-pair');
      }
      // 瀏覽器拍的整頁含右邊的捲軸，比 clientWidth 寬。照它拍的尺寸放，不然圖會被縮小一點，演完那一刻彈回原大小，看起來像閃一下
      var shot=getComputedStyle(root,g+'dn-new)'),full=function(v,least){v=parseFloat(v);return v>=least?v:least};
      sweep('dn-new',{left:0,top:0,width:full(shot.width,Math.max(S.W,innerWidth)),height:full(shot.height,S.H)},S.soft);
      L.forEach(function(x){
        rules+='html.dn-run'+g+x.name+'){transform-origin:0 0;scale:'+K+'}';
        A(frames(n,function(p){return {translate:((S.set?lightAt(S,p):edgeAt(S,p))+x.off).toFixed(1)+'px 0px',opacity:(1-step(.74,.95,p)).toFixed(3)}}),x.name); // 結束前光要全部退乾淨，收掉時才沒有落差
      });
      P.forEach(function(x,i){A(frames(24,function(p){return {opacity:paneAt(S,i,p).toFixed(3)}}),x.name)});
      // 字：跟著同一道斜邊，由右往左一個字一個字換色
      if(!S.small){
        S.words.forEach(function(x){var e=document.querySelector(x[0]),r=e&&e.getBoundingClientRect();if(!r||!r.width||r.bottom<0||r.top>S.H)return;var q=Math.min(60,S.soft*.4);sweep(x[1],r,q,true);sweep(x[2],r,q)});
        if(btn){var r=btn.getBoundingClientRect(),i=0;while(i<100&&edgeAt(S,i/100)+T*(r.top+20-S.H/2)>r.left+20)i++;setTimeout(function(){if(!R.done){btn.style.transition='color .3s,--halo .3s';btn.style.color='';btn.style.removeProperty('--halo')}},Math.max(0,S.ms*i/100-150))}
      }
      var css=document.createElement('style');css.textContent=rules;document.head.appendChild(css);R.nodes.push(css);
      // Chromium 偶爾在動畫自己跑完的那一刻，多畫一格收掉樣式的舊畫面。提前約兩格主動結束，就不會走到那一刻
      (function near(){if(R.done)return;if((R.anims[0].currentTime||0)>S.ms-34){try{vt.skipTransition()}catch(e){}return}requestAnimationFrame(near)})();
    }).catch(function(){R.end()});
    return R;
  }

  /* 沒有 View Transitions：頁面上疊一層夜色（正片疊底，所以圖和臉一直看得見），同樣從右邊斜斜地蓋過來，蓋滿時換景；天亮則先換景再退開 */
  function playPlain(S){
    var R={done:false,anims:[],nodes:[]},ms=S.ms,flipped=false;
    function A(n,k){R.anims.push(n.animate(k,{duration:ms,fill:'both',easing:'linear'}))}
    function flip(){if(flipped)return;flipped=true;root.classList.add('dn-snap');put(now);root.offsetWidth;root.classList.remove('dn-snap')} // 色片直接換色，不要再花半秒從白天的顏色淡過去，不然最後會閃一下亮光
    function words(){root.classList.add('dn-words');setTimeout(function(){root.classList.remove('dn-words')},520)}
    R.end=function(){if(R.done)return;R.done=true;if(run===R)run=null;clearTimeout(R.t);if(!flipped&&!R.cut)words();flip();R.anims.forEach(function(a){try{a.cancel()}catch(e){}});R.nodes.forEach(function(n){n.remove()})};
    R.stop=function(){R.cut=true;R.end()};
    // 夜色濾片的顏色取這張圖夜裡 near 和 far 的中間，換景那一刻畫面才接得上；內文區是白紙，要壓得更深
    var v=function(k,d){return (root.style.getPropertyValue(k).match(/\d+/g)||d).map(Number)},f=v('--n-far',[118,122,178]),w=v('--n-near',[214,204,214]);
    var L=lights(S),u=S.soft/S.U,c=S.small?'46 52 84':f.map(function(x,i){return Math.round(x*.55+w[i]*.45)}).join(' '),N=S.set?ribbon(S,'night',[[-u,c,0],[-u*.4,c,.2],[0,c,.5],[u*.4,c,.8],[u,c,1],[1.6,c,1]]):ribbon(S,'night',[[-1.6-u,c,1],[-u,c,1],[-u*.4,c,.8],[0,c,.5],[u*.4,c,.2],[u,c,0]]);
    L.concat(N).forEach(function(x){
      var n=x.node;R.nodes.push(n);n.classList.add('dn-plain');n.style.viewTransitionName='none';n.style.transformOrigin='0 0';
      A(n,frames(30,function(p){return {opacity:x===N||!S.set?1:1-step(.5,.86,p),transform:'translate('+((S.set&&x!==N?lightAt(S,p):edgeAt(S,p))+x.off).toFixed(1)+'px,0px) scale('+K+')'}}));
    });
    if(!S.set)flip();
    R.t=setTimeout(R.end,ms+20);R.t0=performance.now();R.ms=ms;
    return R;
  }

  /* 單純淡入：減少動態效果，或系統設定在使用中自己改變 */
  function fade(){
    if(!document.startViewTransition||document.hidden){put(now);return}
    root.classList.add('dn-fade');
    var end=function(){root.classList.remove('dn-fade')},vt=document.startViewTransition(function(){put(now)});
    vt.updateCallbackDone.catch(function(){put(now)});vt.ready.catch(function(){});vt.finished.then(end,end);
  }

  function go(v,how){
    var busy=run;now=v;label();
    if(busy){busy.stop();run=null;put(v);return}       // 動畫中再按一次：直接到位
    if(how==='none'){put(v);return}
    try{
      if(how==='fade'||calm.matches){fade();return}
      if(document.hidden||!root.animate){put(v);return}
      var S=scene(v);run=SMOOTH&&document.startViewTransition&&CSS.supports('view-transition-name','none')?playVT(S):playPlain(S);if(run)run.y=scrollY;
    }catch(e){if(run)try{run.stop()}catch(_){}run=null;document.querySelectorAll('.dn-stage').forEach(function(n){n.remove()});root.classList.remove('dn-run','dn-rise','dn-fade','dn-words');root.style.viewTransitionName='';put(v)}
  }

  /* 演到一半就開始捲動：剩下的加快四倍演完，不讓讀者等 */
  function hurry(){
    var r=run;if(!r||r.fast||!r.anims.length||Math.abs(scrollY-r.y)<4)return;
    r.fast=true;r.anims.forEach(function(a){try{a.updatePlaybackRate(4)}catch(e){}});
    if(r.t){clearTimeout(r.t);r.t=setTimeout(r.end,Math.max(0,r.ms-(performance.now()-r.t0))/4)}
  }
  addEventListener('scroll',hurry,{passive:true});

  function press(){var v=now==='dark'?'light':'dark';forced=null;save(v);go(v)}
  document.addEventListener('click',function(e){
    if(e.target.closest&&e.target.closest('.dn-btn')){press();return}
    // 動畫演到一半時，瀏覽器會把點擊都算在 <html> 上。點到按鈕＝再按一次；點到別的連結或按鈕＝動畫立刻結束，再把這一下交給它
    if(!run||e.target!==root||!e.isTrusted)return;
    var b=document.querySelector('.dn-btn'),r=b&&b.getBoundingClientRect(),x=e.clientX,y=e.clientY;
    if(r&&x>=r.left-3&&x<=r.right+3&&y>=r.top-3&&y<=r.bottom+3){press();return}
    run.stop();
    var tries=0;(function pass(){var t=document.elementFromPoint(x,y);
      if((!t||t===root)&&tries++<12){requestAnimationFrame(pass);return}
      t=t&&t.closest('a[href],button,input,summary');if(t){t.focus({preventScroll:true});t.click()}})();
  });
  // 其他分頁換了，這裡跟著換，不演動畫
  addEventListener('storage',function(e){if(e.key===KEY||e.key===null){var v=want();if(v!==now)go(v,'none')}});
  addEventListener('pageshow',function(e){if(e.persisted&&want()!==now)go(want(),'none')});
  // 沒按過的人：系統換了就跟著換
  var follow=function(){var v=want();if(v!==now)go(v,'fade')};
  if(sys.addEventListener)sys.addEventListener('change',follow);else if(sys.addListener)sys.addListener(follow);

  addEventListener('DOMContentLoaded',function(){
    put(now);
    // 文章頁：目錄列貼著視窗上緣時，按鈕停靠在那一列。沒有目錄的文章、讀完內文以後都不停靠，免得蓋住字
    var row=document.querySelector('.post .toc summary'),io,H;
    function watch(){ // 只看視窗最上面 70 px；視窗高度變了（轉向、縮放）就重新量
      if(H===innerHeight)return;H=innerHeight;if(io)io.disconnect();
      io=new IntersectionObserver(function(x){root.classList.toggle('dn-docked',x[x.length-1].intersectionRatio>.9)},{threshold:[0,.9,1],rootMargin:'0px 0px '+(70-H)+'px 0px'});io.observe(row);
    }
    if(row&&window.IntersectionObserver){watch();addEventListener('resize',watch)}
  });
  window.DayNight={get theme(){return now},set:function(v){forced=null;save(v);go(v,'none')},finish:function(){if(run)run.stop()}}; // finish：還在演就直接到位（js/menu.js 開關選單前用）
})();
