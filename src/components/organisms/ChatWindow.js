import { h, clear } from '../../core/dom.js';
import { ChatHeader } from '../molecules/ChatHeader.js';
import { Input } from '../atoms/Input.js';
import { Button } from '../atoms/Button.js';
import { MessageItem } from '../molecules/MessageItem.js';
import { titleCase } from '../../core/format.js';

export function ChatWindow({ onSend, onTyping } = {}) {
  const empty = h('div', { class: 'chat-empty', id: 'chat-empty' }, 'Pilih user untuk memulai percakapan');
  const header = ChatHeader();
  const messages = h('ul', { class: 'messages', id: 'messages' });
  const input = Input({ id: 'message-input', placeholder: 'Tulis pesan' });
  const sendBtn = Button({ label: 'Kirim', variant: 'primary', type: 'submit' });
  const form = h('form', { class: 'composer hidden', id: 'composer', autocomplete: 'off' }, input, sendBtn);

  const main = h('main', { class: 'chat' }, empty, header, messages, form);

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
  }

  function setTypingVisible(isVisible) {
    header.querySelector('#typing-indicator').classList.toggle('hidden', !isVisible);
  }

  function renderMessages(items) {
    clear(messages);
    items.forEach(m => messages.appendChild(MessageItem(m)));
    messages.scrollTop = messages.scrollHeight;
  }

  function reset() {
    empty.classList.remove('hidden');
    form.classList.add('hidden');
    header.classList.add('hidden');
    clear(messages);
    setTypingVisible(false);
  }

  return { el: main, input, showHeaderFor, setTypingVisible, renderMessages, reset };
}


