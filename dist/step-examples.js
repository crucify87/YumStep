/* Generated examples are attached to the exact ingredient list and instruction sequence. */
const StepExamples = (() => {
  function lookup(recipe, index, catalog = globalThis.yumstepStepExampleCatalog || {}) {
    if (!recipe || !Number.isInteger(index) || index < 0) return null;
    const entry = Object.hasOwn(catalog, recipe.id) ? catalog[recipe.id] :
      Object.hasOwn(catalog, recipe.parent) ? catalog[recipe.parent] : null;
    if (!entry || !recipe.steps?.[index] || index >= entry.steps.length) return null;
    if (JSON.stringify(recipe.ingredients) !== JSON.stringify(entry.ingredients) ||
        JSON.stringify(recipe.steps) !== JSON.stringify(entry.steps)) return null;
    return {
      src: entry.src,
      columns: entry.columns,
      rows: entry.rows,
      column: index % entry.columns,
      row: Math.floor(index / entry.columns),
      ratio: (entry.width / entry.columns) / (entry.height / entry.rows),
      text: recipe.steps[index],
      title: recipe.title,
      index
    };
  }
  function html(recipe, index, eager = false) {
    const item = lookup(recipe, index);
    if (!item) return '';
    const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    return `<figure class="step-example"><div class="step-example-frame" style="--example-columns:${item.columns};--example-rows:${item.rows};--example-column:${item.column};--example-row:${item.row};--example-ratio:${item.ratio}"><img src="${escape(item.src)}" alt="${escape(item.title)} ${index + 1}단계 예시: ${escape(item.text)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" onerror="this.closest('figure').hidden=true"></div><figcaption>AI로 만든 ${index + 1}단계 예시 이미지</figcaption></figure>`;
  }
  return { lookup, html };
})();
