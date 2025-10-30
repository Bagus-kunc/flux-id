import { h } from '../../core/dom.js';

export function Button({ label, variant = 'default', id, onClick, type = 'button' } = {}) {
  const cls = variant === 'primary' ? 'btn primary' : 'btn';
  return h('button', { id, class: cls, type, onClick }, label);
}


