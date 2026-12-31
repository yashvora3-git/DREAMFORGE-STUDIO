/* tabs */
  (function(){
    var tabs = document.querySelectorAll('.tab'), panels = document.querySelectorAll('#games .game');
    tabs.forEach(function(t){
      t.addEventListener('click', function(){
        tabs.forEach(function(x){ x.classList.remove('on'); x.setAttribute('aria-selected', 'false'); });
        t.classList.add('on'); t.setAttribute('aria-selected', 'true');
        panels.forEach(function(p){ p.hidden = p.id !== t.dataset.p; });
      });
    });
  })();

  /* 2048 */
  (function(){
    var board = document.getElementById('board48'), s48 = document.getElementById('s48'), b48 = document.getElementById('b48'), t48 = document.getElementById('t48'), n48 = document.getElementById('n48');
    var cells = [], g, sc, bs = 0, over, won;
    for (var i = 0; i < 16; i++){ var c = document.createElement('div'); c.className = 'cell'; board.appendChild(c); cells.push(c); }
    function add(){
      var e = []; g.forEach(function(v, i){ if (!v) e.push(i); });
      if (!e.length) return -1;
      var k = e[Math.floor(Math.random() * e.length)]; g[k] = Math.random() < .9 ? 2 : 4; return k;
    }
    function line(a){
      var r = a.filter(Boolean), s = 0;
      for (var i = 0; i < r.length - 1; i++){ if (r[i] === r[i+1]){ r[i] *= 2; s += r[i]; r.splice(i + 1, 1); } }
      while (r.length < 4) r.push(0);
      return {a:r, s:s};
    }
    function render(ni){
      s48.textContent = sc; if (sc > bs){ bs = sc; b48.textContent = bs; }
      cells.forEach(function(el, i){
        var v = g[i]; el.textContent = v || ''; el.className = 'cell' + (i === ni ? ' born' : '');
        el.style.background = v ? 'color-mix(in srgb,var(--heat1) ' + Math.min(100, Math.log2(v) * 9) + '%,var(--paper))' : '';
        el.style.color = v >= 128 ? '#161008' : ''; el.style.fontSize = v >= 1024 ? 'clamp(16px,4vw,24px)' : '';
      });
    }
    function canMove(){
      for (var i = 0; i < 16; i++){ if (!g[i]) return true; if (i % 4 < 3 && g[i] === g[i+1]) return true; if (i < 12 && g[i] === g[i+4]) return true; }
      return false;
    }
    function move(d){
      if (over) return;
      var moved = false, gain = 0;
      for (var k = 0; k < 4; k++){
        var idx = [0,1,2,3].map(function(j){ return d < 2 ? k*4 + (d ? 3 - j : j) : (d === 2 ? j : 3 - j) * 4 + k; });
        var res = line(idx.map(function(i){ return g[i]; }));
        idx.forEach(function(i, j){ if (g[i] !== res.a[j]) moved = true; g[i] = res.a[j]; });
        gain += res.s;
      }
      if (!moved) return;
      sc += gain; render(add());
      if (!canMove()){ over = true; t48.textContent = 'No moves left. Final score ' + sc + '.'; }
      else if (!won && g.indexOf(2048) > -1){ won = true; t48.textContent = 'You made 2048! Keep going for a higher score.'; }
    }
    function reset(){
      g = []; for (var i = 0; i < 16; i++) g.push(0);
      sc = 0; over = false; won = false; t48.textContent = 'Click the board, then use the arrow keys, or swipe.';
      add(); add(); render(-1);
    }
    board.addEventListener('keydown', function(e){
      var d = {ArrowLeft:0, ArrowRight:1, ArrowUp:2, ArrowDown:3}[e.key];
      if (d === undefined) return; e.preventDefault(); move(d);
    });
    var sx = 0, sy = 0;
    board.addEventListener('pointerdown', function(e){ sx = e.clientX; sy = e.clientY; board.focus({preventScroll:true}); });
    board.addEventListener('pointerup', function(e){
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 0) : (dy > 0 ? 3 : 2));
    });
    n48.addEventListener('click', reset); reset();
  })();

  /* memory match */
  (function(){
    var grid = document.getElementById('mgrid'), mv = document.getElementById('mv'), pr = document.getElementById('pr'), bm = document.getElementById('bm'), tm = document.getElementById('tm'), nm = document.getElementById('nm');
    var set = ['🍄','🪲','🐜','🪓','🌿','💎','🔥','🌙'];
    var first = null, lock = false, moves = 0, pairs = 0, best = 0;
    let flipTimer; function deal(){ clearTimeout(flipTimer);
      var a = set.concat(set);
      for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
      grid.innerHTML = '';
      a.forEach(function(e){
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'card'; b.dataset.e = e; b.textContent = '✦'; b.setAttribute('aria-label', 'Hidden card');
        b.addEventListener('click', function(){ flip(b); });
        grid.appendChild(b);
      });
      moves = 0; pairs = 0; first = null; lock = false;
      mv.textContent = 0; pr.textContent = '0/8'; tm.textContent = 'Find all 8 pairs.';
    }
    function flip(b){
      if (lock || b === first || b.classList.contains('on')) return;
      b.classList.add('on'); b.textContent = b.dataset.e; b.setAttribute('aria-label', 'Card ' + b.dataset.e);
      if (!first){ first = b; return; }
      moves++; mv.textContent = moves;
      if (first.dataset.e === b.dataset.e){
        first.classList.add('done'); b.classList.add('done'); first = null; pairs++; pr.textContent = pairs + '/8';
        if (pairs === 8){
          if (!best || moves < best){ best = moves; bm.textContent = best; }
          tm.textContent = 'All pairs found in ' + moves + ' moves. Nice memory!';
        }
      } else {
        lock = true; var a = first; first = null;
        flipTimer=setTimeout(function(){ [a, b].forEach(function(c){ c.classList.remove('on'); c.textContent = '✦'; c.setAttribute('aria-label', 'Hidden card'); }); lock = false; }, 800);
      }
    }
    nm.addEventListener('click', deal); deal();
  })();

  /* spark catch game */
  (function(){
    var arena = document.getElementById('arena'), gs = document.getElementById('gs'), gt = document.getElementById('gt'), gb = document.getElementById('gb');
    var msg = document.getElementById('gmsg'), gtext = document.getElementById('gtext'), gstart = document.getElementById('gstart');
    var score = 0, best = 0, left = 20, running = false, tick = null, spawnT = null;
    function spawn(){
      if (!running) return;
      var s = document.createElement('button');
      s.type = 'button'; s.className = 'spark'; s.setAttribute('aria-label', 'Catch spark');
      s.style.setProperty('--s', (46 + Math.random() * 28) + 'px'); s.style.setProperty('--life', (1.2 + Math.random() * .6) + 's');
      s.style.left = (8 + Math.random() * 84) + '%'; s.style.top = (12 + Math.random() * 76) + '%';
      function catchIt(e){
        e.preventDefault();
        if (!running || s.classList.contains('hit')) return;
        score++; gs.textContent = score; s.classList.add('hit');
        setTimeout(function(){ s.remove(); }, 260);
      }
      s.addEventListener('pointerdown', catchIt); s.addEventListener('click', catchIt);
      s.addEventListener('animationend', function(e){ if (e.animationName === 'fadeout') s.remove(); });
      arena.appendChild(s);
      setTimeout(()=>s.remove(),parseFloat(s.style.getPropertyValue("--life"))*1000);
      spawnT = setTimeout(spawn, Math.max(350, 800 - score * 12));
    }
    function end(){
      running = false; clearInterval(tick); clearTimeout(spawnT);
      arena.querySelectorAll('.spark').forEach(function(n){ n.remove(); });
      if (score > best){ best = score; gb.textContent = best; }
      gtext.textContent = 'Time’s up! You caught ' + score + (score === 1 ? ' spark.' : ' sparks.');
      gstart.textContent = 'Play again'; msg.hidden = false; if(arena.offsetParent) gstart.focus({preventScroll:true});
    }
    gstart.addEventListener('click', function(){
      score = 0; left = 20; gs.textContent = 0; gt.textContent = left; document.querySelector("#clockBar").style.width="100%"; running = true; msg.hidden = true;
      tick = setInterval(function(){ left--; document.querySelector("#clockBar").style.width = left*5+"%"; gt.textContent = left; if (left <= 0 || !arena.offsetParent) end(); }, 1000);
      spawn();
    });
  })();


