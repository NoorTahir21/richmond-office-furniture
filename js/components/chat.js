// Static look-alike of the third-party "text us" chat bubble. Demo only: it opens nothing real.
import { icon } from './icons.js';

export function renderChat(root) {
  root.insertAdjacentHTML('beforeend', `<div class="chat-widget" data-chat>
    <div class="chat-widget__bubble" data-chat-bubble>
      <span class="chat-widget__logo">R</span><p>Hi there, have a question?<br>Text us here.</p>
      <button type="button" class="chat-widget__dismiss" aria-label="Dismiss">${icon('close')}</button>
    </div>
    <button type="button" class="chat-widget__button" aria-label="Open chat">${icon('chat')}</button>
    <div class="chat-widget__note" role="status" hidden>Demo only: the live chat service is not connected in this recreation.</div>
  </div>`);
  const w = root.querySelector('[data-chat]');
  w.querySelector('.chat-widget__dismiss').addEventListener('click', () => w.querySelector('[data-chat-bubble]').remove());
  w.querySelector('.chat-widget__button').addEventListener('click', () => {
    const n = w.querySelector('.chat-widget__note'); n.hidden = !n.hidden;
  });
}
