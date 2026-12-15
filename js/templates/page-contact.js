// Contact Us template: /contact-us/
// Shopify: templates/page.contact.json -> banner + contact-section.
import { esc, html, applySeo } from '../lib/data.js';

export default function pageContact(main, { settings }) {
  applySeo({
    title: 'Contact Richmond Office Furniture | Get in Touch',
    description: 'Have questions? Contact Richmond Office Furniture for inquiries about products, orders, or custom solutions. Call, email, or visit us today.',
  });
  const c = settings?.contact || {};
  main.innerHTML = html`
    <div class="page-banner">
      <div class="page-banner__bg"><img src="/assets/images/site/banner-contact.png" alt="" fetchpriority="high"></div>
      <div class="page-banner__overlay"></div>
      <div class="container page-banner__inner"><h1>Contact Us</h1></div>
    </div>

    <section class="section contact-page">
      <div class="container contact-grid">
        <div class="contact-info">
          <h2 class="text-center">Contact Us</h2>
          <p class="text-center">Welcome to Richmond Office Furniture — we’re here to help with any questions you have and look forward to assisting you. Whether you’re browsing, placing an order, or need support after your purchase, you can contact us anytime — we’re always happy to help!</p>
          <div class="contact-boxes">
            <div class="contact-box">
              <div class="contact-box__icon"><img src="/assets/images/site/contact-pin.webp" alt="" width="60" height="60" loading="lazy"></div>
              <h4>HEAD OFFICE</h4>
              <p>(No Showroom) Unit 2, 366 Church Street, Richmond, 3121</p>
            </div>
            <div class="contact-box">
              <div class="contact-box__icon"><img src="/assets/images/site/contact-pin.webp" alt="" width="60" height="60" loading="lazy"></div>
              <h4>VIC</h4>
              <p>Melbourne Showroom (By Appointment only): 95 Queen Street, Melbourne, 3000</p>
            </div>
            <div class="contact-box">
              <div class="contact-box__icon"><img src="/assets/images/site/contact-mail.webp" alt="" width="60" height="60" loading="lazy"></div>
              <h4>E-MAIL</h4>
              <p><a href="mailto:${esc(c.email || 'info@richmondofficefurniture.com.au')}">${esc(c.email || 'info@richmondofficefurniture.com.au')}</a></p>
            </div>
            <div class="contact-box">
              <div class="contact-box__icon"><img src="/assets/images/site/contact-phone.webp" alt="" width="60" height="60" loading="lazy"></div>
              <h4>PHONE</h4>
              <p><a href="tel:0459431767">0459 431 767</a></p>
            </div>
          </div>
        </div>

        <div class="contact-card">
          <h2>Ask A Question</h2>
          <form class="contact-form" data-validate>
            <div class="gfield">
              <input type="text" name="name" placeholder="Name" aria-label="Name" required>
            </div>
            <div class="gfield">
              <input type="email" name="email" placeholder="Email" aria-label="Email" required>
            </div>
            <div class="gfield">
              <input type="tel" name="phone" placeholder="Phone" aria-label="Phone">
            </div>
            <div class="gfield">
              <textarea name="message" rows="5" placeholder="Message" aria-label="Message" required></textarea>
            </div>
            <div class="recaptcha-placeholder" aria-label="reCAPTCHA demo placeholder">
              <label class="recaptcha-box"><input type="checkbox" disabled> <span>I'm not a robot</span><small>reCAPTCHA (demo)</small></label>
            </div>
            <button type="submit" class="button">Submit</button>
          </form>
        </div>
      </div>
    </section>`;
}
