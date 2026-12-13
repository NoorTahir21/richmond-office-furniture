/* Minimal vanilla JS for static handoff templates (no ES modules, works via file://) */
(function () {
  var docEl = document.documentElement;

  // 1. Off-canvas menu drawer & cart drawer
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

  // 2. Mobile collection filter sidebar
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

  // 3. FAQ & Landing page accordions
  document.querySelectorAll('.accordion-title').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var item = btn.closest('.accordion-item');
      var on = item.classList.toggle('is-open');
      item.classList.toggle('active', on);
      btn.setAttribute('aria-expanded', String(on));
    });
  });

  // 4. Product tabs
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

  // 5. Product gallery thumbnails & zoom
  var mainImg = document.getElementById('product-main-img');
  var thumbs = document.querySelectorAll('[data-thumb]');
  thumbs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var img = btn.querySelector('img');
      if (mainImg && img) mainImg.src = img.src.replace('-300.webp', '.webp');
      thumbs.forEach(function (x) { x.classList.toggle('is-active', x === btn); });
    });
  });

  // 6. Quantity +/- buttons
  document.querySelectorAll('.qty-control').forEach(function (box) {
    var input = box.querySelector('input[type="number"]');
    var minus = box.querySelector('[data-qty-minus], [data-c-minus], [data-cd-minus]');
    var plus = box.querySelector('[data-qty-plus], [data-c-plus], [data-cd-plus]');
    if (!input) return;
    if (minus) minus.addEventListener('click', function () { input.value = Math.max(1, (+input.value || 1) - 1); });
    if (plus) plus.addEventListener('click', function () { input.value = (+input.value || 1) + 1; });
  });

  // 7. Chat bubble dismiss
  var dismiss = document.querySelector('.chat-widget__dismiss');
  if (dismiss) {
    dismiss.addEventListener('click', function () {
      var bubble = document.querySelector('.chat-widget__bubble');
      if (bubble) bubble.remove();
    });
  }
})();
