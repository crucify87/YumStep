import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync('dist/index.html','utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
function element() {
 const classes=new Set(), attrs={};
 return {textContent:'',disabled:false,open:false,inert:false,innerHTML:'',style:{width:'',setProperty(k,v){this[k]=v},getPropertyValue(k){return this[k]||''}},classList:{add(...xs){xs.forEach(x=>classes.add(x))},remove(...xs){xs.forEach(x=>classes.delete(x))},contains(x){return classes.has(x)},toggle(x,on){if(on===undefined)on=!classes.has(x);on?classes.add(x):classes.delete(x);return on}},setAttribute(k,v){attrs[k]=v},removeAttribute(k){delete attrs[k]},getAttribute(k){return attrs[k]},addEventListener(){},append(){},querySelector(){return {focus(){}}}};
}

test('scrolling and previous/next navigation preserve the independently selected running timer', () => {
 const recipe={title:'테스트 요리',steps:['손질','볶기','끓이기','마무리'],timers:[0,180,900,60]};
 const nodes=Object.fromEntries(['#app','#cook-step-position','#cook-step-percent','#cook-progress-fill','#cook-previous','#cook-next','#cook-timer-label','#cook-timer-box','#time','#play'].map(id=>[id,element()]));
 const cards=recipe.steps.map(element),messages=[],moves=[];
 const c=vm.createContext({get:()=>recipe,current:'test',step:0,seconds:0,ticking:false,clock:null,deadline:0,$:id=>nodes[id],document:{querySelectorAll:()=>cards},clearInterval(){},setInterval:()=>1,toast:msg=>messages.push(msg),CookScroll:{moveTo:i=>moves.push(i),mount(){}},StepExamples:{html:()=>''},esc:x=>x,window:{yumstepNavigation:{sync(){}},wl:null},stepDuration:n=>n+'초',go(){},reviewForm(){},navigator:{}});
 vm.runInContext(code.slice(code.indexOf('let cookTimerStep=0;'),code.indexOf("let reviewPhoto='';")),c);
 c.selectCookTimer(1); c.toggleTimer();
 assert.equal(c.seconds,180); assert.equal(c.ticking,true);
 c.activateCookStep(2);
 assert.equal(c.step,2); assert.equal(c.seconds,180); assert.equal(c.ticking,true);
 c.moveCookStep(1);
 assert.deepEqual(moves,[3]); assert.equal(c.seconds,180);
 c.selectCookTimer(2);
 assert.equal(c.seconds,180); assert.equal(messages.length,1);
 c.toggleTimer(); c.resetCookTimer();
 assert.equal(c.seconds,180);
 assert.equal(nodes['#cook-timer-label'].textContent,'2단계 타이머');
 c.cook();
 assert.equal((nodes['#app'].innerHTML.match(/data-cook-step=/g)||[]).length,4);
 assert.match(nodes['#app'].innerHTML,/스크롤/);
 assert.match(nodes['#app'].innerHTML,/moveCookStep\(-1\)/);
});

test('scroll position selects the reached step and reaching the bottom activates the final short step', () => {
 const events={},frames=[];
 const body=element(),toolbar={getBoundingClientRect:()=>({height:100,bottom:100})};
 let tops=[120,520,920], selected=-1;
 const cards=tops.map((_,i)=>({...element(),getBoundingClientRect:()=>({top:tops[i]})}));
 const window={scrollY:0,innerHeight:800,addEventListener(k,v){events[k]=v},removeEventListener(k){delete events[k]},scrollTo(){}};
 const c=vm.createContext({document:{body,documentElement:{scrollHeight:2000},querySelector:s=>s==='.cook-toolbar'?toolbar:null,querySelectorAll:()=>cards},window,requestAnimationFrame:f=>{frames.push(f);return frames.length},cancelAnimationFrame(){},getComputedStyle:()=>({position:'static'}),matchMedia:()=>({matches:false})});
 vm.runInContext(fs.readFileSync('dist/cook-scroll.js','utf8')+';globalThis.scroll=CookScroll',c);
 c.scroll.mount(i=>selected=i); frames.shift()();
 assert.equal(selected,0);
 tops=[-500,120,520];events.scroll();frames.shift()();assert.equal(selected,1);
 window.scrollY=1200;tops=[-800,-100,300];events.scroll();frames.shift()();assert.equal(selected,2);
 c.scroll.destroy(); assert.equal(events.scroll,undefined);assert.equal(body.classList.contains('cooking'),false);
});

test('bottom menu hides on downward scroll, returns on upward scroll, and has a manual restore button', () => {
 const body=element(),nav=element(),cookButton=element(),events={},frames=[];
 let toggle,now=1000;
 body.append=value=>toggle=value;
 const window={scrollY:0,addEventListener:(k,f)=>events[k]=f};
 const c=vm.createContext({window,page:'explore',document:{body,getElementById:id=>id==='mobile'?nav:cookButton,createElement:()=>element()},Date:{now:()=>now},matchMedia:()=>({matches:true}),requestAnimationFrame:f=>{frames.push(f);return frames.length}});
 const responsive=fs.readFileSync('dist/responsive.js','utf8');
 vm.runInContext(responsive.slice(responsive.indexOf('// Let the content use')),c);
 const scroll=y=>{now+=500;window.scrollY=y;events.scroll();frames.shift()()};
 scroll(200);assert.equal(body.classList.contains('bottom-menu-hidden'),true);assert.equal(nav.inert,true);assert.equal(toggle.textContent,'메뉴 보기');
 scroll(160);assert.equal(body.classList.contains('bottom-menu-hidden'),false);assert.equal(nav.inert,false);
 window.yumstepNavigation.pageChanged('cook');assert.equal(body.classList.contains('bottom-menu-hidden'),true);
 window.yumstepNavigation.toggle();assert.equal(cookButton.getAttribute('aria-expanded'),'true');assert.equal(nav.inert,false);
});
