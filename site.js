const dialog = document.querySelector('dialog');
const photo = dialog.querySelector('img');
function openMedia(image) {
  pager.hidden = image !== featured;
  photo.src = image.src;
  photo.alt = image.alt;
  dialog.showModal();
}
document.querySelector('#close').onclick = () => dialog.close();
dialog.onclick = e => { if(e.target === dialog) dialog.close(); };
const rail = document.querySelector('.rail');

const featured = document.querySelector('.screen img');
const pager = dialog.querySelector('.pager');
const gallery = document.querySelector('#gallery');
const shots = [
  [7,'Sunset in the grasslands'], [2,'A beetle in the brush'],
  [3,'Surrounded by ants'], [1,'A close encounter'],
  [6,'Back at the cabin'], [5,'At the workbench'],
  [4,'Choosing an axe'], [8,'Inside the backpack']
];
let current = 0;
function selectShot(index){
  current = (index + shots.length) % shots.length;
  const thumb = rail.children[current];
  const image = thumb.firstElementChild;
  const count = String(current+1).padStart(2,'0') + '  /  08';
  featured.src = image.src;
  featured.alt = image.alt;
  gallery.querySelector('.caption strong').textContent = image.alt;
  gallery.querySelector('.caption span').textContent = count;
  if(dialog.open && !pager.hidden){
    photo.src = image.src;
    photo.alt = image.alt;
  }
  pager.querySelector('span').textContent = count;
  for(const el of rail.children) el.setAttribute('aria-pressed',el===thumb);
  rail.scrollLeft = thumb.offsetLeft - (rail.clientWidth-thumb.offsetWidth)/2;
}
shots.forEach(([id,caption],i)=>{
  const thumb = document.createElement('button');
  const image = new Image();
  image.loading='lazy';
  image.src = 'assets/'+id+'.webp';
  image.alt = caption;
  thumb.append(image);
  thumb.onclick = ()=>selectShot(i);
  rail.append(thumb);
});
selectShot(0);
featured.parentElement.onclick = ()=>openMedia(featured);
for(const area of [gallery,dialog]){
  area.querySelectorAll('.arrows button,.pager button').forEach((button,i)=>{
    button.onclick = ()=>selectShot(current+(i?1:-1));
  });
  area.addEventListener('keydown',e=>{
    if(area===dialog && pager.hidden) return;
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();
      selectShot(current+(e.key==='ArrowRight'?1:-1));
      if(rail.contains(e.target)) rail.children[current].focus({preventScroll:true});
    }
  });
}
for(const image of [featured,photo]){
  let start;
  image.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  image.addEventListener('touchend',e=>{
    if(!start || (image===photo && pager.hidden)) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)){
      if(e.cancelable) e.preventDefault();
      selectShot(current+(dx<0?1:-1));
    }
  },{passive:false});
}
function navigate(){
  const target = document.getElementById(location.hash.slice(1));
  if (target && ['tinyverse','gameplay','gallery','updates','faq','studio','top'].includes(target.id)) {
    window.scrollTo(0,['gameplay','gallery','updates','faq','studio'].includes(target.id) ? target.offsetTop - document.querySelector("header").offsetHeight : 0);
  }
}
window.addEventListener('hashchange',navigate);
navigate();

const scene = document.querySelector('.scene img');
const choices = document.querySelectorAll('.choices button');
for(const choice of choices){
  choice.onclick = () => {
    for(const item of choices){
      item.setAttribute('aria-expanded', item === choice);
      item.nextElementSibling.hidden = item !== choice;
    }
    scene.src = 'assets/' + choice.dataset.shot + '.webp';
    scene.alt = choice.dataset.alt;
    if(!reduced.matches) scene.animate([{opacity:.45},{opacity:1}],350);
  };
}
scene.parentElement.onclick = () => openMedia(scene);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const field = document.querySelector('.fireflies');
for(let i=0;i<32;i++){
  const spark = document.createElement('i');
  spark.style.cssText = 'left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*8+'s;animation-duration:'+(5+Math.random()*4)+'s';
  field.append(spark);
}
if(!reduced.matches){
  const observer = new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.animate([{opacity:.2,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:600,easing:'ease-out'});
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.features,#gallery .row,#updates,#studio .wrap').forEach(el=>observer.observe(el));
}


function highlightSection(){
  const y=masthead.offsetHeight+Math.min(135,innerHeight*.2);
  sections.forEach((section,i)=>{
    const bounds=section.getBoundingClientRect();
    if(bounds.top<=y && bounds.bottom>y) navItems[i].setAttribute('aria-current','location');
    else navItems[i].removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',highlightSection,{passive:true});
window.addEventListener('resize',highlightSection);
window.addEventListener('hashchange',highlightSection);
highlightSection();
document.getElementById('policyJump').onchange=function(){
  const heading=document.getElementById(this.value);
  if(heading){
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:'start',behavior:'instant'});
    this.selectedIndex=0;
  }
};
const forest=document.getElementById('tinyverse');
new IntersectionObserver(([entry])=>forest.classList.toggle('resting',!entry.isIntersecting)).observe(forest);

