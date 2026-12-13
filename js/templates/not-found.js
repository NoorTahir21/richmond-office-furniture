// 404 view (also used by templates that cannot resolve their handle).
export default function notFound(main) {
  document.body.dataset.notFound = '1';
  document.head.querySelector('link[rel="canonical"]')?.remove();
  document.title = 'Page not found - Richmond Office Furniture';
  main.innerHTML = `<section class="section not-found"><div class="container text-center" style="padding:60px 15px 90px">
    <h1 style="font-size:2.5em">Oops! That page can’t be found.</h1>
    <p>It looks like nothing was found at this location. Try the menu, or browse the <a href="/shop/">shop</a>.</p>
  </div></section>`;
}
