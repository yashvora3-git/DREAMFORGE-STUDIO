(() => {
  const get = id => document.getElementById(id);
  const hero = get('tinyverse');
  const motion = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const triggers = document.querySelectorAll('.gold,.contactLink,.arrows button');
  for(const button of triggers){
    button.addEventListener('pointermove',e=>{
      if(!motion.matches || e.pointerType!=='mouse') return;
      const r=button.getBoundingClientRect();
      const dx=(e.clientX-r.left)/r.width-.5, dy=(e.clientY-r.top)/r.height-.5;
      button.style.translate=dx*14+'px '+dy*10+'px';
    });
    button.onpointerleave=()=>button.style.translate='';
  }
  function resetDepth(){
    hero?.style.removeProperty('--pan');
    hero?.style.removeProperty('--tilt');
    hero?.style.removeProperty('--near');
    triggers.forEach(el=>el.style.translate='');
  }
  hero?.addEventListener('pointermove',e=>{
    if(!motion.matches || e.pointerType!=='mouse') return;
    const rect=hero.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width-.5, y=(e.clientY-rect.top)/rect.height-.5;
    hero.style.setProperty('--pan',(-x*24)+'px '+(-y*16)+'px');
    hero.style.setProperty('--near',x*32+'px '+y*25+'px');
    hero.style.setProperty('--tilt','rotateY('+x*10+'deg) rotateX('+(-y*10)+'deg)');
  });
  hero?.addEventListener('pointerleave',resetDepth);
  motion.addEventListener('change',resetDepth);
  const progress=get('progress');
  function updateProgress(){
    const range=document.documentElement.scrollHeight-innerHeight;
    progress.style.transform='scaleX('+(range>0?Math.min(1,Math.max(0,scrollY/range)):0)+')';
  }
  new ResizeObserver(updateProgress).observe(document.body);
  window.addEventListener('scroll',updateProgress,{passive:true});
  window.addEventListener('resize',updateProgress);
  window.addEventListener('hashchange',resetDepth);

})();

