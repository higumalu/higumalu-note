/* 選主題的頁面（五片畫）：鍵盤選到的那一片會打開，就算滑鼠剛好停在別片上；滑鼠真的動了，才換滑鼠作主，再按鍵盤又換回來。
   沒有這個檔案也能用，只是鍵盤選著一片的時候，滑鼠不會打開別片。 */
(function(){
  var p=document.querySelector('.panes'),x,y;if(!p)return;
  p.addEventListener('pointermove',function(e){
    if(e.pointerType==='mouse'&&x!==undefined&&(e.screenX!==x||e.screenY!==y))p.classList.add('tp-mouse');
    x=e.screenX;y=e.screenY;
  });
  document.addEventListener('keydown',function(){p.classList.remove('tp-mouse')},true);
})();
