/* 首屏圖庫。
   在 <head> 同步載入：先選好圖並設定顏色，畫面出現時就已經是對的，不會閃。
   新增一張圖＝在 C 加一筆，圖檔用 _build/images.js 產生。欄位：
     by        作者：'nina' 是 Nina(Nena) 的插畫，'ai' 是 AI 繪製的插圖（決定署名）
     fit       手機上「頂列下緣到下巴」佔圖寬的比例。矮的手機會照這個縮小圖，讓臉留在色片上方
     px        （選填）4:3 左右的窄視窗，把圖再往右推多少，讓臉離開色片
     on        斜面上的字色
     f1/f2/f3  三層半透明色片，f1 最靠近文字、f3 最外層最淡；rgb 後面是不透明度
     shade     （只有白字的夜景需要）文字正後方一塊柔和的暗影，色片本身就可以很薄
     deep      （選填，只有白字的圖）手機和直立平板上，字壓在畫的正中間，暗影在那裡改用這個濃度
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
    {id:'g-sunset',by:'ai',fit:0.35,on:'#3c1430',f1:'255 248 246 / .25',f2:'255 228 224 / .24',f3:'244 206 232 / .22',veil:.12,bar:'255 240 240 / .66',btn:['#96305a','#ffffff'],accent:'#96305a',tint:'#fcf0f3',
     alt:'傍晚的頂樓欄杆邊，戴熊耳的短髮少女頸上掛著白色耳機，身後是染紅的雲和坐在長椅上的小熊'},
    {id:'g-aquarium',by:'ai',fit:0.41,on:'#ffffff',f1:'36 84 160 / .1',f2:'48 116 188 / .1',f3:'112 176 220 / .09',shade:'6 18 48 / .38',deep:0.6,bar:'14 38 84 / .68',btn:['#8fe3ff','#06283a'],accent:'#0b5c93',tint:'#e8f2fa',
     alt:'水族館的大玻璃前，戴熊耳的短髮少女抱著一本紫色筆記本，一隻小熊站在窗台上看水母'},
    {id:'g-lake',by:'ai',fit:0.42,on:'#12332e',f1:'248 255 251 / .25',f2:'224 245 236 / .24',f3:'190 228 216 / .22',veil:.16,bar:'240 251 246 / .66',btn:['#22664f','#ffffff'],accent:'#22664f',tint:'#e9f5f0',
     alt:'清晨起霧的湖邊，戴熊耳的短髮少女坐在露營椅上捧著琺瑯杯，草地上的小熊望著一隻蜻蜓'},
    {id:'g-lantern',by:'ai',fit:0.372,on:'#ffffff',f1:'110 48 92 / .1',f2:'146 66 90 / .1',f3:'220 140 120 / .09',shade:'32 12 32 / .38',deep:0.62,bar:'62 26 52 / .68',btn:['#ff9d5c','#35120a'],accent:'#a02b3f',tint:'#fbeef0',
     alt:'夏夜祭典的燈籠下，戴熊耳的短髮少女舉著畫了金魚的圓扇，一隻小熊坐在木凳上抬頭看'},
    {id:'g-team',by:'ai',fit:0.4,on:'#12294f',f1:'249 252 255 / .25',f2:'226 238 255 / .24',f3:'255 240 206 / .22',veil:.12,bar:'240 247 255 / .66',btn:['#244f9e','#ffffff'],accent:'#244f9e',tint:'#ebf2fc',
     alt:'明亮的工作室裡，戴熊耳的短髮少女站在木桌後指揮，三隻小熊分別搬紙、疊積木、拿放大鏡看文件'},
    {id:'g-stars',by:'ai',fit:0.31,on:'#ffffff',f1:'66 60 150 / .1',f2:'88 84 178 / .1',f3:'150 148 220 / .09',shade:'14 12 44 / .38',deep:0.6,bar:'30 28 78 / .68',btn:['#dfe3f5','#221f4e'],accent:'#4a48a8',tint:'#efeffa',
     alt:'星空下的山坡上，戴熊耳的短髮少女坐在野餐墊上捧著熱飲，身旁有望遠鏡和一隻抬頭看星星的小熊'},
    {id:'g-snow',by:'ai',fit:0.43,on:'#1c2c4e',f1:'250 252 255 / .25',f2:'228 238 252 / .25',f3:'200 216 242 / .23',veil:.12,bar:'240 245 253 / .66',btn:['#a12a4a','#ffffff'],accent:'#a12a4a',tint:'#fbeef2',
     alt:'下雪的老街上，圍著白色圍巾、戴熊耳的短髮少女抱著一袋冒煙的包子，路旁有一隻小熊和小雪人'},
    {id:'g-cloud',by:'ai',fit:0.44,on:'#25233f',f1:'255 252 248 / .24',f2:'255 236 222 / .24',f3:'214 226 252 / .22',veil:.2,bar:'255 246 238 / .66',btn:['#a3483c','#ffffff'],accent:'#a3483c',tint:'#fbf0ec',
     alt:'清晨的雲海上，戴熊耳的短髮少女坐在小木船裡捧著打開的筆記本，一隻小熊趴在船頭往下看'},
    {id:'g-lavender',by:'ai',fit:0.41,on:'#2b1f52',f1:'251 248 255 / .25',f2:'234 226 255 / .25',f3:'208 198 246 / .23',veil:.12,bar:'245 240 255 / .66',btn:['#71399b','#ffffff'],accent:'#71399b',tint:'#f5effb',
     alt:'薰衣草田裡，戴熊耳的短髮少女抱著一束薰衣草，花叢裡的小熊鼻子上停著一隻白蝴蝶'},
    {id:'g-cafe',by:'ai',fit:0.4,on:'#ffffff',f1:'24 92 92 / .1',f2:'40 122 116 / .1',f3:'120 176 160 / .09',shade:'4 26 28 / .38',deep:0.68,bar:'14 52 54 / .68',btn:['#f0c27e','#2c1a06'],accent:'#85561a',tint:'#f8f2e6',
     alt:'下雨的咖啡店窗邊，戴熊耳的短髮少女捧著白瓷杯，一隻小熊趴在桌邊盯著草莓蛋糕'},
    {id:'g-robot',by:'ai',fit:0.41,on:'#ffffff',f1:'70 74 120 / .1',f2:'98 98 142 / .1',f3:'190 160 160 / .09',shade:'20 20 42 / .38',deep:0.7,bar:'44 44 72 / .68',btn:['#8ff0c4','#0c3326'],accent:'#9a4c22',tint:'#faf0ea',
     alt:'晚上的工作室裡，戴熊耳的短髮少女抱著一台圓滾滾的白色機器人，一隻小熊湊近用鼻子碰它'},
    {id:'g-orchard',by:'ai',fit:0.37,on:'#2a2a14',f1:'253 255 246 / .25',f2:'240 248 218 / .24',f3:'212 236 246 / .22',veil:.14,bar:'247 251 236 / .67',btn:['#b5202c','#ffffff'],accent:'#b5202c',tint:'#fceeee',
     alt:'初秋的蘋果園裡，戴熊耳的短髮少女提著一籃紅蘋果，草地上的小熊正在吃一顆'},
    {id:'g-forest',by:'ai',fit:0.38,on:'#ffffff',f1:'20 86 84 / .1',f2:'34 114 108 / .1',f3:'110 190 176 / .09',shade:'2 24 26 / .38',deep:0.53,bar:'10 48 48 / .68',btn:['#ffc65a','#2c1c04'],accent:'#0f6a52',tint:'#e6f5f1',
     alt:'傍晚的森林裡，背著背包、戴熊耳的短髮少女提著一盞燈，小熊低頭聞著發光的蘑菇'},
    {id:'g-veranda',by:'ai',fit:0.4,on:'#10304a',f1:'248 254 255 / .25',f2:'222 240 255 / .24',f3:'206 238 214 / .22',veil:.14,bar:'240 250 252 / .66',btn:['#14659a','#ffffff'],accent:'#14659a',tint:'#e9f4fb',
     alt:'夏天的日式緣側，戴熊耳的短髮少女捧著一杯冰麥茶，屋簷下掛著風鈴，小熊趴在西瓜旁邊'},
    {id:'g-meadow',by:'ai',fit:0.36,on:'#17301a',f1:'252 255 248 / .25',f2:'232 246 222 / .24',f3:'250 240 214 / .22',veil:.16,bar:'246 252 240 / .66',btn:['#3a52b0','#ffffff'],accent:'#3a52b0',tint:'#eef1fc',
     alt:'從正上方看下去的草地野餐墊，戴熊耳的短髮少女抱著一本綠色的書躺著，身旁的小熊睡得四腳朝天'},
    {id:'g-canopy',by:'ai',fit:0.31,on:'#ffffff',f1:'38 88 34 / .1',f2:'62 116 44 / .1',f3:'168 206 96 / .09',shade:'14 32 12 / .38',deep:0.9,bar:'28 56 24 / .68',btn:['#d6ee7c','#1f2c06'],accent:'#466f12',tint:'#f1f7e4',
     alt:'從地面往上看的森林，戴熊耳的短髮少女用手遮著陽光低頭微笑，一隻小熊從她肩後探出頭'},
    {id:'g-ridge',by:'ai',fit:0.33,on:'#0d2b5c',f1:'246 252 255 / .25',f2:'214 236 255 / .24',f3:'210 242 206 / .22',veil:.16,bar:'240 249 255 / .66',btn:['#1a5cc0','#ffffff'],accent:'#1a5cc0',tint:'#e9f2fd',
     alt:'夏天的山稜上，戴著草帽的熊耳少女和小熊背對著我們，一起望著遠方的河谷和巨大的白雲'},
    {id:'g-profile',by:'ai',fit:0.31,on:'#ffffff',f1:'14 74 84 / .1',f2:'110 40 104 / .1',f3:'60 160 160 / .09',shade:'4 22 30 / .38',deep:0.82,bar:'12 42 54 / .68',btn:['#ff96d2','#3a0a28'],accent:'#0d6c78',tint:'#e6f4f6',
     alt:'下雨的夜晚，戴熊耳的短髮少女戴著無線耳機，側臉望向公車窗外的霓虹燈，小熊趴在她的肩後一起看'},
    {id:'g-steps',by:'ai',fit:0.44,on:'#ffffff',f1:'40 72 96 / .1',f2:'62 98 120 / .1',f3:'214 112 84 / .09',shade:'10 24 36 / .38',deep:0.92,bar:'26 48 66 / .68',btn:['#ff9a78','#3a1006'],accent:'#ad3520',tint:'#fcefeb',
     alt:'薄霧裡的神社石階上，戴熊耳的短髮少女提著收起的紙傘回頭看，小熊站在前面幾階等她'},
    {id:'g-mirror',by:'ai',fit:0.33,on:'#33265c',f1:'253 249 255 / .25',f2:'242 230 252 / .24',f3:'255 226 232 / .22',veil:.12,bar:'250 243 255 / .66',btn:['#a03a80','#ffffff'],accent:'#a03a80',tint:'#fbeff8',
     alt:'黃昏的鹽湖像一面鏡子，戴熊耳的短髮少女提著鞋子赤腳走過，小熊跟在後面，天空和身影都倒映在水面'},
    {id:'g-window',by:'ai',fit:0.39,on:'#ffffff',f1:'88 32 52 / .1',f2:'122 50 56 / .1',f3:'222 124 80 / .09',shade:'28 10 22 / .38',deep:0.8,bar:'54 24 38 / .68',btn:['#ffbd66','#35170a'],accent:'#8c3a1c',tint:'#fbf1ea',
     alt:'從昏暗的室內看向圓窗，戴熊耳的短髮少女靠在窗框裡看書，小熊睡在腳邊，窗外是滿園的紅葉'},
    {id:'g-float',by:'ai',fit:0.35,on:'#ffffff',f1:'18 48 134 / .1',f2:'28 72 168 / .1',f3:'116 206 190 / .09',shade:'4 12 48 / .38',deep:0.88,bar:'12 30 88 / .68',btn:['#9ff2d4','#06302a'],accent:'#16705e',tint:'#e7f6f2',
     alt:'太空站的圓頂窗前，戴熊耳的短髮少女斜斜地飄在空中，小熊、馬克杯和盆栽也跟著飄，窗外是藍色的地球'},
    {id:'g-room',by:'ai',fit:0.41,on:'#ffffff',f1:'44 48 112 / .1',f2:'66 70 142 / .1',f3:'226 160 96 / .09',shade:'16 16 52 / .38',deep:0.85,bar:'36 38 90 / .68',btn:['#ffcb80','#38220a'],accent:'#4a4ea3',tint:'#eeeffa',
     alt:'像娃娃屋一樣切開的小房間，戴熊耳的短髮少女坐在書桌前打電腦，小熊坐在圓地毯上抬頭看她'},
    {id:'g-globe',by:'ai',fit:0.41,on:'#ffffff',f1:'20 34 84 / .1',f2:'40 62 120 / .1',f3:'200 170 120 / .09',shade:'6 10 34 / .38',deep:0.9,bar:'16 26 66 / .68',btn:['#ffcf86','#38220a'],accent:'#23498f',tint:'#eaf0fa',
     alt:'木桌上的雪花球，裡面是下雪的小木屋，戴熊耳的短髮少女伸手接雪花，小熊坐在她身旁的雪地上'},
    {id:'g-lab',by:'ai',fit:0.38,on:'#ffffff',f1:'10 80 84 / .1',f2:'20 110 112 / .1',f3:'130 100 220 / .09',shade:'2 24 28 / .38',deep:0.86,bar:'8 48 52 / .68',btn:['#7ff0e6','#04302e'],accent:'#0d6f74',tint:'#e5f5f5',
     alt:'從背後看，戴熊耳的短髮少女指著由光點連成的立體大腦，小熊坐在桌上一起抬頭看'},
    {id:'g-sheets',by:'ai',fit:0.33,on:'#2b2a5a',f1:'253 252 255 / .25',f2:'234 234 252 / .24',f3:'214 230 255 / .22',veil:.17,bar:'248 248 255 / .66',btn:['#3c57b8','#ffffff'],accent:'#3c57b8',tint:'#eef1fc',
     alt:'晾著白床單的屋頂，戴熊耳的短髮少女拉開床單探頭看過來，小熊趴在木箱邊露出半張臉'},
    {id:'g-museum',by:'ai',fit:0.38,on:'#ffffff',f1:'24 58 128 / .1',f2:'40 84 158 / .1',f3:'220 160 90 / .09',shade:'6 16 48 / .38',deep:0.96,bar:'16 40 92 / .68',btn:['#ffc88a','#38200a'],accent:'#23539c',tint:'#e9f0fb',
     alt:'傍晚的博物館大廳，天花板掛著巨大的鯨魚骨架，戴熊耳的短髮少女背著背包和小熊一起抬頭看'},
    {id:'g-shelf',by:'ai',fit:0.32,on:'#ffffff',f1:'84 30 24 / .1',f2:'112 52 30 / .1',f3:'214 150 84 / .09',shade:'26 8 6 / .38',deep:0.9,bar:'50 22 16 / .68',btn:['#ffce80','#36200a'],accent:'#8a3a1e',tint:'#fbf0ea',
     alt:'從書架裡往外看，戴熊耳的短髮少女從書本的空隙探頭看進來，小熊趴在木板邊'},
    {id:'g-vending',by:'ai',fit:0.37,on:'#ffffff',f1:'16 44 70 / .1',f2:'28 66 94 / .1',f3:'150 200 224 / .09',shade:'4 14 26 / .38',deep:0.8,bar:'12 32 50 / .68',btn:['#a6e4ff','#06283c'],accent:'#1d5f86',tint:'#e8f2f8',
     alt:'雨後的夜晚，戴熊耳的短髮少女捧著一罐飲料站在發亮的販賣機前，小熊坐在地上抬頭看'},
    {id:'g-balloon',by:'ai',fit:0.32,on:'#15365e',f1:'250 253 255 / .25',f2:'224 240 252 / .24',f3:'250 232 206 / .22',veil:.38,bar:'242 249 255 / .66',btn:['#8a4a1e','#ffffff'],accent:'#8f4a1c',tint:'#fbf1e9',
     alt:'從高空往下看熱氣球的藤籃，戴熊耳的短髮少女扶著籃邊抬頭看，小熊在旁邊探出頭，底下是遠遠的田野'},
    {id:'g-chalk',by:'ai',fit:0.39,on:'#ffffff',f1:'16 62 46 / .1',f2:'34 88 66 / .1',f3:'214 180 110 / .09',shade:'6 26 18 / .38',deep:0.94,bar:'18 52 40 / .68',btn:['#ffd97a','#33260a'],accent:'#1f6b4c',tint:'#e9f5ee',
     alt:'大黑板前，戴熊耳的短髮少女站在木梯上用粉筆畫出由圓圈和細線連成的網路，小熊坐在地上抬頭看'},
    {id:'g-popup',by:'ai',fit:0.37,on:'#3a2312',f1:'255 251 242 / .32',f2:'250 240 220 / .24',f3:'214 232 246 / .22',veil:.2,bar:'255 249 238 / .66',btn:['#a8331f','#ffffff'],accent:'#a8331f',tint:'#fcf2ea',
     alt:'攤開的立體書裡立起紙做的山、樹和小橋，戴熊耳的短髮少女站在紙草地上放紅色風箏，小熊坐在旁邊抬頭看'},
    {id:'g-agents',by:'ai',fit:0.46,on:'#ffffff',f1:'96 46 18 / .1',f2:'128 66 28 / .1',f3:'240 180 100 / .09',shade:'40 18 6 / .38',deep:0.96,bar:'74 38 18 / .68',btn:['#ffd07f','#3a200a'],accent:'#8f4614',tint:'#fbf0e6',
     alt:'從高處看木造工作坊，戴熊耳的短髮少女抱著寫字板指路，一排白色小機器人各捧著信、包裹、書和盆栽，小熊坐在木箱上看'},
    {id:'g-slices',by:'ai',fit:0.46,on:'#ffffff',f1:'18 44 96 / .1',f2:'34 70 130 / .1',f3:'130 200 240 / .09',shade:'6 14 34 / .38',deep:0.96,bar:'16 32 66 / .68',btn:['#9fe0ff','#062a40'],accent:'#20588f',tint:'#e8f1f9',
     alt:'昏暗的實驗大廳裡，一排玻璃板各映出玩具熊的一層切片，穿白袍、戴熊耳的短髮少女站在旁邊看，小熊坐在她腳邊'},
    {id:'g-sonar',by:'ai',fit:0.46,on:'#ffffff',f1:'4 56 112 / .1',f2:'10 82 140 / .1',f3:'240 200 90 / .09',shade:'2 22 50 / .38',deep:0.94,bar:'6 48 92 / .68',btn:['#ffd24a','#33240a'],accent:'#0b5c9c',tint:'#e6f1fa',
     alt:'深海裡一艘黃白相間的小潛水艇，前半是一整顆透明的圓形玻璃艙，戴熊耳的短髮少女和小熊並肩坐在艙內的長椅上往外看'},
    {id:'g-maze',by:'ai',fit:0.28,on:'#ffffff',f1:'26 40 96 / .1',f2:'34 66 90 / .1',f3:'240 200 120 / .09',shade:'8 14 40 / .38',deep:0.96,bar:'20 34 66 / .68',btn:['#ffd58a','#35240a'],accent:'#35508f',tint:'#ebeff9',
     alt:'從高空看傍晚的樹籬迷宮，戴熊耳的短髮少女提著燈站在中間抬頭看，腳下有一條發光的金線，小熊坐在旁邊'},
    {id:'g-corner',by:'ai',fit:0.39,on:'#0d2b5c',f1:'246 252 255 / .25',f2:'214 236 255 / .24',f3:'255 222 196 / .22',veil:.24,bar:'240 249 255 / .66',btn:['#b8420c','#ffffff'],accent:'#b8420c',tint:'#fdf0e8',
     alt:'藍天下的橘框圓凸面鏡，鏡子裡是海邊小鎮的巷子，戴熊耳的短髮少女抬手打招呼，小熊坐在她身旁'},
    {id:'g-spiral',by:'ai',fit:0.36,on:'#ffffff',f1:'52 58 92 / .1',f2:'78 78 108 / .1',f3:'250 206 150 / .09',shade:'18 18 36 / .38',deep:0.98,bar:'44 46 70 / .68',btn:['#ffd394','#38220a'],accent:'#5a5f96',tint:'#eff0f8',
     alt:'從燈塔頂端往下看螺旋石梯，戴熊耳的短髮少女背著手抬頭微笑，小熊坐在她旁邊的台階上'},
    {id:'g-tracks',by:'ai',fit:0.33,on:'#2a2c5c',f1:'253 252 255 / .25',f2:'236 236 252 / .25',f3:'214 222 250 / .23',veil:.12,bar:'248 246 255 / .66',btn:['#a82a3c','#ffffff'],accent:'#a82a3c',tint:'#fceff1',
     alt:'清晨空曠的雪地上，圍著紅白圍巾、戴熊耳的短髮少女和小熊往遠處走，身後留下兩排腳印'},
    {id:'g-koi',by:'ai',fit:0.4,on:'#ffffff',f1:'4 72 68 / .1',f2:'10 100 88 / .1',f3:'240 170 110 / .09',shade:'0 30 28 / .38',deep:0.98,bar:'6 62 58 / .68',btn:['#ffc08a','#38200a'],accent:'#0b6b60',tint:'#e6f5f2',
     alt:'從池塘水底往上看，戴熊耳的短髮少女趴在小木橋的欄杆上低頭看進水裡，小熊在旁邊探頭，錦鯉從下方游過'},
    {id:'g-facade',by:'ai',fit:0.29,on:'#ffffff',f1:'42 44 84 / .1',f2:'62 64 104 / .1',f3:'244 190 110 / .09',shade:'12 12 34 / .38',deep:0.98,bar:'34 36 66 / .68',btn:['#ffd084','#36230a'],accent:'#4d5192',tint:'#eeeff9',
     alt:'下雪的夜裡，整棟老公寓只有一扇窗亮著，戴熊耳的短髮少女趴在窗台看雪，小熊坐在她旁邊'},
    {id:'g-tiny',by:'ai',fit:0.41,on:'#ffffff',f1:'28 34 84 / .1',f2:'62 44 72 / .1',f3:'250 180 100 / .09',shade:'12 10 28 / .38',deep:0.85,bar:'30 30 58 / .68',btn:['#ffd45c','#33240a'],accent:'#8a4a14',tint:'#fbf1e7',
     alt:'夜晚的書桌上，縮成馬克杯大小的熊耳短髮少女扶著一支比她還高的鉛筆，小熊坐在橡皮擦上'},
    {id:'g-voxel',by:'ai',fit:0.45,on:'#3a2612',f1:'255 251 242 / .32',f2:'250 240 220 / .24',f3:'214 232 246 / .22',veil:.2,bar:'255 249 238 / .66',btn:['#2f6b45','#ffffff'],accent:'#2f6b45',tint:'#eef6f0',
     alt:'用木方塊拼成的山丘和藍玻璃小河，戴熊耳的短髮少女雙手捧著一塊木方塊抬頭看，小熊坐在旁邊的方塊上'},
    {id:'g-switch',by:'ai',fit:0.46,on:'#ffffff',f1:'26 28 66 / .1',f2:'48 36 60 / .1',f3:'240 190 110 / .09',shade:'10 10 28 / .38',deep:0.96,bar:'28 24 48 / .68',btn:['#ffd36e','#35240a'],accent:'#5a4a8c',tint:'#f1eef8',
     alt:'夜裡的老電話交換室，戴熊耳的短髮少女坐在木凳上拿著接線插頭回頭看，小熊坐在地上抱著黃色電線的另一頭'},
    {id:'g-rails',by:'ai',fit:0.46,on:'#ffffff',f1:'84 50 22 / .1',f2:'96 74 26 / .1',f3:'250 200 120 / .09',shade:'36 22 6 / .38',deep:0.96,bar:'70 46 20 / .68',btn:['#ffd58a','#38240a'],accent:'#80601a',tint:'#f9f4e6',
     alt:'傍晚的木桌上有一組模型鐵道，紅色小火車開出山洞，戴熊耳的短髮少女趴在桌邊看，小熊也探頭看'},
    {id:'g-drawers',by:'ai',fit:0.5,on:'#ffffff',f1:'80 38 14 / .1',f2:'104 54 22 / .1',f3:'255 200 110 / .09',shade:'30 12 4 / .38',deep:0.96,bar:'62 30 14 / .68',btn:['#ffcf7a','#3a200a'],accent:'#8a4a1c',tint:'#fbf0e7',
     alt:'一整面小木抽屜牆，戴熊耳的短髮少女拉開其中一格，裡面透出金光、飄出發亮的紙片，小熊坐在另一格抽屜裡'},
    {id:'g-scale',by:'ai',fit:0.47,on:'#0d2b5c',f1:'246 252 255 / .25',f2:'214 236 255 / .24',f3:'255 232 190 / .22',veil:.24,bar:'240 249 255 / .66',btn:['#855708','#ffffff'],accent:'#855708',tint:'#fbf5e6',
     alt:'藍天草地上的巨大黃銅天平，戴熊耳的短髮少女坐在翹高的一邊，小熊坐在另一邊，反而比較重'},
    {id:'g-tree',by:'ai',fit:0.46,on:'#ffffff',f1:'52 56 100 / .1',f2:'70 64 104 / .1',f3:'250 190 130 / .09',shade:'18 18 40 / .44',deep:0.96,bar:'42 44 74 / .68',btn:['#ffd08a','#38220a'],accent:'#55598f',tint:'#eff0f8',
     alt:'黃昏的大橡樹上有一間亮著燈的小樹屋，戴熊耳的短髮少女和小熊坐在露臺邊，底下是起霧的山谷'},
    {id:'g-bridge',by:'ai',fit:0.466,on:'#0f3a40',f1:'250 255 255 / .3',f2:'226 244 244 / .26',f3:'206 232 222 / .22',veil:.16,bar:'242 252 252 / .66',btn:['#14666a','#ffffff'],accent:'#14666a',tint:'#e9f5f5',
     alt:'晨霧裡的深谷，背著背包、戴熊耳的短髮少女走過長長的吊橋，小熊跟在後面'},
    {id:'g-dunes',by:'ai',fit:0.46,on:'#ffffff',f1:'120 52 60 / .1',f2:'104 56 100 / .1',f3:'255 200 140 / .09',shade:'52 18 40 / .44',deep:0.96,bar:'92 44 66 / .68',btn:['#ffd9a0','#42200e'],accent:'#a0454a',tint:'#fbeff0',
     alt:'夕陽下的沙丘稜線，戴熊耳的短髮少女撐著米色洋傘往前走，小熊跟在後面，影子拉得很長'},
    {id:'g-aurora',by:'ai',fit:0.47,on:'#ffffff',f1:'60 34 14 / .1',f2:'20 60 60 / .1',f3:'120 230 180 / .09',shade:'24 14 6 / .38',deep:0.96,bar:'44 30 20 / .68',btn:['#8ff0c0','#06301f'],accent:'#0f7a5a',tint:'#e7f6f0',
     alt:'從帳篷裡往外看，戴熊耳的短髮少女裹著毯子和小熊並肩坐著，看雪原上的綠色極光'},
    {id:'g-plane',by:'ai',fit:0.44,on:'#0d2b5c',f1:'246 252 255 / .25',f2:'214 236 255 / .24',f3:'255 240 214 / .22',veil:.24,bar:'240 249 255 / .66',btn:['#1a5fb4','#ffffff'],accent:'#1a5fb4',tint:'#eaf2fc',
     alt:'夏天的雲海上，戴熊耳的短髮少女坐在巨大的白色紙飛機上，圍巾往後飄，小熊坐在前面'},
    {id:'g-moon',by:'ai',fit:0.48,on:'#ffffff',f1:'40 30 100 / .1',f2:'62 44 120 / .1',f3:'255 214 120 / .09',shade:'14 8 44 / .38',deep:0.96,bar:'34 26 78 / .68',btn:['#ffdc7a','#35280a'],accent:'#54479f',tint:'#f0eef9',
     alt:'夜空裡，戴熊耳的短髮少女坐在彎彎的月亮上釣起一顆小星星，小熊坐在她後面看'},
    {id:'g-clock',by:'ai',fit:0.46,on:'#ffffff',f1:'80 34 30 / .1',f2:'110 56 40 / .1',f3:'255 190 110 / .09',shade:'30 10 14 / .38',deep:0.96,bar:'62 28 30 / .68',btn:['#ffc97e','#3d1e08'],accent:'#a04a20',tint:'#fcf0e9',
     alt:'鐘塔裡，夕陽從巨大的玻璃鐘面透進來，戴熊耳的短髮少女坐在橫樑上看書，小熊坐在旁邊'},
    {id:'g-booth',by:'ai',fit:0.5,on:'#ffffff',f1:'48 54 120 / .1',f2:'64 66 130 / .1',f3:'250 200 120 / .09',shade:'16 16 48 / .38',deep:0.96,bar:'40 44 92 / .68',btn:['#ffd889','#35260a'],accent:'#4c55a0',tint:'#eef0fa',
     alt:'傍晚的芒草原上，綠色舊電話亭改成小圖書館，戴熊耳的短髮少女靠在門邊看書，小熊坐在石階上'},
    {id:'g-tram',by:'ai',fit:0.5,on:'#ffffff',f1:'120 40 20 / .1',f2:'130 64 24 / .1',f3:'255 200 110 / .09',shade:'44 14 6 / .46',deep:0.96,bar:'88 34 18 / .68',btn:['#ffd27a','#3d200a'],accent:'#a83c14',tint:'#fceee8',
     alt:'老電車的車尾平台，戴熊耳的短髮少女扶著欄杆看楓葉隧道往後退，小熊扒著欄杆一起看'},
    {id:'g-petals',by:'ai',fit:0.5,on:'#ffffff',f1:'10 50 62 / .1',f2:'24 66 78 / .1',f3:'250 180 205 / .09',shade:'2 20 28 / .38',deep:0.96,bar:'12 44 56 / .68',btn:['#ffc4d8','#451427'],accent:'#a83a66',tint:'#fceff4',
     alt:'從正上方看漂滿櫻花瓣的河面，戴熊耳的短髮少女坐在小木船裡捧著書抬頭微笑，小熊坐在船頭'},
    {id:'g-skate',by:'ai',fit:0.48,on:'#ffffff',f1:'16 66 82 / .1',f2:'36 86 104 / .1',f3:'250 214 120 / .09',shade:'4 26 36 / .38',deep:0.96,bar:'18 56 70 / .68',btn:['#ffd873','#33260a'],accent:'#17667c',tint:'#e8f3f6',
     alt:'從高處看結冰的湖面，圍著黃圍巾、戴熊耳的短髮少女張開手溜冰，小熊趴在冰上往前滑'},
    {id:'g-fridge',by:'ai',fit:0.47,on:'#1a1f50',f1:'250 250 255 / .26',f2:'232 234 252 / .24',f3:'255 226 230 / .22',veil:.2,bar:'246 246 255 / .66',btn:['#b8323e','#ffffff'],accent:'#b8323e',tint:'#fceef0',
     alt:'從冰箱裡往外看，半夜的廚房裡，戴熊耳的短髮少女睡眼惺忪地打開冰箱，小熊盯著一碗草莓'},
    {id:'g-planet',by:'ai',fit:0.42,on:'#ffffff',f1:'66 40 110 / .1',f2:'88 52 124 / .1',f3:'190 230 140 / .09',shade:'24 10 50 / .38',deep:0.96,bar:'54 36 92 / .68',btn:['#ffd78a','#38250a'],accent:'#6a4a9c',tint:'#f3eff9',
     alt:'紫色夜空裡一顆長滿草的小行星，上面有小屋、樹和路燈，戴熊耳的短髮少女站在頂端，小熊沿著小路走來'},
    {id:'g-ferris',by:'ai',fit:0.5,on:'#ffffff',f1:'44 48 120 / .1',f2:'64 60 130 / .1',f3:'255 196 110 / .09',shade:'14 14 48 / .38',deep:0.96,bar:'38 42 96 / .68',btn:['#ffd07c','#38230a'],accent:'#4e559f',tint:'#eef0fa',
     alt:'傍晚的摩天輪車廂裡，戴熊耳的短髮少女和小熊看著窗外的海，底下是港口的燈火'},
    {id:'g-wind',by:'ai',fit:0.5,on:'#0d2b5c',f1:'246 252 255 / .25',f2:'214 236 255 / .24',f3:'232 246 200 / .22',veil:.24,bar:'240 249 255 / .66',btn:['#2f6b1c','#ffffff'],accent:'#2f6b1c',tint:'#eff6ea',
     alt:'大風吹過的麥田，戴熊耳的短髮少女拿著白色紙風車，小熊坐在石頭上，山坡上立著一排風力發電機'},
    {id:'g-iso',by:'ai',fit:0.5,on:'#0d2b5c',f1:'246 252 255 / .25',f2:'214 236 255 / .24',f3:'255 224 236 / .22',veil:.24,bar:'240 249 255 / .66',btn:['#b02a5c','#ffffff'],accent:'#b02a5c',tint:'#fceef4',
     alt:'飄在藍天裡的一小塊方形土地，有溫室工作室、開花的樹和小池塘，戴熊耳的短髮少女在木桌前看書，小熊坐在草地上'},
    {id:'g-cranes',by:'ai',fit:0.48,on:'#3a2312',f1:'255 250 240 / .32',f2:'250 236 214 / .24',f3:'214 230 246 / .22',veil:.24,bar:'255 247 234 / .66',btn:['#a8401f','#ffffff'],accent:'#a8401f',tint:'#fcf1ea',
     alt:'從屋頂往下看掛滿紙鶴的閣樓，戴熊耳的短髮少女伸手托著一隻白色紙鶴，小熊坐在木箱上抬頭看'},
    {id:'g-stack',by:'ai',fit:0.46,on:'#ffffff',f1:'58 56 140 / .1',f2:'84 70 150 / .1',f3:'255 200 150 / .09',shade:'24 20 64 / .44',deep:0.96,bar:'50 46 110 / .68',btn:['#ffd9a0','#3a240a'],accent:'#5c509f',tint:'#f1eff9',
     alt:'比雲還高的書堆上，戴熊耳的短髮少女坐在最上面看書，小熊坐在旁邊，書堆旁靠著一把木梯'},
    {id:'g-umbrellas',by:'ai',fit:0.47,on:'#ffffff',f1:'20 32 62 / .1',f2:'34 48 76 / .1',f3:'250 200 90 / .09',shade:'6 12 28 / .38',deep:0.96,bar:'24 36 62 / .68',btn:['#ffd65c','#33260a'],accent:'#836008',tint:'#faf4e2',
     alt:'下雨的夜裡從高處看一片深色的傘，只有戴熊耳的短髮少女撐著黃傘抬頭看，小熊坐在她腳邊'},
    {id:'g-cinema',by:'ai',fit:0.48,on:'#ffffff',f1:'60 14 24 / .1',f2:'46 20 44 / .1',f3:'170 200 250 / .09',shade:'20 4 10 / .38',deep:0.96,bar:'48 14 24 / .68',btn:['#ffc9a0','#401808'],accent:'#9a2436',tint:'#fbecee',
     alt:'空蕩蕩的老電影院，放映機的光從後面照過來，戴熊耳的短髮少女抱著一桶爆米花抬頭看，小熊坐在旁邊的座位'},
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
    s.setProperty('--shade','rgb('+(c.shade||'0 0 0 / 0')+')');s.setProperty('--shade-tall',c.deep?'rgb('+c.shade.split(' /')[0]+' / '+c.deep+')':'');s.setProperty('--veil','rgb('+c.f1.split(' /')[0]+' / '+(c.veil||0)+')');s.setProperty('--btn',c.btn[0]);s.setProperty('--btn-on',c.btn[1]);s.setProperty('--wash','url("'+ROOT+'img/wash-'+c.id+'.webp")');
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
