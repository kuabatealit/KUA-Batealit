import React, { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck, RefreshCw, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types/kua';
import { LoginPage } from '../pages/LoginPage';

export function AuthGuard({
  children,
  requireVerified = true,
}: {
  children: ReactNode;
  requireVerified?: boolean;
}) {
  const {
    firebaseUser,
    authLoading,
    isVerified,
    resendVerificationEmail,
    refreshAuthUser,
  } = useAuth();
  const [resent, setResent] = React.useState(false);

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3" />
          <div className="h-4 bg-slate-100 rounded w-2/3" />
          <div className="h-10 bg-slate-100 rounded w-40" />
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return <LoginPage embedded />;
  }

  if (requireVerified && !isVerified) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
            <MailCheck className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 mb-2">
            Verifikasi Email Diperlukan
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            Demi keamanan data kependudukan (NIK dan berkas nikah), silakan klik tautan
            verifikasi yang telah dikirim ke{' '}
            <span className="font-semibold text-slate-900">{firebaseUser.email}</span>{' '}
            terlebih dahulu sebelum mengisi formulir atau menyimpan data.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={async () => {
                await refreshAuthUser();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Saya Sudah Verifikasi
            </button>
            <button
              type="button"
              onClick={async () => {
                await resendVerificationEmail();
                setResent(true);
              }}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              {resent ? 'Tautan Terkirim Ulang' : 'Kirim Ulang Email Verifikasi'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function RoleRoute({
  role,
  children,
}: {
  role: UserRole | UserRole[];
  children: ReactNode;
}) {
  const { profile, authLoading } = useAuth();
  const allowed = Array.isArray(role) ? role : [role];

  return (
    <AuthGuard>
      {authLoading ? null : profile && allowed.includes(profile.role) && profile.aktif ? (
        children
      ) : (
        <div className="max-w-xl mx-auto px-4 py-14">
          <div className="bg-white border border-slate-200 rounded-xl p-8">
            <div className="w-11 h-11 rounded-lg bg-red-50 text-red-700 flex items-center justify-center mb-4">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-semibold text-slate-900 mb-2">
              Akses Terbatas Khusus Petugas
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Halaman ini hanya dapat diakses oleh akun dengan hak akses{' '}
              <span className="font-semibold text-slate-900">
                {allowed.map((r) => (r === 'admin_kua' ? 'Admin KUA' : 'Admin Desa')).join(' / ')}
              </span>
              . Hubungi Admin KUA Kecamatan Batealit untuk penetapan peran akun desa Anda.
            </p>
            <Link
              to="/"
              className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors"
            >
              Kembali ke Dasbor Kalender
            </Link>
          </div>
        </div>
      )}
    </AuthGuard>
  );
}
