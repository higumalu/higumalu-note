/* 首屏圖庫。
   在 <head> 同步載入：先選好圖並設定顏色，畫面出現時就已經是對的，不會閃。
   新增一張圖＝在 C 加一筆，圖檔用 _build/images.js 產生。欄位：
     by        作者：'nina' 是 Nina(Nena) 的插畫，'ai' 是 AI 繪製的插圖（決定署名）
     py        寬螢幕上圖比視窗高時，要對準的垂直位置（臉或主角所在）
     px        （選填）4:3 左右的窄視窗，把圖再往右推多少，讓臉離開色片
     on        斜面上的字色
     f1/f2/f3  三層半透明色片，f1 最靠近文字、f3 最外層最淡；rgb 後面是不透明度
     tame      （只有白字的圖需要）最內層色片順便把底下太亮的地方壓暗，像深一點的玻璃；暗處不變
     bar       手機頂列與右下角署名用的單層色片（只有一層，所以較濃）
     btn       「閱讀全文」的底色與字色
     accent/tint 首屏以下用的強調色與淺底（accent 在白底與 tint 上都 >= 4.5:1）
   字色一律用 _build/contrast.js 對實際畫面的像素量過（>= 4.5:1）。 */
(function(){
  var ROOT=(document.currentScript&&document.currentScript.getAttribute('data-root'))||'/'; // 網站根目錄，由頁面給（tools/sync-from-mockup.js 加的）
  var C=[
    {id:'g-winter',by:'ai',py:'14%',px:'6vw',on:'#ffffff',f1:'84 116 206 / .40',f2:'96 126 202 / .24',f3:'150 176 236 / .2',tame:'brightness(.52) contrast(.88)',bar:'38 50 92 / .74',btn:['#f7bd4a','#2b1a08'],accent:'#8a4a12',tint:'#f8f1e8',
     alt:'冬夜窗邊，戴熊耳的短髮少女低頭看書，身後靠著一隻圍紅圍巾、睡著的大熊'},
    {id:'g-summer',by:'ai',py:'12%',on:'#0f2a56',f1:'244 250 255 / 0.30',f2:'214 233 255 / .30',f3:'186 218 255 / .28',bar:'230 242 255 / .76',btn:['#ffcf33','#2b1c0c'],accent:'#1b55b4',tint:'#eaf2fd',
     alt:'藍天下的向日葵田，戴草帽和熊耳的少女雙手扶著帽沿，一隻小熊從花叢裡探頭'},
    {id:'g-green',by:'ai',py:'16%',on:'#17352a',f1:'247 253 246 / 0.30',f2:'228 246 228 / .30',f3:'196 232 200 / .26',bar:'240 250 240 / .74',btn:['#2c6b3f','#ffffff'],accent:'#2c6b3f',tint:'#eef6ee',
     alt:'溫室裡，戴熊耳的短髮少女在木桌前打筆電，桌上坐著一隻抱著傳輸線的小熊'},
    {id:'b-winter',by:'ai',py:'20%',on:'#ffffff',f1:'92 114 192 / .42',f2:'116 134 196 / .24',f3:'178 194 234 / .18',tame:'brightness(.52) contrast(.88)',bar:'44 54 84 / .74',btn:['#f3e3c6','#3a1a12'],accent:'#a1382a',tint:'#f9efec',
     alt:'冬夜裡，圍著紅圍巾的大熊坐在小木桌前看書，手邊一杯冒煙的熱茶'},
    {id:'b-summer',by:'ai',py:'46%',on:'#12305c',f1:'248 252 255 / 0.24',f2:'226 241 255 / .28',f3:'255 246 206 / .26',bar:'238 247 255 / .74',btn:['#8a4a12','#ffffff'],accent:'#8a4a12',tint:'#eef5fc',
     alt:'向日葵小徑上，戴草帽的大熊抬頭看著天上的積雲'},
    {id:'welcome',by:'nina',py:'0%',on:'#ffffff',f1:'42 84 196 / .46',f2:'46 86 180 / .36',f3:'98 138 220 / .28',tame:'brightness(.66) contrast(.9)',bar:'30 66 152 / .78',btn:['#ffffff','#1f4699'],accent:'#1f4699',tint:'#e9eff9',
     alt:'戴紫色巫師帽的少女在藍天裡飄浮，向畫面外伸出手，一旁是一隻黑貓'},
    {id:'02',by:'nina',py:'7%',px:'7vw',on:'#33211a',f1:'255 249 241 / 0.28',f2:'255 233 214 / .30',f3:'246 206 178 / .28',bar:'255 243 231 / .76',btn:['#2b5a43','#ffffff'],accent:'#2b5a43',tint:'#edf3ee',
     alt:'戴熊耳髮飾的棕髮少女抱著小熊玩偶，眨著一隻綠色眼睛'},
    {id:'03',by:'nina',py:'34%',px:'7vw',on:'#3a1c17',f1:'255 251 244 / 0.30',f2:'255 238 217 / .30',f3:'255 220 184 / .28',bar:'255 243 228 / .76',btn:['#a93a28','#ffffff'],accent:'#a93a28',tint:'#fbeeea',
     alt:'圍著紅領巾、瞇眼微笑的柴犬'},
    {id:'04',by:'nina',py:'0%',px:'10vw',on:'#2a2148',f1:'249 245 255 / 0.28',f2:'232 220 252 / .32',f3:'208 188 244 / .30',bar:'244 238 253 / .76',btn:['#5b419c','#ffffff'],accent:'#5b419c',tint:'#f2eefa',
     alt:'兩位穿和服、有花瓣翅膀的少女臉頰相貼'},
    {id:'05',by:'nina',py:'0%',on:'#0d2f38',f1:'246 255 255 / 0.30',f2:'176 240 240 / .36',f3:'255 206 232 / .30',bar:'234 250 250 / .76',btn:['#b30071','#ffffff'],accent:'#b30071',tint:'#fdeef7',
     alt:'綠色長髮的少女朝畫面外伸出張開的手'},
    {id:'06',by:'nina',py:'0%',px:'14vw',on:'#14284a',f1:'250 253 255 / 0.32',f2:'224 241 255 / .34',f3:'255 244 196 / .26',bar:'244 250 255 / .76',btn:['#0b5aa8','#ffffff'],accent:'#0b5aa8',tint:'#fdf5d9',
     alt:'戴草帽的少女站在向日葵前回頭，背後是藍天與積雲'},
    {id:'07',by:'nina',py:'22%',on:'#1c2a44',f1:'247 251 255 / 0.30',f2:'220 234 249 / .32',f3:'178 206 238 / .30',bar:'236 244 252 / .76',btn:['#8f1b28','#ffffff'],accent:'#8f1b28',tint:'#ecf4f8',
     alt:'圍著格紋圍巾的棕髮少女躺在雪地上，髮上落著雪花'}
  ];
  var BY={nina:['Nina(Nena) 的插畫：','插畫：Nina(Nena)'],ai:['插圖：','插圖：AI 繪製']};
  var KEY='higuma-cover',root=document.documentElement,keep=document.currentScript&&document.currentScript.hasAttribute('data-keep'),cur;
  var busy=false; // one swap at a time, so a quick double click cannot repeat a picture
  function last(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function save(id){try{localStorage.setItem(KEY,id)}catch(e){}}
  function byId(id){return C.filter(function(c){return c.id===id})[0]}
  function other(id){var p=C.filter(function(c){return c.id!==id});return p[Math.floor(Math.random()*p.length)]}
  function paint(c){
    cur=c;root.setAttribute('data-cover',c.id);root.setAttribute('data-ink',c.on==='#ffffff'?'light':'dark');
    var s=root.style;
    ['py','px','on','accent','tint'].forEach(function(k){s.setProperty('--'+k,c[k]||'0px')});
    ['f1','f2','f3','bar'].forEach(function(k){s.setProperty('--'+k,'rgb('+c[k]+')')});
    s.setProperty('--tame',c.tame||'none');s.setProperty('--btn',c.btn[0]);s.setProperty('--btn-on',c.btn[1]);s.setProperty('--wash','url("'+ROOT+'img/wash-'+c.id+'.webp")');
    var t=document.querySelector('meta[name=theme-color]');if(t)t.content='rgb('+c.bar.split(' /')[0].replace(/ /g,',')+')';
    save(c.id);credit();
  }
  function credit(){var x=document.querySelector('.credit');if(x&&cur)x.textContent=BY[cur.by][1]}
  function picture(c){
    var p=document.createElement('picture'),s=document.createElement('source'),i=document.createElement('img');
    s.media=keep?'(max-width:640px) and (max-aspect-ratio:5/4)':'(max-width:999px) and (max-aspect-ratio:4/5)';s.srcset=ROOT+'img/hero-'+c.id+'-m.webp';
    i.alt=BY[c.by][0]+c.alt;i.decoding='async';i.fetchPriority='high';p.appendChild(s);p.appendChild(i);i.src=ROOT+'img/hero-'+c.id+'-d.webp';
    return p;
  }
  var forced=(location.search.match(/[?&]cover=([\w-]+)/)||[])[1];
  // data-keep（文章頁）：沿用讀者剛才在首頁看到的那張，不重抽。
  paint(byId(forced)||(keep&&(byId(last())||C[0]))||other(last()));
  window.Covers={
    mount:function(box){box.appendChild(picture(cur))},
    credit:credit,
    swap:function(box){
      if(busy)return cur.id;busy=true;
      var c=other(cur.id),p=picture(c),i=p.querySelector('img'),done=false;
      function show(){if(done)return;done=true;busy=false;
        p.className='is-new';box.appendChild(p);paint(c);p.getBoundingClientRect();p.classList.remove('is-new');
        setTimeout(function(){while(p.parentNode&&p.previousElementSibling)p.previousElementSibling.remove()},550)}
      if(i.decode)i.decode().then(show,show);else i.onload=i.onerror=show;
      return c.id;
    }
  };
})();
