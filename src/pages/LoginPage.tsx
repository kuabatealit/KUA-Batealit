import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, KeyRound, Lock, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toTitleCase } from '../utils/formatters';

export function LoginPage({ embedded = false }: { embedded?: boolean }) {
  const { loginWithGoogle, loginWithEmail, registerWithEmail } = useAuth();
  const navigate = useNavigate();

  const [portalMode, setPortalMode] = useState<'umum' | 'petugas'>('umum');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleGoogle = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);
    try {
      await loginWithGoogle();
      if (!embedded) navigate('/daftar-nikah');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('Jendela login Google ditutup sebelum selesai.');
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : 'Gagal masuk dengan akun Google.',
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);
    try {
      if (authMode === 'register' && portalMode === 'umum') {
        if (nama.trim().length < 2) {
          setErrorMsg('Mohon masukkan nama lengkap minimal 2 karakter.');
          setLoading(false);
          return;
        }
        const res = await registerWithEmail(nama, email, password);
        if (res.needsVerification) {
          setInfoMsg(
            'Akun berhasil dibuat! Silakan cek kotak masuk email Anda untuk memverifikasi alamat email sebelum mengisi formulir nikah.',
          );
        } else if (!embedded) {
          navigate('/daftar-nikah');
        }
      } else {
        await loginWithEmail(email, password);
        if (!embedded) navigate('/daftar-nikah');
      }
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setErrorMsg(
          'Provider Email/Password belum diaktifkan di Firebase Console. Gunakan tombol Masuk dengan Google di atas, atau aktifkan Email/Password di Firebase Console > Authentication > Sign-in method.',
        );
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setErrorMsg('Email atau kata sandi tidak sesuai.');
      } else if (code === 'auth/email-already-in-use') {
        setErrorMsg('Email tersebut sudah terdaftar. Silakan beralih ke tab Masuk.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Autentikasi gagal.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Informational Panel */}
        <div className="md:col-span-5 bg-[#047857] text-white p-7 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/Kementerian_Agama_new_logo_f9b3eec1.png"
                alt="Logo Kementerian Agama Republik Indonesia"
                className="w-10 h-10 object-contain shrink-0"
              />
              <p className="text-xs font-semibold text-amber-300">
                Akses Terlindungi · KUA Batealit
              </p>
            </div>
            <h1 className="text-2xl font-bold mt-3 leading-snug">
              {embedded
                ? 'Masuk untuk Mengakses Form Pendaftaran Nikah'
                : 'Portal Masuk Layanan Nikah Digital'}
            </h1>
            <p className="text-sm text-emerald-100 mt-3 leading-relaxed">
              Demi menjaga kerahasiaan NIK, data orang tua, dan arsip berkas kependudukan,
              pengisian formulir nikah hanya dapat diakses oleh pengguna yang telah masuk.
            </p>
          </div>

          <div className="mt-8 space-y-3 text-xs text-emerald-100 border-t border-emerald-600/60 pt-5">
            <div className="flex items-start gap-2.5">
              <UserPlus className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <p>
                <strong className="text-white">Masyarakat Umum:</strong> Daftar/masuk
                mandiri untuk mengisi form, unduh 9 berkas F4 (PDF &amp; Word), dan melihat
                riwayat sendiri.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Building2 className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <p>
                <strong className="text-white">Admin Desa (11 Desa):</strong> Mengatur kop
                desa &amp; Petinggi serta mengelola arsip warga desa masing-masing.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <p>
                <strong className="text-white">Admin KUA:</strong> Input jadwal loket
                manual, verifikasi seluruh pendaftaran, dan penetapan role Admin Desa.
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-7 sm:p-8 space-y-6">
          {/* Role Pathway Toggle */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setPortalMode('umum');
                setErrorMsg('');
              }}
              className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                portalMode === 'umum'
                  ? 'bg-white text-[#047857] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Masyarakat Umum
            </button>
            <button
              type="button"
              onClick={() => {
                setPortalMode('petugas');
                setAuthMode('login');
                setErrorMsg('');
              }}
              className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                portalMode === 'petugas'
                  ? 'bg-white text-[#047857] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Admin Desa / Admin KUA
            </button>
          </div>

          {/* Primary Google Sign-In */}
          <div className="space-y-3">
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogle}
              className="w-full inline-flex items-center justify-center gap-3 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors disabled:opacity-60"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"
                />
              </svg>
              {portalMode === 'umum'
                ? 'Lanjutkan dengan Akun Google (Cepat & Terverifikasi)'
                : 'Masuk dengan Akun Google Petugas'}
            </button>
          </div>

          <div className="relative flex items-center">
            <div className="flex-1 border-t border-slate-200" />
            <span className="px-3 text-xs text-slate-400">atau gunakan email &amp; sandi</span>
            <div className="flex-1 border-t border-slate-200" />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed"
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 leading-relaxed"
            >
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmitEmail} className="space-y-4">
            {portalMode === 'umum' && authMode === 'register' && (
              <div>
                <label
                  htmlFor="auth-nama"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Nama Lengkap
                </label>
                <input
                  id="auth-nama"
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(toTitleCase(e.target.value, true))}
                  placeholder="Contoh: Ahmad Fauzi"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    portalMode === 'petugas'
                      ? 'kuabatealitjpr@gmail.com atau akun desa'
                      : 'nama@email.com'
                  }
                  className="w-full pl-9 pr-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-9 pr-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors disabled:opacity-60"
            >
              <KeyRound className="w-4 h-4" />
              {loading
                ? 'Memproses...'
                : authMode === 'register' && portalMode === 'umum'
                  ? 'Daftar Akun Masyarakat Umum'
                  : portalMode === 'petugas'
                    ? 'Masuk Sebagai Petugas'
                    : 'Masuk dengan Email'}
            </button>
          </form>

          {portalMode === 'umum' && (
            <p className="text-xs text-center text-slate-600">
              {authMode === 'login' ? 'Belum punya akun? ' : 'Sudah memiliki akun? '}
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setErrorMsg('');
                }}
                className="font-semibold text-[#047857] hover:underline"
              >
                {authMode === 'login' ? 'Daftar akun baru di sini' : 'Masuk sekarang'}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
