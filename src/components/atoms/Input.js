import { h } from '../../core/dom.js';

export function Input({ id, placeholder = '', type = 'text', value = '', onInput, onBlur } = {}) {
  return h('input', { id, class: 'input', type, placeholder, value, onInput, onBlur });
}