(() => {
  const get=id=>document.getElementById(id);
  const runway=document.querySelector('.runway'), bug=runway.firstElementChild;
  const fly=get('fly'), note=get('flightNote');
  let lane=1, flight=0, last=0, points=0, record=0, rows=[];
  function steer(n){
    lane=Math.min(2,Math.max(0,n));
    bug.style.left=(lane+.5)*100/3+'%';
  }
  runway.onpointerdown=e=>{
    const rect=runway.getBoundingClientRect();
    steer(Math.floor((e.clientX-rect.left)*3/rect.width));
    runway.focus({preventScroll:true});
  };
  runway.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      steer(lane+(e.key==='ArrowLeft'?-1:1));
    }
  };
  function stopFlight(message){
    cancelAnimationFrame(flight);
    flight=0;
    note.textContent=message;
    fly.textContent='Fly again';
  }
  function addRow(){
    const blocked=Math.floor(Math.random()*3);
    const element=document.createElement('div');
    element.className='thorn';
    element.textContent='✹';
    element.style.left=(blocked+.5)*100/3+'%';
    runway.append(element);
    rows.push({blocked,element,y:-6});
  }
  function animate(now){
    const dt=Math.min(50,now-last);
    last=now;
    if(!runway.offsetParent || document.hidden) return stopFlight('Flight stopped. Start again when ready.');
    if(!rows.length || rows.at(-1).y>46) addRow();
    for(const row of rows){
      row.y+=dt*Math.min(.088,.038+points*.002);
      row.element.style.top=row.y+'%';
      if(Math.abs(row.y-84)<8 && row.blocked===lane){
        return stopFlight('Caught a thorn! Score: '+points+'.');
      }
      if(row.y>=92 && !row.passed){
        row.passed=true;
        get('fScore').textContent=++points;
        get('fBest').textContent=record=Math.max(record,points);
      }
    }
    if(rows[0].y>108) rows.shift().element.remove();
    flight=requestAnimationFrame(animate);
  }
  fly.onclick=()=>{
    cancelAnimationFrame(flight);
    rows.forEach(r=>r.element.remove());
    rows=[];
    steer(1);
    get('fScore').textContent=points=0;
    fly.textContent='Restart';
    note.textContent='Avoid the red thorns.';
    runway.focus({preventScroll:true});
    last=performance.now();
    flight=requestAnimationFrame(animate);
  };

  const grid=get('trailGrid'), hint=get('trailNote');
  let next=1, started=0, best=Infinity, penalty=0, timer;
  const elapsed=()=>performance.now()-started+penalty;
  const seconds=ms=>(ms/1000).toFixed(1)+'s';
  function shuffle(){
    clearInterval(timer);
    started=penalty=0;
    get('nextTap').textContent=next=1;
    get('elapsed').textContent='0.0s';
    hint.textContent='Find 1 to begin.';
    grid.replaceChildren();
    const numbers=Array.from({length:16},(_,i)=>i+1);
    while(numbers.length){
      const [n]=numbers.splice(Math.floor(Math.random()*numbers.length),1);
      const tile=document.createElement('button');
      tile.textContent=n;
      tile.onclick=()=>{
        if(n!==next){
          if(started) penalty+=1000;
          hint.textContent=started?'One second added. Find '+next+'.':'Start with 1.';
          return;
        }
        if(next===1){
          started=performance.now();
          timer=setInterval(()=>get('elapsed').textContent=seconds(elapsed()),100);
        }
        tile.disabled=true;
        if(++next===17){
          clearInterval(timer);
          const result=elapsed();
          best=Math.min(result,best);
          get('tapBest').textContent=seconds(best);
          get('elapsed').textContent=seconds(result);
          hint.textContent='Trail complete in '+seconds(result)+'!';
          get('nextTap').textContent='✓';
          started=0;
        } else {
          hint.textContent='Find '+next+'.';
          get('nextTap').textContent=next;
        }
      };
      grid.append(tile);
    }
  }
  get('shuffle').onclick=shuffle;
  shuffle();
  function leaveGame(){
    if(flight && !runway.offsetParent) stopFlight('Flight stopped.');
    if(started && !grid.offsetParent) shuffle();
  }
  document.querySelector('.tabs').addEventListener('click',leaveGame);
  window.addEventListener('hashchange',leaveGame);
})();
