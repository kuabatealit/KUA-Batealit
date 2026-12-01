# Security Specification — KUA Kecamatan Batealit

## 1. Data Invariants
1. **Default Deny**: Semua path di luar 5 koleksi eksplisit (`users`, `desa_profiles`, `jadwal_publik`, `jadwal_catatan_internal`, `pendaftaran_nikah`) ditolak secara default.
2. **Anti-Privilege Escalation**: Pengguna baru yang mendaftar mandiri pada `users/{uid}` hanya boleh membuat profil dengan `role == 'umum'` dan `aktif == true` (kecuali email bootstrap Admin KUA `kuabatealitjpr@gmail.com` dengan `email_verified == true`). Pengguna tidak dapat mengubah field `role`, `desaId`, atau `aktif` miliknya sendiri.
3. **Strict PII Isolation**: Data sensitif (NIK 16 digit, data orang tua, detail alamat catin lengkap) hanya berada di `pendaftaran_nikah/{docId}` dan hanya boleh dibaca oleh pemilik (`createdBy == request.auth.uid`), `admin_desa` yang `desaId`-nya cocok, atau `admin_kua`.
4. **Public Schedule Hygiene**: Koleksi `jadwal_publik/{docId}` tidak boleh menerima field sensitif (NIK, catatan internal, tanggal lahir) karena divalidasi dengan `keys().hasOnly(...)`. Catatan internal Admin KUA diisolasi penuh ke koleksi terpisah `jadwal_catatan_internal/{docId}` khusus `admin_kua`.
5. **Immutable Ownership & Timestamps**: `createdBy` dan `createdAt` tidak pernah dapat diubah saat update, dan `createdAt`/`updatedAt` diverifikasi terhadap `request.time`.
6. **Terminal State Locking**: Pemilik dokumen `pendaftaran_nikah` tidak boleh mengubah atau menghapus pendaftaran apabila `statusVerifikasi == 'terverifikasi'` (hanya `admin_kua` yang memiliki override).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Self-Assigned Admin Role**: User `umum` membuat `users/{uid}` dengan `role: "admin_kua"`.
2. **Self-Upgrade Role on Update**: User `umum` memperbarui `users/{uid}` dengan `role: "admin_desa"`.
3. **PII Read by Stranger**: User A membaca `users/userB` atau `pendaftaran_nikah/{docB}` milik User B.
4. **Cross-Village Admin Desa Read**: `admin_desa` (desa `batealit`) mencoba membaca `pendaftaran_nikah` milik desa `bantrung`.
5. **Shadow / Ghost Field Injection on Public Schedule**: Menulis field `nikSuami` atau `catatanInternal` ke `jadwal_publik/{docId}`.
6. **Spoofed CreatedBy**: User A membuat `pendaftaran_nikah` dengan `createdBy: "userB"`.
7. **Unauthorized Manual Schedule Creation**: User `umum` membuat `jadwal_publik` dengan `sumber: "manual_admin"`.
8. **Unauthorized Schedule Update/Delete**: User `umum` atau `admin_desa` mencoba mengedit/menghapus `jadwal_publik/{docId}`.
9. **Internal Notes Scraping**: Publik atau `umum` mencoba membaca `jadwal_catatan_internal/{docId}`.
10. **Status Shortcutting**: User `umum` membuat `pendaftaran_nikah` langsung dengan `statusVerifikasi: "terverifikasi"`, atau mengubah status saat update.
11. **Verified Record Tampering**: Pemilik `pendaftaran_nikah` mencoba mengubah/menghapus dokumen yang sudah `statusVerifikasi == "terverifikasi"`.
12. **Resource / ID Poisoning & Forged Timestamp**: Dokumen dengan ID > 128 karakter / karakter ilegal atau `createdAt != request.time` atau string > batas `maxLength`.
