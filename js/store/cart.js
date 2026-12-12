// Demonstration cart/quote/wishlist state in localStorage. Not connected to inventory, payments or orders.
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
const write = (key, items) => { localStorage.setItem(key, JSON.stringify(items)); document.dispatchEvent(new CustomEvent('store:change', { detail: { key } })); };

function makeList(key) {
  return {
    items: () => read(key),
    /** item: { handle, variantId, title, variantTitle, price, image, qty } — merges same handle+variant */
    add(item) {
      const items = read(key);
      const found = items.find((i) => i.handle === item.handle && i.variantId === item.variantId);
      if (found) found.qty += item.qty || 1; else items.push({ ...item, qty: item.qty || 1 });
      write(key, items);
    },
    setQty(index, qty) { const items = read(key); if (items[index]) { items[index].qty = Math.max(1, qty); write(key, items); } },
    remove(index) { const items = read(key); items.splice(index, 1); write(key, items); },
    clear() { write(key, []); },
    count: () => read(key).reduce((n, i) => n + i.qty, 0),
    total: () => read(key).reduce((n, i) => n + i.qty * (i.price || 0), 0),
  };
}

export const cart = makeList('rof-cart');
export const quote = makeList('rof-quote');
export const wishlist = makeList('rof-wishlist');
