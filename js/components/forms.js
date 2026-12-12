// Frontend-only form validation. Nothing is sent anywhere: on success the form shows a demo notice.
import { qsa } from '../lib/data.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateField(f) {
  const v = f.value.trim();
  let msg = '';
  if (f.required && !v) msg = 'This field is required.';
  else if (v && f.type === 'email' && !EMAIL.test(v)) msg = 'The email address entered is invalid, please check the formatting (e.g. email@domain.com).';
  else if (v && f.dataset.pattern && !new RegExp(f.dataset.pattern).test(v)) msg = f.dataset.patternMsg || 'Please enter a valid value.';
  const box = f.closest('.gfield');
  box?.querySelector('.field-error')?.remove();
  f.classList.toggle('is-invalid', !!msg);
  f.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (msg && box) box.insertAdjacentHTML('beforeend', `<div class="field-error" role="alert">${msg}</div>`);
  return !msg;
}

/** Binds validation to every form[data-validate] under root. */
export function bindForms(root = document) {
  qsa('form[data-validate]', root).forEach((form) => {
    form.noValidate = true;
    qsa('input, textarea, select', form).forEach((f) => f.addEventListener('blur', () => f.value && validateField(f)));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fields = qsa('input:not([type=submit]):not([type=hidden]), textarea, select', form);
      const ok = fields.map(validateField).every(Boolean);
      form.querySelector('.form-notice')?.remove();
      if (!ok) {
        form.insertAdjacentHTML('afterbegin', '<div class="form-notice is-error" role="alert">There was a problem with your submission. Please review the fields below.</div>');
        form.querySelector('.is-invalid')?.focus();
        return;
      }
      form.insertAdjacentHTML('afterbegin', '<div class="form-notice is-success" role="status">Demo only: the form is valid, but this recreation has no backend, so nothing was sent.</div>');
      form.reset();
    });
  });
}
