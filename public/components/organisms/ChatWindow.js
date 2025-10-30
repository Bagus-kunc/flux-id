import { h, clear } from '../../core/dom.js';
import { ChatHeader } from '../molecules/ChatHeader.js';
import { Input } from '../atoms/Input.js';
import { Button } from '../atoms/Button.js';
import { MessageItem } from '../molecules/MessageItem.js';
import { titleCase } from '../../core/format.js';

export function ChatWindow({ onSend, onTyping } = {}) {
  const header = ChatHeader();
  const messages = h('ul', { class: 'messages', id: 'messages' });
  const empty = h('div', { class: 'chat-empty', id: 'chat-empty' }, 'Pilih user untuk memulai percakapan');
  // place the empty placeholder inside the messages container so only messages scroll
  messages.appendChild(empty);
  const input = Input({ id: 'message-input', placeholder: 'Tulis pesan' });
  const sendBtn = Button({ label: 'Kirim', variant: 'primary', type: 'submit' });
  const form = h('form', { class: 'composer hidden', id: 'composer', autocomplete: 'off' }, input, sendBtn);

  // order: header, messages (scrollable)
  const main = h('main', { class: 'chat' }, header, messages);

  // move composer out of the chat DOM into document.body so fixed positioning
  // doesn't get affected by container scrolling. We'll position it to match
  // the chat column using JS (updateComposerPosition).
  try {
    document.body.appendChild(form);
  } catch (e) {
    // fallback: if append fails, keep it inside main
    main.appendChild(form);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    onSend && onSend(input);
  });

  input.addEventListener('input', () => { onTyping && onTyping(input); });
  input.addEventListener('blur', () => { onTyping && onTyping({ value: '' }); });

  function showHeaderFor(user) {
    empty.classList.add('hidden');
    form.classList.remove('hidden');
    header.classList.remove('hidden');
    const photo = header.querySelector('#chat-user-photo');
    const name = header.querySelector('#chat-user-name');
    photo.src = user.photoURL || '';
    name.textContent = titleCase(user.displayName || user.email || 'User');
    // update messages padding so last message isn't hidden behind composer
    updateMessagesPadding();
  }

  function setTypingVisible(isVisible) {
    header.querySelector('#typing-indicator').classList.toggle('hidden', !isVisible);
  }

  function renderMessages(items) {
    clear(messages);
    if (!items || items.length === 0) {
      // show empty placeholder when there are no messages
      messages.appendChild(empty);
      // ensure padding is correct even when empty
      updateMessagesPadding();
      return;
    }
    items.forEach(m => messages.appendChild(MessageItem(m)));
    // scroll messages container only
    messages.scrollTop = messages.scrollHeight;
    // ensure composer height considered
    updateMessagesPadding();
  }

  function reset() {
    empty.classList.remove('hidden');
    form.classList.add('hidden');
    header.classList.add('hidden');
    clear(messages);
    messages.appendChild(empty);
    setTypingVisible(false);
    updateMessagesPadding();
  }

  function updateMessagesPadding() {
    try {
      const h = form.offsetHeight || 0;
      // add a small extra gap so messages aren't flush against composer
      messages.style.paddingBottom = (h + 16) + 'px';
    } catch (e) {
      // ignore
    }
  }

  function updateComposerPosition() {
    try {
      // position composer to align with the chat column (main element)
      const rect = main.getBoundingClientRect();
      // if main isn't in the DOM yet, bail
      if (!rect || rect.width === 0) return;
      // set fixed position left and width to match main area
      form.style.left = Math.max(0, Math.floor(rect.left)) + 'px';
      form.style.width = Math.floor(rect.width) + 'px';
      // ensure we don't keep right set (CSS uses right:0) — override for portal
      form.style.right = 'auto';
    } catch (e) {
      // ignore
    }
  }

  // keep padding and position in sync on resize
  window.addEventListener('resize', () => {
    updateComposerPosition();
    updateMessagesPadding();
  });

  // run once to initialize padding and position so composer doesn't overlap messages
  updateComposerPosition();
  updateMessagesPadding();

  // observe composer size changes (e.g. when input grows) and update padding/position
  try {
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => {
        updateMessagesPadding();
        updateComposerPosition();
      });
      ro.observe(form);
    }
  } catch (e) {
    // ignore if ResizeObserver not available
  }

  return { el: main, input, showHeaderFor, setTypingVisible, renderMessages, reset };
}


