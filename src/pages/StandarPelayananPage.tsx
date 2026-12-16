import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  Info,
  Mail,
  MessageCircle,
  PhoneCall,
  Search,
  X,
} from 'lucide-react';
import {
  DELAPAN_FUNGSI_KUA_DIKTUM_KESATU,
  filterStandarPelayanan,
  FUNGSI_KUA_LIST,
  parseFungsiParam,
  REGULASI_SP_KUA,
  SALURAN_PENGADUAN_KUA,
  STANDAR_PELAYANAN_KUA,
  type FungsiKuaCode,
  type StandarPelayananItem,
} from '../data/standarPelayananKua';

export function StandarPelayananPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const katalogSectionRef = useRef<HTMLElement>(null);
  const [selectedFungsi, setSelectedFungsi] = useState<FungsiKuaCode | 'SEMUA'>(() =>
    parseFungsiParam(searchParams.get('fungsi')),
  );
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') ?? '');
  const [showDelapanFungsi, setShowDelapanFungsi] = useState(false);
  const [activeService, setActiveService] = useState<StandarPelayananItem | null>(() => {
    const layananId = searchParams.get('layanan');
    return layananId ? STANDAR_PELAYANAN_KUA.find((s) => s.id === layananId) || null : null;
  });
  const [checkedSyarat, setCheckedSyarat] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const paramFungsi = parseFungsiParam(searchParams.get('fungsi'));
    const paramQ = searchParams.get('q') ?? '';
    const paramLayanan = searchParams.get('layanan');
    setSelectedFungsi(paramFungsi);
    setSearchQuery(paramQ);
    if (paramLayanan) {
      const matched = STANDAR_PELAYANAN_KUA.find((s) => s.id === paramLayanan) || null;
      setActiveService(matched);
    }
  }, [searchParams]);

  useEffect(() => {
    const hasFilterIntent =
      Boolean(searchParams.get('q')?.trim()) ||
      Boolean(searchParams.get('fungsi')) ||
      Boolean(searchParams.get('layanan')) ||
      location.hash === '#katalog-sop';

    if (!hasFilterIntent) return;
    if (document.activeElement?.id === 'cari-standar-pelayanan') return;

    const timer = window.setTimeout(() => {
      katalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [location.key, location.hash, searchParams]);

  const updateFilters = (nextFungsi: FungsiKuaCode | 'SEMUA', nextQ: string) => {
    setSelectedFungsi(nextFungsi);
    setSearchQuery(nextQ);
    const nextParams = new URLSearchParams();
    if (nextFungsi !== 'SEMUA') {
      nextParams.set('fungsi', nextFungsi);
    }
    if (nextQ.trim()) {
      nextParams.set('q', nextQ.trim());
    }
    setSearchParams(nextParams, { replace: true });
  };

  const openServiceModal = (item: StandarPelayananItem) => {
    setActiveService(item);
  };

  const closeServiceModal = () => {
    setActiveService(null);
    if (searchParams.has('layanan')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('layanan');
      setSearchParams(nextParams, { replace: true });
    }
  };

  const filteredItems = useMemo(
    () => filterStandarPelayanan(selectedFungsi, searchQuery),
    [selectedFungsi, searchQuery],
  );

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

  const activeFungsiMeta = useMemo(
    () => FUNGSI_KUA_LIST.find((f) => f.code === selectedFungsi) || null,
    [selectedFungsi],
  );

  useEffect(() => {
    if (!activeService) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeServiceModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeService, searchParams]);

  const toggleSyaratCheck = (serviceId: string, key: string) => {
    const fullKey = `${serviceId}:${key}`;
    setCheckedSyarat((prev) => ({ ...prev, [fullKey]: !prev[fullKey] }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-14 space-y-8">
      {/* Kemenag Framed Portal Banner */}
      <section className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#006316] via-[#066F20] to-[#013D0D] text-white border-b-4 border-[#F0C001] shadow-sm p-6 sm:p-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#F0C001]">
              Direktorat Jenderal Bimbingan Masyarakat Islam · Kementerian Agama RI
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-white [text-wrap:balance]">
              Standar Operasional Pelayanan KUA
            </h1>
            <p className="text-sm sm:text-base text-emerald-50/90 leading-relaxed">
              Implementasi resmi{' '}
              <strong className="font-semibold text-white">{REGULASI_SP_KUA.nomor}</strong>{' '}
              tentang <strong className="font-semibold text-white">{REGULASI_SP_KUA.tentang}</strong>{' '}
              (ditetapkan di {REGULASI_SP_KUA.tempatPenetapan}, {REGULASI_SP_KUA.tanggalPenetapan}).
              Memuat 28 standar layanan publik pada 7 fungsi utama beserta 14 komponen pelayanan
              PermenPAN-RB.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={REGULASI_SP_KUA.pdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#00330B] bg-[#F0C001] hover:bg-[#FFD21E] rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Unduh Naskah PDF Resmi (2026)
            </a>
            <button
              type="button"
              onClick={() => setShowDelapanFungsi((v) => !v)}
              aria-expanded={showDelapanFungsi}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/25 rounded-lg transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-[#F0C001]" />
              8 Fungsi KUA (Diktum Kesatu)
              {showDelapanFungsi ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {showDelapanFungsi && (
          <div className="mt-7 bg-[#00330B]/80 border border-emerald-400/30 rounded-xl p-5 sm:p-6">
            <h2 className="text-base font-bold text-[#F0C001] mb-3">
              Diktum KESATU: 8 Fungsi Kantor Urusan Agama Kecamatan
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm text-emerald-50">
              {DELAPAN_FUNGSI_KUA_DIKTUM_KESATU.map((item) => (
                <div
                  key={item.code}
                  className="flex items-start gap-2.5 bg-white/5 rounded-lg px-3.5 py-2.5"
                >
                  <span className="font-mono-tabular font-bold text-[#F0C001] shrink-0">
                    ({item.code})
                  </span>
                  <span>{item.teks}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Kanal Pengaduan Terpusat (Komponen 6) */}
      <section
        aria-label="Kanal Pengaduan Terpusat KUA"
        className="bg-[#F0F5F1] border border-[#CBE0D0] rounded-xl p-6 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#006316]">
              Kanal Pengaduan Terpusat (Komponen 6)
            </p>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              Pengaduan, Saran, &amp; Masukan
            </h2>
          </div>
          <p className="text-xs text-slate-600 max-w-xl leading-relaxed">
            {SALURAN_PENGADUAN_KUA.pengaduanTertulis}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <a
            href={SALURAN_PENGADUAN_KUA.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-2.5 bg-white border border-slate-200 hover:border-[#006316] rounded-lg text-slate-800 font-medium transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#006316] shrink-0" />
            <span className="truncate font-mono-tabular">
              {SALURAN_PENGADUAN_KUA.whatsappCenter}
            </span>
          </a>
          <a
            href={`mailto:${SALURAN_PENGADUAN_KUA.email}`}
            className="inline-flex items-center gap-2 px-3 py-2.5 bg-white border border-slate-200 hover:border-[#006316] rounded-lg text-slate-800 font-medium transition-colors"
          >
            <Mail className="w-4 h-4 text-[#006316] shrink-0" />
            <span className="truncate">{SALURAN_PENGADUAN_KUA.email}</span>
          </a>
          <a
            href={SALURAN_PENGADUAN_KUA.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-2.5 bg-white border border-slate-200 hover:border-[#006316] rounded-lg text-slate-800 font-medium transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-[#006316] shrink-0" />
            <span className="truncate">bimasislam.kemenag.go.id</span>
          </a>
          <a
            href={SALURAN_PENGADUAN_KUA.lapor}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-2.5 bg-white border border-slate-200 hover:border-[#006316] rounded-lg text-slate-800 font-medium transition-colors"
          >
            <PhoneCall className="w-4 h-4 text-[#B78B00] shrink-0" />
            <span className="truncate">SP4N-LAPOR! Kemenag</span>
          </a>
        </div>
      </section>

      {/* Filter Bar & Search */}
      <section
        id="katalog-sop"
        ref={katalogSectionRef}
        aria-labelledby="daftar-sop-heading"
        className="space-y-5 scroll-mt-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 id="daftar-sop-heading" className="text-2xl font-bold text-slate-900">
              Katalog Standar Pelayanan ({filteredItems.length} Layanan)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Pilih bidang fungsi layanan atau ketik kata kunci untuk melihat persyaratan, alur
              prosedur, SLA jangka waktu, biaya, dan 14 komponen standar pelayanan.
            </p>
          </div>

          <div className="relative w-full md:w-80 shrink-0">
            <label htmlFor="cari-standar-pelayanan" className="sr-only">
              Cari standar pelayanan KUA
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              id="cari-standar-pelayanan"
              type="search"
              value={searchQuery}
              onChange={(e) => updateFilters(selectedFungsi, e.target.value)}
              placeholder="Cari layanan, syarat, atau produk..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006316]/20 focus:border-[#006316]"
            />
          </div>
        </div>

        {/* 7 Fungsi Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter fungsi pelayanan KUA"
          className="flex flex-wrap gap-1.5 pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedFungsi === 'SEMUA'}
            onClick={() => updateFilters('SEMUA', searchQuery)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              selectedFungsi === 'SEMUA'
                ? 'bg-[#006316] text-white border-[#006316]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#006316]/50 hover:text-[#006316]'
            }`}
          >
            Semua ({STANDAR_PELAYANAN_KUA.length})
          </button>
          {FUNGSI_KUA_LIST.map((fungsi) => {
            const active = selectedFungsi === fungsi.code;
            return (
              <button
                key={fungsi.code}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateFilters(fungsi.code, searchQuery)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#006316] text-white border-[#006316]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#006316]/50 hover:text-[#006316]'
                }`}
              >
                {fungsi.code}. {fungsi.nama} ({countByFungsi[fungsi.code]})
              </button>
            );
          })}
        </div>

        {searchQuery.trim() && (
          <div className="bg-[#F0F5F1] border border-[#CBE0D0] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="text-slate-800">
              Menampilkan <strong className="text-[#006316]">{filteredItems.length}</strong> dari 28
              layanan untuk kata kunci &ldquo;
              <strong className="text-slate-900">{searchQuery.trim()}</strong>&rdquo;
            </p>
            <button
              type="button"
              onClick={() => updateFilters(selectedFungsi, '')}
              className="font-semibold text-[#006316] hover:underline"
            >
              Reset Kata Kunci
            </button>
          </div>
        )}

        {activeFungsiMeta && (
          <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex items-start gap-3">
            <Info className="w-4 h-4 text-[#006316] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-slate-900">{activeFungsiMeta.judulResmi}</p>
              <p className="text-xs text-slate-600 mt-0.5">{activeFungsiMeta.ringkasan}</p>
            </div>
          </div>
        )}

        {/* Service Cards Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
            <p className="text-base font-semibold text-slate-800">
              Tidak ada standar pelayanan yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => updateFilters('SEMUA', '')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#006316] hover:bg-[#004D11] rounded-lg transition-colors"
            >
              Tampilkan Semua 28 Standar Pelayanan
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => {
              const fungsiInfo = FUNGSI_KUA_LIST.find((f) => f.code === item.fungsi);
              return (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 hover:border-[#006316]/60 rounded-xl p-5 flex flex-col justify-between transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tabular font-bold text-[#006316] bg-[#F0F5F1] px-2.5 py-1 rounded-md">
                        {String(item.nomorUrut).padStart(2, '0')} · Fungsi {item.fungsi}
                      </span>
                      <span className="text-slate-500 truncate">{fungsiInfo?.nama}</span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {item.namaLayanan}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {item.ringkasan}
                    </p>

                    <dl className="pt-2 border-t border-slate-100 space-y-1.5 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <dt className="text-slate-500 shrink-0">Jangka Waktu</dt>
                        <dd className="text-slate-900 font-medium text-right line-clamp-2">
                          {item.jangkaWaktu}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <dt className="text-slate-500 shrink-0">Biaya / Tarif</dt>
                        <dd className="text-[#006316] font-semibold text-right line-clamp-2">
                          {item.biaya}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <dt className="text-slate-500 shrink-0">Produk</dt>
                        <dd className="text-slate-800 font-medium text-right line-clamp-2">
                          {item.produk}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openServiceModal(item)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#006316] hover:bg-[#004D11] rounded-lg transition-colors whitespace-nowrap"
                    >
                      <FileCheck2 className="w-3.5 h-3.5" />
                      Detail SOP &amp; 14 Komponen
                    </button>

                    {item.halamanTerkait && (
                      <Link
                        to={item.halamanTerkait.to}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#006316] hover:underline whitespace-nowrap"
                      >
                        Buka Layanan
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive Service Detail Modal (Full 14 Komponen + Checklist Syarat + Prosedur) */}
      {activeService && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sop-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
          onClick={closeServiceModal}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-slate-200 sticky top-0 bg-white z-10 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#006316]">
                  Standar Pelayanan #{String(activeService.nomorUrut).padStart(2, '0')} · Fungsi{' '}
                  {activeService.fungsi} (Kepdirjen Bimas Islam No. 888 Tahun 2026)
                </p>
                <h3
                  id="sop-detail-title"
                  className="text-xl sm:text-2xl font-bold text-slate-900 mt-1"
                >
                  {activeService.namaLayanan}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeServiceModal}
                aria-label={`Tutup detail ${activeService.namaLayanan}`}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-7">
              {/* Quick Highlights (Komponen 3, 4, 5) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="bg-[#F0F5F1] border border-[#CBE0D0] rounded-xl p-4">
                  <p className="text-xs font-medium text-[#006316] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    3. Jangka Waktu Penyelesaian
                  </p>
                  <p className="text-sm font-bold text-slate-900 mt-1">
                    {activeService.jangkaWaktu}
                  </p>
                </div>
                <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4">
                  <p className="text-xs font-medium text-amber-900">4. Biaya / Tarif Layanan</p>
                  <p className="text-sm font-bold text-slate-900 mt-1">{activeService.biaya}</p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <p className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    5. Produk Pelayanan
                  </p>
                  <p className="text-sm font-bold text-slate-900 mt-1">{activeService.produk}</p>
                </div>
              </div>

              {activeService.halamanTerkait && (
                <div className="bg-[#006316] text-white rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold">Ajukan Layanan Ini Secara Digital</p>
                    <p className="text-xs text-emerald-100 mt-0.5">
                      Gunakan fitur pemberkasan otomatis KUA Batealit untuk menyiapkan formulir F4
                      secara instan.
                    </p>
                  </div>
                  <Link
                    to={activeService.halamanTerkait.to}
                    onClick={() => setActiveService(null)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#00330B] bg-[#F0C001] hover:bg-[#FFD21E] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {activeService.halamanTerkait.label}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}

              {activeService.catatanTambahan && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 leading-relaxed">
                  <strong className="font-semibold text-slate-900">Catatan Regulasi: </strong>
                  {activeService.catatanTambahan}
                </div>
              )}

              {/* Komponen 1: Persyaratan (Interactive Checklist) */}
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-bold text-slate-900">
                    1. Persyaratan Pelayanan (Daftar Periksa Mandiri)
                  </h4>
                  <span className="text-xs text-slate-500">
                    Centang berkas yang sudah Anda siapkan
                  </span>
                </div>
                <div className="space-y-4">
                  {activeService.persyaratan.map((group, gIdx) => (
                    <div
                      key={gIdx}
                      className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-2.5"
                    >
                      {group.kategori && (
                        <p className="text-xs font-bold uppercase tracking-wide text-[#006316]">
                          {group.kategori}
                        </p>
                      )}
                      <ul className="space-y-2">
                        {group.items.map((syarat, sIdx) => {
                          const key = `${gIdx}-${sIdx}`;
                          const checked = !!checkedSyarat[`${activeService.id}:${key}`];
                          return (
                            <li key={key}>
                              <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleSyaratCheck(activeService.id, key)}
                                  className="mt-1 rounded border-slate-300 text-[#006316] focus:ring-[#006316]"
                                />
                                <span className={checked ? 'line-through text-slate-400' : ''}>
                                  {syarat}
                                </span>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              {/* Komponen 2: Sistem, Mekanisme, & Prosedur */}
              <section className="space-y-3">
                <h4 className="text-base font-bold text-slate-900">
                  2. Sistem, Mekanisme, dan Prosedur Pelayanan
                </h4>
                <ol className="space-y-2.5">
                  {activeService.prosedur.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-700"
                    >
                      <span className="w-6 h-6 rounded-md bg-[#006316] text-white text-xs font-mono-tabular font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </section>

              {/* Komponen 6 - 14 Detail Matrix */}
              <section className="space-y-3">
                <h4 className="text-base font-bold text-slate-900">
                  Komponen 6–14 Standar Pelayanan (PermenPAN-RB No. 15 Tahun 2014)
                </h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200 text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-12 p-3.5 gap-2 bg-slate-50/70">
                    <dt className="sm:col-span-4 font-semibold text-slate-800">
                      6. Penanganan Pengaduan, Saran &amp; Masukan
                    </dt>
                    <dd className="sm:col-span-8 text-slate-600">
                      {activeService.komponen.penangananPengaduan}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 p-3.5 gap-2">
                    <dt className="sm:col-span-4 font-semibold text-slate-800">7. Dasar Hukum</dt>
                    <dd className="sm:col-span-8 text-slate-600">
                      <ul className="list-disc pl-4 space-y-1">
                        {activeService.komponen.dasarHukum.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 p-3.5 gap-2 bg-slate-50/70">
                    <dt className="sm:col-span-4 font-semibold text-slate-800">
                      8. Sarana, Prasarana &amp; Fasilitas
                    </dt>
                    <dd className="sm:col-span-8 text-slate-600">
                      <ul className="list-disc pl-4 space-y-1">
                        {activeService.komponen.saranaPrasarana.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 p-3.5 gap-2">
                    <dt className="sm:col-span-4 font-semibold text-slate-800">
                      9. Kompetensi Pelaksana
                    </dt>
                    <dd className="sm:col-span-8 text-slate-600">
                      <ul className="list-disc pl-4 space-y-1">
                        {activeService.komponen.kompetensiPelaksana.map((k, i) => (
                          <li key={i}>{k}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 p-3.5 gap-2 bg-slate-50/70">
                    <dt className="sm:col-span-4 font-semibold text-slate-800">
                      10. Pengawasan Internal
                    </dt>
                    <dd className="sm:col-span-8 text-slate-600">
                      {activeService.komponen.pengawasanInternal}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 p-3.5 gap-2">
                    <dt className="sm:col-span-4 font-semibold text-slate-800">
                      11. Jumlah Pelaksana
                    </dt>
                    <dd className="sm:col-span-8 text-slate-600 font-medium">
                      {activeService.komponen.jumlahPelaksana}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 p-3.5 gap-2 bg-slate-50/70">
                    <dt className="sm:col-span-4 font-semibold text-slate-800">
                      12. Jaminan Pelayanan
                    </dt>
                    <dd className="sm:col-span-8 text-slate-600 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#006316] shrink-0 mt-0.5" />
                      <span>{activeService.komponen.jaminanPelayanan}</span>
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 p-3.5 gap-2">
                    <dt className="sm:col-span-4 font-semibold text-slate-800">
                      13. Jaminan Keamanan &amp; Keselamatan
                    </dt>
                    <dd className="sm:col-span-8 text-slate-600">
                      {activeService.komponen.jaminanKeamanan}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 p-3.5 gap-2 bg-slate-50/70">
                    <dt className="sm:col-span-4 font-semibold text-slate-800">
                      14. Evaluasi Kinerja Pelaksana
                    </dt>
                    <dd className="sm:col-span-8 text-slate-600">
                      {activeService.komponen.evaluasiKinerja}
                    </dd>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
