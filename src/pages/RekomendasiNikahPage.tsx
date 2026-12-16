import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  Eye,
  FileDown,
  FileText,
  History,
  Printer,
  RotateCcw,
  Save,
  Square,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DESA_BATEALIT, getDefaultDesaProfile } from '../data/wilayah';
import {
  REKOMENDASI_DOC_TEMPLATES,
  type CatinData,
  type DocTemplateKey,
  type OrangTuaPerson,
  type PendaftaranFormData,
  type RekomendasiNikahMeta,
  type RekomendasiNikahRecord,
} from '../types/kua';
import { createInitialPendaftaranForm } from '../utils/formDefaults';
import { formatHariTanggalIndonesia, toTitleCase, validateNik } from '../utils/formatters';
import {
  calculateMasaIddah,
  calculateUsiaPadaTanggal,
  shouldRecommendN5,
  type JenisPerceraian,
  type KondisiIstriIddah,
} from '../utils/calculators';
import { getCalendarDetailForIsoDate } from '../utils/calendars';
import { CatinSectionCard, OrangTuaCard } from '../components/form/CatinOrangTuaCards';
import { DocumentTemplateRenderer } from '../components/documents/DocumentTemplates';
import { exportSelectedDocumentsToPdf } from '../utils/exportPdf';
import { exportSelectedDocumentsToWord } from '../utils/exportWord';

type RekomStep = 1 | 2 | 3 | 4;

const STEPS: { step: RekomStep; short: string }[] = [
  { step: 1, short: '1. Calon Suami' },
  { step: 2, short: '2. Calon Istri' },
  { step: 3, short: '3. Tujuan KUA & Akad' },
  { step: 4, short: '4. Pratinjau F4 & Unduh' },
];

const DEFAULT_REKOM_DOCS: DocTemplateKey[] = [
  'n1_suami',
  'n1_istri',
  'n2',
  'n4',
  'pernyataan_status',
];

function getStorageKey(uid?: string | null): string {
  return `kua_batealit_rekomendasi_nikah_${uid || 'guest'}`;
}

function loadSavedRekomendasi(uid?: string | null): RekomendasiNikahRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(getStorageKey(uid));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RekomendasiNikahRecord[]) : [];
  } catch {
    return [];
  }
}

