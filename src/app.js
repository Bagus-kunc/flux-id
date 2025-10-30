import { initFirebase, auth, db, signInWithGoogle, signOutNow } from './firebase.js';
import { MainPage } from './pages/MainPage.js';
import { LoginPage } from './pages/LoginPage.js';
import { 
  collection, doc, setDoc, getDoc, serverTimestamp, onSnapshot, query, orderBy, where, addDoc, updateDoc
} from 'https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js';

initFirebase();

const root = document.getElementById('app');

const state = {
  currentUser: null,
  activePeer: null,
  convId: null,
  unsubscribeMessages: null,
  unsubscribeTyping: null,
  unsubscribeUsers: null,
  typingTimeout: null,
  ui: { login: null, main: null },
  unreadUnsubs: {}
};

function userDocRef(uid) { return doc(db, 'users', uid); }
function conversationId(a, b) { return [a, b].sort().join('_'); }
function conversationDocRef(id) { return doc(db, 'conversations', id); }
function messagesColRef(id) { return collection(db, 'conversations', id, 'messages'); }

function fmtTime(ts) {
  try {
    if (!ts) return '';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleString();
  } catch { return ''; }
}

function escapeHtml(s) {
  return (s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

async function setTyping(isTyping) {
  if (!state.convId || !state.currentUser) return;
  if (state.typingTimeout) clearTimeout(state.typingTimeout);
  await new Promise(resolve => {
    state.typingTimeout = setTimeout(async () => {
      const ref = conversationDocRef(state.convId);
      await updateDoc(ref, { [`typing.${state.currentUser.uid}`]: !!isTyping }).catch(async (err) => {
        if (err.code === 'not-found') {
          await setDoc(ref, { typing: { [state.currentUser.uid]: !!isTyping } }, { merge: true });
        }
      });
      resolve();
    }, 120);
  });
}

function subscribeTyping(convId, peerId) {
  if (state.unsubscribeTyping) { state.unsubscribeTyping(); state.unsubscribeTyping = null; }
  state.unsubscribeTyping = onSnapshot(conversationDocRef(convId), (snap) => {
    const data = snap.data() || {};
    const typing = (data.typing || {})[peerId];
    state.ui.main?.chat.setTypingVisible(!!typing);
  });
}

async function markConversationRead(convId) {
  if (!state.currentUser || !convId) return;
  const ref = conversationDocRef(convId);
  await setDoc(ref, { lastReadAt: { [state.currentUser.uid]: serverTimestamp() } }, { merge: true });
}

function subscribeUnreadForPeer(peerUid) {
  if (!state.currentUser) return;
  const me = state.currentUser.uid;
  const cid = conversationId(me, peerUid);

  // cleanup previous
  const existing = state.unreadUnsubs[peerUid];
  if (existing) {
    existing.conv && existing.conv();
    existing.msgs && existing.msgs();
  }

  let lastRead = null;
  const cleanup = { conv: null, msgs: null };

  cleanup.conv = onSnapshot(conversationDocRef(cid), (snap) => {
    const data = snap.data() || {};
    lastRead = data.lastReadAt && data.lastReadAt[me] ? data.lastReadAt[me] : null;
    const isTyping = (data.typing || {})[peerUid];
    const active = state.activePeer && state.activePeer.uid === peerUid;
    state.ui.main?.sidebar.setTyping(peerUid, !!isTyping && !active);
  });

  cleanup.msgs = onSnapshot(query(messagesColRef(cid), orderBy('createdAt', 'asc')), (snapshot) => {
    const count = snapshot.docs.reduce((acc, d) => {
      const m = d.data();
      // Only count messages sent by the peer
      if (m.senderId !== peerUid) return acc;
      const created = m.createdAt && (m.createdAt.toDate ? m.createdAt.toDate() : new Date(m.createdAt));
      const last = lastRead && (lastRead.toDate ? lastRead.toDate() : new Date(lastRead));
      const isUnread = (!last || (created && last && created > last));
      return acc + (isUnread ? 1 : 0);
    }, 0);
    state.ui.main?.sidebar.setUnread(peerUid, count);
  });

  state.unreadUnsubs[peerUid] = cleanup;
}

function openConversation(peer) {
  if (!state.currentUser) return;
  state.activePeer = peer;
  const cid = conversationId(state.currentUser.uid, peer.uid);
  state.convId = cid;
  state.ui.main?.chat.showHeaderFor(peer);
  // Clear badge immediately for UX and mark as read ASAP
  state.ui.main?.sidebar.setUnread(peer.uid, 0);
  void markConversationRead(cid);

  if (state.unsubscribeMessages) { state.unsubscribeMessages(); state.unsubscribeMessages = null; }

  onSnapshot(conversationDocRef(cid), async (snap) => {
    if (!snap.exists()) {
      await setDoc(conversationDocRef(cid), {
        members: [state.currentUser.uid, peer.uid],
        createdAt: serverTimestamp(),
        typing: {},
      }, { merge: true });
    }
  });

  const q = query(messagesColRef(cid), orderBy('createdAt', 'asc'));
  state.unsubscribeMessages = onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map(d => {
      const m = d.data();
      return { text: escapeHtml(m.text), isMe: m.senderId === state.currentUser.uid, timestamp: fmtTime(m.createdAt) };
    });
    state.ui.main?.chat.renderMessages(items);
    // Mark as read whenever we view updates for the active conversation
    void markConversationRead(cid);
  });

  subscribeTyping(cid, peer.uid);
}

