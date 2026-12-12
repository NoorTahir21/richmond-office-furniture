// Inline SVG icon set (drawn for this project; replaces the theme's licensed icon font).
const P = {
  envelope: '<path d="M2 5h20v14H2z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 5l10 8 10-8M2 19l7-7M22 19l-7-7" fill="none" stroke="currentColor" stroke-width="2"/>',
  phone: '<path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.6 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z"/>',
  user: '<circle cx="12" cy="7.5" r="5"/><path d="M2.5 23c0-5.2 4.3-8.5 9.5-8.5s9.5 3.3 9.5 8.5z"/>',
  cart: '<path d="M1 2h3.3l3.2 12.2h12.3L23 5.5H6.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M6.5 7.5h15.3l-2.6 6.7H8.2z"/><circle cx="9" cy="19.5" r="2"/><circle cx="18" cy="19.5" r="2"/>',
  'angle-down': '<path d="M5 8.5l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2"/>',
  'chevron-down': '<path d="M4 8l8 8 8-8" fill="none" stroke="currentColor" stroke-width="2.6"/>',
  'angle-left': '<path d="M15.5 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="2"/>',
  'angle-right': '<path d="M8.5 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2"/>',
  menu: '<path d="M2 4.5h20M2 12h20M2 19.5h20" stroke="currentColor" stroke-width="2.6"/>',
  close: '<path d="M4 4l16 16M20 4L4 20" stroke="currentColor" stroke-width="2"/>',
  search: '<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M15.5 15.5l6 6" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  facebook: '<path d="M13.4 22v-8.4h2.8l.45-3.3H13.4V8.2c0-.95.27-1.6 1.63-1.6h1.75V3.66A23 23 0 0014.24 3.5c-2.52 0-4.25 1.54-4.25 4.37v2.43H7.15v3.3H10V22z"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.2"/>',
  twitter: '<path d="M22 5.9a8.2 8.2 0 01-2.36.65 4.1 4.1 0 001.8-2.27 8.2 8.2 0 01-2.6 1 4.1 4.1 0 00-7 3.74A11.6 11.6 0 013.4 4.75a4.1 4.1 0 001.27 5.47 4.1 4.1 0 01-1.86-.51v.05a4.1 4.1 0 003.3 4.02 4.1 4.1 0 01-1.85.07 4.1 4.1 0 003.83 2.85A8.2 8.2 0 012 18.4 11.6 11.6 0 008.29 20.2c7.55 0 11.67-6.25 11.67-11.67l-.01-.53A8.3 8.3 0 0022 5.9z"/>',
  pinterest: '<path d="M12 2a10 10 0 00-3.65 19.31c-.09-.78-.17-1.98.03-2.83l1.2-5.08s-.3-.62-.3-1.53c0-1.43.83-2.5 1.87-2.5.88 0 1.3.66 1.3 1.45 0 .88-.56 2.2-.85 3.43-.24 1.02.52 1.86 1.53 1.86 1.84 0 3.25-1.94 3.25-4.73 0-2.47-1.78-4.2-4.31-4.2-2.94 0-4.66 2.2-4.66 4.48 0 .89.34 1.84.77 2.36a.3.3 0 01.07.3l-.29 1.17c-.04.19-.15.23-.35.14-1.3-.6-2.1-2.5-2.1-4.03 0-3.28 2.38-6.3 6.88-6.3 3.61 0 6.42 2.58 6.42 6.01 0 3.59-2.26 6.47-5.4 6.47-1.05 0-2.04-.55-2.38-1.2l-.65 2.47c-.23.9-.87 2.04-1.3 2.73A10 10 0 1012 2z"/>',
  linkedin: '<path d="M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9.5h4v11H3zm7 0h3.8v1.5h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.37 2.65 4.37 6.1v5.46h-4v-4.84c0-1.16-.02-2.65-1.61-2.65-1.62 0-1.87 1.26-1.87 2.56v4.93h-4z"/>',
  star: '<path d="M12 2l3.1 6.5 7 .9-5.1 4.9 1.3 7L12 18l-6.3 3.3 1.3-7L1.9 9.4l7-.9z"/>',
  check: '<path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="2.6"/>',
  verified: '<circle cx="12" cy="12" r="10"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4"/>',
  google: '<path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 01-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0012 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 010-4.6V6.6h-4a12 12 0 000 10.8z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 001.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9z"/>',
  chat: '<path d="M12 3.5c-4.97 0-9 3.36-9 7.5 0 2.08 1.02 3.96 2.67 5.32L4.5 20.5l4.6-2.3c.92.2 1.89.3 2.9.3 4.97 0 9-3.36 9-7.5S16.97 3.5 12 3.5z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  filter: '<path d="M2 2.5h20v2.3l-8 8.7v8l-4-2v-6L2 4.8z"/>',
  equalizer: '<path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="6" r="2.2"/><circle cx="16" cy="12" r="2.2"/><circle cx="10" cy="18" r="2.2"/>',
  reset: '<circle cx="12" cy="12" r="11"/><path d="M15.5 8.6a4.8 4.8 0 100 6.8" fill="none" stroke="#fff" stroke-width="2.2"/>',
  plus: '<path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="2"/>',
  minus: '<path d="M4 12h16" stroke="currentColor" stroke-width="2"/>',
  heart: '<path d="M12 21s-7.5-4.6-9.6-9.2C.7 8 3.1 4 6.9 4c2.2 0 3.7 1.2 5.1 3 1.4-1.8 2.9-3 5.1-3 3.8 0 6.2 4 4.5 7.8C19.5 16.4 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2"/>',
};

export const icon = (name, cls = '') =>
  `<svg class="icon icon-${name} ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[name] || ''}</svg>`;
