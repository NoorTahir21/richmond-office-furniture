/* Minimal vanilla JS for static handoff templates (no ES modules, works via file://) */
(function () {
  var docEl = document.documentElement;

  // 1. Responsive sliders (mirrors js/components/slider.js)
  function pick(map) {
    var val;
    Object.keys(map).sort(function (a, b) { return (+a) - (+b); }).forEach(function (bp) {
      if (window.innerWidth >= +bp) val = map[bp];
    });
    return val;
  }

  function initStaticSlider(el, opts) {
    var track = el.querySelector('.slider__track');
    if (!track) return;
    // Collect original cell elements (either direct children or inside .slider__page)
    var cells = [];
    Array.prototype.slice.call(track.children).forEach(function (ch) {
      if (ch.classList.contains('slider__page')) {
        Array.prototype.slice.call(ch.children).forEach(function (c) { cells.push(c.outerHTML); });
      } else {
        cells.push(ch.outerHTML);
      }
    });
    if (!cells.length) return;

    var cols = opts.cols || { 0: 1 };
    var per = opts.per || null;
    var step = opts.step || 'page';
    var index = 0;
    var layout = '';

    function count() {
      return track.classList.contains('is-cells')
        ? Math.max(1, cells.length - pick(cols) + 1)
        : track.children.length;
    }

    function go(i) {
      var n = count();
      index = (i + n) % n;
      var unit = track.classList.contains('is-cells') ? 100 / pick(cols) : 100;
      track.style.transform = 'translateX(-' + (index * unit) + '%)';
      el.classList.toggle('is-single', n <= 1);
    }

    function build() {
      var c = pick(cols);
      var n = per ? pick(per) : c;
      var key = c + 'x' + n;
      if (key === layout) return;
      layout = key;
      if (step === 'item') {
        track.style.setProperty('--cols', c);
        track.className = 'slider__track is-cells';
        track.innerHTML = cells.join('');
      } else {
        var pages = [];
        for (var i = 0; i < cells.length; i += n) {
          pages.push('<div class="slider__page" style="--cols:' + c + '">' + cells.slice(i, i + n).join('') + '</div>');
        }
        track.className = 'slider__track';
        track.innerHTML = pages.join('');
      }
      index = 0;
      go(0);
    }

    var prev = el.querySelector('.slider__arrow--prev');
    var next = el.querySelector('.slider__arrow--next');
    if (prev) prev.addEventListener('click', function () { go(index - 1); });
    if (next) next.addEventListener('click', function () { go(index + 1); });

    var x0 = null;
    el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      x0 = null;
    });

    window.addEventListener('resize', build);
    build();
  }

  document.querySelectorAll('[data-slider]').forEach(function (el) {
    if (el.classList.contains('slider--products')) {
      initStaticSlider(el, { cols: { 0: 2, 550: 3, 850: 4 }, per: { 0: 2, 550: 8 }, step: 'page' });
    } else if (el.classList.contains('slider--collections')) {
      initStaticSlider(el, { cols: { 0: 2, 550: 3, 850: 4 }, step: 'item' });
    } else if (el.classList.contains('slider--reviews')) {
      initStaticSlider(el, { cols: { 0: 1, 550: 2, 850: 3, 1000: 4 }, step: 'item' });
    } else {
      initStaticSlider(el, { cols: { 0: 1, 850: 4 }, step: 'item' });
    }
  });

  // 2. Off-canvas menu drawer & cart drawer
  function bindDrawer(drawerId, openSelector, closeSelector) {
    var d = document.getElementById(drawerId);
    if (!d) return;
    function open() {
      d.hidden = false;
      requestAnimationFrame(function () { d.classList.add('is-open'); });
      docEl.classList.add('has-drawer');
    }
    function close() {
      d.classList.remove('is-open');
      docEl.classList.remove('has-drawer');
      setTimeout(function () { d.hidden = true; }, 300);
    }
    document.querySelectorAll(openSelector).forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); open(); });
    });
    d.querySelectorAll(closeSelector).forEach(function (el) {
      el.addEventListener('click', close);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !d.hidden) close();
    });
  }
  bindDrawer('main-menu', '[data-open-drawer]', '[data-close-drawer]');
  bindDrawer('cart-drawer', '.cart-link, [data-add-cart]', '[data-close-cart]');

  // Drawer category accordion
  document.querySelectorAll('.drawer__toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var li = btn.closest('li');
      var on = li.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(on));
    });
  });

  // 3. Mobile collection filter sidebar
  var openFilters = document.querySelector('[data-open-filters]');
  var catRow = document.querySelector('.category-page-row');
  if (openFilters && catRow) {
    openFilters.addEventListener('click', function () {
      catRow.classList.add('filters-open');
      docEl.classList.add('has-drawer');
    });
    document.querySelectorAll('[data-close-filters]').forEach(function (el) {
      el.addEventListener('click', function () {
        catRow.classList.remove('filters-open');
        docEl.classList.remove('has-drawer');
      });
    });
  }
  document.querySelectorAll('.filter-group__title').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var grp = btn.parentElement;
      var on = grp.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(on));
    });
  });

  // 4. FAQ & Landing page accordions
  document.querySelectorAll('.accordion-title').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var item = btn.closest('.accordion-item');
      var on = item.classList.toggle('is-open');
      item.classList.toggle('active', on);
      btn.setAttribute('aria-expanded', String(on));
    });
  });

  // 5. Product tabs
  var tabs = document.querySelectorAll('[data-tab]');
  var panels = document.querySelectorAll('[data-panel]');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      var key = t.getAttribute('data-tab');
      tabs.forEach(function (x) {
        var on = x === t;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', String(on));
      });
      panels.forEach(function (p) {
        p.classList.toggle('is-active', p.getAttribute('data-panel') === key);
      });
    });
  });

  // 6. Product gallery thumbnails & slider arrows
  var mainImg = document.getElementById('product-main-img');
  var thumbs = document.querySelectorAll('[data-thumb]');
  var thumbsTrack = document.querySelector('[data-thumbs-track]');
  var thumbOffset = 0;
  function slideThumbs(delta) {
    if (!thumbsTrack || thumbs.length <= 4) return;
    thumbOffset = Math.max(0, Math.min(thumbs.length - 4, thumbOffset + delta));
    thumbsTrack.style.transform = 'translateX(calc(-' + thumbOffset + ' * (25% + 2.5px)))';
  }
  var prevThumb = document.querySelector('[data-thumbs-prev]');
  var nextThumb = document.querySelector('[data-thumbs-next]');
  if (prevThumb) prevThumb.addEventListener('click', function () { slideThumbs(-1); });
  if (nextThumb) nextThumb.addEventListener('click', function () { slideThumbs(1); });
  thumbs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var img = btn.querySelector('img');
      if (mainImg && img) mainImg.src = img.src.replace('-300.webp', '.webp');
      thumbs.forEach(function (x) { x.classList.toggle('is-active', x === btn); });
    });
  });

  // 7. Quantity +/- buttons
  document.querySelectorAll('.qty-control').forEach(function (box) {
    var input = box.querySelector('input[type="number"]');
    var minus = box.querySelector('[data-qty-minus], [data-c-minus], [data-cd-minus]');
    var plus = box.querySelector('[data-qty-plus], [data-c-plus], [data-cd-plus]');
    if (!input) return;
    if (minus) minus.addEventListener('click', function () { input.value = Math.max(1, (+input.value || 1) - 1); });
    if (plus) plus.addEventListener('click', function () { input.value = (+input.value || 1) + 1; });
  });

  // 8. Chat bubble dismiss
  var dismiss = document.querySelector('.chat-widget__dismiss');
  if (dismiss) {
    dismiss.addEventListener('click', function () {
      var bubble = document.querySelector('.chat-widget__bubble');
      if (bubble) bubble.remove();
    });
  }
})();
