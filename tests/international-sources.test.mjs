import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const c=vm.createContext({});
vm.runInContext(fs.readFileSync('dist/international-recipes.js','utf8')+fs.readFileSync('dist/fridge-matcher.js','utf8')+';globalThis.items=internationalRecipes;globalThis.matcher=FridgeMatcher',c);
test('new international recipes retain source provenance, serving quantities and licensed photos',()=>{
 const sourced=c.items.filter(r=>r.sources?.length);
 assert.equal(sourced.length,6);
 const credits=JSON.parse(fs.readFileSync('dist/photo-credits.json','utf8'));
 for(const r of sourced){
  assert.equal(r.servings,2);assert.ok(r.adaptation);assert.equal(r.verifiedAt,'2026-12-04');
  assert.ok(r.sources.every(s=>/^https:\/\//.test(s.url)&&s.title));
  assert.ok(r.ingredients.every(([name,amount,unit])=>name&&Number.isFinite(amount)&&amount>0&&unit));
  assert.equal(r.steps.length,r.timers.length);
  assert.ok(r.timers.every(n=>Number.isFinite(n)&&n>=0));
  assert.ok(credits.some(p=>p.local===r.photo));
 }
});
test('Italian menus work in their own filter and remain available under Western cuisine',()=>{
 const italian=c.matcher.rank(c.items,['마늘','방울토마토','파스타면'],{cuisine:'이탈리아'});
 assert.equal(italian.length,2);assert.ok(italian.every(x=>x.recipe.tags.includes('이탈리아')));
 const western=c.matcher.rank(c.items,['마늘','방울토마토','파스타면'],{cuisine:'양식'});
 for(const r of italian)assert.ok(western.some(x=>x.recipe.id===r.recipe.id));
});
