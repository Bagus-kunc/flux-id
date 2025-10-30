import { h, clear } from '../../core/dom.js';
import { Input } from '../atoms/Input.js';
import { UserListItem } from '../molecules/UserListItem.js';

export function Sidebar({ onSelectUser } = {}) {
  const search = Input({ id: 'user-search', placeholder: 'Cari user...' });
  const header = h('div', { class: 'sidebar-header' }, search);
  const list = h('ul', { class: 'users-list', id: 'users-list' });
  const aside = h('aside', { class: 'sidebar' }, header, list);
  const uidToItem = new Map();

  function renderUsers(users) {
    clear(list);
    uidToItem.clear();
    users.forEach(u => {
      const item = UserListItem({ user: u, onClick: onSelectUser });
      uidToItem.set(u.uid, item);
      list.appendChild(item);
    });
  }

  function applyFilter() {
    const term = (search.value || '').toLowerCase();
    Array.from(list.children).forEach(li => {
      const name = (li.dataset.name || '').toLowerCase();
      const email = (li.dataset.email || '').toLowerCase();
      li.style.display = (name.includes(term) || email.includes(term)) ? '' : 'none';
    });
  }

  search.addEventListener('input', applyFilter);

  function setUnread(uid, count) {
    const li = uidToItem.get(uid);
    if (!li) return;
    const badge = li.querySelector('.badge');
    if (!badge) return;
    if (count > 0) {
      badge.textContent = String(count);
      badge.style.display = '';
    } else {
      badge.style.display = 'none';
    }
  }

  function setTyping(uid, isTyping) {
    const li = uidToItem.get(uid);
    if (!li) return;
    const tip = li.querySelector('.side-typing');
    if (!tip) return;
    tip.style.display = isTyping ? '' : 'none';
  }

  return { el: aside, renderUsers, applyFilter, setUnread, setTyping };
}


