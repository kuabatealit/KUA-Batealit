import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, CloudUpload, Copy, Database, GitBranch, ShieldCheck } from 'lucide-react';
import firestoreRulesRaw from '../../firestore.rules?raw';

export function PanduanDeployPage() {
  const [copiedRules, setCopiedRules] = useState(false);

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(firestoreRulesRaw);
      setCopiedRules(true);
      setTimeout(() => setCopiedRules(false), 2500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#047857] hover:underline mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Dasbor Kalender
        </Link>
        <h1 className="text-3xl font-bold text-slate-900">
          Panduan Setup Firebase, GitHub &amp; Deploy ke Vercel
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Langkah praktis menyiapkan autentikasi, Cloud Firestore Security Rules, akun
          Admin KUA pertama, hingga publikasi ke domain Vercel.
        </p>
      </div>

      <div className="space-y-5">
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-[#047857]" />
            1. Pengaturan Firebase Console (Auth &amp; Firestore)
          </h2>
          <ol className="list-decimal pl-5 text-sm text-slate-700 space-y-2 leading-relaxed">
            <li>
              Buka <strong>Firebase Console</strong>, pilih proyek Firebase Anda (atau buat
              proyek baru), lalu tambahkan aplikasi Web untuk mendapatkan kredensial SDK.
            </li>
            <li>
              Masuk ke menu <strong>Authentication → Sign-in method</strong>, aktifkan{' '}
              <strong>Google</strong> dan <strong>Email/Password</strong>, serta tambahkan
              domain Vercel Anda pada daftar <em>Authorized domains</em>.
            </li>
            <li>
              Masuk ke menu <strong>Firestore Database → Rules</strong>, salin seluruh isi
              aturan <code className="font-mono-tabular bg-slate-100 px-1.5 py-0.5 rounded">firestore.rules</code>{' '}
              di bawah ini, tempelkan ke editor Rules, lalu klik <strong>Publish</strong>.
            </li>
          </ol>

          <div className="pt-2 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Isi File firestore.rules Terbaru (Siap Tempel di Firebase Console)
              </span>
              <button
                type="button"
                onClick={handleCopyRules}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors"
              >
                {copiedRules ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Tersalin ke Clipboard
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Salin Isi firestore.rules
                  </>
                )}
              </button>
            </div>
            <details className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <summary className="text-xs font-medium text-slate-700 cursor-pointer select-none">
                Lihat pratinjau kode firestore.rules ({firestoreRulesRaw.split('\n').length} baris)
              </summary>
              <pre className="mt-3 bg-slate-900 text-slate-100 text-[11px] font-mono-tabular rounded-lg p-3 max-h-72 overflow-auto leading-relaxed">
                {firestoreRulesRaw}
              </pre>
            </details>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#047857]" />
            2. Pembuatan Akun Admin KUA Pertama &amp; Penetapan Admin Desa
          </h2>
          <ol className="list-decimal pl-5 text-sm text-slate-700 space-y-2 leading-relaxed">
            <li>
              Login menggunakan akun Google <strong>kuabatealitjpr@gmail.com</strong>{' '}
              (akun bootstrap Admin KUA) agar otomatis terdaftar dengan peran{' '}
              <code className="font-mono-tabular bg-slate-100 px-1.5 py-0.5 rounded">admin_kua</code>.
            </li>
            <li>
              Untuk perangkat dari 11 desa (Bantrung s.d. Somosari), minta petugas desa
              login terlebih dahulu agar profil akunnya tercatat di koleksi{' '}
              <code className="font-mono-tabular bg-slate-100 px-1.5 py-0.5 rounded">users</code>.
            </li>
            <li>
              Buka menu <strong>Admin KUA → Kelola Akun &amp; 11 Desa</strong> untuk
              menetapkan role <code className="font-mono-tabular bg-slate-100 px-1.5 py-0.5 rounded">admin_desa</code>{' '}
              beserta wilayah desanya.
            </li>
          </ol>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-[#047857]" />
            3. Push ke GitHub
          </h2>
          <pre className="bg-slate-900 text-slate-100 text-xs font-mono-tabular rounded-xl p-4 overflow-x-auto leading-relaxed">
{`git init
git add .
git commit -m "Initial release Sistem Informasi & Pemberkasan Nikah KUA Batealit"
git branch -M main
git remote add origin https://github.com/USERNAME/kua-batealit.git
git push -u origin main`}
          </pre>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CloudUpload className="w-5 h-5 text-[#047857]" />
            4. Import &amp; Setting Environment Variables di Vercel
          </h2>
          <ol className="list-decimal pl-5 text-sm text-slate-700 space-y-2 leading-relaxed">
            <li>
              Login ke <strong>Vercel</strong> → klik <strong>Add New Project</strong> →
              pilih repositori GitHub <code className="font-mono-tabular bg-slate-100 px-1.5 py-0.5 rounded">kua-batealit</code>.
            </li>
            <li>
              Framework preset otomatis terdeteksi sebagai <strong>Vite</strong>. File{' '}
              <code className="font-mono-tabular bg-slate-100 px-1.5 py-0.5 rounded">vercel.json</code>{' '}
              sudah disertakan untuk rewrite SPA <code className="font-mono-tabular bg-slate-100 px-1.5 py-0.5 rounded">/(.*) → /index.html</code>.
            </li>
            <li>
              Tambahkan Environment Variables sesuai <code className="font-mono-tabular bg-slate-100 px-1.5 py-0.5 rounded">.env.example</code>:
              <ul className="list-disc pl-5 mt-1.5 font-mono-tabular text-xs space-y-1">
                <li>VITE_FIREBASE_API_KEY</li>
                <li>VITE_FIREBASE_AUTH_DOMAIN</li>
                <li>VITE_FIREBASE_PROJECT_ID</li>
                <li>VITE_FIREBASE_STORAGE_BUCKET</li>
                <li>VITE_FIREBASE_MESSAGING_SENDER_ID</li>
                <li>VITE_FIREBASE_APP_ID</li>
                <li>VITE_FIREBASE_DATABASE_ID</li>
              </ul>
            </li>
            <li>
              Klik <strong>Deploy</strong> dan pastikan domain hasil deploy ditambahkan di
              Firebase Authentication Authorized Domains.
            </li>
          </ol>
        </section>
      </div>
    </div>
  );
}
