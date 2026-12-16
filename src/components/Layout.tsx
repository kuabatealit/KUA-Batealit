import React, { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarDays,
  ChevronDown,
  ExternalLink,
  FileText,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SALURAN_PENGADUAN_KUA } from '../data/standarPelayananKua';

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
    { to: '/', label: 'Beranda' },
    { to: '/standar-pelayanan', label: 'Standar Pelayanan' },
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
    <div className="min-h-screen flex flex-col bg-[#F4F7F5] text-slate-900">
      {/* Kemenag-style Accessibility Skip Link */}
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#EAB308] focus:text-[#023E23] focus:font-semibold focus:rounded-lg focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>

      {/* Non-sticky Institutional Kemenag Top Ribbon (Desktop & Tablet) */}
      <div className="hidden sm:block bg-[#023E23] text-emerald-100/90 text-xs border-b border-[#045633] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4">
          <p className="truncate">
            Kementerian Agama Republik Indonesia · Kantor Kementerian Agama Kabupaten Jepara
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <Link
              to="/standar-pelayanan"
              className="hover:text-[#F3D27A] transition-colors whitespace-nowrap"
            >
              Kepdirjen Bimas Islam No. 888 Tahun 2026
            </Link>
            <span aria-hidden="true" className="text-emerald-700">
              |
            </span>
            <span className="font-mono-tabular text-[#F3D27A] whitespace-nowrap">
              Senin–Jumat 07.30–16.00 WIB
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky Kemenag Portal Header (Emerald Green + Gold Border, Compact 64px) */}
      <header className="sticky top-0 z-40 bg-[#006838] text-white border-b-2 border-[#C9972C] shadow-sm no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
          {/* Zone 1: Clean Single-line Institutional Brand Lockup */}
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            <img
              src="/assets/aistudio/Kementerian_Agama_new_logo_f9b3eec1.png"
              alt="Logo Kementerian Agama Republik Indonesia"
              className="w-9 h-9 object-contain shrink-0"
            />
            <span className="font-display text-white">KUA Batealit</span>
          </Link>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] font-medium"
          >
            {navItems.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-[#F3D27A] border-[#F3D27A] font-semibold'
                      : 'text-emerald-50/90 border-transparent hover:text-white hover:border-emerald-200/60'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Primary Account / Login Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            {firebaseUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  aria-expanded={accountMenuOpen}
                  aria-label="Menu akun pengguna"
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-[#023E23]/80 hover:bg-[#023E23] border border-emerald-400/30 rounded-lg transition-colors whitespace-nowrap shrink-0 max-w-[190px]"
                >
                  <UserCheck className="w-4 h-4 text-[#F3D27A] shrink-0" />
                  <span className="truncate">
                    {profile?.nama || firebaseUser.displayName || 'Akun Saya'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white text-slate-900 border border-slate-200 rounded-xl shadow-xl py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {profile?.nama || firebaseUser.displayName || 'Pengguna'}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {firebaseUser.email}
                      </p>
                      <p className="text-xs font-medium text-[#006838] mt-1">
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
                className="px-4 py-2 text-sm font-semibold text-[#023E23] bg-[#EAB308] hover:bg-[#FACC15] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Masuk
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2 rounded-lg text-white hover:bg-[#023E23]/60"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-emerald-700 bg-[#023E23] px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive(item.to)
                    ? 'bg-[#006838] text-[#F3D27A] font-semibold'
                    : 'text-emerald-50 hover:bg-[#006838]/60'
                }`}
              >
                {item.label}
              </Link>
            ))}
            {profile?.role === 'admin_kua' && (
              <div className="pt-2 mt-2 border-t border-emerald-800 space-y-1">
                <Link
                  to="/admin/pendaftaran"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm text-emerald-100 hover:bg-[#006838]/60"
                >
                  Verifikasi &amp; Arsip Pendaftaran
                </Link>
                <Link
                  to="/admin/desa"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm text-emerald-100 hover:bg-[#006838]/60"
                >
                  Kelola Akun Admin Desa
                </Link>
                <Link
                  to="/admin/profil"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm text-emerald-100 hover:bg-[#006838]/60"
                >
                  Profil KUA &amp; Petinggi 11 Desa
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="konten-utama" className="flex-1">
        {children}
      </main>

      {/* Kemenag RI Institutional Multi-Column Dark Emerald Footer */}
      <footer className="bg-[#023E23] text-emerald-50 border-t-4 border-[#C9972C] mt-14 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/Kementerian_Agama_new_logo_f9b3eec1.png"
                alt="Logo Kementerian Agama Republik Indonesia"
                className="w-11 h-11 object-contain shrink-0"
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#F3D27A]">
                  Kementerian Agama Republik Indonesia
                </p>
                <p className="text-lg font-display font-bold text-white">
                  Kantor Urusan Agama Batealit
                </p>
              </div>
            </div>
            <p className="text-xs text-emerald-100/85 leading-relaxed">
              Kabupaten Jepara, Provinsi Jawa Tengah · Melayani 11 Desa: Bantrung, Batealit, Bawu,
              Bringin, Geneng, Mindahan, Mindahan Kidul, Ngasem, Pekalongan, Raguklampitan, dan
              Somosari.
            </p>
            <p className="text-[11px] text-emerald-200/80">
              Mengacu pada Kepdirjen Bimas Islam Nomor 888 Tahun 2026 tentang Standar Pelayanan
              Kantor Urusan Agama.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F3D27A] font-sans">
              Layanan Publik Digital
            </h3>
            <ul className="space-y-1.5 text-xs text-emerald-100/90">
              <li>
                <Link to="/" className="hover:text-[#F3D27A] transition-colors">
                  Beranda &amp; Kalender Jadwal Nikah
                </Link>
              </li>
              <li>
                <Link to="/standar-pelayanan" className="hover:text-[#F3D27A] transition-colors">
                  Standar Pelayanan KUA (888/2026)
                </Link>
              </li>
              <li>
                <Link to="/daftar-nikah" className="hover:text-[#F3D27A] transition-colors">
                  Daftar Nikah &amp; Berkas F4
                </Link>
              </li>
              <li>
                <Link to="/rekomendasi-nikah" className="hover:text-[#F3D27A] transition-colors">
                  Rekomendasi Nikah (Model N10)
                </Link>
              </li>
              <li>
                <Link to="/kalkulator" className="hover:text-[#F3D27A] transition-colors">
                  Kalkulator Hukum Nikah
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F3D27A] font-sans">
              Pengaduan &amp; Kanal Resmi Kemenag
            </h3>
            <div className="space-y-2 text-xs text-emerald-100/90">
              <p className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#F3D27A] shrink-0" />
                <a
                  href={SALURAN_PENGADUAN_KUA.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F3D27A] font-mono-tabular"
                >
                  WA Ditjen Bimas Islam: {SALURAN_PENGADUAN_KUA.whatsappCenter}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#F3D27A] shrink-0" />
                <a
                  href={`mailto:${SALURAN_PENGADUAN_KUA.email}`}
                  className="hover:text-[#F3D27A]"
                >
                  {SALURAN_PENGADUAN_KUA.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-[#F3D27A] shrink-0" />
                <a
                  href={SALURAN_PENGADUAN_KUA.lapor}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F3D27A]"
                >
                  SP4N-LAPOR! Kementerian Agama RI
                </a>
              </p>
              <p className="pt-1 text-[11px] text-emerald-200/75">
                <Link to="/panduan-deploy" className="hover:text-[#F3D27A] underline">
                  Panduan Teknis Firebase &amp; Deployment
                </Link>
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#012E1A] border-t border-emerald-900/80 py-3">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-emerald-200/75">
            <p>© {new Date().getFullYear()} Kantor Urusan Agama Batealit · Kementerian Agama RI</p>
            <p>Pelayanan Transparan, Cepat, dan Sesuai Standar Pelayanan KUA</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
