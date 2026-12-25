/* 選單裡的英文短句（js/menu.js 打字打出來），每次打開隨機一句，不連續重複。資料來自 content/quotes.json。 */
(function(){
  var Q=[{"text":"Curiouser and curiouser!","author":"Lewis Carroll","work":"Alice’s Adventures in Wonderland"},
{"text":"It’s no use going back to yesterday, because I was a different person then.","author":"Lewis Carroll","work":"Alice’s Adventures in Wonderland"},
{"text":"We’re all mad here.","author":"Lewis Carroll","work":"Alice’s Adventures in Wonderland"},
{"text":"Everything’s got a moral, if only you can find it.","author":"Lewis Carroll","work":"Alice’s Adventures in Wonderland"},
{"text":"Sometimes I’ve believed as many as six impossible things before breakfast.","author":"Lewis Carroll","work":"Through the Looking-Glass"},
{"text":"It takes all the running you can do, to keep in the same place.","author":"Lewis Carroll","work":"Through the Looking-Glass"},
{"text":"It’s a poor sort of memory that only works backwards.","author":"Lewis Carroll","work":"Through the Looking-Glass"},
{"text":"Our life is frittered away by detail.","author":"Henry David Thoreau","work":"Walden"},
{"text":"Simplify, simplify.","author":"Henry David Thoreau","work":"Walden"},
{"text":"There is more day to dawn. The sun is but a morning star.","author":"Henry David Thoreau","work":"Walden"},
{"text":"Time is but the stream I go a-fishing in.","author":"Henry David Thoreau","work":"Walden"},
{"text":"If you have built castles in the air, your work need not be lost; that is where they should be. Now put the foundations under them.","author":"Henry David Thoreau","work":"Walden"},
{"text":"There are more things in heaven and earth, Horatio, than are dreamt of in your philosophy.","author":"William Shakespeare","work":"Hamlet"},
{"text":"Brevity is the soul of wit.","author":"William Shakespeare","work":"Hamlet"},
{"text":"Though this be madness, yet there is method in’t.","author":"William Shakespeare","work":"Hamlet"},
{"text":"We know what we are, but know not what we may be.","author":"William Shakespeare","work":"Hamlet"},
{"text":"Though she be but little, she is fierce.","author":"William Shakespeare","work":"A Midsummer Night’s Dream"},
{"text":"We are such stuff as dreams are made on.","author":"William Shakespeare","work":"The Tempest"},
{"text":"I am large, I contain multitudes.","author":"Walt Whitman","work":"Leaves of Grass"},
{"text":"Not I, not any one else can travel that road for you, you must travel it for yourself.","author":"Walt Whitman","work":"Leaves of Grass"},
{"text":"There is no frigate like a book.","author":"Emily Dickinson","work":"Poems"},
{"text":"Hope is the thing with feathers that perches in the soul.","author":"Emily Dickinson","work":"Poems"},
{"text":"I’m so glad I live in a world where there are Octobers.","author":"L. M. Montgomery","work":"Anne of Green Gables"},
{"text":"Tomorrow is a new day with no mistakes in it yet.","author":"L. M. Montgomery","work":"Anne of Green Gables"},
{"text":"It is a capital mistake to theorise before one has data.","author":"Arthur Conan Doyle","work":"The Adventures of Sherlock Holmes"},
{"text":"You see, but you do not observe.","author":"Arthur Conan Doyle","work":"The Adventures of Sherlock Holmes"},
{"text":"There is nothing like first hand evidence.","author":"Arthur Conan Doyle","work":"A Study in Scarlet"},
{"text":"I know not all that may be coming, but be it what it will, I’ll go to it laughing.","author":"Herman Melville","work":"Moby-Dick"},
{"text":"It is not down in any map; true places never are.","author":"Herman Melville","work":"Moby-Dick"},
{"text":"A foolish consistency is the hobgoblin of little minds.","author":"Ralph Waldo Emerson","work":"Essays: First Series"},
{"text":"To be great is to be misunderstood.","author":"Ralph Waldo Emerson","work":"Essays: First Series"},
{"text":"Nothing great was ever achieved without enthusiasm.","author":"Ralph Waldo Emerson","work":"Essays: First Series"},
{"text":"The truth is rarely pure and never simple.","author":"Oscar Wilde","work":"The Importance of Being Earnest"},
{"text":"I never travel without my diary. One should always have something sensational to read in the train.","author":"Oscar Wilde","work":"The Importance of Being Earnest"},
{"text":"We are all in the gutter, but some of us are looking at the stars.","author":"Oscar Wilde","work":"Lady Windermere’s Fan"},
{"text":"Experience is the name every one gives to their mistakes.","author":"Oscar Wilde","work":"Lady Windermere’s Fan"},
{"text":"There is no place like home.","author":"L. Frank Baum","work":"The Wonderful Wizard of Oz"},
{"text":"Second to the right, and straight on till morning.","author":"J. M. Barrie","work":"Peter Pan"},
{"text":"I like good strong words that mean something.","author":"Louisa May Alcott","work":"Little Women"}];
  var KEY='higuma-quote',last=-1;
  try{last=+(localStorage.getItem(KEY)||-1)}catch(e){}
  window.Quote={
    // 隨機一句，不和上一次相同。max：最多幾個字母（矮的螢幕放不下長句）
    pick:function(max){
      var some=Q.filter(function(q,i){return i!==last&&!(q.text.length>max)}),q=some[Math.floor(Math.random()*some.length)];
      last=Q.indexOf(q);try{localStorage.setItem(KEY,last)}catch(e){}
      return q;
    }
  };
})();
