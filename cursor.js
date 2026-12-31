(() => {
  const enabled = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const canvas = document.createElement('canvas');
  canvas.id = 'emberTrail';
  canvas.setAttribute('aria-hidden','true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let flyX, flyY, x, y, ringX, ringY, frame, hot, lastTime;
  const embers = [];
  function clear(){
    cancelAnimationFrame(frame);
    frame = 0;
    x = undefined;
    embers.length = 0;
    ctx.clearRect(0,0,innerWidth,innerHeight);
  }
  function resize(){
    if (!enabled.matches) return;
    const scale = Math.min(devicePixelRatio,1.5);
    canvas.width = Math.round(innerWidth*scale);
    canvas.height = Math.round(innerHeight*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    clear();
  }
  function render(now){
    frame = 0;
    const ease = 1-Math.exp(-Math.max(1,now-lastTime)/50);
    lastTime = now;
    ringX += (x-ringX)*ease;
    ringY += (y-ringY)*ease;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    
    const tx=x+(x>innerWidth-60?-32:32),ty=y+(y<45?26:-22);
    flyX+=(tx-flyX)*ease*.48;
    flyY+=(ty-flyY)*ease*.48;
    ctx.save();
    ctx.translate(flyX,flyY);
    ctx.rotate(Math.atan2(y-flyY,x-flyX)+Math.PI/2);
    const size=hot?26:16;
    const light=ctx.createRadialGradient(0,3,1,0,3,size);
    light.addColorStop(0,'#fff49a');
    light.addColorStop(.28,hot?'#ffc741cc':'#ffd34a77');
    light.addColorStop(1,'#ffa11200');
    ctx.fillStyle=light;
    ctx.fillRect(-size,3-size,size*2,size*2);
    for(const side of [-1,1]){
      ctx.fillStyle='#fff7d9cd';
      ctx.beginPath();
      ctx.ellipse(5*side,-2,4+Math.sin(now*.055)*1.6,2,side*.43,0,Math.PI*2);
      ctx.fill();
    }
    ctx.fillStyle='#392611';
    ctx.beginPath();ctx.ellipse(0,-2,2.6,4,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=hot?'#fffde3':'#fff390';
    ctx.beginPath();ctx.ellipse(0,3,2.6,4,0,0,Math.PI*2);ctx.fill();
    ctx.restore();
    const radius = hot ? 20 : 12;
    const glow = ctx.createRadialGradient(ringX,ringY,0,ringX,ringY,radius*2);
    glow.addColorStop(0,hot?'#ffca594d':'#ffb14033');
    glow.addColorStop(1,'#ffa03000');
    ctx.fillStyle=glow;
    ctx.fillRect(ringX-radius*2,ringY-radius*2,radius*4,radius*4);
    ctx.strokeStyle=hot?'#ffdf95de':'#ffcf785c';
    ctx.beginPath();
    ctx.arc(ringX,ringY,radius,0,Math.PI*2);
    ctx.stroke();
    for(let i=embers.length-1;i>=0;i--){
      const p=embers[i], t=Math.max(0,(now-p.start)/p.life);
      if(t>=1){embers.splice(i,1);continue}
      ctx.globalAlpha=(1-t)**2;
      ctx.fillStyle=p.color;
      ctx.beginPath();
      ctx.arc(p.x+p.dx*t,p.y+p.dy*t,p.size*(1-t*.7),0,Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha=1;
    if(embers.length || Math.hypot(tx-flyX,ty-flyY)>.2 || Math.hypot(x-ringX,y-ringY)>.15) frame=requestAnimationFrame(render);
  }
  function pointer(e){
    if(!enabled.matches || e.pointerType!=='mouse' || e.target.closest('input,textarea,select,video,dialog,.game') || document.querySelector('dialog[open]')){
      if(x!==undefined) clear();
      return;
    }
    const click=e.type==='pointerdown';
    const now=performance.now();
    const px=e.clientX,py=e.clientY;
    if(x===undefined){flyX=ringX=x=px;flyY=ringY=y=py}
    const dist=Math.hypot(px-x,py-y);
    const amount=click?13:dist>220?0:Math.min(10,Math.ceil(dist/5));
    for(let i=0;i<amount;i++){
      const a=Math.random()*Math.PI*2, r=click?24+Math.random()*24:Math.random()*12;
      const f=click?1:i/amount;
      embers.push({x:x+(px-x)*f,y:y+(py-y)*f,start:now,life:280+Math.random()*220,
        dx:r*Math.cos(a),dy:r*Math.sin(a)-(click?0:13),size:1+Math.random()*1.6,
        color:i%3?'#ffb347':'#fff0b6'});
    }
    if(embers.length>90) embers.splice(0,embers.length-90);
    x=px;y=py;hot=!!e.target.closest('a,button,summary');
    if(!frame){lastTime=now;frame=requestAnimationFrame(render)}
  }
  function configure(){
    clear();
    if(enabled.matches){document.body.append(canvas);resize()}
    else canvas.remove();
  }
  enabled.addEventListener('change',configure);
  configure();
  for(const event of ['pointermove','pointerdown']) document.addEventListener(event,pointer,{passive:true});
  document.documentElement.addEventListener('pointerleave',clear);
  for(const event of ['blur','scroll','hashchange']) window.addEventListener(event,clear,{passive:true});
  window.addEventListener('resize',resize);
  document.querySelector('dialog')?.addEventListener('close',clear);
})();

