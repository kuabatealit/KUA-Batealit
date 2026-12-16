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
import { FUNGSI_KUA_LIST, SALURAN_PENGADUAN_KUA } from '../data/standarPelayananKua';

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
    <div className="min-h-screen flex flex-col bg-[#F7F9F8] text-slate-900">
      {/* Kemenag Accessibility Skip Link */}
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#F0C001] focus:text-[#00330B] focus:font-bold focus:rounded-lg focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>

      {/* Clean White & Kemenag Green Navbar matching kemenag.go.id */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.04)] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Official Kemenag Brand Lockup */}
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#006316] whitespace-nowrap shrink-0"
          >
            <img
              src="/assets/aistudio/Kementerian_Agama_new_logo_f9b3eec1.png"
              alt="Logo Kementerian Agama Republik Indonesia"
              className="w-9 h-9 object-contain shrink-0"
            />
            <span className="font-bold text-slate-900">
              KUA <span className="text-[#006316]">Batealit</span>
            </span>
          </Link>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13.5px] font-medium"
          >
            {navItems.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`h-16 inline-flex items-center transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-[#006316] border-[#006316] font-semibold'
                      : 'text-slate-600 border-transparent hover:text-[#006316] hover:border-[#006316]/40'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Primary Account / Login Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            {firebaseUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  aria-expanded={accountMenuOpen}
                  aria-label="Menu akun pengguna"
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-800 bg-[#F0F5F1] hover:bg-[#E2EDE4] border border-[#CBE0D0] rounded-lg transition-colors whitespace-nowrap shrink-0 max-w-[190px]"
                >
                  <UserCheck className="w-4 h-4 text-[#006316] shrink-0" />
                  <span className="truncate">
                    {profile?.nama || firebaseUser.displayName || 'Akun Saya'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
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
                      <p className="text-xs font-medium text-[#006316] mt-1">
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
                className="px-4 py-2 text-sm font-semibold text-white bg-[#006316] hover:bg-[#004D11] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Masuk
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-md">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive(item.to)
                    ? 'bg-[#F0F5F1] text-[#006316] font-semibold'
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
      <main id="konten-utama" className="flex-1">
        {children}
      </main>

      {/* Kemenag RI Dark Emerald 4-Column Institutional Footer */}
      <footer className="bg-[#004510] text-emerald-50 border-t-4 border-[#F0C001] mt-14 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Column 1: Identity & Address */}
          <div className="lg:col-span-4 space-y-3.5">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/Kementerian_Agama_new_logo_f9b3eec1.png"
                alt="Logo Kementerian Agama Republik Indonesia"
                className="w-11 h-11 object-contain shrink-0"
              />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F0C001]">
                  Kementerian Agama Republik Indonesia
                </p>
                <p className="text-lg font-bold text-white">Kantor Urusan Agama Batealit</p>
              </div>
            </div>
            <p className="text-xs text-emerald-100/85 leading-relaxed">
              Kabupaten Jepara, Provinsi Jawa Tengah · Melayani 11 Desa: Bantrung, Batealit, Bawu,
              Bringin, Geneng, Mindahan, Mindahan Kidul, Ngasem, Pekalongan, Raguklampitan, dan
              Somosari.
            </p>
            <p className="text-xs text-emerald-100/85">
              Jam Operasional Layanan: Senin–Jumat, 07.30–16.00 WIB
            </p>
          </div>

          {/* Column 2: Layanan Utama */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F0C001]">
              Layanan Publik
            </h3>
            <ul className="space-y-2 text-xs text-emerald-100/90">
              <li>
                <Link to="/" className="hover:text-[#F0C001] transition-colors">
                  Beranda &amp; Jadwal Akad Nikah
                </Link>
              </li>
              <li>
                <Link to="/standar-pelayanan" className="hover:text-[#F0C001] transition-colors">
                  Standar Pelayanan KUA (888/2026)
                </Link>
              </li>
              <li>
                <Link to="/daftar-nikah" className="hover:text-[#F0C001] transition-colors">
                  Daftar Nikah &amp; Berkas F4
                </Link>
              </li>
              <li>
                <Link to="/rekomendasi-nikah" className="hover:text-[#F0C001] transition-colors">
                  Rekomendasi Nikah (Model N10)
                </Link>
              </li>
              <li>
                <Link to="/kalkulator" className="hover:text-[#F0C001] transition-colors">
                  Kalkulator Hukum Nikah
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Bidang Layanan KUA (Mirroring kemenag.go.id Bimas directory) */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F0C001]">
              Fungsi Layanan KUA
            </h3>
            <ul className="space-y-2 text-xs text-emerald-100/90">
              {FUNGSI_KUA_LIST.map((f) => (
                <li key={f.code}>
                  <Link
                    to={`/standar-pelayanan?fungsi=${f.code}`}
                    className="hover:text-[#F0C001] transition-colors"
                  >
                    {f.nama}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Kanal Resmi & Pengaduan */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F0C001]">
              Kanal Resmi &amp; Pengaduan
            </h3>
            <div className="space-y-2.5 text-xs text-emerald-100/90">
              <p className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#F0C001] shrink-0" />
                <a
                  href={SALURAN_PENGADUAN_KUA.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F0C001] font-mono-tabular"
                >
                  WA Ditjen Bimas: {SALURAN_PENGADUAN_KUA.whatsappCenter}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#F0C001] shrink-0" />
                <a
                  href={`mailto:${SALURAN_PENGADUAN_KUA.email}`}
                  className="hover:text-[#F0C001]"
                >
                  {SALURAN_PENGADUAN_KUA.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-[#F0C001] shrink-0" />
                <a
                  href={SALURAN_PENGADUAN_KUA.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F0C001]"
                >
                  bimasislam.kemenag.go.id
                </a>
              </p>
              <p className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-[#F0C001] shrink-0" />
                <a
                  href={SALURAN_PENGADUAN_KUA.lapor}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F0C001]"
                >
                  SP4N-LAPOR! Kementerian Agama RI
                </a>
              </p>
              <p className="pt-1 text-[11px] text-emerald-200/75">
                <Link to="/panduan-deploy" className="hover:text-[#F0C001] underline">
                  Panduan Teknis Firebase &amp; Deployment
                </Link>
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#00330B] border-t border-emerald-900/80 py-3.5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-emerald-100/80">
            <p>© {new Date().getFullYear()} Kantor Urusan Agama Batealit · Kementerian Agama Republik Indonesia</p>
            <p>Pelayanan Publik Digital Terpadu Berstandar Kepdirjen Bimas Islam No. 888 Tahun 2026</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
