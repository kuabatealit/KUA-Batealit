import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  BookOpenCheck,
  Building2,
  Calculator,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  Download,
  ExternalLink,
  FileSignature,
  FileText,
  Globe,
  HandCoins,
  HeartHandshake,
  List,
  MapPin,
  Scale,
  Search,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DESA_BATEALIT } from '../data/wilayah';
import {
  filterStandarPelayanan,
  FUNGSI_KUA_LIST,
  REGULASI_SP_KUA,
  STANDAR_PELAYANAN_KUA,
  type FungsiKuaCode,
  type StandarPelayananItem,
} from '../data/standarPelayananKua';
import { getCalendarDetailForIsoDate } from '../utils/calendars';
import {
  formatHariTanggalIndonesia,
  NAMA_BULAN_ID,
  toIsoDateLocal,
} from '../utils/formatters';
import type { JadwalPublik } from '../types/kua';

const KUA_BANNER_SRC = '/assets/aistudio/IMG_20250722_072952_08acce3c.jpg';

const HARI_SINGKAT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

type ViewMode = 'bulanan' | 'mingguan' | 'harian';

function sortSchedulesByTime(list: JadwalPublik[]): JadwalPublik[] {
  return [...list].sort((a, b) => {
    if (a.tanggalAkad !== b.tanggalAkad) {
      return a.tanggalAkad.localeCompare(b.tanggalAkad);
    }
    return a.jamAkad.localeCompare(b.jamAkad);
  });
}

const PORTAL_SERVICES = [
  {
    num: '01',
    title: 'Daftar Nikah & Berkas F4',
    desc: 'Pengisian data terpadu sekali ketik untuk menghasilkan paket berkas N1–N6, Wali, hingga Wali Hakim ukuran F4.',
    cta: 'Mulai Pemberkasan',
    to: '/daftar-nikah',
    icon: FileText,
  },
  {
    num: '02',
    title: 'Rekomendasi Nikah (N10)',
    desc: 'Siapkan berkas numpang nikah keluar wilayah KUA Batealit lengkap dengan pengisian tujuan KUA/PPN LN.',
    cta: 'Buat Rekomendasi',
    to: '/rekomendasi-nikah',
    icon: FileSignature,
  },
  {
    num: '03',
    title: 'Standar Pelayanan KUA',
    desc: 'Direktori 28 layanan resmi KUA beserta syarat, alur, jangka waktu, dan biaya sesuai Kepdirjen 888/2026.',
    cta: 'Lihat 28 Standar',
    to: '/standar-pelayanan',
    icon: BookOpenCheck,
  },
  {
    num: '04',
    title: 'Kalkulator Hukum Nikah',
    desc: 'Hitung masa iddah (KHI Pasal 153), penentuan urutan wali nasab/hakim, serta syarat usia nikah UU 16/2019.',
    cta: 'Buka Kalkulator',
    to: '/kalkulator',
    icon: Calculator,
  },
] as const;

const FUNGSI_ICONS: Record<FungsiKuaCode, React.ComponentType<{ className?: string }>> = {
  A: FileSignature,
  B: HeartHandshake,
  C: Building2,
  D: Scale,
  E: BookOpen,
  F: HandCoins,
  G: Database,
};

const KEMENAG_ECOSYSTEM_LINKS = [
  {
    title: 'Kepdirjen Bimas Islam No. 888/2026',
    desc: 'Unduh dokumen resmi Standar Pelayanan Kantor Urusan Agama.',
    href: REGULASI_SP_KUA.pdfPath,
    actionLabel: 'Unduh PDF',
    isDownload: true,
  },
  {
    title: 'SIMKAH Gen-4 Kemenag',
    desc: 'Sistem Informasi Manajemen Nikah nasional Direktorat Bina KUA.',
    href: 'https://simkah4.kemenag.go.id/',
    actionLabel: 'Buka Portal',
    isDownload: false,
  },
  {
    title: 'Ditjen Bimbingan Masyarakat Islam',
    desc: 'Portal informasi resmi layanan keagamaan Islam Kementerian Agama RI.',
    href: 'https://bimasislam.kemenag.go.id/',
    actionLabel: 'Kunjungi Situs',
    isDownload: false,
  },
  {
    title: 'PUSAKA Superapp Kemenag',
    desc: 'Layanan terpadu Kementerian Agama Republik Indonesia.',
    href: 'https://pusaka.kemenag.go.id/',
    actionLabel: 'Akses Layanan',
    isDownload: false,
  },
] as const;

