/* 首屏圖庫。
   在 <head> 同步載入：先選好圖並設定顏色，畫面出現時就已經是對的，不會閃。
   新增一張圖＝在 C 加一筆，圖檔用 _build/images.js 產生。欄位：
     by        作者：'nina' 是 Nina(Nena) 的插畫，'ai' 是 AI 繪製的插圖（決定署名）
     fit       手機上「頂列下緣到下巴」佔圖寬的比例。矮的手機會照這個縮小圖，讓臉留在色片上方
     px        （選填）4:3 左右的窄視窗，把圖再往右推多少，讓臉離開色片
     on        斜面上的字色
     f1/f2/f3  三層半透明色片，f1 最靠近文字、f3 最外層最淡；rgb 後面是不透明度
     shade     （只有白字的夜景需要）文字正後方一塊柔和的暗影，色片本身就可以很薄
     veil      （只有深色字的圖）手機和直立平板上，文字正後方多一點點底色的濃度；片子因此可以維持很透
     bar       手機頂列與右下角署名用的單層色片（只有一層，所以較濃）
     btn       「閱讀全文」的底色與字色
     accent/tint 首屏以下用的強調色與淺底（accent 在白底與 tint 上都 >= 4.5:1）
   字色一律用 _build/contrast.js 對實際畫面的像素量過（>= 4.5:1）。 */