function watchUsersList() {
  const usersQ = query(collection(db, 'users'), where('uid', '!=', state.currentUser.uid));
  return onSnapshot(usersQ, (snapshot) => {
    const users = snapshot.docs.map(d => d.data());
    state.ui.main?.sidebar.renderUsers(users);
    state.ui.main?.sidebar.applyFilter();
    // setup unread subscriptions per user
    users.forEach(u => subscribeUnreadForPeer(u.uid));
  });
}

async function ensureUserProfile(user) {
  const ref = userDocRef(user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      displayName: user.displayName || user.email || 'User',
      email: user.email || '',
      photoURL: user.photoURL || '',
      createdAt: serverTimestamp(),
      lastActiveAt: serverTimestamp(),
    });
  } else {
    await setDoc(ref, { lastActiveAt: serverTimestamp(), displayName: user.displayName || user.email || 'User', photoURL: user.photoURL || '' }, { merge: true });
  }
}

function mountLogin() {
  root.innerHTML = '';
  state.ui.login = LoginPage({ onSignIn: signInWithGoogle });
  root.appendChild(state.ui.login.el);
}

function mountMain(user) {
  root.innerHTML = '';
  state.ui.main = MainPage({
    currentUser: user,
    onSignOut: signOutNow,
    onSelectUser: (peer) => openConversation(peer),
    onSendMessage: async (inputEl) => {
      const text = (inputEl.value || '').trim();
      if (!text || !state.convId || !state.currentUser) return;
      await addDoc(messagesColRef(state.convId), {
        text,
        senderId: state.currentUser.uid,
        createdAt: serverTimestamp(),
      });
      inputEl.value = '';
      await setTyping(false);
      // Sender should not see unread badge for this peer; mark read immediately.
      state.ui.main?.sidebar.setUnread(state.activePeer?.uid, 0);
      void markConversationRead(state.convId);
    },
    onTyping: async (inputEl) => {
      await setTyping(!!(inputEl.value || '').trim());
    }
  });
  root.appendChild(state.ui.main.el);
  // Ensure sidebar is closed initially on mobile
  state.ui.main.setSidebarOpen && state.ui.main.setSidebarOpen(false);
}

// Auth state
onAuthStateChanged(auth, async (user) => {
  state.currentUser = user;
  if (user) {
    await ensureUserProfile(user);
    mountMain(user);
    state.ui.main?.setUserHeader(user);
    if (state.unsubscribeUsers) state.unsubscribeUsers();
    state.unsubscribeUsers = watchUsersList();
  } else {
    mountLogin();
    if (state.unsubscribeUsers) { state.unsubscribeUsers(); state.unsubscribeUsers = null; }
    if (state.unsubscribeMessages) { state.unsubscribeMessages(); state.unsubscribeMessages = null; }
    if (state.unsubscribeTyping) { state.unsubscribeTyping(); state.unsubscribeTyping = null; }
    Object.values(state.unreadUnsubs).forEach(u => { u.conv && u.conv(); u.msgs && u.msgs(); });
    state.unreadUnsubs = {};
    state.activePeer = null; state.convId = null;
    state.ui.main?.chat.reset();
  }
});


