# Flux — Chat Sederhana (HTML/CSS/JS + Firebase)

Flux adalah aplikasi chat sederhana mirip Slack, dibangun dengan HTML, CSS, dan JavaScript (tanpa framework). Autentikasi menggunakan Firebase Auth (Google SSO) dan data realtime menggunakan Cloud Firestore.

## Demo
https://flux-id-dc6b6.web.app

## Fitur
- **Login Google**: Autentikasi menggunakan Firebase Auth (Google SSO)
- **Sidebar user**: Daftar user yang tersedia untuk diajak chat
- **DM 1:1**: Percakapan dua arah (direct message)
- **Realtime**: Pesan tersimpan dan tampil realtime dengan timestamp
- **Typing indicator**: Menampilkan "mengetik..." saat lawan bicara mengetik
- **Responsive**: Mendukung desktop dan mobile dengan toggle sidebar

## Teknologi
- HTML + CSS + JavaScript (Vanilla, tanpa framework)
- Firebase Auth untuk autentikasi Google
- Cloud Firestore untuk database realtime
- Firebase Hosting untuk deployment

## Struktur Folder
```
public/           # File-file yang di-deploy ke hosting
  app.js         # Entry point aplikasi
  firebase.js    # Konfigurasi & utilitas Firebase
  index.html     # File HTML utama
  styles.css     # Stylesheet global
  components/    # Komponen UI (atoms, molecules, organisms)
  core/         # Utilitas (dom, format)
  pages/        # Halaman/view utama
  templates/    # Template layout
```

## Setup Lokal
1. Clone repository ini
2. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```
3. Login ke Firebase:
   ```bash
   firebase login
   ```
4. Deploy ke Firebase Hosting:
   ```bash
   firebase deploy
   ```

## Setup Firebase
1. Buat project di Firebase Console
2. Aktifkan Authentication > Sign-in method > Google
3. Aktifkan Cloud Firestore
4. Ambil konfigurasi Web App (apiKey, authDomain, projectId, dll)
5. Masukkan konfigurasi ke app dengan salah satu cara:
   - Edit `src/firebase.js` (ganti placeholder config)
   - Atau sisipkan konfigurasi global di `index.html`:

```html
<script>
  window.FLUX_FIREBASE_CONFIG = {
    apiKey: "...",
    authDomain: "...",
    projectId: "...",
    storageBucket: "...",
    messagingSenderId: "...",
    appId: "...",
  };
</script>
<script type="module" src="src/app.js"></script>
```

## Menjalankan Lokal
Gunakan server statis (bukan file://) karena ESM:

```bash
npx serve .
```

Buka `http://localhost:3000` (port bisa berbeda tergantung tool).

## Firestore Rules (Contoh Development)
Sesuaikan untuk produksi (batasi akses hanya anggota percakapan).

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == uid;
    }

    match /conversations/{convId} {
      allow read, write: if request.auth != null;
      match /messages/{messageId} {
        allow read, write: if request.auth != null;
      }
    }
  }
}
```

## Penggunaan
1. Buka aplikasi lalu klik "Masuk dengan Google".
2. Pilih user di sidebar untuk memulai percakapan.
3. Ketik pesan dan kirim. Pesan muncul realtime dengan waktu kirim.
4. Saat lawan bicara mengetik, indikator "mengetik..." tampil di header chat.

## Tech
- Firebase JS SDK v11 (CDN, modular)
- Firebase Auth (Google Popup)
- Firestore Realtime (`onSnapshot`)
- HTML + CSS + JavaScript murni

## Atomic Design Structure
Komponen dipecah agar reusable dan mudah dirawat:

- `src/components/atoms/`: `Button`, `Input`, `Avatar`
- `src/components/molecules/`: `UserListItem`, `MessageItem`, `ChatHeader`
- `src/components/organisms/`: `Sidebar`, `ChatWindow`
- `src/templates/`: `MainLayout`
- `src/pages/`: `LoginPage`, `MainPage`
- `src/core/`: util DOM kecil (`h`, `clear`)

`src/app.js` hanya mengorkestrasi auth, Firestore, dan merangkai komponen.

## Lisensi
MIT