(function(){
  var ROOT=(document.currentScript&&document.currentScript.getAttribute('data-root'))||'/'; // 網站根目錄，由頁面給
  var C=[
    {id:'g-winter',by:'ai',fit:0.42,on:'#ffffff',f1:'74 100 176 / .1',f2:'96 126 204 / .1',f3:'140 166 232 / .09',shade:'16 20 44 / .40',bar:'38 50 92 / .69',btn:['#f7bd4a','#2b1a08'],accent:'#8a4a12',tint:'#f8f1e8',
     alt:'冬夜窗邊，戴熊耳的短髮少女低頭看書，身後靠著一隻圍紅圍巾、睡著的大熊'},
    {id:'g-summer',by:'ai',fit:0.37,on:'#0f2a56',f1:'244 250 255 / .24',f2:'214 233 255 / .24',f3:'186 218 255 / .22',veil:.14,bar:'230 242 255 / .66',btn:['#ffcf33','#2b1c0c'],accent:'#1b55b4',tint:'#eaf2fd',
     alt:'藍天下的向日葵田，戴草帽和熊耳的少女雙手扶著帽沿，一隻小熊從花叢裡探頭'},
    {id:'g-green',by:'ai',fit:0.42,px:'6vw',on:'#17352a',f1:'247 253 246 / .25',f2:'228 246 228 / .24',f3:'196 232 200 / .22',veil:.25,bar:'240 250 240 / .64',btn:['#2c6b3f','#ffffff'],accent:'#2c6b3f',tint:'#eef6ee',
     alt:'溫室裡，戴熊耳的短髮少女在木桌前打筆電，桌上坐著一隻抱著傳輸線的小熊'},
    {id:'b-winter',by:'ai',fit:0.4,on:'#ffffff',f1:'74 100 176 / .1',f2:'96 126 204 / .1',f3:'140 166 232 / .09',shade:'16 20 44 / .33',bar:'44 54 84 / .64',btn:['#f3e3c6','#3a1a12'],accent:'#a1382a',tint:'#f9efec',
     alt:'冬夜裡，圍著紅圍巾的大熊坐在小木桌前看書，手邊一杯冒煙的熱茶'},
    {id:'b-summer',by:'ai',fit:0.44,on:'#12305c',f1:'248 252 255 / .19',f2:'226 241 255 / .22',f3:'255 246 206 / .2',veil:.14,bar:'238 247 255 / .64',btn:['#8a4a12','#ffffff'],accent:'#8a4a12',tint:'#eef5fc',
     alt:'向日葵小徑上，戴草帽的大熊抬頭看著天上的積雲'},
    {id:'g-autumn',by:'ai',fit:0.45,on:'#3b1a10',f1:'255 250 240 / .24',f2:'255 238 208 / .24',f3:'255 212 176 / .22',veil:.07,bar:'255 245 230 / .67',btn:['#ad3b0b','#ffffff'],accent:'#ad3b0b',tint:'#fdf2e6',
     alt:'秋天的公園長椅上，戴熊耳的短髮少女捏著一片銀杏葉，腿上攤著一本書，一隻頂著楓葉的小熊在她身旁睡著了'},
    {id:'g-rain',by:'ai',fit:0.51,on:'#2a2450',f1:'247 247 255 / .25',f2:'224 228 252 / .25',f3:'212 202 244 / .22',veil:.1,bar:'240 240 253 / .66',btn:['#843a92','#ffffff'],accent:'#7f378d',tint:'#f7f0fa',
     alt:'雨天的繡球花巷，戴熊耳的短髮少女雙手撐著透明傘，靜靜看向這裡'},
    {id:'g-spring',by:'ai',fit:0.34,px:'7vw',on:'#40182b',f1:'255 249 251 / .24',f2:'255 232 240 / .24',f3:'250 208 224 / .22',veil:.1,bar:'255 241 246 / .66',btn:['#a83560','#ffffff'],accent:'#a83560',tint:'#fcf0f4',
     alt:'櫻花樹下的木廊邊，戴熊耳的短髮少女雙手捧著一杯熱茶，一隻大熊靠在她身後'},
    {id:'g-sea',by:'ai',fit:0.39,px:'9vw',on:'#0c3341',f1:'247 254 255 / .25',f2:'222 246 249 / .25',f3:'188 230 238 / .22',veil:.1,bar:'238 250 252 / .66',btn:['#0a6470','#ffffff'],accent:'#0a6470',tint:'#e9f6f7',
     alt:'海邊的白色棧橋上，戴熊耳的短髮少女迎風攏著頭髮望向海面，戴水手帽的小熊坐在繫船柱上'},
    {id:'g-library',by:'ai',fit:0.37,on:'#2a200d',f1:'255 251 238 / .25',f2:'251 241 210 / .24',f3:'232 228 178 / .22',veil:.11,bar:'251 246 228 / .67',btn:['#56611a','#ffffff'],accent:'#56611a',tint:'#f6f5e4',
     alt:'老圖書館的綠色扶手椅上，戴熊耳的短髮少女捧著一本綠皮書，一隻小熊站在書架旁伸手拿書'},
    {id:'g-train',by:'ai',fit:0.352,on:'#1a2d3d',f1:'248 252 250 / .24',f2:'226 242 240 / .24',f3:'206 232 214 / .22',veil:.15,bar:'240 247 246 / .66',btn:['#c6de52','#1f2c08'],accent:'#3f6a14',tint:'#f1f7e7',
     alt:'列車窗邊，戴熊耳的短髮少女托著臉望向窗外的稻田與河流，一隻小熊把鼻子貼在玻璃上'},
    {id:'g-night',by:'ai',fit:0.55,on:'#ffffff',f1:'40 92 134 / .1',f2:'58 122 158 / .1',f3:'112 178 200 / .09',shade:'6 20 38 / .38',bar:'16 42 62 / .67',btn:['#6fe3d6','#062b30'],accent:'#0a5f7e',tint:'#e8f3f7',
     alt:'深夜的書房裡，戴熊耳的短髮少女窩在扶手椅上，雙手捧著一杯熱飲，一疊發光的薄片浮在她身旁，裹著毯子的熊睡著了'},
    {id:'welcome',by:'nina',fit:.3,on:'#1a2458',f1:'247 250 255 / .29',f2:'224 234 255 / .29',f3:'186 206 255 / .24',veil:.06,bar:'232 239 255 / .68',btn:['#2f3f9e','#ffffff'],accent:'#2f3f9e',tint:'#eef1fc',
     alt:'戴紫色巫師帽的銀髮少女在藍天裡飄浮，向畫面外伸出手'},
    {id:'02',by:'nina',fit:0.49,px:'7vw',on:'#33211a',f1:'255 249 241 / .22',f2:'255 233 214 / .24',f3:'246 206 178 / .22',veil:.06,bar:'255 243 231 / .66',btn:['#2b5a43','#ffffff'],accent:'#2b5a43',tint:'#edf3ee',
     alt:'戴熊耳髮飾的棕髮少女抱著小熊玩偶，眨著一隻綠色眼睛'},
    {id:'03',by:'nina',fit:0.5,px:'7vw',on:'#3a1c17',f1:'255 251 244 / .24',f2:'255 238 217 / .24',f3:'255 220 184 / .22',bar:'255 243 228 / .66',btn:['#a93a28','#ffffff'],accent:'#a93a28',tint:'#fbeeea',
     alt:'圍著紅領巾、瞇眼微笑的柴犬'},
    {id:'04',by:'nina',fit:0.39,px:'7vw',on:'#2a2148',f1:'249 245 255 / .22',f2:'232 220 252 / .25',f3:'208 188 244 / .24',veil:.05,bar:'244 238 253 / .66',btn:['#5b419c','#ffffff'],accent:'#5b419c',tint:'#f2eefa',
     alt:'兩位穿和服、有花瓣翅膀的少女臉頰相貼'},
    {id:'05',by:'nina',fit:0.41,on:'#0d2f38',f1:'246 255 255 / .24',f2:'176 240 240 / .29',f3:'255 206 232 / .24',veil:.13,bar:'234 250 250 / .66',btn:['#b30071','#ffffff'],accent:'#b30071',tint:'#fdeef7',
     alt:'綠色長髮的少女朝畫面外伸出張開的手'},
    {id:'06',by:'nina',fit:0.36,px:'9vw',on:'#14284a',f1:'250 253 255 / .25',f2:'224 241 255 / .27',f3:'255 244 196 / .21',bar:'244 250 255 / .66',btn:['#0b5aa8','#ffffff'],accent:'#0b5aa8',tint:'#fdf5d9',
     alt:'戴草帽的少女站在向日葵前回頭，背後是藍天與積雲'},
    {id:'07',by:'nina',fit:0.42,on:'#1c2a44',f1:'247 251 255 / .24',f2:'220 234 249 / .25',f3:'178 206 238 / .24',veil:.1,bar:'236 244 252 / .66',btn:['#8f1b28','#ffffff'],accent:'#8f1b28',tint:'#ecf4f8',
     alt:'圍著格紋圍巾的棕髮少女躺在雪地上，髮上落著雪花'}
  ];
  var BY={nina:'Nina(Nena) 的插畫：',ai:'插圖：'}; // 圖片說明的開頭
  var KEY='higuma-cover',root=document.documentElement,keep=document.currentScript&&document.currentScript.hasAttribute('data-keep'),cur,kept=true,SPARE='06',own=document.currentScript&&document.currentScript.getAttribute('data-cover');
  // 選圖：記住看過的圖，最近的在前面。沒看過的先出場；全部看過以後，只從最久沒看到的三分之一裡抽，
  // 所以同一張不會很快又出現，換頁、下次再來也一樣。以前只存一個代號，也讀得懂。
  var gone=[]; // slides.js 拿了卻沒換上去的（圖載不到），這一頁先不再給
  function byId(id){return C.filter(function(c){return c.id===id})[0]}
  function read(){try{return (localStorage.getItem(KEY)||'').split(',').filter(byId)}catch(e){return []}}
  var seen=read(); // 瀏覽器不能存資料時，至少這一頁裡記得
  function save(id){
    seen=[id].concat((kept?read():seen).filter(function(x){return x!==id}));
    try{localStorage.setItem(KEY,seen.join(','));return true}catch(e){return false}
  }
  function other(){
    function here(id){return gone.indexOf(id)<0}
    var r=Math.random(),all=C.map(function(c){return c.id}),p=all.filter(function(id){return seen.indexOf(id)<0&&here(id)});
    if(!p.length){p=seen.slice(Math.floor(C.length*2/3)).filter(here).reverse();r*=r} // 越久沒看到的，機會越大
    if(!p.length){gone=[];p=all.filter(function(id){return id!==seen[0]})}
    return byId(p[Math.floor(r*p.length)]);
  }
  function paint(c){
    cur=c;gone=gone.filter(function(id){return id!==c.id});root.setAttribute('data-cover',c.id);root.setAttribute('data-ink',c.on==='#ffffff'?'light':'dark');
    var s=root.style;
    ['px','fit','on','accent','tint'].forEach(function(k){s.setProperty('--'+k,c[k]||'0px')});
    ['f1','f2','f3','bar'].forEach(function(k){s.setProperty('--'+k,'rgb('+c[k]+')')});
    s.setProperty('--shade','rgb('+(c.shade||'0 0 0 / 0')+')');s.setProperty('--veil','rgb('+c.f1.split(' /')[0]+' / '+(c.veil||0)+')');s.setProperty('--btn',c.btn[0]);s.setProperty('--btn-on',c.btn[1]);s.setProperty('--wash','url("'+ROOT+'img/wash-'+c.id+'.webp")');
    var t=document.querySelector('meta[name=theme-color]');if(t)t.content='rgb('+c.bar.split(' /')[0].replace(/ /g,',')+')';
    kept=save(c.id);below();
  }
  // 首屏以外跟著圖變的地方：列表縮圖
  function below(){
    // 首屏正在用的圖不在列表裡再出現一次：那一列換成最新文章的縮圖（SPARE）
    [].forEach.call(document.querySelectorAll('[data-art]'),function(li){
      var id=li.dataset.art,img=li.querySelector('.shot img'),src=ROOT+'img/thumb-'+(id===cur.id?li.dataset.spare||SPARE:id)+'.webp';
      if(img.getAttribute('src')!==src)img.src=src;
    });
  }
  // 三種構圖：直的（-m，手機與直放的視窗）、首屏（-d）、文章頁的矮橫幅（-s）
  var TALL='(max-width:559px),(max-aspect-ratio:5/4)';
  function file(c,k){return ROOT+'img/hero-'+c.id+'-'+k+'.webp'}
  function picture(c,later){
    var p=document.createElement('picture'),s=document.createElement('source'),i=document.createElement('img');
    s.media=TALL;s.srcset=file(c,'m');
    i.alt=BY[c.by]+c.alt;i.decoding='async';i.fetchPriority=later?'low':'high';p.appendChild(s);p.appendChild(i);i.src=file(c,keep?'s':'d');
    return p;
  }
  // data-cover（主題頁）：這一頁指定的圖；網址的 ?cover= 還是優先
  var forced=(location.search.match(/[?&]cover=([\w-]+)/)||[])[1]||own;
  // data-keep（文章頁）：沿用讀者剛才在首頁看到的那張，不重抽。
  paint(byId(forced)||(keep&&(byId(seen[0])||C[0]))||other());
  window.Covers={
    mount:function(box){box.appendChild(picture(cur))},
    below:below,
    // 首頁輪播（slides.js）：next() 給下一張、它的 <picture> 和墊在下面的底色圖，show(c) 換上那張的顏色
    next:function(){var c=other(),w=new Image();gone.push(c.id);w.src=ROOT+'img/wash-'+c.id+'.webp';return {cover:c,picture:picture(c,true),wash:w}},
    show:paint
  };
})();
