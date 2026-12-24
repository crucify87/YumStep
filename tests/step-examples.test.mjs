import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const c = vm.createContext({});
for (const file of ['korean-recipes.js', 'international-recipes.js', 'step-example-catalog.js', 'step-examples.js']) {
  vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), c);
}
const html = fs.readFileSync('dist/index.html', 'utf8');
vm.runInContext('const exampleSeed=' + html.match(/const exampleSeed=([\s\S]*?);\s*const seed/)[1] + ';globalThis.catalog=[...koreanRecipes,...internationalRecipes,...exampleSeed];globalThis.examples=StepExamples', c);

test('every built-in recipe step resolves to a real, correctly sized illustration cell', () => {
  assert.equal(c.catalog.length, 87);
  for (const r of c.catalog) {
    const entry = c.yumstepStepExampleCatalog[r.id];
    assert.ok(entry, r.id);
    assert.ok(fs.statSync('dist/' + entry.src).size > 1000);
    assert.ok(entry.columns * entry.rows >= r.steps.length);
    for (let i = 0; i < r.steps.length; i++) {
      const image = c.examples.lookup(r, i);
      assert.equal(image.text, r.steps[i]);
      assert.ok(image.column < entry.columns && image.row < entry.rows);
      assert.ok(image.ratio > 0);
    }
    assert.equal(c.examples.lookup(r, r.steps.length), null);
  }
});

test('edited ingredients, reordered instructions and unrelated personal recipes cannot reuse misleading examples', () => {
  const original = structuredClone(c.catalog[0]);
  const remix = {...original, id:'personal-remix', parent:original.id, title:'나의 버전'};
  assert.ok(c.examples.lookup(remix, 0));
  remix.ingredients[0][0] = '다른 재료';
  assert.equal(c.examples.lookup(remix, 0), null);
  const reordered = structuredClone(c.catalog[0]);
  reordered.steps.reverse();
  assert.equal(c.examples.lookup(reordered, 0), null);
  assert.equal(c.examples.lookup({...original, id:'unrelated', parent:null}, 0), null);
  assert.equal(c.examples.lookup(original, -1), null);
  assert.equal(c.examples.lookup(original, 0.5), null);
});

test('detail and cooking views display accessible examples with lazy loading and failed-image hiding', () => {
  const r = c.catalog[0];
  const detail = c.examples.html(r, 0);
  assert.match(detail, /<figure/);
  assert.match(detail, /loading="lazy"/);
  assert.match(detail, /AI로 만든 1단계 예시 이미지/);
  assert.match(detail, /alt="/);
  assert.match(detail, /closest\('figure'\).hidden=true/);
  assert.match(c.examples.html(r, 0, true), /loading="eager"/);
  assert.ok(html.includes('StepExamples.html(r,i)'));
  assert.ok(html.includes('StepExamples.html(r,i,i===step)'));
});
