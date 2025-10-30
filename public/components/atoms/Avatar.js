import { h } from '../../core/dom.js';

export function Avatar({ src = '', alt = 'avatar', size = 32 } = {}) {
  const img = h('img', { alt });
  img.src = src || '';
  img.style.width = `${size}px`;
  img.style.height = `${size}px`;
  img.style.borderRadius = '50%';
  img.loading = 'lazy';
  img.referrerPolicy = 'no-referrer';
  return img;
}


