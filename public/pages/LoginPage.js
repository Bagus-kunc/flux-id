import { h } from '../core/dom.js';
import { Button } from '../components/atoms/Button.js';

export function LoginPage({ onSignIn }) {
  const title = h('h1', {}, 'Flux');
  const desc = h('p', {}, 'Masuk dengan akun Google untuk mulai mengobrol.');
  const btn = Button({ id: 'google-signin', label: 'Masuk dengan Google', variant: 'primary' });
  btn.addEventListener('click', () => onSignIn && onSignIn());
  const card = h('div', { class: 'login-card' }, title, desc, btn);
  const view = h('section', { class: 'view active', id: 'login-view' }, card);
  return { el: view };
}


