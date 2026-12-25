/* 夜晚的圖庫：每張圖在夜裡的顏色。
   放在 covers.js 後面載入，不必改 covers.js：它換圖時會改 <html data-cover>，這裡看著那個屬性跟著換。
   新增一張圖而這裡沒寫，也能用：theme-dark.css 有一組預設的夜色。欄位：
     h         夜色的色相（oklch 角度），紙面、淺底、線條都從它推出來
     f1/f2/f3  夜裡的三層色片，由裡到外；和白天一樣，rgb 後面是不透明度
     bar       手機頂列與署名的色片
     accent    白天強調色的淺色版；btn 是按鈕的底色與字色
     far/near  畫的夜色濾片（正片疊底）：far 是四周，near 是臉附近留的一點光；數字越大越亮
     at/atm    那點光的中心（電腦／手機），圖框的百分比 */
(function(){
  var N={
    'g-winter':{h:272,f1:'30 40 92 / .25',f2:'44 58 120 / .22',f3:'104 124 190 / .145',bar:'20 26 54 / .70',accent:'#f0b777',btn:['#f0b84c','#2b1a08'],far:'137 141 206',near:'247 236 247',at:'72% 38%',atm:'38% 26%'},
    'g-summer':{h:262,f1:'16 32 84 / .25',f2:'26 50 122 / .22',f3:'70 104 184 / .145',bar:'14 26 62 / .70',accent:'#9cc0ff',btn:['#f6c93f','#2b1c0c'],far:'72 88 169',near:'173 178 232',at:'72% 30%',atm:'56% 22%'},
    'g-green':{h:168,f1:'12 44 42 / .25',f2:'22 66 60 / .22',f3:'86 140 128 / .145',bar:'12 34 32 / .70',accent:'#96d6a8',btn:['#a6dcb1','#0f2a1c'],far:'67 99 144',near:'183 190 215',at:'80% 32%',atm:'44% 20%'},
    'b-winter':{h:276,f1:'34 40 88 / .25',f2:'50 58 112 / .22',f3:'116 130 186 / .145',bar:'22 26 50 / .70',accent:'#f5a08f',btn:['#ecdcc0','#3a1a12'],far:'141 144 209',near:'255 243 248',at:'74% 34%',atm:'50% 18%'},
    'b-summer':{h:248,f1:'14 38 84 / .25',f2:'26 60 116 / .22',f3:'84 122 176 / .145',bar:'14 30 62 / .70',accent:'#ecb57c',btn:['#f0b46a','#2e1806'],far:'69 91 167',near:'173 180 231',at:'71% 40%',atm:'52% 22%'},
    'g-rain':{h:282,f1:'29 31 80 / .25',f2:'43 50 108 / .22',f3:'108 110 174 / .145',bar:'24 25 58 / .70',accent:'#e0b0ee',btn:['#deb0ec','#34103e'],far:'80 92 162',near:'204 198 236',at:'72% 28%',atm:'47% 20%'},
    'welcome':{h:266,f1:'20 34 92 / .25',f2:'28 52 128 / .22',f3:'74 106 190 / .145',bar:'16 28 70 / .70',accent:'#a4bffa',btn:['#dfe8ff','#1b3470'],far:'90 107 190',near:'203 206 247',at:'84% 26%',atm:'56% 12%'},
    '02':{h:52,f1:'50 28 34 / .25',f2:'78 48 52 / .22',f3:'150 112 110 / .145',bar:'38 24 28 / .70',accent:'#9fd3b6',btn:['#a9d8bd','#12291d'],far:'64 70 134',near:'194 176 203',at:'74% 44%',atm:'56% 24%'},
    '03':{h:32,f1:'54 28 36 / .25',f2:'84 50 56 / .22',f3:'140 114 130 / .145',bar:'42 24 30 / .70',accent:'#f8a493',btn:['#f3a593','#38110a'],far:'60 71 137',near:'185 178 213',at:'74% 46%',atm:'52% 24%'},
    '04':{h:304,f1:'42 26 82 / .25',f2:'62 42 112 / .22',f3:'124 100 176 / .145',bar:'32 22 62 / .70',accent:'#c9b5f8',btn:['#cbb8f8','#24134e'],far:'74 71 153',near:'199 185 233',at:'70% 32%',atm:'44% 17%'},
    '05':{h:206,f1:'8 44 58 / .25',f2:'16 66 82 / .22',f3:'112 104 152 / .145',bar:'8 34 46 / .70',accent:'#ff9ed0',btn:['#ff9ccb','#3d0526'],far:'51 76 137',near:'180 187 222',at:'72% 26%',atm:'60% 18%'},
    '06':{h:252,f1:'10 34 86 / .25',f2:'18 56 124 / .22',f3:'66 108 176 / .145',bar:'10 28 66 / .70',accent:'#93c6fa',btn:['#a2cdfb','#0a2748'],far:'76 90 162',near:'176 178 229',at:'62% 26%',atm:'52% 14%'},
    '07':{h:244,f1:'20 34 72 / .25',f2:'34 56 104 / .22',f3:'92 122 172 / .145',bar:'18 28 56 / .70',accent:'#f9a3a9',btn:['#f6a5ab','#3d070f'],far:'57 77 148',near:'180 185 230',at:'76% 44%',atm:'56% 23%'}
  };
  var root=document.documentElement,s=root.style,MAP={h:'--n-h',f1:'--n-f1',f2:'--n-f2',f3:'--n-f3',bar:'--n-bar',accent:'--n-accent',far:'--n-far',near:'--n-near',at:'--n-at',atm:'--n-atm'};
  function set(k,v){if(v)s.setProperty(k,v);else s.removeProperty(k)}
  function colours(){
    var n=N[root.getAttribute('data-cover')]||{};
    for(var k in MAP)set(MAP[k],n[k]&&(/^\d+ /.test(n[k])?'rgb('+n[k]+')':n[k]));
    set('--n-btn',n.btn&&n.btn[0]);set('--n-btn-on',n.btn&&n.btn[1]);
  }
  colours();
  window.CoversDark={onchange:null};
  new MutationObserver(function(){colours();if(CoversDark.onchange)CoversDark.onchange()}).observe(root,{attributes:true,attributeFilter:['data-cover']});
})();