export function DashboardPage() {
  const { jadwalList, jadwalLoading, isUsingIllustrativeJadwal } = useAuth();
  const navigate = useNavigate();
  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(() => toIsoDateLocal(today), [today]);

  const [heroSearchQuery, setHeroSearchQuery] = useState('');
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewMode, setViewMode] = useState<ViewMode>('bulanan');
  const [selectedDesa, setSelectedDesa] = useState<string>('semua');
  const [selectedIsoDate, setSelectedIsoDate] = useState<string>(todayIso);
  const [modalOpen, setModalOpen] = useState(false);

  const heroSearchMatches = useMemo(
    () => filterStandarPelayanan('SEMUA', heroSearchQuery),
    [heroSearchQuery],
  );

  const fungsiNamaByCode = useMemo(
    () => new Map(FUNGSI_KUA_LIST.map((f) => [f.code, f.nama])),
    [],
  );

  useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchDropdownOpen(false);
        setHighlightedIdx(-1);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, []);

  const countByFungsi = useMemo(() => {
    const counts: Record<FungsiKuaCode, number> = {
      A: 0,
      B: 0,
      C: 0,
      D: 0,
      E: 0,
      F: 0,
      G: 0,
    };
    for (const item of STANDAR_PELAYANAN_KUA) {
      counts[item.fungsi] += 1;
    }
    return counts;
  }, []);

  const filteredSchedules = useMemo(() => {
    const base =
      selectedDesa === 'semua'
        ? jadwalList
        : jadwalList.filter(
            (j) => j.desaAkad.toLowerCase() === selectedDesa.toLowerCase(),
          );
    return sortSchedulesByTime(base);
  }, [jadwalList, selectedDesa]);

  const schedulesByDate = useMemo(() => {
    const map: Record<string, JadwalPublik[]> = {};
    for (const item of filteredSchedules) {
      if (!map[item.tanggalAkad]) map[item.tanggalAkad] = [];
      map[item.tanggalAkad].push(item);
    }
    return map;
  }, [filteredSchedules]);

  // Build calendar cells for current month
  const monthCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDay.getDay(); // 0=Sun..6=Sat
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: { iso: string | null; dayNum: number | null }[] = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ iso: null, dayNum: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ iso, dayNum: d });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ iso: null, dayNum: null });
    }
    return cells;
  }, [viewYear, viewMonth]);

  // Weekly dates around selectedIsoDate
  const weekDates = useMemo(() => {
    const [y, m, d] = selectedIsoDate.split('-').map(Number);
    const anchor = new Date(y, m - 1, d);
    const startOfWeek = new Date(anchor);
    startOfWeek.setDate(anchor.getDate() - anchor.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const dt = new Date(startOfWeek);
      dt.setDate(startOfWeek.getDate() + i);
      return toIsoDateLocal(dt);
    });
  }, [selectedIsoDate]);

  const selectedCalendarDetail = useMemo(
    () => getCalendarDetailForIsoDate(selectedIsoDate),
    [selectedIsoDate],
  );
  const selectedDaySchedules = schedulesByDate[selectedIsoDate] || [];

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const monthScheduleCount = useMemo(
    () => filteredSchedules.filter((j) => j.tanggalAkad.startsWith(monthPrefix)).length,
    [filteredSchedules, monthPrefix],
  );

  const navigateToSpecificService = (item: StandarPelayananItem, rawQuery: string) => {
    setSearchDropdownOpen(false);
    setHighlightedIdx(-1);
    const trimmed = rawQuery.trim();
    const params = new URLSearchParams();
    if (trimmed) params.set('q', trimmed);
    params.set('layanan', item.id);
    navigate(`/standar-pelayanan?${params.toString()}#katalog-sop`);
  };

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchDropdownOpen && highlightedIdx >= 0 && heroSearchMatches[highlightedIdx]) {
      navigateToSpecificService(heroSearchMatches[highlightedIdx], heroSearchQuery);
      return;
    }
    const trimmed = heroSearchQuery.trim();
    setSearchDropdownOpen(false);
    if (!trimmed) {
      navigate('/standar-pelayanan#katalog-sop');
      return;
    }
    const exactTitleMatch =
      heroSearchMatches.length > 0 &&
      heroSearchMatches[0].namaLayanan.toLowerCase() === trimmed.toLowerCase();
    if (heroSearchMatches.length === 1 || exactTitleMatch) {
      navigateToSpecificService(heroSearchMatches[0], trimmed);
      return;
    }
    navigate(`/standar-pelayanan?q=${encodeURIComponent(trimmed)}#katalog-sop`);
  };

  const handleHeroSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setSearchDropdownOpen(false);
      setHighlightedIdx(-1);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSearchDropdownOpen(true);
      if (heroSearchMatches.length > 0) {
        setHighlightedIdx((prev) => (prev + 1) % heroSearchMatches.length);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSearchDropdownOpen(true);
      if (heroSearchMatches.length > 0) {
        setHighlightedIdx((prev) => (prev <= 0 ? heroSearchMatches.length - 1 : prev - 1));
      }
    }
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDate = (iso: string, openDetailModal = true) => {
    setSelectedIsoDate(iso);
    if (openDetailModal) {
      setModalOpen(true);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
      {/* Kemenag.go.id Style Framed Emerald Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#006316] via-[#066F20] to-[#013D0D] text-white border-b-4 border-[#F0C001] shadow-sm">
        <div className="p-6 sm:p-9 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#F0C001]">
                Kementerian Agama Republik Indonesia · Kabupaten Jepara
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-white mt-2.5 leading-tight [text-wrap:balance]">
                Portal Layanan Publik &amp; Pemberkasan Nikah KUA Batealit
              </h1>
              <p className="text-sm sm:text-base text-emerald-50/90 mt-3.5 leading-relaxed max-w-2xl">
                Layanan terpadu pendaftaran dan jadwal akad nikah dilengkapi Kalender Hijriyah,
                Penanggalan Jawa, hitungan Weton dan Neptu, pemberkasan F4, serta Standar Pelayanan
                KUA sesuai Kepdirjen Bimas Islam Nomor 888 Tahun 2026.
              </p>
            </div>

            {/* Integrated Portal Search Bar with Live 28-Service Direct Dropdown */}
            <div ref={searchContainerRef} className="relative max-w-2xl">
              <form
                onSubmit={handleHeroSearchSubmit}
                className="flex flex-col sm:flex-row items-stretch gap-2.5"
                role="search"
                aria-label="Cari layanan KUA Batealit"
              >
                <div className="relative flex-1">
                  <label htmlFor="hero-layanan-search" className="sr-only">
                    Cari standar pelayanan atau formulir KUA
                  </label>
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    id="hero-layanan-search"
                    type="search"
                    role="combobox"
                    aria-expanded={searchDropdownOpen}
                    aria-controls="hero-layanan-listbox"
                    aria-autocomplete="list"
                    autoComplete="off"
                    value={heroSearchQuery}
                    onFocus={() => setSearchDropdownOpen(true)}
                    onKeyDown={handleHeroSearchKeyDown}
                    onChange={(e) => {
                      setHeroSearchQuery(e.target.value);
                      setSearchDropdownOpen(true);
                      setHighlightedIdx(-1);
                    }}
                    placeholder="Cari dari 28 layanan KUA (cth: rekom nikah, wali, wakaf, masjid)..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm text-slate-900 bg-white rounded-lg border border-transparent focus:outline-none focus:ring-2 focus:ring-[#F0C001]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-bold text-[#00330B] bg-[#F0C001] hover:bg-[#FFD21E] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Cari Layanan
                </button>
              </form>

              {searchDropdownOpen && (
                <div
                  id="hero-layanan-listbox"
                  role="listbox"
                  aria-label="Daftar 28 Standar Pelayanan KUA"
                  className="absolute left-0 right-0 mt-2 bg-white text-slate-900 border border-slate-200 rounded-xl shadow-2xl z-50 overflow-hidden"
                >
                  <div className="px-4 py-2.5 bg-[#F0F5F1] border-b border-slate-200 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#006316]">
                      {heroSearchQuery.trim()
                        ? `${heroSearchMatches.length} dari 28 Standar Pelayanan cocok`
                        : 'Pilih langsung dari 28 Standar Pelayanan KUA (888/2026)'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSearchDropdownOpen(false)}
                      className="text-slate-500 hover:text-slate-800 font-medium"
                    >
                      Tutup
                    </button>
                  </div>

                  {heroSearchMatches.length === 0 ? (
                    <div className="p-5 text-center space-y-2">
                      <p className="text-xs text-slate-600">
                        Tidak ditemukan layanan untuk kata kunci &ldquo;{heroSearchQuery}&rdquo;.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setHeroSearchQuery('');
                          setHighlightedIdx(-1);
                        }}
                        className="text-xs font-semibold text-[#006316] hover:underline"
                      >
                        Tampilkan semua 28 layanan
                      </button>
                    </div>
                  ) : (
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                      {heroSearchMatches.map((item, idx) => {
                        const active = idx === highlightedIdx;
                        const fungsiNama = fungsiNamaByCode.get(item.fungsi) || '';
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="option"
                            aria-selected={active}
                            onMouseEnter={() => setHighlightedIdx(idx)}
                            onClick={() => navigateToSpecificService(item, heroSearchQuery)}
                            className={`w-full text-left px-4 py-3 flex items-start justify-between gap-3 transition-colors ${
                              active ? 'bg-[#F0F5F1]' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="min-w-0 space-y-0.5">
                              <p className="text-[11px] font-mono-tabular font-semibold text-[#006316]">
                                #{String(item.nomorUrut).padStart(2, '0')} · Fungsi {item.fungsi} (
                                {fungsiNama})
                              </p>
                              <p className="text-sm font-bold text-slate-900 leading-snug">
                                {item.namaLayanan}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {item.jangkaWaktu} · {item.biaya}
                              </p>
                            </div>
                            <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[#006316] mt-1">
                              Buka SOP
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {heroSearchQuery.trim() && heroSearchMatches.length > 1 && (
                    <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          setSearchDropdownOpen(false);
                          navigate(
                            `/standar-pelayanan?q=${encodeURIComponent(heroSearchQuery.trim())}#katalog-sop`,
                          );
                        }}
                        className="text-xs font-bold text-[#006316] hover:underline inline-flex items-center gap-1"
                      >
                        Lihat semua {heroSearchMatches.length} hasil layanan di Katalog
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/daftar-nikah"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#00330B] bg-[#F0C001] hover:bg-[#FFD21E] rounded-lg transition-colors whitespace-nowrap"
              >
                <FileText className="w-4 h-4" />
                Daftar Nikah &amp; Buat Berkas F4
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/standar-pelayanan"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/25 rounded-lg transition-colors whitespace-nowrap"
              >
                <BookOpenCheck className="w-4 h-4 text-[#F0C001]" />
                Standar Pelayanan KUA (888/2026)
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-emerald-400/30 bg-[#00330B] aspect-[1376/768] lg:aspect-auto lg:min-h-[280px]">
            <img
              src={KUA_BANNER_SRC}
              alt="Gedung Kantor Urusan Agama Batealit Jepara"
              className="absolute inset-0 w-full h-full object-cover object-[center_58%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#002809]/95 via-[#002809]/50 to-transparent flex flex-col justify-end p-5 sm:p-6 text-white">
              <p className="text-xs font-semibold text-[#F0C001]">
                Hari Terpilih · {selectedCalendarDetail.wetonLabel}
              </p>
              <p className="text-lg font-bold mt-0.5">{selectedCalendarDetail.masehiLengkap}</p>
              <p className="text-xs text-emerald-100 mt-1">
                {selectedCalendarDetail.hijriyahLengkap} · {selectedCalendarDetail.jawaLengkap} ·
                Neptu{' '}
                <span className="font-mono-tabular font-semibold text-[#F0C001]">
                  {selectedCalendarDetail.totalNeptu}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Kemenag.go.id Signature Layanan Publik Digital & 7 Bidang KUA Grid */}
      <section aria-labelledby="layanan-digital-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#006316]">
              Direktori Portal KUA Batealit
            </p>
            <h2 id="layanan-digital-heading" className="text-2xl font-bold text-slate-900 mt-0.5">
              Layanan Publik Digital Terpadu
            </h2>
          </div>
          <Link
            to="/standar-pelayanan"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006316] hover:underline whitespace-nowrap"
          >
            Semua 28 Standar Pelayanan
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PORTAL_SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <Link
                key={svc.to}
                to={svc.to}
                className="group bg-white border border-slate-200 hover:border-[#006316] rounded-xl p-5 flex flex-col justify-between transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-mono-tabular font-bold text-[#006316]">
                      {svc.num}
                    </span>
                    <div className="w-9 h-9 rounded-lg bg-[#F0F5F1] text-[#006316] flex items-center justify-center group-hover:bg-[#006316] group-hover:text-white transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#006316] transition-colors">
                    {svc.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{svc.desc}</p>
                </div>
                <p className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-[#006316] inline-flex items-center gap-1">
                  {svc.cta}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </p>
              </Link>
            );
          })}
        </div>

        {/* 7 Bidang Fungsi Layanan KUA (Kepdirjen Bimas Islam No. 888 Tahun 2026) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                7 Bidang Layanan KUA (Kepdirjen Bimas Islam No. 888 Tahun 2026)
              </h3>
              <p className="text-xs text-slate-600">
                Klik bidang fungsi untuk langsung membuka standar pelayanan dan persyaratan resmi.
              </p>
            </div>
            <Link
              to="/standar-pelayanan"
              className="text-xs font-semibold text-[#006316] hover:underline whitespace-nowrap"
            >
              Telusuri Direktori Lengkap
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {FUNGSI_KUA_LIST.map((fungsi) => {
              const Icon = FUNGSI_ICONS[fungsi.code];
              return (
                <Link
                  key={fungsi.code}
                  to={`/standar-pelayanan?fungsi=${fungsi.code}`}
                  className="group p-3 rounded-lg bg-[#F7F9F8] border border-slate-200 hover:border-[#006316] hover:bg-[#F0F5F1] transition-colors flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="w-7 h-7 rounded-md bg-white border border-slate-200 text-[#006316] flex items-center justify-center group-hover:bg-[#006316] group-hover:text-white group-hover:border-[#006316] transition-colors">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[11px] font-mono-tabular font-bold text-slate-500">
                      {countByFungsi[fungsi.code]} SOP
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 group-hover:text-[#006316] leading-snug">
                    {fungsi.code}. {fungsi.nama}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Operational Utility Summary Strip */}
      <section
        aria-label="Ringkasan layanan"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-slate-200 rounded-xl px-6 py-4"
      >
        <div>
          <p className="text-xs text-slate-500">Jadwal Bulan Ini</p>
          <p className="text-2xl font-bold text-slate-900 font-mono-tabular mt-0.5">
            {monthScheduleCount}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Total Jadwal Terdaftar</p>
          <p className="text-2xl font-bold text-[#006316] font-mono-tabular mt-0.5">
            {filteredSchedules.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Wilayah Layanan</p>
          <p className="text-2xl font-bold text-slate-900 font-mono-tabular mt-0.5">11 Desa</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Jam Layanan Loket PTSP</p>
          <p className="text-base font-semibold text-slate-900 mt-1.5">
            Senin–Jumat, 07.30–16.00 WIB
          </p>
        </div>
      </section>

      {/* Main Public Calendar Workspace */}
      <section aria-labelledby="kalender-heading" className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-xl">
            <h2 id="kalender-heading" className="text-2xl font-bold text-slate-900">
              Dasbor Kalender Jadwal Pernikahan
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Klik tanggal manapun untuk membuka rincian Kalender Hijriyah, Jawa, hitungan Weton
              &amp; Neptu, serta daftar jadwal akad nikah.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            {/* Desa Filter */}
            <select
              aria-label="Filter desa akad nikah"
              value={selectedDesa}
              onChange={(e) => setSelectedDesa(e.target.value)}
              className="px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#006316]/20 focus:border-[#006316] whitespace-nowrap"
            >
              <option value="semua">Semua 11 Desa Batealit</option>
              {DESA_BATEALIT.map((d) => (
                <option key={d.desaId} value={d.namaDesa}>
                  Desa {d.namaDesa}
                </option>
              ))}
            </select>

            {/* View Toggle Segmented Control */}
            <div
              role="group"
              aria-label="Tampilan kalender"
              className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg"
            >
              {(
                [
                  { id: 'bulanan', label: 'Bulanan', icon: CalendarIcon },
                  { id: 'mingguan', label: 'Mingguan', icon: List },
                  { id: 'harian', label: 'Harian', icon: Clock },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setViewMode(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#006316] shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {isUsingIllustrativeJadwal && (
          <p className="text-xs text-slate-500">
            Catatan: Menampilkan contoh jadwal ilustratif hingga jadwal pernikahan pertama disimpan
            ke Cloud Firestore.
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Calendar Grid or Weekly/Daily List */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            {/* Month Navigator Bar */}
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Bulan sebelumnya"
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Bulan berikutnya"
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 ml-2">
                  {NAMA_BULAN_ID[viewMonth]} {viewYear}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  setViewYear(today.getFullYear());
                  setViewMonth(today.getMonth());
                  setSelectedIsoDate(todayIso);
                }}
                className="px-3 py-1.5 text-xs font-medium text-[#006316] hover:bg-[#F0F5F1] rounded-lg border border-[#CBE0D0] transition-colors whitespace-nowrap"
              >
                Hari Ini
              </button>
            </div>

            {jadwalLoading ? (
              <div className="p-6 space-y-3 animate-pulse">
                <div className="h-8 bg-slate-100 rounded" />
                <div className="grid grid-cols-7 gap-2">
                  {Array.from({ length: 28 }).map((_, idx) => (
                    <div key={idx} className="h-20 bg-slate-100 rounded-lg" />
                  ))}
                </div>
              </div>
            ) : viewMode === 'bulanan' ? (
              <div className="p-3 sm:p-4">
                <div className="grid grid-cols-7 mb-2">
                  {HARI_SINGKAT.map((h, i) => (
                    <div
                      key={h}
                      className={`text-center text-xs font-semibold py-2 ${
                        i === 0 ? 'text-red-600' : i === 5 ? 'text-[#006316]' : 'text-slate-500'
                      }`}
                    >
                      {h}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {monthCells.map((cell, idx) => {
                    if (!cell.iso || !cell.dayNum) {
                      return (
                        <div key={`empty-${idx}`} className="min-h-[76px] sm:min-h-[86px]" />
                      );
                    }
                    const items = schedulesByDate[cell.iso] || [];
                    const calInfo = getCalendarDetailForIsoDate(cell.iso);
                    const isToday = cell.iso === todayIso;
                    const isSelected = cell.iso === selectedIsoDate;
                    const isSunday = idx % 7 === 0;

                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        onClick={() => handleSelectDate(cell.iso!, true)}
                        aria-label={`Tanggal ${calInfo.masehiLengkap}, ${calInfo.pasaran}, ${items.length} jadwal akad nikah`}
                        className={`min-h-[76px] sm:min-h-[88px] p-2 rounded-xl border text-left flex flex-col justify-between transition-all ${
                          isSelected
                            ? 'border-[#006316] bg-[#F0F5F1] ring-1 ring-[#006316]'
                            : isToday
                              ? 'border-[#F0C001] bg-amber-50/40 hover:border-[#006316]'
                              : 'border-slate-200/80 bg-white hover:border-[#006316]/50 hover:bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span
                            className={`text-sm font-mono-tabular font-semibold ${
                              isSelected
                                ? 'text-[#006316]'
                                : isSunday
                                  ? 'text-red-600'
                                  : 'text-slate-900'
                            }`}
                          >
                            {cell.dayNum}
                          </span>
                          {items.length > 0 && (
                            <span
                              className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-mono-tabular font-bold text-white bg-[#006316] rounded-md"
                              title={`${items.length} jadwal akad nikah`}
                            >
                              {items.length}
                            </span>
                          )}
                        </div>

                        <div className="space-y-0.5">
                          <p className="text-[10px] text-slate-500 truncate">{calInfo.pasaran}</p>
                          <p className="hidden sm:block text-[10px] text-amber-800/90 font-mono-tabular truncate">
                            {calInfo.hijriyahDay} {calInfo.hijriyahMonthName.split(' ')[0]}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : viewMode === 'mingguan' ? (
              <div className="divide-y divide-slate-200">
                {weekDates.map((iso) => {
                  const detail = getCalendarDetailForIsoDate(iso);
                  const items = schedulesByDate[iso] || [];
                  return (
                    <div
                      key={iso}
                      className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="sm:w-56 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleSelectDate(iso, true)}
                          className="text-left group"
                        >
                          <p className="text-sm font-semibold text-slate-900 group-hover:text-[#006316]">
                            {detail.masehiLengkap}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {detail.wetonLabel} (Neptu {detail.totalNeptu}) ·{' '}
                            {detail.hijriyahLengkap}
                          </p>
                        </button>
                      </div>
                      <div className="flex-1 space-y-2">
                        {items.length === 0 ? (
                          <p className="text-xs text-slate-400 italic py-1">
                            Belum ada jadwal akad nikah pada tanggal ini.
                          </p>
                        ) : (
                          items.map((j) => <SchedulePublicRow key={j.id} item={j} />)
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Daily View */
              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <p className="text-base font-bold text-slate-900">
                      {selectedCalendarDetail.masehiLengkap}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {selectedCalendarDetail.hijriyahLengkap} ·{' '}
                      {selectedCalendarDetail.jawaLengkap} · {selectedCalendarDetail.wetonLabel}{' '}
                      (Neptu {selectedCalendarDetail.totalNeptu})
                    </p>
                  </div>
                  <input
                    type="date"
                    aria-label="Pilih tanggal tampilan harian"
                    value={selectedIsoDate}
                    onChange={(e) => {
                      if (e.target.value) setSelectedIsoDate(e.target.value);
                    }}
                    className="px-3 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded-lg"
                  />
                </div>

                {selectedDaySchedules.length === 0 ? (
                  <p className="text-sm text-slate-500 py-8 text-center">
                    Tidak ada jadwal akad nikah tercatat pada{' '}
                    {formatHariTanggalIndonesia(selectedIsoDate)}.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedDaySchedules.map((j) => (
                      <SchedulePublicRow key={j.id} item={j} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Side Panel: Selected Date Weton, Hijriyah, Javanese & Schedules */}
          <aside
            aria-label="Rincian tanggal terpilih"
            className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
          >
            <div>
              <p className="text-xs font-semibold text-[#006316]">Rincian Penanggalan &amp; Weton</p>
              <h3 className="text-xl font-bold text-slate-900 mt-1">
                {selectedCalendarDetail.masehiLengkap}
              </h3>
            </div>

            <dl className="divide-y divide-slate-100 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-slate-500">Kalender Hijriyah</dt>
                <dd className="font-semibold text-slate-900 text-right">
                  {selectedCalendarDetail.hijriyahLengkap}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-slate-500">Kalender Jawa</dt>
                <dd className="font-semibold text-slate-900 text-right">
                  {selectedCalendarDetail.jawaLengkap}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-slate-500">Hari &amp; Pasaran</dt>
                <dd className="font-semibold text-[#006316] text-right">
                  {selectedCalendarDetail.wetonLabel}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-slate-500">Hitungan Neptu</dt>
                <dd className="font-mono-tabular font-semibold text-slate-900 text-right">
                  {selectedCalendarDetail.hariMasehi} ({selectedCalendarDetail.neptuHari}) +{' '}
                  {selectedCalendarDetail.pasaran} ({selectedCalendarDetail.neptuPasaran}) ={' '}
                  <span className="text-[#9E7700] font-bold">
                    {selectedCalendarDetail.totalNeptu}
                  </span>
                </dd>
              </div>
            </dl>

            <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3.5 text-xs text-amber-950 leading-relaxed">
              <p className="font-semibold text-amber-900 mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#B78B00]" />
                Ringkasan Keterangan Weton
              </p>
              <p>{selectedCalendarDetail.keteranganWeton}</p>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-slate-900">
                  Jadwal Akad ({selectedDaySchedules.length})
                </h4>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="text-xs font-medium text-[#006316] hover:underline"
                >
                  Buka Modal Penuh
                </button>
              </div>

              {selectedDaySchedules.length === 0 ? (
                <p className="text-xs text-slate-500 py-3">
                  Belum ada jadwal akad pada tanggal ini.
                </p>
              ) : (
                <div className="space-y-3">
                  {selectedDaySchedules.map((item) => (
                    <SchedulePublicRow key={item.id} item={item} compact />
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* Ekosistem Layanan Resmi Kementerian Agama RI */}
      <section aria-labelledby="ekosistem-kemenag-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#006316]">
              Ekosistem Portal Kementerian Agama RI
            </p>
            <h2 id="ekosistem-kemenag-heading" className="text-xl font-bold text-slate-900 mt-0.5">
              Regulasi &amp; Portal Nasional Terintegrasi
            </h2>
          </div>
          <Link
            to="/standar-pelayanan"
            className="text-xs font-semibold text-[#006316] hover:underline whitespace-nowrap"
          >
            Lihat Saluran Pengaduan Terpusat
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {KEMENAG_ECOSYSTEM_LINKS.map((item) => (
            <a
              key={item.title}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white border border-slate-200 hover:border-[#006316] rounded-xl p-4 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="w-8 h-8 rounded-lg bg-[#F0F5F1] text-[#006316] flex items-center justify-center group-hover:bg-[#006316] group-hover:text-white transition-colors">
                    {item.isDownload ? (
                      <Download className="w-4 h-4" />
                    ) : (
                      <Globe className="w-4 h-4" />
                    )}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#006316]" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#006316] transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
              </div>
              <span className="mt-3 text-xs font-semibold text-[#006316]">{item.actionLabel}</span>
            </a>
          ))}
        </div>
      </section>

      {/* Interactive Date Detail Modal (Opens when clicking a date cell) */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-date-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4 sticky top-0 bg-white">
              <div>
                <p className="text-xs font-semibold text-[#006316]">
                  Detail Tanggal · Hijriyah, Jawa, &amp; Weton
                </p>
                <h3 id="modal-date-title" className="text-2xl font-bold text-slate-900 mt-0.5">
                  {selectedCalendarDetail.masehiLengkap}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal detail tanggal"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* 3 Calendar Systems Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Tanggal Hijriyah</p>
                  <p className="text-sm font-bold text-slate-900 mt-1">
                    {selectedCalendarDetail.hijriyahLengkap}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Tanggal &amp; Pasaran Jawa</p>
                  <p className="text-sm font-bold text-slate-900 mt-1">
                    {selectedCalendarDetail.wetonLabel}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {selectedCalendarDetail.jawaLengkap}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F0F5F1] border border-[#CBE0D0]">
                  <p className="text-xs text-[#006316]">Total Neptu Weton</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#006316] mt-0.5">
                    {selectedCalendarDetail.totalNeptu}
                  </p>
                  <p className="text-[11px] font-mono-tabular text-slate-700">
                    {selectedCalendarDetail.hariMasehi} ({selectedCalendarDetail.neptuHari}) +{' '}
                    {selectedCalendarDetail.pasaran} ({selectedCalendarDetail.neptuPasaran})
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 bg-amber-50/60 border border-amber-200/80 rounded-xl p-3.5 leading-relaxed">
                <strong className="text-amber-900">Keterangan Weton: </strong>
                {selectedCalendarDetail.keteranganWeton}
              </p>

              {/* Public Schedule List */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-base font-bold text-slate-900">
                    Daftar Jadwal Akad Nikah ({selectedDaySchedules.length})
                  </h4>
                  <span className="text-xs text-slate-500">
                    Diurutkan dari jam paling awal (WIB)
                  </span>
                </div>

                {selectedDaySchedules.length === 0 ? (
                  <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center">
                    <p className="text-sm text-slate-600">
                      Belum ada jadwal akad nikah pada tanggal ini.
                    </p>
                    <Link
                      to="/daftar-nikah"
                      className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-[#006316] hover:underline"
                    >
                      Daftarkan Rencana Akad Nikah
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedDaySchedules.map((item) => (
                      <SchedulePublicRow key={item.id} item={item} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SchedulePublicRow({
  item,
  compact = false,
}: {
  item: JadwalPublik;
  compact?: boolean;
}) {
  return (
    <div
      className={`border border-slate-200 rounded-xl bg-slate-50/50 ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">
            {item.namaCalonSuami} <span className="text-[#9E7700] font-normal">&amp;</span>{' '}
            {item.namaCalonIstri}
          </p>
          <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>
              Wali: <strong className="font-medium text-slate-800">{item.namaWali}</strong>
            </span>
          </p>
          <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-[#006316] shrink-0" />
            <span>
              Modin:{' '}
              <strong className="font-medium text-slate-800">
                {item.namaModin?.trim() || '-'}
              </strong>
            </span>
          </p>
          <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-[#B78B00] shrink-0" />
            <span>
              Penghulu :{' '}
              <strong className="font-medium text-slate-800">
                {item.namaPenghulu?.trim() || '-'}
              </strong>
            </span>
          </p>
          <p className="text-xs text-slate-600 mt-1 flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
            <span>{item.alamatAkad}</span>
          </p>
        </div>
        <div className="shrink-0 text-right">
          <span className="inline-block font-mono-tabular text-xs font-bold text-[#006316] bg-[#F0F5F1] border border-[#CBE0D0] px-2.5 py-1 rounded-md whitespace-nowrap">
            {item.jamAkad} WIB
          </span>
          <p className="text-[11px] text-slate-500 mt-1">Desa {item.desaAkad}</p>
        </div>
      </div>
    </div>
  );
}