export function RekomendasiNikahPage() {
  const { firebaseUser, profile, desaProfiles } = useAuth();

  const initialDesaId =
    profile?.role === 'admin_desa' && profile.desaId ? profile.desaId : 'batealit';

  const buildFreshForm = (): PendaftaranFormData => {
    const base = createInitialPendaftaranForm(
      desaProfiles[initialDesaId] ?? getDefaultDesaProfile(initialDesaId),
    );
    // In Rekomendasi Nikah, akad takes place at destination KUA/location outside Batealit
    base.akadNikah.alamatAkad = '';
    base.akadNikah.lokasiTipe = 'luar_kua';
    if (profile?.role === 'admin_desa') {
      if (profile.namaDesa) base.profilDesa.namaDesa = profile.namaDesa;
      if (profile.namaPetinggi) base.profilDesa.namaPetinggi = profile.namaPetinggi;
      if (profile.alamatKantorDesa) {
        base.profilDesa.alamatKantorDesa = profile.alamatKantorDesa;
      }
    }
    return base;
  };

  const [form, setForm] = useState<PendaftaranFormData>(buildFreshForm);
  const [pemohonSide, setPemohonSide] = useState<'suami' | 'istri'>('suami');
  const [tujuanKua, setTujuanKua] = useState('');
  const [tempatKuaTujuan, setTempatKuaTujuan] = useState('');
  const [activeStep, setActiveStep] = useState<RekomStep>(1);
  const [previewDoc, setPreviewDoc] = useState<DocTemplateKey>('n2');
  const [zoom, setZoom] = useState<number>(0.78);
  const [selectedDocs, setSelectedDocs] = useState<DocTemplateKey[]>(DEFAULT_REKOM_DOCS);

  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingWord, setExportingWord] = useState(false);
  const [downloadErrorMsg, setDownloadErrorMsg] = useState('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [validationBanner, setValidationBanner] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [savedRecords, setSavedRecords] = useState<RekomendasiNikahRecord[]>(() =>
    loadSavedRekomendasi(firebaseUser?.uid),
  );

  const [iddahJenis, setIddahJenis] = useState<JenisPerceraian>('cerai_hidup');
  const [iddahKondisi, setIddahKondisi] = useState<KondisiIstriIddah>('masih_haid');
  const [iddahTglPeristiwa, setIddahTglPeristiwa] = useState('');

  const printAllContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSavedRecords(loadSavedRekomendasi(firebaseUser?.uid));
  }, [firebaseUser?.uid]);

  const rekomendasiMeta: RekomendasiNikahMeta = useMemo(
    () => ({
      mode: 'rekomendasi_nikah',
      pemohonSide,
      tujuanKua,
      tempatKuaTujuan,
    }),
    [pemohonSide, tujuanKua, tempatKuaTujuan],
  );

  const usiaSuami = useMemo(
    () => calculateUsiaPadaTanggal(form.calonSuami.tanggalLahir, form.akadNikah.tanggalAkad),
    [form.calonSuami.tanggalLahir, form.akadNikah.tanggalAkad],
  );
  const usiaIstri = useMemo(
    () => calculateUsiaPadaTanggal(form.calonIstri.tanggalLahir, form.akadNikah.tanggalAkad),
    [form.calonIstri.tanggalLahir, form.akadNikah.tanggalAkad],
  );
  const recommendN5 = useMemo(
    () =>
      shouldRecommendN5(
        form.calonSuami.tanggalLahir,
        form.calonIstri.tanggalLahir,
        form.akadNikah.tanggalAkad,
      ),
    [form.calonSuami.tanggalLahir, form.calonIstri.tanggalLahir, form.akadNikah.tanggalAkad],
  );

  useEffect(() => {
    if (recommendN5) {
      setSelectedDocs((prev) => (prev.includes('n5') ? prev : [...prev, 'n5']));
    }
  }, [recommendN5]);

  const updateCatin = (
    side: 'calonSuami' | 'calonIstri',
    updater: (prev: CatinData) => CatinData,
  ) => {
    setForm((prev) => {
      const updatedCatin = updater(prev[side]);
      const ortuKey = side === 'calonSuami' ? 'orangTuaSuami' : 'orangTuaIstri';
      const nextOrtu = { ...prev[ortuKey] };
      if (nextOrtu.ayah.samakanAlamatCatin) {
        nextOrtu.ayah = { ...nextOrtu.ayah, alamat: { ...updatedCatin.alamat } };
      }
      if (nextOrtu.ibu.samakanAlamatCatin) {
        nextOrtu.ibu = { ...nextOrtu.ibu, alamat: { ...updatedCatin.alamat } };
      }
      return {
        ...prev,
        [side]: updatedCatin,
        [ortuKey]: nextOrtu,
      };
    });
  };

  const updateOrtu = (
    side: 'orangTuaSuami' | 'orangTuaIstri',
    parent: 'ayah' | 'ibu',
    updater: (prev: OrangTuaPerson) => OrangTuaPerson,
  ) => {
    setForm((prev) => ({
      ...prev,
      [side]: {
        ...prev[side],
        [parent]: updater(prev[side][parent]),
      },
    }));
  };

  const handleSelectDesaKop = (desaId: string) => {
    const dp = desaProfiles[desaId] ?? getDefaultDesaProfile(desaId);
    setForm((prev) => ({
      ...prev,
      profilDesa: {
        ...prev.profilDesa,
        desaId: dp.desaId,
        namaDesa: dp.namaDesa,
        alamatKantorDesa: dp.alamatKantorDesa,
        namaPetinggi: dp.namaPetinggi,
      },
    }));
  };

  const collectValidationErrors = (): string[] => {
    const errors: string[] = [];

    if (!form.calonSuami.nama.trim()) errors.push('Nama Calon Suami wajib diisi.');
    if (!validateNik(form.calonSuami.nik).isValid) {
      errors.push('NIK Calon Suami wajib tepat 16 digit angka.');
    }
    if (!form.calonIstri.nama.trim()) errors.push('Nama Calon Istri wajib diisi.');
    if (!validateNik(form.calonIstri.nik).isValid) {
      errors.push('NIK Calon Istri wajib tepat 16 digit angka.');
    }

    const nikChecks: { label: string; nik: string; required: boolean }[] = [
      {
        label: 'NIK Ayah Calon Suami',
        nik: form.orangTuaSuami.ayah.nik,
        required: !form.orangTuaSuami.ayah.almarhum,
      },
      {
        label: 'NIK Ibu Calon Suami',
        nik: form.orangTuaSuami.ibu.nik,
        required: !form.orangTuaSuami.ibu.almarhum,
      },
      {
        label: 'NIK Ayah Calon Istri',
        nik: form.orangTuaIstri.ayah.nik,
        required: !form.orangTuaIstri.ayah.almarhum,
      },
      {
        label: 'NIK Ibu Calon Istri',
        nik: form.orangTuaIstri.ibu.nik,
        required: !form.orangTuaIstri.ibu.almarhum,
      },
    ];

    for (const check of nikChecks) {
      if (check.required || check.nik.trim().length > 0) {
        if (!validateNik(check.nik).isValid) {
          errors.push(`${check.label} wajib tepat 16 digit angka.`);
        }
      }
    }

    if (!form.akadNikah.tanggalAkad) errors.push('Tanggal Rencana Akad Nikah wajib dipilih.');
    if (!form.akadNikah.jamAkad) errors.push('Jam Rencana Akad Nikah wajib dipilih.');

    return errors;
  };

  const handleSaveRecord = () => {
    setSaveSuccessMsg('');
    const errors = collectValidationErrors();
    if (errors.length > 0) {
      setValidationBanner(errors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setValidationBanner([]);

    const newRec: RekomendasiNikahRecord = {
      id: `rekom_${Date.now()}`,
      savedAt: new Date().toISOString(),
      pemohonSide,
      tujuanKua: tujuanKua.trim(),
      tempatKuaTujuan: tempatKuaTujuan.trim(),
      form,
    };

    const next = [newRec, ...savedRecords].slice(0, 30);
    setSavedRecords(next);
    try {
      window.localStorage.setItem(getStorageKey(firebaseUser?.uid), JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    setSaveSuccessMsg(
      'Data Rekomendasi Nikah berhasil disimpan ke riwayat lokal Anda. Seluruh berkas N1, N2, N4, N5, dan Surat Keterangan Status siap dicetak atau diunduh.',
    );
    setActiveStep(4);
  };

  const handleLoadRecord = (rec: RekomendasiNikahRecord) => {
    setForm(rec.form);
    setPemohonSide(rec.pemohonSide);
    setTujuanKua(rec.tujuanKua);
    setTempatKuaTujuan(rec.tempatKuaTujuan);
    setShowHistory(false);
    setValidationBanner([]);
    setSaveSuccessMsg('');
    setActiveStep(4);
  };

  const handleDeleteRecord = (id: string) => {
    const next = savedRecords.filter((r) => r.id !== id);
    setSavedRecords(next);
    try {
      window.localStorage.setItem(getStorageKey(firebaseUser?.uid), JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleResetForm = () => {
    setForm(buildFreshForm());
    setPemohonSide('suami');
    setTujuanKua('');
    setTempatKuaTujuan('');
    setSelectedDocs(DEFAULT_REKOM_DOCS);
    setValidationBanner([]);
    setSaveSuccessMsg('');
    setActiveStep(1);
  };

  const handleDownloadPdf = async () => {
    setDownloadErrorMsg('');
    if (selectedDocs.length === 0) return;
    setExportingPdf(true);
    try {
      await exportSelectedDocumentsToPdf(
        printAllContainerRef.current,
        `Rekomendasi_Nikah_KUA_Batealit_${form.calonSuami.nama || 'Suami'}_${form.calonIstri.nama || 'Istri'}`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setDownloadErrorMsg(`Gagal membuat file PDF F4: ${msg}`);
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDownloadWord = async () => {
    setDownloadErrorMsg('');
    if (selectedDocs.length === 0) return;
    setExportingWord(true);
    try {
      await exportSelectedDocumentsToWord(form, selectedDocs, undefined, rekomendasiMeta);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setDownloadErrorMsg(`Gagal membuat file Word (.docx): ${msg}`);
    } finally {
      setExportingWord(false);
    }
  };

  const toggleDocSelection = (key: DocTemplateKey) => {
    setSelectedDocs((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const akadCalInfo = useMemo(
    () => getCalendarDetailForIsoDate(form.akadNikah.tanggalAkad),
    [form.akadNikah.tanggalAkad],
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-semibold text-[#047857]">
            Pemberkasan Numpang Nikah (N1, N2, N4, N5, Surat Keterangan Status) · KUA Batealit
          </p>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">
            Rekomendasi Nikah
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Input data rekomendasi nikah keluar wilayah Kecamatan Batealit. Pada Form N2, kolom
            tujuan <strong>KUA / PPN LN</strong> dapat diisi manual sesuai KUA tujuan akad.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
          >
            <History className="w-4 h-4 text-[#047857]" />
            Riwayat Tersimpan ({savedRecords.length})
          </button>
          <button
            type="button"
            onClick={handleResetForm}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Formulir Baru
          </button>
        </div>
      </div>

      {/* Collapsible Saved History */}
      {showHistory && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 no-print">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Riwayat Rekomendasi Nikah Tersimpan
            </h2>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              Tutup
            </button>
          </div>
          {savedRecords.length === 0 ? (
            <p className="text-xs text-slate-500 py-3">
              Belum ada data rekomendasi nikah yang disimpan di perangkat ini.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {savedRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-slate-900">
                      {rec.form.calonSuami.nama || '-'} &amp; {rec.form.calonIstri.nama || '-'}
                    </p>
                    <p className="text-xs text-slate-600">
                      Tujuan: KUA / PPN LN {rec.tujuanKua || '(Isi manual)'}
                      {rec.tempatKuaTujuan ? ` — di ${rec.tempatKuaTujuan}` : ''} · Akad:{' '}
                      {formatHariTanggalIndonesia(rec.form.akadNikah.tanggalAkad)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleLoadRecord(rec)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg"
                    >
                      Buka &amp; Unduh
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRecord(rec.id)}
                      aria-label={`Hapus rekomendasi ${rec.form.calonSuami.nama}`}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg border border-slate-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Stepper Tabs */}
      <nav
        aria-label="Tahapan formulir rekomendasi nikah"
        className="flex flex-wrap gap-2 p-1.5 bg-white border border-slate-200 rounded-xl no-print"
      >
        {STEPS.map((s) => {
          const active = activeStep === s.step;
          return (
            <button
              key={s.step}
              type="button"
              onClick={() => setActiveStep(s.step)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#047857] text-white font-semibold'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {s.short}
            </button>
          );
        })}
      </nav>

      {/* Validation Banner */}
      {validationBanner.length > 0 && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-2 no-print"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0" />
            Mohon lengkapi data berikut sebelum menyimpan atau mengunduh berkas:
          </div>
          <ul className="list-disc pl-6 text-xs text-red-700 space-y-1">
            {validationBanner.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {saveSuccessMsg && (
        <div
          role="status"
          className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3 text-sm text-emerald-900 no-print"
        >
          <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />
          <p className="font-semibold">{saveSuccessMsg}</p>
        </div>
      )}

      {/* STEP 1: CALON SUAMI & ORANG TUA SUAMI */}
      {activeStep === 1 && (
        <div className="space-y-6">
          <CatinSectionCard
            title="A. Data Calon Suami"
            idPrefix="rekom-suami"
            data={form.calonSuami}
            usiaInfo={usiaSuami}
            onChange={(next) => updateCatin('calonSuami', () => next)}
          />
          <OrangTuaCard
            title="B. Data Ayah Calon Suami"
            idPrefix="rekom-ayah-suami"
            data={form.orangTuaSuami.ayah}
            catinAlamat={form.calonSuami.alamat}
            binLabel="Bin (Nama Kakek)"
            onChange={(next) => updateOrtu('orangTuaSuami', 'ayah', () => next)}
          />
          <OrangTuaCard
            title="C. Data Ibu Calon Suami"
            idPrefix="rekom-ibu-suami"
            data={form.orangTuaSuami.ibu}
            catinAlamat={form.calonSuami.alamat}
            binLabel="Binti"
            onChange={(next) => updateOrtu('orangTuaSuami', 'ibu', () => next)}
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg"
            >
              Lanjut ke Data Calon Istri →
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: CALON ISTRI & ORANG TUA ISTRI */}
      {activeStep === 2 && (
        <div className="space-y-6">
          <CatinSectionCard
            title="A. Data Calon Istri"
            idPrefix="rekom-istri"
            data={form.calonIstri}
            usiaInfo={usiaIstri}
            onChange={(next) => updateCatin('calonIstri', () => next)}
          />
          {form.calonIstri.statusPerkawinan === 'Janda' && (
            <section className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-amber-950">
                  Helper Otomatis Cek Masa Iddah (KHI Pasal 153)
                </h3>
                <p className="text-xs text-amber-900 mt-0.5">
                  Pastikan masa iddah Calon Istri telah berakhir pada tanggal rencana akad (
                  {form.akadNikah.tanggalAkad}).
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  aria-label="Jenis perceraian helper iddah"
                  value={iddahJenis}
                  onChange={(e) => setIddahJenis(e.target.value as JenisPerceraian)}
                  className="px-3 py-2 text-xs bg-white border border-amber-300 rounded-lg"
                >
                  <option value="cerai_hidup">Cerai Hidup</option>
                  <option value="cerai_mati">Cerai Mati</option>
                </select>
                <select
                  aria-label="Kondisi istri helper iddah"
                  value={iddahKondisi}
                  onChange={(e) => setIddahKondisi(e.target.value as KondisiIstriIddah)}
                  className="px-3 py-2 text-xs bg-white border border-amber-300 rounded-lg"
                >
                  <option value="masih_haid">Masih Haid</option>
                  <option value="tidak_haid">Tidak Haid / Menopause</option>
                  <option value="sedang_hamil">Sedang Hamil</option>
                  <option value="qabla_dukhul">Qabla Dukhul</option>
                </select>
                <input
                  type="date"
                  aria-label="Tanggal putusan cerai atau wafat suami"
                  value={iddahTglPeristiwa}
                  onChange={(e) => setIddahTglPeristiwa(e.target.value)}
                  className="px-3 py-2 text-xs font-mono-tabular bg-white border border-amber-300 rounded-lg"
                />
              </div>
              {iddahTglPeristiwa &&
                (() => {
                  const res = calculateMasaIddah({
                    jenisPerceraian: iddahJenis,
                    kondisiIstri: iddahKondisi,
                    tanggalPeristiwa: iddahTglPeristiwa,
                    tanggalRencanaAkad: form.akadNikah.tanggalAkad,
                  });
                  return (
                    <p
                      className={`text-xs font-medium ${
                        res.statusAkad === 'boleh' ? 'text-[#047857]' : 'text-red-700'
                      }`}
                    >
                      {res.ringkasan}
                    </p>
                  );
                })()}
            </section>
          )}
          <OrangTuaCard
            title="B. Data Ayah Calon Istri"
            idPrefix="rekom-ayah-istri"
            data={form.orangTuaIstri.ayah}
            catinAlamat={form.calonIstri.alamat}
            binLabel="Bin (Nama Kakek)"
            onChange={(next) => updateOrtu('orangTuaIstri', 'ayah', () => next)}
          />
          <OrangTuaCard
            title="C. Data Ibu Calon Istri"
            idPrefix="rekom-ibu-istri"
            data={form.orangTuaIstri.ibu}
            catinAlamat={form.calonIstri.alamat}
            binLabel="Binti"
            onChange={(next) => updateOrtu('orangTuaIstri', 'ibu', () => next)}
          />
          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setActiveStep(1)}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
            >
              ← Kembali
            </button>
            <button
              type="button"
              onClick={() => setActiveStep(3)}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg"
            >
              Lanjut ke Tujuan KUA &amp; Akad →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: TUJUAN KUA / PPN LN (FORM N2 MANUAL), RENCANA AKAD, & DESA ASAL */}
      {activeStep === 3 && (
        <div className="space-y-6">
          {/* A. Tujuan KUA / PPN LN Manual untuk Form N2 */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                A. Tujuan Rekomendasi Nikah (Form N2 — KUA / PPN LN Manual)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Kolom KUA / PPN LN pada Form N2 diisi manual sendiri. Apabila dikosongkan, berkas
                N2 akan tercetak dengan garis titik-titik kosong untuk diisi tulis tangan.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="rekom-pemohon-side"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Pemohon Rekomendasi (Warga Kec. Batealit)
                </label>
                <select
                  id="rekom-pemohon-side"
                  value={pemohonSide}
                  onChange={(e) => setPemohonSide(e.target.value as 'suami' | 'istri')}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  <option value="suami">Calon Suami</option>
                  <option value="istri">Calon Istri</option>
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  Digunakan untuk nama Pemohon (N2) &amp; Surat Keterangan Status.
                </p>
              </div>

              <div>
                <label
                  htmlFor="rekom-tujuan-kua"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Tujuan Kepala KUA / PPN LN (Isi Manual)
                </label>
                <input
                  id="rekom-tujuan-kua"
                  type="text"
                  value={tujuanKua}
                  onChange={(e) => setTujuanKua(toTitleCase(e.target.value, true))}
                  placeholder="Contoh: Kecamatan Tahunan (kosongkan = titik-titik)"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="rekom-tempat-kua"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Lokasi / Kota KUA Tujuan (di ...)
                </label>
                <input
                  id="rekom-tempat-kua"
                  type="text"
                  value={tempatKuaTujuan}
                  onChange={(e) => setTempatKuaTujuan(toTitleCase(e.target.value, true))}
                  placeholder="Contoh: Tahunan, Jepara (kosongkan = titik-titik)"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </section>

          {/* B. Rencana Pelaksanaan Akad Nikah & Mas Kawin */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <h2 className="text-xl font-bold text-slate-900">
              B. Rencana Pelaksanaan Akad Nikah &amp; Mas Kawin
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label
                  htmlFor="rekom-akad-tanggal"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Tanggal Akad Nikah<span className="text-red-600">*</span>
                </label>
                <input
                  id="rekom-akad-tanggal"
                  type="date"
                  value={form.akadNikah.tanggalAkad}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      akadNikah: { ...prev.akadNikah, tanggalAkad: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="rekom-akad-jam"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Jam Akad (WIB)<span className="text-red-600">*</span>
                </label>
                <input
                  id="rekom-akad-jam"
                  type="time"
                  value={form.akadNikah.jamAkad}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      akadNikah: { ...prev.akadNikah, jamAkad: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="rekom-akad-alamat"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Tempat / Alamat Akad Nikah Tujuan
                </label>
                <input
                  id="rekom-akad-alamat"
                  type="text"
                  value={form.akadNikah.alamatAkad}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      akadNikah: {
                        ...prev.akadNikah,
                        alamatAkad: toTitleCase(e.target.value, true),
                      },
                    }))
                  }
                  placeholder="Contoh: Desa Mantingan RT 03 RW 02, Kec. Tahunan, Jepara"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl px-4 py-3 text-xs text-emerald-950">
              <strong>Info Hari Akad:</strong> {akadCalInfo.masehiLengkap} ·{' '}
              {akadCalInfo.hijriyahLengkap} · {akadCalInfo.wetonLabel} (Neptu{' '}
              {akadCalInfo.totalNeptu}) · {akadCalInfo.jawaLengkap}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="rekom-maskawin"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Mas Kawin / Mahar
                </label>
                <input
                  id="rekom-maskawin"
                  type="text"
                  value={form.akadNikah.masKawin}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      akadNikah: {
                        ...prev.akadNikah,
                        masKawin: toTitleCase(e.target.value, true),
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label
                  htmlFor="rekom-bayar"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Status Pembayaran
                </label>
                <select
                  id="rekom-bayar"
                  value={form.akadNikah.pembayaranMasKawin}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      akadNikah: {
                        ...prev.akadNikah,
                        pembayaranMasKawin: e.target.value as 'Tunai' | 'Hutang',
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  <option value="Tunai">Dibayar Tunai</option>
                  <option value="Hutang">Hutang</option>
                </select>
              </div>
            </div>
          </section>

          {/* C. Desa Asal & Penandatangan */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">
              C. Desa Asal (Kecamatan Batealit) &amp; Penandatangan N1 / Status
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="rekom-kop-desa"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Pilih Desa Asal di Kecamatan Batealit
                </label>
                <select
                  id="rekom-kop-desa"
                  value={form.profilDesa.desaId}
                  onChange={(e) => handleSelectDesaKop(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {DESA_BATEALIT.map((d) => (
                    <option key={d.desaId} value={d.desaId}>
                      Desa {d.namaDesa}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="rekom-kop-petinggi"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Nama Petinggi / Kepala Desa
                </label>
                <input
                  id="rekom-kop-petinggi"
                  type="text"
                  value={form.profilDesa.namaPetinggi}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      profilDesa: {
                        ...prev.profilDesa,
                        namaPetinggi: toTitleCase(e.target.value, true),
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label
                  htmlFor="rekom-kop-tgl"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Tanggal Surat
                </label>
                <input
                  id="rekom-kop-tgl"
                  type="date"
                  value={form.profilDesa.tanggalSurat}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      profilDesa: { ...prev.profilDesa, tanggalSurat: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </section>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
            >
              ← Kembali
            </button>
            <button
              type="button"
              onClick={() => setActiveStep(4)}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg"
            >
              Buka Pratinjau F4 &amp; Unduh Berkas →
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: PRATINJAU F4, CHECKLIST BERKAS REKOMENDASI, SIMPAN, & UNDUH PDF/WORD */}
      {activeStep === 4 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Checklist & Actions */}
          <aside className="lg:col-span-4 space-y-5 no-print">
            {/* Quick Manual KUA / PPN LN Field for Form N2 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">
                Tujuan KUA / PPN LN (Form N2 — Isi Manual)
              </h2>
              <div className="space-y-2.5">
                <div>
                  <label
                    htmlFor="rekom-quick-kua"
                    className="block text-[11px] font-medium text-slate-700 mb-1"
                  >
                    Kepala KUA / PPN LN
                  </label>
                  <input
                    id="rekom-quick-kua"
                    type="text"
                    value={tujuanKua}
                    onChange={(e) => setTujuanKua(toTitleCase(e.target.value, true))}
                    placeholder="Kosongkan untuk titik-titik manual"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rekom-quick-tempat"
                    className="block text-[11px] font-medium text-slate-700 mb-1"
                  >
                    di (Alamat / Kota KUA Tujuan)
                  </label>
                  <input
                    id="rekom-quick-tempat"
                    type="text"
                    value={tempatKuaTujuan}
                    onChange={(e) => setTempatKuaTujuan(toTitleCase(e.target.value, true))}
                    placeholder="Kosongkan untuk titik-titik manual"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  Checklist Berkas ({selectedDocs.length}/{REKOMENDASI_DOC_TEMPLATES.length})
                </h2>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedDocs(REKOMENDASI_DOC_TEMPLATES.map((d) => d.key))
                    }
                    className="font-semibold text-[#047857] hover:underline"
                  >
                    Pilih Semua
                  </button>
                  <span className="text-slate-300">·</span>
                  <button
                    type="button"
                    onClick={() => setSelectedDocs([])}
                    className="text-slate-500 hover:text-slate-900 hover:underline"
                  >
                    Hapus Semua
                  </button>
                </div>
              </div>

              {recommendN5 && (
                <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  Rekomendasi otomatis: Salah satu calon pengantin berusia di bawah 21 tahun,
                  sehingga <strong>Model N5 (Surat Izin Orang Tua)</strong> otomatis dicentang.
                </p>
              )}

              <div className="space-y-1.5">
                {REKOMENDASI_DOC_TEMPLATES.map((tpl) => {
                  const checked = selectedDocs.includes(tpl.key);
                  const viewing = previewDoc === tpl.key;
                  return (
                    <div
                      key={tpl.key}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl border transition-colors ${
                        viewing
                          ? 'bg-emerald-50/70 border-emerald-300'
                          : 'bg-white border-slate-200/80 hover:bg-slate-50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleDocSelection(tpl.key)}
                        aria-label={`${checked ? 'Batal pilih' : 'Pilih'} ${tpl.judul}`}
                        className="mt-0.5 text-[#047857] shrink-0"
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(tpl.key)}
                        className="flex-1 text-left min-w-0"
                      >
                        <p className="text-xs font-semibold text-slate-900 leading-snug">
                          {tpl.nomor}. {tpl.judul}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {tpl.subjudul}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(tpl.key)}
                        aria-label={`Pratinjau ${tpl.judul}`}
                        className="p-1 text-slate-400 hover:text-[#047857] shrink-0"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <button
                  type="button"
                  onClick={handleSaveRecord}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Simpan Data Rekomendasi
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={selectedDocs.length === 0 || exportingPdf}
                    onClick={handleDownloadPdf}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <Printer className="w-4 h-4 text-red-600" />
                    {exportingPdf ? 'Menyusun PDF...' : 'Download PDF (F4)'}
                  </button>
                  <button
                    type="button"
                    disabled={selectedDocs.length === 0 || exportingWord}
                    onClick={handleDownloadWord}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <FileDown className="w-4 h-4 text-blue-700" />
                    {exportingWord ? 'Menyusun Word...' : 'Download Word (.docx)'}
                  </button>
                </div>

                {downloadErrorMsg && (
                  <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                    {downloadErrorMsg}
                  </p>
                )}

                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Spesifikasi cetak: Kertas F4 (210 × 330 mm), Font Times New Roman 12 pt, Margin
                  Kiri &amp; Kanan 2,5 cm.
                </p>
              </div>
            </div>
          </aside>

          {/* Right Live F4 Preview Viewport */}
          <div className="lg:col-span-8 bg-slate-200/70 border border-slate-300 rounded-2xl overflow-hidden no-print">
            <div className="bg-white border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-[#047857] shrink-0" />
                <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                  {REKOMENDASI_DOC_TEMPLATES.find((d) => d.key === previewDoc)?.judul}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.1).toFixed(2))))}
                  aria-label="Perkecil pratinjau"
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono-tabular text-slate-700 w-12 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.1, Number((z + 0.1).toFixed(2))))}
                  aria-label="Perbesar pratinjau"
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-auto max-h-[840px] flex justify-center">
              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top center',
                  marginBottom: `${(zoom - 1) * 330}mm`,
                }}
                className="shadow-xl border border-slate-300 bg-white"
              >
                <DocumentTemplateRenderer
                  templateKey={previewDoc}
                  form={form}
                  rekomendasi={rekomendasiMeta}
                />
              </div>
            </div>
          </div>

          {/* Hidden Batch Render Container for PDF Export */}
          <div className="hidden" aria-hidden="true">
            <div ref={printAllContainerRef}>
              {selectedDocs.map((key) => (
                <DocumentTemplateRenderer
                  key={key}
                  templateKey={key}
                  form={form}
                  rekomendasi={rekomendasiMeta}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
