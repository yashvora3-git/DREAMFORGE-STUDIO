const masthead = document.querySelector('header');
const menuButton = document.querySelector('#menuToggle');
const navItems = Array.from(document.querySelectorAll('#primary a[href^="#"]'));
const sections = navItems.map(link=>document.querySelector(link.hash));
const compact = matchMedia('(max-width:1140px)');
function toggleNav(open){
  masthead.classList.toggle('open',open);
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.setAttribute('aria-label',open?'Close menu':'Open menu');
}
menuButton.onclick=()=>toggleNav(!masthead.classList.contains('open'));
document.addEventListener('click',e=>{
  if(!masthead.contains(e.target)||e.target.closest('a')) toggleNav(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && masthead.classList.contains('open')){
    toggleNav(false);
    menuButton.focus();
  }
});
masthead.addEventListener('focusout',e=>{
  if(e.relatedTarget && !masthead.contains(e.relatedTarget)) toggleNav(false);
});
compact.addEventListener('change',()=>toggleNav(false));
