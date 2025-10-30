import { h } from '../../core/dom.js';
import { Avatar } from '../atoms/Avatar.js';

export function ChatHeader() {
  const photo = Avatar({ size: 36 });
  photo.id = 'chat-user-photo';
  const name = h('div', { class: 'chat-user-name', id: 'chat-user-name' }, '');
  const typing = h('div', { class: 'typing hidden', id: 'typing-indicator' }, 'mengetik...');
  const meta = h('div', { class: 'chat-user-meta' }, name, typing);
  const header = h('div', { class: 'chat-header hidden', id: 'chat-header' }, photo, meta);
  return header;
}


