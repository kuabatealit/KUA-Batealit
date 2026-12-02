import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calculator,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  List,
  MapPin,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DESA_BATEALIT } from '../data/wilayah';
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

export function DashboardPage() {
  const { jadwalList, jadwalLoading, isUsingIllustrativeJadwal } = useAuth();
  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(() => toIsoDateLocal(today), [today]);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewMode, setViewMode] = useState<ViewMode>('bulanan');
  const [selectedDesa, setSelectedDesa] = useState<string>('semua');
  const [selectedIsoDate, setSelectedIsoDate] = useState<string>(todayIso);
  const [modalOpen, setModalOpen] = useState(false);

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Institutional Hero Split (2-column balanced stretch) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-7 sm:p-9 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#047857]">
              Kementerian Agama Republik Indonesia · Kabupaten Jepara
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-3 leading-tight [text-wrap:balance]">
              Sistem Informasi &amp; Pemberkasan Nikah KUA Batealit
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-4 leading-relaxed max-w-2xl">
              Pantau jadwal akad nikah publik secara transparan dilengkapi konversi
              Kalender Hijriyah, Penanggalan Jawa, serta hitungan Weton dan Neptu. Siapkan
              9 berkas administrasi nikah ukuran F4 sekali isi untuk seluruh 11 desa
              se-Kecamatan Batealit.
            </p>
          </div>

          <div className="mt-7 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <Link
              to="/daftar-nikah"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <FileText className="w-4 h-4" />
              Daftar Nikah &amp; Buat Berkas F4
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/kalkulator"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap"
            >
              <Calculator className="w-4 h-4 text-[#D97706]" />
              Kalkulator Hukum Nikah
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 bg-emerald-950 aspect-[1376/768] lg:aspect-auto lg:min-h-[240px]">
          <img
            src={KUA_BANNER_SRC}
            alt="Gedung Kantor Urusan Agama Batealit Jepara"
            className="absolute inset-0 w-full h-full object-cover object-[center_58%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent flex flex-col justify-end p-6 text-white">
            <p className="text-xs font-medium text-amber-300">
              Hari Ini · {selectedCalendarDetail.wetonLabel}
            </p>
            <p className="text-lg font-display font-semibold mt-0.5">
              {selectedCalendarDetail.masehiLengkap}
            </p>
            <p className="text-xs text-slate-200 mt-1">
              {selectedCalendarDetail.hijriyahLengkap} · {selectedCalendarDetail.jawaLengkap} · Neptu{' '}
              <span className="font-mono-tabular font-semibold text-amber-300">
                {selectedCalendarDetail.totalNeptu}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Operational Utility Summary Strip (Unboxed clean metrics) */}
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
          <p className="text-2xl font-bold text-[#047857] font-mono-tabular mt-0.5">
            {filteredSchedules.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Wilayah Layanan</p>
          <p className="text-2xl font-bold text-slate-900 font-mono-tabular mt-0.5">
            11 Desa
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Jam Layanan Loket</p>
          <p className="text-base font-semibold text-slate-900 mt-1.5">
            Senin–Jumat, 07.30–16.00 WIB
          </p>
        </div>
      </section>

      {/* Main Public Calendar Workspace */}
      <section aria-labelledby="kalender-heading" className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-xl">
            <h2
              id="kalender-heading"
              className="text-2xl font-bold text-slate-900"
            >
              Dasbor Kalender Jadwal Pernikahan
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Klik tanggal manapun untuk membuka rincian Kalender Hijriyah, Jawa, hitungan
              Weton &amp; Neptu, serta daftar jadwal akad nikah.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            {/* Desa Filter */}
            <select
              aria-label="Filter desa akad nikah"
              value={selectedDesa}
              onChange={(e) => setSelectedDesa(e.target.value)}
              className="px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857] whitespace-nowrap"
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
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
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
                        ? 'bg-white text-[#047857] shadow-sm font-semibold'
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
            Catatan: Menampilkan contoh jadwal ilustratif hingga jadwal pernikahan pertama
            disimpan ke Cloud Firestore.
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
                className="px-3 py-1.5 text-xs font-medium text-[#047857] hover:bg-emerald-50 rounded-lg border border-emerald-200 transition-colors whitespace-nowrap"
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
                        i === 0 ? 'text-red-600' : i === 5 ? 'text-[#047857]' : 'text-slate-500'
                      }`}
                    >
                      {h}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {monthCells.map((cell, idx) => {
                    if (!cell.iso || !cell.dayNum) {
                      return <div key={`empty-${idx}`} className="min-h-[76px] sm:min-h-[86px]" />;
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
                            ? 'border-[#047857] bg-emerald-50/70 ring-1 ring-[#047857]'
                            : isToday
                              ? 'border-amber-400 bg-amber-50/40 hover:border-[#047857]'
                              : 'border-slate-200/80 bg-white hover:border-emerald-300 hover:bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span
                            className={`text-sm font-mono-tabular font-semibold ${
                              isSelected
                                ? 'text-[#047857]'
                                : isSunday
                                  ? 'text-red-600'
                                  : 'text-slate-900'
                            }`}
                          >
                            {cell.dayNum}
                          </span>
                          {items.length > 0 && (
                            <span
                              className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-mono-tabular font-bold text-white bg-[#047857] rounded-md"
                              title={`${items.length} jadwal akad nikah`}
                            >
                              {items.length}
                            </span>
                          )}
                        </div>

                        <div className="space-y-0.5">
                          <p className="text-[10px] text-slate-500 truncate">
                            {calInfo.pasaran}
                          </p>
                          <p className="hidden sm:block text-[10px] text-amber-700/90 font-mono-tabular truncate">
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
                    <div key={iso} className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="sm:w-56 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleSelectDate(iso, true)}
                          className="text-left group"
                        >
                          <p className="text-sm font-semibold text-slate-900 group-hover:text-[#047857]">
                            {detail.masehiLengkap}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {detail.wetonLabel} (Neptu {detail.totalNeptu}) · {detail.hijriyahLengkap}
                          </p>
                        </button>
                      </div>
                      <div className="flex-1 space-y-2">
                        {items.length === 0 ? (
                          <p className="text-xs text-slate-400 italic py-1">
                            Belum ada jadwal akad nikah pada tanggal ini.
                          </p>
                        ) : (
                          items.map((j) => (
                            <SchedulePublicRow key={j.id} item={j} />
                          ))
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
                      {selectedCalendarDetail.hijriyahLengkap} · {selectedCalendarDetail.jawaLengkap} ·{' '}
                      {selectedCalendarDetail.wetonLabel} (Neptu {selectedCalendarDetail.totalNeptu})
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
                    Tidak ada jadwal akad nikah tercatat pada {formatHariTanggalIndonesia(selectedIsoDate)}.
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
              <p className="text-xs font-semibold text-[#047857]">
                Rincian Penanggalan &amp; Weton
              </p>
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
                <dd className="font-semibold text-[#047857] text-right">
                  {selectedCalendarDetail.wetonLabel}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-slate-500">Hitungan Neptu</dt>
                <dd className="font-mono-tabular font-semibold text-slate-900 text-right">
                  {selectedCalendarDetail.hariMasehi} ({selectedCalendarDetail.neptuHari}) +{' '}
                  {selectedCalendarDetail.pasaran} ({selectedCalendarDetail.neptuPasaran}) ={' '}
                  <span className="text-[#D97706] font-bold">
                    {selectedCalendarDetail.totalNeptu}
                  </span>
                </dd>
              </div>
            </dl>

            <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3.5 text-xs text-amber-950 leading-relaxed">
              <p className="font-semibold text-amber-900 mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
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
                  className="text-xs font-medium text-[#047857] hover:underline"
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
                <p className="text-xs font-semibold text-[#047857]">
                  Detail Tanggal · Hijriyah, Jawa, &amp; Weton
                </p>
                <h3
                  id="modal-date-title"
                  className="text-2xl font-bold text-slate-900 mt-0.5"
                >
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
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <p className="text-xs text-emerald-800">Total Neptu Weton</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#047857] mt-0.5">
                    {selectedCalendarDetail.totalNeptu}
                  </p>
                  <p className="text-[11px] font-mono-tabular text-emerald-900/80">
                    {selectedCalendarDetail.hariMasehi} ({selectedCalendarDetail.neptuHari}) +{' '}
                    {selectedCalendarDetail.pasaran} ({selectedCalendarDetail.neptuPasaran})
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 bg-amber-50/60 border border-amber-200/80 rounded-xl p-3.5 leading-relaxed">
                <strong className="text-amber-900">Keterangan Weton: </strong>
                {selectedCalendarDetail.keteranganWeton}
              </p>

              {/* Public Schedule List (Strict 4-Field Privacy Filter) */}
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
                      className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-[#047857] hover:underline"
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

/**
 * Strictly renders ONLY the 4 allowed public schedule fields:
 * 1. Nama Catin (Calon Suami & Calon Istri)
 * 2. Nama Wali
 * 3. Alamat / Lokasi Akad Nikah
 * 4. Jam Akad (HH:mm WIB)
 */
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
            {item.namaCalonSuami} <span className="text-[#D97706] font-normal">&amp;</span>{' '}
            {item.namaCalonIstri}
          </p>
          <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>
              Wali: <strong className="font-medium text-slate-800">{item.namaWali}</strong>
            </span>
          </p>
          <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-[#047857] shrink-0" />
            <span>
              Modin:{' '}
              <strong className="font-medium text-slate-800">
                {item.namaModin?.trim() || '-'}
              </strong>
            </span>
          </p>
          <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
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
          <span className="inline-block font-mono-tabular text-xs font-bold text-[#047857] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md whitespace-nowrap">
            {item.jamAkad} WIB
          </span>
          <p className="text-[11px] text-slate-500 mt-1">Desa {item.desaAkad}</p>
        </div>
      </div>
    </div>
  );
}
