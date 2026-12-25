// 首頁的圖每 10 秒換一張：新的從右邊滑進來，前緣是斜的，和色片同一個角度；舊的往左讓開。
// 每張圖配的字色不同，所以標題和選單也跟著斜邊換色：斜邊掃到哪裡，字就換到哪裡，全程都讀得到。
// 不換的時候：看不到首屏、選單開著、分頁在背景、鍵盤正停在首屏的連結上、日夜正在切換、讀者要求減少動態效果或節省流量。
(function(){
  var EVERY=10000,MS=1000,box=document.getElementById('pic'),hero=box&&box.closest('.hero'),bar=document.querySelector('.bar'),root=document.documentElement;
  var calm=matchMedia('(prefers-reduced-motion:reduce)'),net=navigator.connection;
  if(!hero||!box.animate||!window.IntersectionObserver||net&&net.saveData)return;
  var wedge=hero.querySelector('.wedge'),next=null,timer=0,run=null,seen=false,focus=false,misses=0;
  var INK=['--on','--f1','--f2','--f3','--bar','--veil','--shade','--halo','--btn','--btn-on','--accent','--tint','--nh','--edge'];

  function may(){return seen&&!focus&&!document.hidden&&!calm.matches&&!root.classList.contains('is-menu')}
  function turning(){return document.querySelector('.dn-stage')||/\bdn-(run|rise|fade|words|snap)\b/.test(root.className)} // 日夜正在切換
  function arm(ms){clearTimeout(timer);timer=may()?setTimeout(tick,ms||EVERY):0}
  function load(){if(!next)next=Covers.next();return Promise.all([next.picture.querySelector('img').decode(),next.wash.decode().catch(function(){})])} // 圖和底色圖都先下載並解碼，滑進來時才不會是空的或透出上一張
  function early(){if(may())load().catch(function(){next=null})}
  function tick(){
    if(run||!may())return;
    if(turning()){arm(700);return}
    load().then(function(){misses=0;if(may()&&!run&&!turning())slide(next);else arm()},
      function(){next=null;if(++misses<4)arm()}); // 圖拿不到就跳過；連續幾次都不行（離線）就停在現在這張
  }

  // 標題或選單的替身。was＝留住舊顏色
  function ghost(el,was){
    var g=document.createElement('div'),c=el.cloneNode(true),at=getComputedStyle(el),r=el.getBoundingClientRect(),up=el.offsetParent.getBoundingClientRect(),a=el.getAnimations?el.getAnimations({subtree:true}):[];
    g.className='ghost'+(was?' was':'');g.setAttribute('aria-hidden','true');g.inert=true;
    c.removeAttribute('id');[].forEach.call(c.querySelectorAll('script'),function(x){x.remove()});[].forEach.call(c.querySelectorAll('[id]'),function(x){x.removeAttribute('id')});
    if(at.position==='relative')c.style.cssText='position:absolute;left:'+(r.left-up.left)+'px;top:'+(r.top-up.top)+'px;width:'+at.width+';height:'+at.height;
    if(was){
      var now=getComputedStyle(root),after=getComputedStyle(el,'::after'),logo=el.querySelector('.logo img');
      INK.forEach(function(k){g.style.setProperty(k,now.getPropertyValue(k))});
      g.style.setProperty('--was-shade',after.content==='none'?'none':after.backgroundImage);
      if(logo)g.style.setProperty('--was-logo',getComputedStyle(logo).filter);
    }
    g.appendChild(c);return {node:g,el:c,from:el,sync:function(){ // 小箭頭的跳動接著原本的走
      if(a.length)c.getAnimations({subtree:true}).forEach(function(x,i){if(a[i])x.currentTime=a[i].currentTime})}};
  }

  function slide(n){
    var old=box.querySelector('picture:last-of-type'),neu=n.picture,wash=n.wash,s=root.style,i,k,h=hero.getBoundingClientRect();
    var W=h.width,H=Math.ceil(h.height+(parseFloat(getComputedStyle(hero).getPropertyValue('--fh'))||0)),lean=Math.min(.4*H,.22*W);
    var o={duration:MS,easing:'cubic-bezier(.6,.05,.2,1)',fill:'both'},A=[],G=[wedge].concat(root.classList.contains('dn-docked')?[]:bar);
    // 斜邊：x 是上端的位置，c 是下端多出去多少；最後一段慢慢變直，才蓋得滿左邊
    function cut(el,side,still){
      var r=el.getBoundingClientRect(),dx=still?0:r.left-h.left,dy=still?0:r.top-h.top;
      return [[W,lean,0],[.3*W,lean,.7],[0,0,1]].map(function(f){
        var x=(still?0:f[0])-dx,far=(side<0?-W:2*W)-dx;
        return {offset:f[2],clipPath:'polygon('+[[x,-dy],[far,-dy],[far,H-dy],[x+f[1],H-dy]].map(function(p){return p[0].toFixed(1)+'px '+p[1].toFixed(1)+'px'}).join(',')+')'}});
    }
    // 舊圖的位置、底色和夜色都跟著根元素的變數走，先替它留一份
    for(i=0;i<s.length;i++){k=s[i];if(k.slice(0,2)==='--')old.style.setProperty(k,s.getPropertyValue(k))}
    var olds=G.map(function(e){return ghost(e,true)}),news=G.map(function(e){return ghost(e)});
    next=null;box.appendChild(neu);Covers.show(n.cover);
    olds.concat(news).forEach(function(g){g.from.parentNode.insertBefore(g.node,g.from.nextSibling);g.sync()});
    box.classList.add('is-sliding');root.classList.add('is-sliding');
    var K=cut(neu,1,true);K.forEach(function(f,i){f.transform='translateX('+[100,30,0][i]+'%)'});
    A.push(neu.animate(K,o));
    A.push(old.animate([{transform:'none'},{transform:'none',offset:Math.min(.6,lean/W+.02)},{transform:'translateX(-35%)'}],o)); // 斜邊露出來的三角形要有舊圖墊著，所以舊圖晚一點才動
    olds.forEach(function(g){A.push(g.el.animate(cut(g.el,-1),o))});news.forEach(function(g){A.push(g.el.animate(cut(g.el,1),o))});
    var R=run={wash:wash,end:function(){
      if(run!==R)return;run=null;clearTimeout(R.guard);
      old.remove();olds.concat(news).forEach(function(g){g.node.remove()});A.forEach(function(a){a.cancel()});
      box.classList.remove('is-sliding');root.classList.remove('is-sliding');arm(EVERY-MS);setTimeout(early,400);
    }};
    R.guard=setTimeout(R.end,MS+600);
    A[0].onfinish=R.end;
  }

  new IntersectionObserver(function(e){seen=e[e.length-1].intersectionRatio>=.5;arm()},{threshold:[0,.5]}).observe(hero);
  document.addEventListener('visibilitychange',function(){arm()});
  [hero,bar].forEach(function(x){
    x.addEventListener('focusin',function(e){focus=e.target.matches(':focus-visible');if(focus&&run)run.end();arm()});
    x.addEventListener('focusout',function(){focus=false;arm()});
  });
  if(calm.addEventListener)calm.addEventListener('change',function(){arm()});
  addEventListener('resize',function(){if(run)run.end()});
  document.addEventListener('kumaki:menu',function(e){if(run)run.end();if(!e.detail.keys)focus=false;arm()}); // 選單打開和關上時各通知一次（js/menu.js）。用滑鼠打開、按 Esc 關上的，不算在用鍵盤
  // 切換日夜前先讓圖停好
  document.addEventListener('click',function(e){if(run&&e.target.closest&&e.target.closest('.dn-btn'))run.end()},true);
  addEventListener('load',function(){setTimeout(early,600)});
})();
