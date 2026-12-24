import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
test('70 ordered Korean recipes have complete structured data and local artwork',()=>{
 const ctx=vm.createContext({});vm.runInContext(fs.readFileSync('dist/korean-recipes.js','utf8')+';globalThis.items=koreanRecipes',ctx);
 const rows=ctx.items;assert.equal(rows.length,70);assert.equal(new Set(rows.map(r=>r.id)).size,70);
 assert.equal(rows[0].title,'돼지고기 김치찌개');assert.equal(rows[19].title,'소고기 뭇국');assert.equal(rows.at(-1).title,'계피 견과 호떡');
 for(const r of rows){assert.equal(r.cat,'한식');assert.ok(r.servings>0&&r.time>0);assert.ok(r.ingredients.length>=4&&r.steps.length>=3);assert.equal(r.timers.length,r.steps.length);for(const [n,a,u]of r.ingredients)assert.ok(n&&Number.isFinite(a)&&a>0&&u);assert.ok(r.allergen&&r.storage&&r.tips);assert.ok(fs.existsSync('dist/'+r.photo));}
 const html=fs.readFileSync('dist/index.html','utf8');const load=html.search(/src="korean-recipes\.js(?:\?[^"]*)?"/);assert.ok(load>=0&&load<html.indexOf('const seed='));assert.ok(html.includes('const seed=[...koreanRecipes,...internationalRecipes,...exampleSeed]'));new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
});
