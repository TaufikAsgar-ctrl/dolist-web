# Do List — Aplikasi Manajemen Tugas

Aplikasi web sederhana untuk mengelola tugas harian, dibuat sesuai desain
Dashboard "Do List". Dibangun dengan **HTML, CSS, dan JavaScript murni**
(tanpa framework, tanpa perlu install apa pun) sehingga bisa langsung
dibuka atau dikembangkan lebih lanjut di Visual Studio Code.

## Fitur

- **Dashboard** — ringkasan statistik (Total Tugas, Belum Selesai, Selesai, Tugas Hari Ini) + daftar tugas
- **Tugas Saya** — semua tugas dalam satu daftar
- **Selesai** — daftar tugas yang sudah ditandai selesai
- **Tambah Tugas** — form untuk membuat tugas baru (judul, deskripsi, kategori, prioritas, deadline)
- **Edit Tugas** — form edit tugas yang sudah ada
- **Kategori** — kelola kategori tugas (tambah/hapus)
- **Profil** — ubah nama & email pengguna
- Checklist, filter kategori, urutkan tugas, hapus dengan konfirmasi, dan notifikasi toast
- Data tersimpan otomatis di **localStorage** browser (tidak hilang saat refresh)
- Tampilan responsif (mobile & desktop)

## Cara Menjalankan

### Opsi 1 — Buka langsung
Klik dua kali file `index.html`, aplikasi akan terbuka di browser.

### Opsi 2 — Menggunakan VS Code (disarankan)
1. Buka folder `dolist` ini di **Visual Studio Code**.
2. Install extension **Live Server** (oleh Ritwick Dey) dari Extensions Marketplace.
3. Klik kanan pada `index.html` → pilih **"Open with Live Server"**.
4. Aplikasi akan terbuka otomatis di browser pada alamat seperti `http://127.0.0.1:5500`.

## Struktur Folder

```
dolist/
├── index.html        # Halaman utama (semua "halaman" dirender di sini)
├── css/
│   └── style.css      # Semua styling
├── js/
│   └── app.js         # Logika aplikasi (routing, data, render)
└── README.md
```

## Kustomisasi

- **Data awal**: ubah `DEFAULT_TASKS`, `DEFAULT_CATEGORIES`, `DEFAULT_USER` di `js/app.js`.
- **Warna**: ubah variabel CSS di bagian `:root` pada `css/style.css`.
- **Reset data**: buka Console browser (F12) lalu jalankan `localStorage.clear()` dan refresh halaman.
