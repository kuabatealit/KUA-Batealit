import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Copy, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toTitleCase } from '../utils/formatters';

type AuthViewMode = 'login' | 'register' | 'forgot';

export function LoginPage({ embedded = false }: { embedded?: boolean }) {
  const { loginWithGoogle, loginWithEmail, registerWithEmail, sendPasswordReset } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthViewMode>('login');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [unauthorizedHost, setUnauthorizedHost] = useState('');
  const [copiedHost, setCopiedHost] = useState(false);
  const [infoMsg, setInfoMsg] = useState('');

  const clearAlerts = () => {
    setErrorMsg('');
    setUnauthorizedHost('');
    setCopiedHost(false);
    setInfoMsg('');
  };

  const handleCopyHost = async () => {
    if (!unauthorizedHost) return;
    try {
      await navigator.clipboard.writeText(unauthorizedHost);
      setCopiedHost(true);
      setTimeout(() => setCopiedHost(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted iframe
    }
  };

  const handleGoogle = async () => {
    clearAlerts();
    setLoading(true);
    try {
      await loginWithGoogle();
      if (!embedded) navigate('/daftar-nikah');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('Jendela masuk Google ditutup sebelum proses selesai.');
      } else if (code === 'auth/unauthorized-domain') {
        const currentHost =
          typeof window !== 'undefined' ? window.location.hostname : '';
        setUnauthorizedHost(currentHost);
        setErrorMsg(
          'Domain ini belum terdaftar di Firebase Console (Authentication → Settings → Authorized domains) pada proyek kua-batealit-web. Tambahkan domain di bawah ini agar Login Google aktif, atau langsung masuk menggunakan Email & Kata Sandi.',
        );
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : 'Gagal masuk dengan akun Google.',
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    setLoading(true);
    try {
      if (mode === 'forgot') {
        await sendPasswordReset(email);
        setInfoMsg(
          'Tautan atur ulang kata sandi telah dikirim ke email Anda. Silakan periksa kotak masuk atau folder spam.',
        );
      } else if (mode === 'register') {
        if (nama.trim().length < 2) {
          setErrorMsg('Mohon masukkan nama lengkap minimal 2 karakter.');
          setLoading(false);
          return;
        }
        const res = await registerWithEmail(nama, email, password);
        if (res.needsVerification) {
          setInfoMsg(
            'Akun berhasil dibuat. Silakan cek kotak masuk email Anda untuk verifikasi sebelum masuk.',
          );
          setMode('login');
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
          'Metode Email/Password belum diaktifkan di Firebase Console > Authentication > Sign-in method.',
        );
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setErrorMsg('Alamat email atau kata sandi tidak sesuai.');
      } else if (code === 'auth/email-already-in-use') {
        setErrorMsg('Email tersebut sudah terdaftar. Silakan masuk menggunakan akun Anda.');
      } else if (code === 'auth/weak-password') {
        setErrorMsg('Kata sandi terlalu lemah. Gunakan minimal 6 karakter.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Proses autentikasi gagal.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="w-full max-w-5xl bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm">
        {/* Left Brand Visual Panel (SIMKAH Gen 4 Inspired Institutional Split) */}
        <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-[580px] bg-[#065F46] text-white flex flex-col justify-between overflow-hidden">
          <img
            src="/assets/aistudio/IMG_20250722_072952_08acce3c.jpg"
            alt="Gedung Kantor Urusan Agama Batealit Jepara"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#022c22]/95 via-[#065f46]/70 to-[#064e3b]/80"
          />

          <div className="relative z-10 p-7 sm:p-9 flex items-center gap-3.5">
            <img
              src="/assets/aistudio/Kementerian_Agama_new_logo_f9b3eec1.png"
              alt="Logo Kementerian Agama Republik Indonesia"
              className="w-11 h-11 object-contain shrink-0 drop-shadow-sm"
            />
            <div>
              <p className="text-xs font-medium text-emerald-100">
                Kementerian Agama Republik Indonesia
              </p>
              <p className="text-sm font-bold tracking-tight text-white">
                Kantor Urusan Agama Batealit
              </p>
            </div>
          </div>

          <div className="relative z-10 p-7 sm:p-9 space-y-2.5">
            <p className="text-xs font-medium text-amber-300">
              Kabupaten Jepara · Provinsi Jawa Tengah
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight text-white text-balance">
              Sistem Informasi &amp; Pemberkasan Nikah KUA Batealit
            </h1>
            <p className="text-sm text-emerald-100/95 leading-relaxed max-w-md">
              Layanan pendaftaran nikah terpadu, penjadwalan akad, dan penerbitan 9 berkas
              administrasi F4 untuk 11 desa di wilayah Batealit.
            </p>
          </div>
        </div>

        {/* Right Unified Single Authentication Panel (SIMKAH Gen 4 Style) */}
        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between bg-white">
          <div className="w-full max-w-md mx-auto space-y-6">
            <div className="text-center space-y-2">
              <img
                src="/assets/aistudio/Kementerian_Agama_new_logo_f9b3eec1.png"
                alt="Logo Kementerian Agama"
                className="w-12 h-12 object-contain mx-auto"
              />
              <h2 className="text-2xl font-bold text-slate-900">
                {mode === 'login'
                  ? 'Masuk'
                  : mode === 'register'
                    ? 'Daftar Akun'
                    : 'Atur Ulang Kata Sandi'}
              </h2>
              <p className="text-sm text-slate-500">
                {mode === 'login'
                  ? 'Silakan masuk menggunakan akun Anda untuk melanjutkan.'
                  : mode === 'register'
                    ? 'Lengkapi data di bawah ini untuk membuat akun baru.'
                    : 'Masukkan alamat email terdaftar untuk menerima tautan reset sandi.'}
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed space-y-2.5"
              >
                <p>{errorMsg}</p>
                {unauthorizedHost && (
                  <div className="flex items-center justify-between gap-2 bg-white border border-red-200 rounded-lg px-2.5 py-1.5">
                    <code className="text-[11px] font-mono text-slate-800 truncate">
                      {unauthorizedHost}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyHost}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#047857] hover:bg-emerald-50 rounded shrink-0"
                    >
                      {copiedHost ? (
                        <>
                          <Check className="w-3 h-3" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Salin Domain
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {infoMsg && (
              <div
                role="status"
                className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 leading-relaxed"
              >
                {infoMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-nama"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="auth-nama"
                      type="text"
                      required
                      value={nama}
                      onChange={(e) => setNama(toTitleCase(e.target.value, true))}
                      placeholder="Masukkan nama lengkap"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Masukkan alamat email"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
                  />
                </div>
              </div>

              {mode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Kata Sandi
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          clearAlerts();
                          setMode('forgot');
                        }}
                        className="text-xs font-medium text-[#047857] hover:underline"
                      >
                        Lupa kata sandi?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={
                        mode === 'register' ? 'new-password' : 'current-password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="w-full pl-10 pr-10 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
                      }
                      className="absolute right-3 top-2.5 p-0.5 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-xl transition-colors disabled:opacity-60"
              >
                {loading
                  ? 'Memproses...'
                  : mode === 'login'
                    ? 'Masuk'
                    : mode === 'register'
                      ? 'Daftar'
                      : 'Kirim Tautan Reset'}
              </button>
            </form>

            {mode !== 'forgot' && (
              <>
                <div className="relative flex items-center">
                  <div className="flex-1 border-t border-slate-200" />
                  <span className="px-3 text-xs text-slate-400">atau</span>
                  <div className="flex-1 border-t border-slate-200" />
                </div>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleGoogle}
                  className="w-full inline-flex items-center justify-center gap-3 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors disabled:opacity-60"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
                  Lanjutkan dengan Akun Google
                </button>
              </>
            )}

            <p className="text-xs text-center text-slate-600">
              {mode === 'login' ? (
                <>
                  Belum punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      clearAlerts();
                      setMode('register');
                    }}
                    className="font-semibold text-[#047857] hover:underline"
                  >
                    Daftar sekarang
                  </button>
                </>
              ) : (
                <>
                  Sudah memiliki akun?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      clearAlerts();
                      setMode('login');
                    }}
                    className="font-semibold text-[#047857] hover:underline"
                  >
                    Masuk di sini
                  </button>
                </>
              )}
            </p>
          </div>

          <p className="text-[11px] text-center text-slate-400 mt-8 pt-4 border-t border-slate-100">
            Kantor Urusan Agama Batealit · Kabupaten Jepara
          </p>
        </div>
      </div>
    </div>
  );
}
