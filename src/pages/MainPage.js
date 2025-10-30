import { MainLayout } from '../templates/MainLayout.js';
import { Sidebar } from '../components/organisms/Sidebar.js';
import { ChatWindow } from '../components/organisms/ChatWindow.js';

export function MainPage({ currentUser, onSignOut, onSelectUser, onSendMessage, onTyping }) {
  const sidebar = Sidebar({ onSelectUser });
  const chat = ChatWindow({ onSend: onSendMessage, onTyping });
  const layout = MainLayout({ sidebar, chat, onSignOut, currentUser });

  return { el: layout.el, sidebar, chat, setUserHeader: layout.setUserHeader };
}


