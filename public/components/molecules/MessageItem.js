import { h } from '../../core/dom.js';

export function MessageItem({ text, isMe, timestamp }) {
  const li = h('li', { class: 'message' + (isMe ? ' me' : '') });
  const content = h('div', { class: 'text' }, text);
  const meta = h('div', { class: 'meta' }, timestamp || '');
  li.append(content, meta);
  return li;
}


