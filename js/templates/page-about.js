// About Us template: /about-us/
// Shopify: templates/page.about.json -> banner + rich-text + image-with-text + cta-banner sections.
import { html, applySeo } from '../lib/data.js';

export default function pageAbout(main) {
  applySeo({
    title: 'About Us | Richmond Office Furniture',
    description: 'Learn about Richmond Office Furniture, your trusted supplier of high-quality office furniture in Australia. Discover our mission, values, and expertise.',
  });
  main.innerHTML = html`
    <div class="page-banner">
      <div class="page-banner__bg"><img src="/assets/images/site/banner-about.jpg" alt="" fetchpriority="high"></div>
      <div class="page-banner__overlay"></div>
      <div class="container page-banner__inner"><h1>About Us</h1></div>
    </div>

    <section class="section about-intro">
      <div class="container">
        <h2>Your Nationwide Partner for Office Furniture Solutions</h2>
        <p>Welcome to Richmond Office Furniture — Australia’s trusted partner in delivering sustainable, ergonomic, and high-quality office furniture solutions, tailored for every workspace and every budget.</p>
        <p>With over four decades of industry expertise, Richmond Office Furniture has been redefining Australian workspaces with a focus on quality, functionality, and design. Founded by Adam, who brings more than 45 years of experience to the business, we have built a strong reputation for providing innovative, reliable, and cost-effective office furniture to businesses nationwide.</p>
        <div class="about-intro__actions">
          <a href="/request-a-quote/" class="button">Get a Free Quote</a>
          <a href="/contact-us/" class="button">Contact Us</a>
        </div>
        <hr class="about-rule">
        <p>At Richmond Office Furniture, we offer a comprehensive range of office furniture, from premium, designer collections to practical and budget-conscious solutions. Whether you’re furnishing a single office, outfitting an entire corporate headquarters, or delivering fit outs for government projects, we have the experience and resources to meet your needs with precision and style.</p>
        <p>Proudly blending exceptional Australian craftsmanship with outstanding international designs, we create work environments that are functional, inspiring, and built to last. Our clients — from major corporate brands to local councils and national government departments — trust us to deliver outstanding products, seamless installations, and unmatched service across Australia.</p>
      </div>
    </section>

    <section class="section about-split">
      <div class="container about-split__row">
        <div class="about-split__media">
          <img src="/assets/images/site/about-workspace.jpg" alt="Modern glass-partitioned office space" loading="lazy">
        </div>
        <div class="about-split__body">
          <h2>Our Commitment</h2>
          <h4>Australian-Made Excellence</h4>
          <p>We champion Australian manufacturing, supporting local industries while delivering products that meet the highest standards of quality and sustainability.</p>
          <h4>Sustainability at Our Core</h4>
          <p>We are dedicated to environmentally responsible practices, offering eco-friendly products made from responsibly sourced materials that minimise environmental impact without sacrificing design or durability.</p>
          <h4>Ergonomics and Wellbeing</h4>
          <p>We prioritise health and wellbeing in the workplace, supplying ergonomically designed furniture that promotes better posture, comfort, and productivity for today’s workforce.</p>
        </div>
      </div>
    </section>

    <section class="section about-split about-split--reverse">
      <div class="container about-split__row">
        <div class="about-split__body">
          <h2>Why Choose Us?</h2>
          <ul class="about-list">
            <li>Over four decades of expertise</li>
            <li>Australia-wide supply and installation services</li>
            <li>A trusted supplier for corporate and government sectors</li>
            <li>Eco-friendly, ergonomic, and Australian-made options</li>
            <li>Tailored solutions for every workspace and budget</li>
          </ul>
          <p>At Richmond Office Furniture, we believe that every workspace — from small offices to large institutions — deserves furniture that not only looks impressive but performs exceptionally. We are proud to be the partner of choice for countless organisations across Australia, delivering office solutions that stand the test of time.</p>
        </div>
        <div class="about-split__media">
          <img src="/assets/images/site/about-reception.jpg" alt="Commercial reception desk installation" loading="lazy">
        </div>
      </div>
    </section>

    <section class="section cta-banner" style="--overlay:0.55;min-height:330px;display:flex;align-items:center;padding:30px 0">
      <div class="cta-banner__bg"><img src="/assets/images/site/about-cta-banner.jpg" alt="" loading="lazy"></div>
      <div class="container text-center" style="position:relative;z-index:1;padding:24px 15px">
        <h2 style="color:#fff;font-size:26px;text-transform:uppercase;margin:0"><a href="/request-a-quote/" style="color:#fff;text-decoration:none">Let’s create a better workplace together — Get your free quote today.</a></h2>
      </div>
    </section>`;
}
