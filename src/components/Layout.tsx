import React, { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarDays,
  ChevronDown,
  FileText,
  LogOut,
  Menu,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavItem {
  to: string;
  label: string;
}

const ROLE_LABELS: Record<string, string> = {
  umum: 'Masyarakat Umum',
  admin_desa: 'Admin Desa',
  admin_kua: 'Admin KUA',
};

export function Layout({ children }: { children: ReactNode }) {
  const { firebaseUser, profile, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const navItems: NavItem[] = [
    { to: '/', label: 'Dasbor' },
    { to: '/kalkulator', label: 'Kalkulator' },
    { to: '/daftar-nikah', label: 'Daftar Nikah' },
    { to: '/rekomendasi-nikah', label: 'Rekomendasi Nikah' },
  ];

  if (firebaseUser) {
    navItems.push({ to: '/riwayat', label: 'Riwayat' });
  }
  if (profile?.role === 'admin_desa') {
    navItems.push({ to: '/profil-desa', label: 'Profil Desa' });
  }
  if (profile?.role === 'admin_kua') {
    navItems.push({ to: '/admin/jadwal', label: 'Admin KUA' });
  }

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/admin/jadwal') return location.pathname.startsWith('/admin');
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <img
              src="/assets/aistudio/Kementerian_Agama_new_logo_f9b3eec1.png"
              alt="Logo Kementerian Agama Republik Indonesia"
              className="w-9 h-9 object-contain shrink-0"
            />
            <span className="font-display text-slate-900">KUA Batealit</span>
          </Link>

          {/* Zone 2: Concise single-line text nav links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-[#047857] border-[#047857] font-semibold'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            {firebaseUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  aria-expanded={accountMenuOpen}
                  aria-label="Menu akun pengguna"
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 max-w-[200px]"
                >
                  <UserCheck className="w-4 h-4 text-[#047857] shrink-0" />
                  <span className="truncate">
                    {profile?.nama || firebaseUser.displayName || 'Akun Saya'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {profile?.nama || firebaseUser.displayName || 'Pengguna'}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {firebaseUser.email}
                      </p>
                      <p className="text-xs font-medium text-[#047857] mt-1">
                        {ROLE_LABELS[profile?.role || 'umum']}
                        {profile?.role === 'admin_desa' && profile.namaDesa
                          ? ` · Desa ${profile.namaDesa}`
                          : ''}
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/riwayat"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <FileText className="w-4 h-4 text-slate-400" />
                        Riwayat Pendaftaran
                      </Link>
                      {profile?.role === 'admin_desa' && (
                        <Link
                          to="/profil-desa"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <Building2 className="w-4 h-4 text-slate-400" />
                          Profil Desa &amp; Petinggi
                        </Link>
                      )}
                      {profile?.role === 'admin_kua' && (
                        <>
                          <Link
                            to="/admin/jadwal"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                          >
                            <CalendarDays className="w-4 h-4 text-slate-400" />
                            Input Jadwal Manual
                          </Link>
                          <Link
                            to="/admin/pendaftaran"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                          >
                            <ShieldCheck className="w-4 h-4 text-slate-400" />
                            Verifikasi &amp; Arsip KUA
                          </Link>
                          <Link
                            to="/admin/desa"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                          >
                            <Building2 className="w-4 h-4 text-slate-400" />
                            Kelola Akun Admin Desa
                          </Link>
                          <Link
                            to="/admin/profil"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                          >
                            <UserCheck className="w-4 h-4 text-slate-400" />
                            Profil KUA &amp; Petinggi
                          </Link>
                        </>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-700 hover:bg-red-50 text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Keluar Akun
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/masuk"
                className="px-4 py-2 text-sm font-medium text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Masuk
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileOpen}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive(item.to)
                    ? 'bg-emerald-50 text-[#047857] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </Link>
            ))}
            {profile?.role === 'admin_kua' && (
              <div className="pt-2 mt-2 border-t border-slate-100 space-y-1">
                <Link
                  to="/admin/pendaftaran"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
                >
                  Verifikasi &amp; Arsip Pendaftaran
                </Link>
                <Link
                  to="/admin/desa"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
                >
                  Kelola Akun Admin Desa
                </Link>
                <Link
                  to="/admin/profil"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
                >
                  Profil KUA &amp; Petinggi 11 Desa
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Quiet Official Institutional Footer */}
      <footer className="bg-white border-t border-slate-200 mt-16 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-start gap-3">
            <img
              src="/assets/aistudio/Kementerian_Agama_new_logo_f9b3eec1.png"
              alt="Logo Kementerian Agama Republik Indonesia"
              className="w-9 h-9 object-contain shrink-0 mt-0.5"
            />
            <div>
              <p className="font-semibold text-slate-800">
                Kantor Urusan Agama Batealit
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Kabupaten Jepara, Provinsi Jawa Tengah · Melayani 11 Desa (Bantrung, Batealit, Bawu, Bringin, Geneng, Mindahan, Mindahan Kidul, Ngasem, Pekalongan, Raguklampitan, Somosari)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-5 text-xs shrink-0">
            <Link to="/kalkulator" className="hover:text-[#047857] transition-colors">
              Kalkulator Hukum Nikah
            </Link>
            <Link to="/panduan-deploy" className="hover:text-[#047857] transition-colors">
              Panduan Firebase &amp; Vercel
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
