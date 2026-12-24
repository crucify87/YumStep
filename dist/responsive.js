// Keyboard and dialog behavior shared by touch and desktop layouts.
(()=>{
 let returnFocus=null;
 const overlay=document.getElementById('overlay');
 const background=[document.querySelector('header'),document.getElementById('cloud-bar'),document.getElementById('app'),document.getElementById('mobile')];
 new MutationObserver(()=>{
  const dialog=overlay.querySelector('.dialog');
  if(dialog){
   if(!document.body.classList.contains('modal-open'))returnFocus=document.activeElement;
   document.body.classList.add('modal-open');background.forEach(el=>{if(el)el.inert=true});
   dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label',dialog.querySelector('h2')?.textContent||'상세 설정');
   const first=dialog.querySelector('button,input,select,textarea');if(first&&!dialog.contains(document.activeElement))first.focus({preventScroll:true});
  }else{
   document.body.classList.remove('modal-open');background.forEach(el=>{if(el)el.inert=false});
   if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null;
  }
 }).observe(overlay,{childList:true});
 document.addEventListener('keydown',event=>{
  const dialog=overlay.querySelector('.dialog');if(!dialog)return;
  if(event.key==='Escape'){event.preventDefault();closeModal();return;}
  if(event.key!=='Tab')return;
  const nodes=[...dialog.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled)')].filter(el=>el.getClientRects().length);
  if(!nodes.length)return;const first=nodes[0],last=nodes.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
})();
// Extend each fixed photo frame with a softly blurred copy of the same image.
(()=>{
 const fillFrames=()=>document.querySelectorAll('.cover,.hero-img').forEach(frame=>{
  const img=frame.querySelector('img');if(!img)return;
  const source=img.getAttribute('src');if(source)frame.style.setProperty('--food-image','url('+JSON.stringify(source)+')');
 });
 new MutationObserver(fillFrames).observe(document.getElementById('app'),{childList:true,subtree:true});fillFrames();
})();
// Let the content use the space occupied by the mobile navigation while reading.
(() => {
 const nav = document.getElementById('mobile');
 const toggle = document.createElement('button');
 toggle.className = 'outline mobile-menu-toggle';
 toggle.setAttribute('aria-controls', 'mobile');
 toggle.addEventListener('click', () => setHidden(!hidden));
 document.body.append(toggle);
 let hidden = false, previous = window.scrollY, direction = 0, distance = 0, frame = 0, suppressedUntil = 0;
 function sync() {
  document.body.classList.toggle('bottom-menu-hidden', hidden);
  nav.setAttribute('aria-hidden', String(hidden));
  nav.inert = hidden || document.body.classList.contains('modal-open');
  for (const button of [toggle, document.getElementById('cook-menu-toggle')].filter(Boolean)) {
   button.textContent = hidden ? '메뉴 보기' : '메뉴 숨기기';
   button.setAttribute('aria-expanded', String(!hidden));
  }
 }
 function setHidden(value) {
  const next = Boolean(value) && matchMedia('(max-width:1099px)').matches;
  if (hidden !== next) suppressedUntil = Date.now() + 240;
  hidden = next;
  sync();
 }
 function onScroll() {
  frame = 0;
  if (document.body.classList.contains('modal-open')) return;
  const y = Math.max(0, window.scrollY), delta = y - previous;
  previous = y;
  if (Date.now() < suppressedUntil || Math.abs(delta) < 2) return;
  const nextDirection = Math.sign(delta);
  if (nextDirection !== direction) { direction = nextDirection; distance = 0; }
  distance += Math.abs(delta);
  if (direction > 0 && distance > 36 && y > 80) setHidden(true);
  if (direction < 0 && distance > 18) setHidden(false);
 }
 window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(onScroll); }, {passive:true});
 window.addEventListener('resize', () => { if (!matchMedia('(max-width:1099px)').matches) setHidden(false); }, {passive:true});
 nav.addEventListener('focusin', () => setHidden(false));
 window.yumstepNavigation = {
  toggle: () => setHidden(!hidden), sync,
  pageChanged: value => { previous=window.scrollY;direction=0;distance=0;setHidden(value==='cook'); }
 };
 window.yumstepNavigation.pageChanged(typeof page==='string'?page:'explore');
})();
