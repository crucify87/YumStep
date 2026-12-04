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
