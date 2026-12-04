import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
test('recipe catalog and representative photos resolve to credited optimized images',()=>{
 const credits=JSON.parse(fs.readFileSync('dist/photo-credits.json','utf8'));assert.equal(new Set(credits.map(x=>x.id)).size,credits.length);
 const code=fs.readFileSync('dist/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(code);
 const c=vm.createContext({});vm.runInContext(fs.readFileSync('dist/korean-recipes.js','utf8')+fs.readFileSync('dist/international-recipes.js','utf8')+';globalThis.items=[...koreanRecipes,...internationalRecipes]',c);
 for(const recipe of c.items){assert.ok(recipe.photo.startsWith('photos/'));assert.ok(credits.some(x=>x.local===recipe.photo));}
 for(const photo of credits){assert.ok(photo.page.startsWith('https://commons.wikimedia.org/'));assert.ok(photo.artistText&&photo.license);assert.ok(/CC BY|CC0|Public domain|KOGL Type 1/.test(photo.license));assert.ok(fs.statSync('dist/'+photo.local).size>1000);assert.ok(fs.existsSync('dist/'+photo.local.replace('.webp','-480.webp')));assert.ok(photo.width>0&&photo.smallWidth<=480);}
 assert.ok(fs.readFileSync('dist/photo-credits.html','utf8').includes('사진 출처와 이용 조건'));
});
