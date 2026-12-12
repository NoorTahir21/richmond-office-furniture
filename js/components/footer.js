// Global footer. Shopify: sections/footer (menus 'footer', 'footer-policies'; settings for contact/locations).
import { esc, html, qsa } from '../lib/data.js';
import { icon } from './icons.js';

const PAYMENT_LABELS = { visa: 'Visa', mastercard: 'MasterCard', amex: 'American Express', 'bank-transfer': 'Bank Transfer', paypal: 'PayPal', stripe: 'Stripe', 'apple-pay': 'Apple Pay', 'google-pay': 'Google Pay' };

// Simple wordmarks in place of the theme's payment SVGs (brand names rendered as text, same footprint).
const paymentMark = (k) => ({
  visa: '<b class="pm pm-visa">VISA</b>',
  mastercard: '<span class="pm pm-mc"><i></i><i></i></span>',
  amex: '<b class="pm pm-amex">AMERICAN<br>EXPRESS</b>',
  'bank-transfer': '<b class="pm pm-bank">BANK<br>TRANSFER</b>',
  paypal: '<b class="pm pm-paypal">PayPal</b>',
  stripe: '<b class="pm pm-stripe">stripe</b>',
  'apple-pay': '<b class="pm pm-apple"> Pay</b>',
  'google-pay': '<b class="pm pm-gpay">G Pay</b>',
}[k]);

export function renderFooter(root, { settings: s, nav }) {
  const f = s.footer;
  root.innerHTML = html`<footer id="footer" class="footer-wrapper">
    <section class="section footer-sec">
      <div class="container footer-grid">
        <div class="footer-col footer-col--brand">
          <a href="/" class="footer-logo"><img src="${s.logo}" alt="${esc(s.logo_alt)}" width="262" height="20" loading="lazy"></a>
          <p class="footer-tagline">${esc(f.tagline)}</p>
          <div class="social-icons for-social"><span>Follow Us</span>${s.social.map((x) => `<a href="${x.url}" target="_blank" rel="noopener nofollow" aria-label="Follow on ${x.name}">${icon(x.icon)}</a>`)}</div>
        </div>
        <div class="footer-col footer-col--locations" data-footer-accordion>
          <h3 class="footer-heading"><button type="button" class="footer-acc-toggle" aria-expanded="false"><span class="hide-for-small">${esc(f.locations_title)}</span><span class="show-for-small">Quick Links</span>${icon('chevron-down')}</button></h3>
          <ul class="footer-list">${f.locations.map((l) => `<li>${esc(l)}</li>`)}</ul>
        </div>
        <div class="footer-col footer-col--info" data-footer-accordion>
          <h3 class="footer-heading"><button type="button" class="footer-acc-toggle" aria-expanded="false">Information${icon('chevron-down')}</button></h3>
          <ul class="footer-list">${nav.footer_information.map((l) => `<li><a href="${l.url}">${esc(l.title)}</a></li>`)}</ul>
        </div>
        <div class="footer-col footer-col--contact">
          <h3 class="footer-heading footer-heading--small">${esc(f.contact_title)}</h3>
          ${f.contact_lines.map((l) => `<p class="footer-contact${l.bold ? ' is-bold' : ''}">${esc(l.text)}</p>`)}
        </div>
      </div>
      <div class="container footer-policies"><div class="footer-policies__row">${nav.footer_policies.map((l, i, a) => `<div><a href="${l.url}">${esc(l.title)}</a>${i < a.length - 1 ? ' |' : ''}</div>`)}</div></div>
    </section>
    <div class="absolute-footer">
      <div class="container absolute-footer__inner">
        <div class="footer-secondary payment-icons" role="group" aria-label="Payment icons">${f.payment_icons.map((k) => `<span class="payment-icon" title="${PAYMENT_LABELS[k]}"><span class="screen-reader-text">${PAYMENT_LABELS[k]}</span>${paymentMark(k)}</span>`)}</div>
        <div class="copyright-footer">${f.copyright} <img class="footer-agency-logo" src="${f.agency_logo}" alt="MITASH" width="60" height="11" loading="lazy"></div>
      </div>
    </div>
  </footer>`;
  qsa('[data-footer-accordion] .footer-acc-toggle', root).forEach((b) => b.addEventListener('click', () => {
    const on = b.closest('[data-footer-accordion]').classList.toggle('is-open'); b.setAttribute('aria-expanded', on);
  }));
}
