// Section renderers shared by the home and landing templates. Each maps 1:1 to a future Shopify section.
// render(section, ctx) -> HTML string; init(el, section, ctx) binds behaviour after insertion.
import { esc, html, qs, getProductIndex } from './lib/data.js';
import { icon } from './components/icons.js';
import { productCard } from './components/product-card.js';
import { sliderShell, initSlider } from './components/slider.js';

const btn = (b, cls = '') => b ? `<a href="${b.url}" class="button ${cls}">${esc(b.label)}</a>` : '';

export const SECTIONS = {
  hero: {
    render: (s) => html`<section class="section hero" style="--overlay:${s.settings.overlay ?? 0.5}">
      <div class="hero__bg"><img src="${s.settings.image}" alt="" fetchpriority="high"></div>
      <div class="hero__content container">
        <h1>${s.settings.heading}</h1>
        ${s.settings.subheading ? `<h2 class="hero__sub">${s.settings.subheading}</h2>` : ''}
        ${s.settings.text ? `<p class="hero__text">${s.settings.text}</p>` : ''}
        ${btn(s.settings.button, s.settings.button_class || '')}${btn(s.settings.button2, 'is-white')}
      </div>
    </section>`,
  },

  'usp-bar': {
    render: (s) => html`<section class="section usp-bar"><div class="container usp-bar__row">${s.blocks.map((b, i) => html`
      <div class="usp-bar__item${i || b.mobile_text ? ' hide-for-small' : ''}"><img src="${b.icon}" alt="" width="30" height="30"><p><strong>${esc(b.text)}</strong></p></div>`)}
      ${s.blocks[0].mobile_text ? `<div class="usp-bar__item show-for-small"><img src="${s.blocks[0].icon}" alt="" width="30" height="30"><p><strong>${esc(s.blocks[0].mobile_text)}</strong></p></div>` : ''}
    </div></section>`,
  },

  'product-slider': {
    render: (s) => html`<section class="section product-slider"><div class="container">
      <h2 class="section-heading">${esc(s.settings.heading)}</h2>${sliderShell('slider--products')}</div></section>`,
    async init(el, s) {
      const idx = await getProductIndex();
      const byHandle = new Map(idx.map((p) => [p.h, p]));
      const items = s.settings.products.map((h) => byHandle.get(h)).filter(Boolean).map((p) => productCard(p));
      initSlider(el, items, { cols: { 0: 2, 550: 3, 850: 4 }, per: { 0: 2, 550: 8 } });
    },
  },

  'collection-slider': {
    render: (s) => html`<section class="section collection-slider"><div class="container">
      <h2 class="section-heading">${esc(s.settings.heading)}</h2>${sliderShell('slider--collections')}</div></section>`,
    init(el, s) {
      const items = s.blocks.map((b) => html`<div class="product-category col"><a class="category-tile" href="${b.url}">
        <img src="${b.image}" alt="${esc(b.title)}" width="300" height="300" loading="lazy">
        <div class="category-tile__text"><h5 class="uppercase">${esc(b.title)}</h5><p class="count">${b.count} Products</p></div></a></div>`);
      initSlider(el, items, { cols: { 0: 2, 550: 3, 850: 4 }, step: 'item' });
    },
  },

  'industry-banners': {
    render: (s) => html`<section class="section industry"><div class="container">
      <h2 class="section-heading">${esc(s.settings.heading)}</h2>
      <div class="industry__grid">${s.blocks.map((b, i) => html`
        <a class="industry__banner industry__banner--${i ? 'half' : 'tall'}" href="${b.url}">
          <img src="${b.image}" alt="" loading="lazy"><span class="industry__overlay"></span>
          <span class="industry__text"><strong>${esc(b.title)}</strong><span class="button is-white is-small">Shop now</span></span>
        </a>`)}</div></div></section>`,
  },

  'image-with-text': {
    render: (s) => html`<section class="section image-with-text"><div class="container image-with-text__row">
      <div class="image-with-text__media"><img src="${s.settings.image}" alt="${esc(s.settings.image_alt || '')}" width="1200" height="877" loading="lazy"></div>
      <div class="image-with-text__body"><h2>${esc(s.settings.heading)}</h2>
        ${s.settings.paragraphs.map((p) => `<p>${esc(p)}</p>`)}
        ${btn(s.settings.button, 'is-normal-case image-with-text__btn')}</div>
    </div></section>`,
  },

  'cta-banner': {
    render: (s) => html`<section class="section cta-banner" style="--overlay:${s.settings.overlay}">
      <div class="cta-banner__bg"><img src="${s.settings.image}" alt="" loading="lazy"></div>
      <div class="container cta-banner__row">
        <div class="cta-banner__text"><h2>${esc(s.settings.heading)}</h2><p>${esc(s.settings.text)}</p></div>
        <div class="cta-banner__action">${btn(s.settings.button, 'is-white is-large')}</div>
      </div></section>`,
    init(el) {
      // light parallax like the original: image drifts slower than the page
      const img = el.querySelector('.cta-banner__bg img');
      const move = () => { const r = el.getBoundingClientRect(); img.style.transform = `translateY(${(r.top + r.height / 2 - innerHeight / 2) * -0.15}px)`; };
      addEventListener('scroll', move, { passive: true }); move();
    },
  },

  brochures: {
    render: (s) => html`<section class="section brochures"><div class="container">
      <p class="brochures__kicker">${esc(s.settings.kicker)}</p><h2 class="section-heading">${esc(s.settings.heading)}</h2>
      <div class="brochures__grid">${s.blocks.map((b) => html`<div class="brochure-card">
        <img src="${b.image}" alt="${esc(b.title)} cover" width="300" height="300" loading="lazy">
        <h4>${esc(b.title)}</h4><a class="button is-small" href="${b.file}" target="_blank" rel="noopener" download>Download</a></div>`)}
      </div></div></section>`,
  },

  reviews: {
    render: (s) => html`<section class="section reviews"><div class="container">
      <h2 class="reviews__heading">${esc(s.settings.heading)}</h2><p class="reviews__sub">${esc(s.settings.subheading)}</p>
      ${sliderShell('slider--reviews')}</div></section>`,
    init(el, s) {
      const items = s.blocks.map((r) => html`<div class="review-card"><div class="review-card__inner">
        <div class="review-card__top"><span class="review-card__stars" aria-label="${r.rating} out of 5 stars">${icon('star').repeat(r.rating)}</span>${icon('verified', 'review-card__verified')}<span class="review-card__g"><img src="/assets/images/site/review-google.webp" alt="Google" width="20" height="20" loading="lazy"></span></div>
        <p class="review-card__text" data-review-text>${esc(r.text)}</p>
        ${r.text.length > 110 ? '<button type="button" class="review-card__more" data-read-more>Read more</button>' : ''}
      </div>
      <div class="review-card__author"><img src="${r.avatar}" alt="${esc(r.name)} profile picture" width="40" height="40" loading="lazy">
        <div><strong>${esc(r.name)}</strong><span>${esc(r.date)}</span></div></div></div>`);
      initSlider(el, items, { cols: { 0: 1, 550: 2, 850: 3, 1100: 4 }, step: 'item' });
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-read-more]'); if (!b) return;
        const open = b.previousElementSibling.classList.toggle('is-expanded');
        b.textContent = open ? 'Hide' : 'Read more';
      });
    },
  },

  'enquiry-form': {
    render: (s) => html`<section class="section enquiry"><div class="container enquiry__row">
      <div class="enquiry__form">
        <h2>${esc(s.settings.heading)}</h2><p>${esc(s.settings.text)}</p>
        <form class="gform" data-validate>
          <div class="gfield"><label for="enq-name">Your name<span class="req">*</span></label><input id="enq-name" type="text" name="name" required autocomplete="name"></div>
          <div class="gfield"><label for="enq-email">Your email<span class="req">*</span></label><input id="enq-email" type="email" name="email" required autocomplete="email"></div>
          <div class="gfield"><label for="enq-postcode">Post code<span class="req">*</span></label><input id="enq-postcode" type="text" name="postcode" required inputmode="numeric" data-pattern="^\\d{4}$" data-pattern-msg="Please enter a 4-digit Australian post code."></div>
          <div class="gfield"><label for="enq-subject">Subject<span class="req">*</span></label><input id="enq-subject" type="text" name="subject" required></div>
          <div class="gfield"><label for="enq-message">Your message (optional)</label><textarea id="enq-message" name="message" rows="6"></textarea></div>
          <div class="gfield gfield--captcha"><label>CAPTCHA</label><div class="captcha-placeholder">reCAPTCHA (not active in this demo)</div></div>
          <input type="submit" class="button" value="Submit">
        </form>
      </div>
      <div class="enquiry__media"><img src="${s.settings.image}" alt="Office with shelving and desks" width="1240" height="858" loading="lazy"></div>
    </div></section>`,
  },
};

/** Renders a list of sections into root, then runs their init hooks. */
export async function renderSections(root, sections, ctx = {}) {
  root.innerHTML = sections.map((s) => (SECTIONS[s.type]?.render(s, ctx) ?? `<!-- unknown section ${s.type} -->`)).join('');
  const els = [...root.children];
  await Promise.all(sections.map((s, i) => SECTIONS[s.type]?.init?.(els[i], s, ctx)));
  return qs('section', root);
}
