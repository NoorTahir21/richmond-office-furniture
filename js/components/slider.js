// Paged slider: items are grouped into pages per breakpoint; arrows/swipe move one page (or one cell).
// Usage: el.innerHTML = sliderShell(); initSlider(el, itemsHtml, { cols: {0:2, 850:4}, per: {0:2, 550:8} })
// per = items per page (default: one row of cols); step 'item' slides one cell at a time instead of a page.
import { icon } from './icons.js';

const pick = (map) => {
  let v; for (const [bp, n] of Object.entries(map).sort((a, b) => a[0] - b[0])) if (innerWidth >= +bp) v = n;
  return v;
};

export const sliderShell = (cls = '') => `<div class="slider ${cls}" data-slider>
  <div class="slider__viewport"><div class="slider__track"></div></div>
  <button type="button" class="slider__arrow slider__arrow--prev" aria-label="Previous">${icon('slider-prev')}</button>
  <button type="button" class="slider__arrow slider__arrow--next" aria-label="Next">${icon('slider-next')}</button>
</div>`;

export function initSlider(root, items, { cols = { 0: 1 }, per = null, step = 'page', wrap = true } = {}) {
  const el = root.matches('[data-slider]') ? root : root.querySelector('[data-slider]');
  const track = el.querySelector('.slider__track');
  let index = 0, layout = '';

  function build() {
    const c = pick(cols), n = per ? pick(per) : c, key = `${c}x${n}`;
    if (key === layout) return;
    layout = key;
    const pages = [];
    if (step === 'item') {
      track.style.setProperty('--cols', c);
      track.className = 'slider__track is-cells';
      track.innerHTML = items.join('');
    } else {
      for (let i = 0; i < items.length; i += n) pages.push(items.slice(i, i + n));
      track.className = 'slider__track';
      track.innerHTML = pages.map((p) => `<div class="slider__page" style="--cols:${c}">${p.join('')}</div>`).join('');
    }
    index = 0; go(0);
  }
  const count = () => (track.classList.contains('is-cells') ? Math.max(1, items.length - pick(cols) + 1) : track.children.length);
  function go(i) {
    const n = count();
    index = wrap ? (i + n) % n : Math.max(0, Math.min(n - 1, i));
    const unit = track.classList.contains('is-cells') ? 100 / pick(cols) : 100;
    track.style.transform = `translateX(-${index * unit}%)`;
    el.classList.toggle('is-single', n <= 1);
  }
  el.querySelector('.slider__arrow--prev').addEventListener('click', () => go(index - 1));
  el.querySelector('.slider__arrow--next').addEventListener('click', () => go(index + 1));
  // touch swipe
  let x0 = null;
  el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1)); x0 = null; });
  addEventListener('resize', build);
  build();
  return { go };
}
