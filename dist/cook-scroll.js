// Scroll and button navigation share the same visible recipe step.
const CookScroll = (() => {
  let cleanUp = null, cards = [], toolbar = null;
  function currentIndex(tops, anchor) {
    let index = 0;
    for (let i = 0; i < tops.length; i++) {
      if (tops[i] <= anchor) index = i;
      else break;
    }
    return index;
  }
  function destroy() {
    cleanUp?.(); cleanUp = null; cards = []; toolbar = null;
    document.body.classList.remove('cooking');
  }
  function mount(onStep) {
    destroy();
    document.body.classList.add('cooking');
    cards = [...document.querySelectorAll('[data-cook-step]')];
    toolbar = document.querySelector('.cook-toolbar');
    let frame = 0, lastIndex = -1;
    const update = () => {
      frame = 0;
      const header = document.querySelector('header');
      const stickyHeader = header && getComputedStyle(header).position === 'sticky';
      document.body.style.setProperty('--cook-header-height', (stickyHeader ? header.getBoundingClientRect().height : 0) + 'px');
      const anchor = (toolbar?.getBoundingClientRect().bottom || 0) + 36;
      if (cards.length) {
        const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;
        const index = atBottom ? cards.length - 1 : currentIndex(cards.map(card => card.getBoundingClientRect().top), anchor);
        if (index !== lastIndex) { lastIndex = index; onStep(index); }
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule, {passive:true});
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    if (toolbar) resize?.observe(toolbar);
    cleanUp = () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame); resize?.disconnect();
    };
    schedule();
  }
  function moveTo(index) {
    const card = cards[index];
    if (!card) return;
    const offset = parseFloat(document.body.style.getPropertyValue('--cook-header-height')) || 0;
    const top = window.scrollY + card.getBoundingClientRect().top - (toolbar?.getBoundingClientRect().height || 0) - offset - 20;
    window.scrollTo({top:Math.max(0, top), behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    card.querySelector('h3')?.focus({preventScroll:true});
  }
  return {mount, moveTo, destroy, currentIndex};
})();
