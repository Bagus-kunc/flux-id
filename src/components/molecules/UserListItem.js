import { h } from '../../core/dom.js';
import { Avatar } from '../atoms/Avatar.js';
import { titleCase } from '../../core/format.js';

export function UserListItem({ user, onClick }) {
  const li = h('li', {
    dataset: { uid: user.uid, name: user.displayName || '', email: user.email || '' }
  });
  li.className = 'user-item';
  const img = Avatar({ src: user.photoURL || '', size: 32 });
  const display = titleCase(user.displayName || user.email || 'User');
  const name = h('div', { class: 'name' }, display);
  const typing = h('div', { class: 'side-typing', style: 'display:none' }, 'mengetik...');
  const text = h('div', {}, name, typing);
  const badge = h('span', { class: 'badge', style: 'display:none' }, '0');
  badge.dataset.uid = user.uid;
  li.append(img, text, badge);
  li.addEventListener('click', () => onClick && onClick(user));
  return li;
}


