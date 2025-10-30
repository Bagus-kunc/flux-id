import { h } from '../core/dom.js';
import { Avatar } from '../components/atoms/Avatar.js';
import { titleCase } from '../core/format.js';

export function MainLayout({ sidebar, chat, onSignOut, currentUser } = {}) {
  const burger = h('button', { class: 'btn hamburger', id: 'hamburger', 'aria-label': 'Toggle sidebar' }, h('span', { class: 'bar' }));
  const brand = h('div', { class: 'brand' }, 'Flux');
  const spacer = h('div', { class: 'spacer' });
  const photo = Avatar({ size: 28 });
  photo.id = 'current-user-photo';
  const name = h('span', { id: 'current-user-name' }, '');
  const signout = h('button', { id: 'signout', class: 'icon-btn', 'aria-label': 'Keluar' },
    h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' },
      h('path', { d: 'M12 9l3 3m0 0l-3 3m3-3H3', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      h('path', { d: 'M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6A2.25 2.25 0 005.25 5.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
    )
  );
  signout.addEventListener('click', () => onSignOut && onSignOut());
  const current = h('div', { class: 'current-user', id: 'current-user' }, photo, name, signout);
  const topbar = h('header', { class: 'topbar' }, burger, brand, spacer, current);
  const overlay = h('div', { class: 'mobile-overlay', id: 'mobile-overlay' });
  const grid = h('div', { class: 'container' }, sidebar.el, chat.el, overlay);
  const view = h('section', { class: 'view active', id: 'main-view' }, topbar, grid);

  function setUserHeader(u) {
    name.textContent = titleCase(u.displayName || u.email || 'User');
    photo.src = u.photoURL || '';
  }

  if (currentUser) setUserHeader(currentUser);

  function setSidebarOpen(open) {
    sidebar.el.classList.toggle('open', !!open);
    overlay.classList.toggle('show', !!open);
  }

  burger.addEventListener('click', () => setSidebarOpen(!sidebar.el.classList.contains('open')));
  overlay.addEventListener('click', () => setSidebarOpen(false));

  return { el: view, setUserHeader, setSidebarOpen };
}


