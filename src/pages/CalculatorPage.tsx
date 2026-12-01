import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  RotateCcw,
  Scale,
  UserCheck,
} from 'lucide-react';
import {
  calculateMasaIddah,
  calculateUsiaPadaTanggal,
  determineWaliNikah,
  WALI_NASAB_URUTAN,
  type JenisPerceraian,
  type KondisiIstriIddah,
  type WaliAnswer,
} from '../utils/calculators';
import { toIsoDateLocal } from '../utils/formatters';

type CalcTab = 'iddah' | 'wali' | 'usia';

export function CalculatorPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<CalcTab>('iddah');

  // 1. State Masa Iddah
  const todayIso = useMemo(() => toIsoDateLocal(new Date()), []);
  const [jenisPerceraian, setJenisPerceraian] = useState<JenisPerceraian>('cerai_hidup');
  const [kondisiIstri, setKondisiIstri] = useState<KondisiIstriIddah>('masih_haid');
  const [tanggalPeristiwa, setTanggalPeristiwa] = useState('2026-08-01');
  const [tanggalRencanaAkadIddah, setTanggalRencanaAkadIddah] = useState('2026-12-14');

  const hasilIddah = useMemo(
    () =>
      calculateMasaIddah({
        jenisPerceraian,
        kondisiIstri,
        tanggalPeristiwa,
        tanggalRencanaAkad: tanggalRencanaAkadIddah,
      }),
    [jenisPerceraian, kondisiIstri, tanggalPeristiwa, tanggalRencanaAkadIddah],
  );

  // 2. State Wali Nikah (KHI Pasal 20-23)
  const [waliAnswers, setWaliAnswers] = useState<Partial<Record<string, WaliAnswer>>>({});
  const waliResult = useMemo(() => determineWaliNikah(waliAnswers), [waliAnswers]);

  const currentWaliStepIndex = useMemo(() => {
    if (waliResult) return WALI_NASAB_URUTAN.length;
    for (let i = 0; i < WALI_NASAB_URUTAN.length; i++) {
      if (!waliAnswers[WALI_NASAB_URUTAN[i].id]) return i;
    }
    return WALI_NASAB_URUTAN.length;
  }, [waliAnswers, waliResult]);

  const activeWaliRank = WALI_NASAB_URUTAN[currentWaliStepIndex];

  const handleUseWaliInForm = () => {
    if (!waliResult) return;
    sessionStorage.setItem(
      'kua_batealit_prefill_wali',
      JSON.stringify({
        jenisWali: waliResult.jenisWali,
        statusWali: waliResult.statusWali,
        sebabWaliHakim: waliResult.jenisWali === 'hakim' ? waliResult.kelompok : '',
      }),
    );
    navigate('/daftar-nikah', {
      state: {
        prefillWali: {
          jenisWali: waliResult.jenisWali,
          statusWali: waliResult.statusWali,
        },
      },
    });
  };

  // 3. State Usia Catin (UU No. 16 Tahun 2019)
  const [dobSuami, setDobSuami] = useState('2000-05-15');
  const [dobIstri, setDobIstri] = useState('2006-08-20');
  const [tanggalAkadUsia, setTanggalAkadUsia] = useState(todayIso);

  const usiaSuami = useMemo(
    () => calculateUsiaPadaTanggal(dobSuami, tanggalAkadUsia),
    [dobSuami, tanggalAkadUsia],
  );
  const usiaIstri = useMemo(
    () => calculateUsiaPadaTanggal(dobIstri, tanggalAkadUsia),
    [dobIstri, tanggalAkadUsia],
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <p className="text-xs font-semibold text-[#047857]">
          Kompilasi Hukum Islam (KHI) &amp; UU No. 16 Tahun 2019
        </p>
        <h1 className="text-3xl font-bold text-slate-900 mt-1">
          Kalkulator Hukum Nikah
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Layanan terbuka bagi masyarakat umum dan petugas desa untuk memeriksa ketentuan
          Masa Iddah, urutan Wali Nikah yang sah, serta batas usia minimal calon pengantin
          sebelum mendaftarkan pernikahan ke KUA Kecamatan Batealit.
        </p>
      </div>

      {/* Tab Selector */}
      <div
        role="tablist"
        aria-label="Pilihan kalkulator hukum nikah"
        className="flex flex-wrap gap-2 p-1.5 bg-slate-100 rounded-xl w-fit"
      >
        {(
          [
            { id: 'iddah', label: 'Masa Iddah (KHI 153)', icon: CalendarClock },
            { id: 'wali', label: 'Penentuan Wali Nikah (KHI 20–23)', icon: UserCheck },
            { id: 'usia', label: 'Usia Catin (UU 16/2019)', icon: Scale },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white text-[#047857] shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* PANEL 1: KALKULATOR MASA IDDAH */}
      {activeTab === 'iddah' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <h2 className="text-xl font-bold text-slate-900">
              Kalkulator Masa Iddah (KHI Pasal 153)
            </h2>

            <div>
              <label
                htmlFor="iddah-jenis"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Jenis Perceraian
              </label>
              <select
                id="iddah-jenis"
                value={jenisPerceraian}
                onChange={(e) => setJenisPerceraian(e.target.value as JenisPerceraian)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
              >
                <option value="cerai_hidup">Cerai Hidup (Putusan / Akta Cerai)</option>
                <option value="cerai_mati">Cerai Mati (Suami Meninggal Dunia)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="iddah-kondisi"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Kondisi Istri Saat Perceraian / Wafat Suami
              </label>
              <select
                id="iddah-kondisi"
                value={kondisiIstri}
                onChange={(e) => setKondisiIstri(e.target.value as KondisiIstriIddah)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
              >
                <option value="masih_haid">Masih Haid</option>
                <option value="tidak_haid">Tidak Haid / Menopause</option>
                <option value="sedang_hamil">Sedang Hamil</option>
                <option value="qabla_dukhul">Qabla Dukhul (Belum Berhubungan)</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="iddah-tgl-peristiwa"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {jenisPerceraian === 'cerai_mati'
                    ? 'Tanggal Wafat Suami'
                    : 'Tanggal Putusan / Akta Cerai'}
                </label>
                <input
                  id="iddah-tgl-peristiwa"
                  type="date"
                  value={tanggalPeristiwa}
                  onChange={(e) => setTanggalPeristiwa(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
                />
              </div>
              <div>
                <label
                  htmlFor="iddah-tgl-akad"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Tanggal Rencana Akad Nikah
                </label>
                <input
                  id="iddah-tgl-akad"
                  type="date"
                  value={tanggalRencanaAkadIddah}
                  onChange={(e) => setTanggalRencanaAkadIddah(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                {hasilIddah.statusAkad === 'boleh' ? (
                  <CheckCircle2 className="w-6 h-6 text-[#047857] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Status Kelayakan Akad Nikah · {hasilIddah.dasarHukum}
                  </p>
                  <h3
                    className={`text-lg font-bold mt-0.5 ${
                      hasilIddah.statusAkad === 'boleh'
                        ? 'text-[#047857]'
                        : hasilIddah.statusAkad === 'menunggu_melahirkan'
                          ? 'text-amber-700'
                          : 'text-red-700'
                    }`}
                  >
                    {hasilIddah.statusAkad === 'boleh'
                      ? 'Sudah Boleh Melaksanakan Akad Nikah'
                      : hasilIddah.statusAkad === 'menunggu_melahirkan'
                        ? 'Menunggu Hingga Melahirkan'
                        : `Belum Boleh Akad (Kurang ${hasilIddah.sisaHari} Hari)`}
                  </h3>
                </div>
              </div>

              <dl className="divide-y divide-slate-100 text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-500">Ketentuan Durasi Iddah</dt>
                  <dd className="font-semibold text-slate-900 text-right">
                    {hasilIddah.durasiLabel}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-500">Tanggal Berakhir Masa Iddah</dt>
                  <dd className="font-bold font-mono-tabular text-[#047857] text-right">
                    {hasilIddah.tanggalBerakhirFormatted}
                  </dd>
                </div>
              </dl>

              <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-4">
                {hasilIddah.ringkasan}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* PANEL 2: KALKULATOR WALI NIKAH */}
      {activeTab === 'wali' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Kuesioner Penentuan Wali Nikah
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Urutan Wali Nasab sesuai KHI Pasal 20–23 (Syarat sah: Islam, baligh, berakal, laki-laki)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWaliAnswers({})}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg border border-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Ulangi
              </button>
            </div>

            {!waliResult && activeWaliRank ? (
              <div className="space-y-5 pt-2">
                <div className="text-xs font-semibold text-[#047857]">
                  Urutan {activeWaliRank.urutan} dari {WALI_NASAB_URUTAN.length} ·{' '}
                  {activeWaliRank.kelompok}
                </div>

                <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl">
                  <p className="text-base font-semibold text-slate-900">
                    {activeWaliRank.label}
                  </p>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {activeWaliRank.pertanyaan}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setWaliAnswers((prev) => ({ ...prev, [activeWaliRank.id]: 'ya' }))
                    }
                    className="px-4 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors"
                  >
                    Ya, Ada &amp; Memenuhi Syarat
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setWaliAnswers((prev) => ({ ...prev, [activeWaliRank.id]: 'tidak' }))
                    }
                    className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Tidak Ada / Meninggal / Tidak Memenuhi Syarat
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setWaliAnswers((prev) => ({ ...prev, [activeWaliRank.id]: 'adhol' }))
                    }
                    className="px-4 py-2.5 text-sm font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors"
                  >
                    Ada, tetapi Menolak (Adhol)
                  </button>
                </div>
              </div>
            ) : waliResult ? (
              <div className="space-y-4 pt-2">
                <div className="p-5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <p className="text-xs font-semibold text-[#047857]">
                    Hasil Penentuan Wali Sah · {waliResult.dasarHukum}
                  </p>
                  <h3 className="text-2xl font-bold text-slate-900">
                    {waliResult.statusWali}
                  </h3>
                  <p className="text-xs font-medium text-slate-600">{waliResult.kelompok}</p>
                  <p className="text-sm text-slate-700 pt-2 leading-relaxed">
                    {waliResult.penjelasan}
                  </p>
                  {waliResult.butuhPenetapanPA && (
                    <p className="text-xs font-semibold text-amber-800 pt-1">
                      Catatan Wajib: Lampirkan salinan penetapan Wali Adhol dari Pengadilan Agama Jepara.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleUseWaliInForm}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors"
                  >
                    Gunakan ke Form Pendaftaran
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setWaliAnswers({})}
                    className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                  >
                    Cek Ulang Urutan Wali
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-slate-900 mb-3">
              Jejak Pemeriksaan Urutan Wali Nasab
            </h3>
            <ol className="space-y-2 text-xs">
              {WALI_NASAB_URUTAN.map((rank, i) => {
                const ans = waliAnswers[rank.id];
                const isCurrent = !waliResult && i === currentWaliStepIndex;
                return (
                  <li
                    key={rank.id}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border ${
                      ans === 'ya'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold'
                        : ans === 'adhol'
                          ? 'bg-amber-50 border-amber-300 text-amber-900 font-semibold'
                          : isCurrent
                            ? 'bg-slate-100 border-slate-300 text-slate-900 font-semibold'
                            : 'bg-white border-slate-100 text-slate-500'
                    }`}
                  >
                    <span>
                      {rank.urutan}. {rank.label}
                    </span>
                    <span className="shrink-0 font-mono-tabular">
                      {ans === 'ya'
                        ? 'Sah (Wali)'
                        : ans === 'tidak'
                          ? 'Lewati'
                          : ans === 'adhol'
                            ? 'Adhol'
                            : isCurrent
                              ? 'Aktif'
                              : '—'}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}

      {/* PANEL 3: KALKULATOR USIA CATIN */}
      {activeTab === 'usia' && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Kalkulator Usia Calon Pengantin (UU No. 16 Tahun 2019 &amp; PMA)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Menghitung usia presisi (Tahun, Bulan, Hari) pada hari akad nikah sekaligus
              menentukan kewajiban Model N5 atau Dispensasi Kawin Pengadilan Agama.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="usia-dob-suami"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Tanggal Lahir Calon Suami
              </label>
              <input
                id="usia-dob-suami"
                type="date"
                value={dobSuami}
                onChange={(e) => setDobSuami(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label
                htmlFor="usia-dob-istri"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Tanggal Lahir Calon Istri
              </label>
              <input
                id="usia-dob-istri"
                type="date"
                value={dobIstri}
                onChange={(e) => setDobIstri(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label
                htmlFor="usia-tgl-akad"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Tanggal Rencana Akad Nikah
              </label>
              <input
                id="usia-tgl-akad"
                type="date"
                value={tanggalAkadUsia}
                onChange={(e) => setTanggalAkadUsia(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            {[
              { title: 'Calon Suami', data: usiaSuami },
              { title: 'Calon Istri', data: usiaIstri },
            ].map(({ title, data }) => (
              <div
                key={title}
                className={`p-5 rounded-xl border ${
                  !data.valid
                    ? 'border-slate-200 bg-slate-50'
                    : data.kategori === 'dispensasi'
                      ? 'border-red-200 bg-red-50/50'
                      : data.kategori === 'izin_ortu'
                        ? 'border-amber-200 bg-amber-50/50'
                        : 'border-emerald-200 bg-emerald-50/50'
                }`}
              >
                <p className="text-xs font-semibold text-slate-500">{title}</p>
                <p className="text-2xl font-bold font-mono-tabular text-slate-900 mt-1">
                  {data.labelUsia}
                </p>
                <p
                  className={`text-sm font-semibold mt-2 ${
                    data.kategori === 'dispensasi'
                      ? 'text-red-700'
                      : data.kategori === 'izin_ortu'
                        ? 'text-amber-800'
                        : 'text-[#047857]'
                  }`}
                >
                  {data.statusJudul}
                </p>
                <p className="text-xs text-slate-700 mt-2 leading-relaxed">
                  {data.syaratTambahan}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
