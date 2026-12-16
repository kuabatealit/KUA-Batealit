import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  CheckSquare,
  Download,
  Edit3,
  Eye,
  FileDown,
  FileText,
  Printer,
  Save,
  Square,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  collection,
  doc,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { syncPenghuluAssignment } from '../lib/penghulu-sync';
import {
  ALAMAT_KANTOR_KUA_BATEALIT,
  DESA_BATEALIT,
  getDefaultDesaProfile,
  slugifyDesa,
} from '../data/wilayah';
import {
  DOC_TEMPLATES,
  type CatinData,
  type DocTemplateKey,
  type OrangTuaPerson,
  type PendaftaranFormData,
  type PendaftaranNikahRecord,
} from '../types/kua';
import { createInitialPendaftaranForm } from '../utils/formDefaults';
import {
  isValidIsoDateString,
  mergePenghuluOptions,
  normalizeJamAkad,
  sanitizeAkadForRole,
  sanitizePhone,
  toTitleCase,
  validateNik,
} from '../utils/formatters';
import {
  calculateMasaIddah,
  calculateUsiaPadaTanggal,
  shouldRecommendN5,
  type JenisPerceraian,
  type KondisiIstriIddah,
} from '../utils/calculators';
import { getCalendarDetailForIsoDate } from '../utils/calendars';
import { NikInput } from '../components/form/NikInput';
import { AlamatCascadingInput } from '../components/form/AlamatCascadingInput';
import { CatinSectionCard, OrangTuaCard } from '../components/form/CatinOrangTuaCards';
import { DocumentTemplateRenderer } from '../components/documents/DocumentTemplates';
import { exportSelectedDocumentsToPdf } from '../utils/exportPdf';
import { exportSelectedDocumentsToWord } from '../utils/exportWord';

type FormStep = 1 | 2 | 3 | 4 | 5;

const STEPS: { step: FormStep; title: string; short: string }[] = [
  { step: 1, title: 'Calon Suami & Orang Tua', short: '1. Calon Suami' },
  { step: 2, title: 'Calon Istri & Orang Tua', short: '2. Calon Istri' },
  { step: 3, title: 'Wali, Akad, & Desa', short: '3. Wali & Akad' },
  { step: 4, title: 'Kuasa, Beda Data & Wali Hakim', short: '4. Opsional' },
  { step: 5, title: 'Pratinjau F4 & Unduh', short: '5. Pratinjau & Unduh' },
];

export function DaftarNikahPage() {
  const { firebaseUser, profile, desaProfiles, kuaProfile, penghuluRoster } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const routeState = location.state as {
    prefillWali?: { jenisWali: 'nasab' | 'hakim'; statusWali: string };
    loadRecord?: PendaftaranNikahRecord;
    editMode?: boolean;
    initialStep?: FormStep;
  } | null;

  const isAdminKua = profile?.role === 'admin_kua';
  const [editingRecord, setEditingRecord] = useState<PendaftaranNikahRecord | null>(() =>
    routeState?.loadRecord && routeState?.editMode ? routeState.loadRecord : null,
  );
  const isEditingExisting = Boolean(isAdminKua && editingRecord);

  const initialDesaId =
    profile?.role === 'admin_desa' && profile.desaId
      ? profile.desaId
      : 'batealit';

  const [form, setForm] = useState<PendaftaranFormData>(() => {
    if (routeState?.loadRecord) {
      const r = routeState.loadRecord;
      return {
        calonSuami: r.calonSuami,
        calonIstri: r.calonIstri,
        orangTuaSuami: r.orangTuaSuami,
        orangTuaIstri: r.orangTuaIstri,
        waliNikah: r.waliNikah,
        akadNikah: r.akadNikah,
        suratKuasa: r.suratKuasa,
        pernyataanBedaData: r.pernyataanBedaData,
        profilDesa: r.profilDesa,
      };
    }
    const base = createInitialPendaftaranForm(
      desaProfiles[initialDesaId] ?? getDefaultDesaProfile(initialDesaId),
    );
    // Apply Admin Desa own profile override if available
    if (profile?.role === 'admin_desa') {
      if (profile.namaDesa) base.profilDesa.namaDesa = profile.namaDesa;
      if (profile.namaPetinggi) base.profilDesa.namaPetinggi = profile.namaPetinggi;
      if (profile.alamatKantorDesa) {
        base.profilDesa.alamatKantorDesa = profile.alamatKantorDesa;
      }
    }
    return base;
  });

  const [activeStep, setActiveStep] = useState<FormStep>(
    routeState?.initialStep ?? 1,
  );
  const [previewDoc, setPreviewDoc] = useState<DocTemplateKey>('n1_suami');
  const [zoom, setZoom] = useState<number>(0.78);
  const [selectedDocs, setSelectedDocs] = useState<DocTemplateKey[]>(() => {
    const base: DocTemplateKey[] = [
      'n1_suami',
      'n1_istri',
      'n2',
      'n4',
      'pernyataan_status',
      'keterangan_wali',
      'sptjm',
    ];
    if (
      routeState?.loadRecord?.waliNikah?.waliHakimAktif ||
      routeState?.prefillWali?.jenisWali === 'hakim'
    ) {
      base.push('keterangan_wali_hakim', 'permohonan_wali_hakim');
    }
    return base;
  });

  const [saving, setSaving] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingWord, setExportingWord] = useState(false);
  const [downloadErrorMsg, setDownloadErrorMsg] = useState('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [saveErrorMsg, setSaveErrorMsg] = useState('');
  const [validationBanner, setValidationBanner] = useState<string[]>([]);
  const [iddahJenis, setIddahJenis] = useState<JenisPerceraian>('cerai_hidup');
  const [iddahKondisi, setIddahKondisi] = useState<KondisiIstriIddah>('masih_haid');
  const [iddahTglPeristiwa, setIddahTglPeristiwa] = useState('');

  const printAllContainerRef = useRef<HTMLDivElement>(null);

  const penghuluSelectOptions = useMemo(
    () =>
      mergePenghuluOptions(
        penghuluRoster.map((item) => item.nama),
        form.akadNikah.namaPenghulu,
      ),
    [penghuluRoster, form.akadNikah.namaPenghulu],
  );

  // Pick up prefilled Wali from CalculatorPage if present
  useEffect(() => {
    const raw = sessionStorage.getItem('kua_batealit_prefill_wali');
    if (routeState?.prefillWali || raw) {
      try {
        const parsed = routeState?.prefillWali ?? JSON.parse(raw || '{}');
        if (parsed?.statusWali) {
          const isHakim = parsed.jenisWali === 'hakim';
          setForm((prev) => ({
            ...prev,
            waliNikah: {
              ...prev.waliNikah,
              jenisWali: parsed.jenisWali || 'nasab',
              statusWali: parsed.statusWali,
              waliHakimAktif: isHakim ? true : prev.waliNikah.waliHakimAktif,
              nama: isHakim ? 'Kepala KUA Batealit' : prev.waliNikah.nama,
            },
          }));
          if (isHakim) {
            setSelectedDocs((prev) => {
              const next = new Set(prev);
              next.add('keterangan_wali_hakim');
              next.add('permohonan_wali_hakim');
              return Array.from(next);
            });
          }
        }
      } catch {
        // ignore invalid storage
      } finally {
        sessionStorage.removeItem('kua_batealit_prefill_wali');
      }
    }
  }, [routeState?.prefillWali]);

  // Age recommendation: auto-check Model N5 if either catin < 21 years old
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

  // Auto-sync "Samakan dengan Alamat Catin"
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
      let nextWali = prev.waliNikah;
      if (side === 'calonIstri' && prev.waliNikah.samakanAlamatCatin) {
        nextWali = { ...prev.waliNikah, alamat: { ...updatedCatin.alamat } };
      }
      return {
        ...prev,
        [side]: updatedCatin,
        [ortuKey]: nextOrtu,
        waliNikah: nextWali,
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

  const copyAyahIstriToWali = () => {
    const ayah = form.orangTuaIstri.ayah;
    setForm((prev) => ({
      ...prev,
      waliNikah: {
        ...prev.waliNikah,
        nama: ayah.nama,
        bin: ayah.binBinti,
        nik: ayah.nik,
        tempatLahir: ayah.tempatLahir,
        tanggalLahir: ayah.tanggalLahir,
        kewarganegaraan: ayah.kewarganegaraan,
        agama: ayah.agama,
        pekerjaan: ayah.pekerjaan,
        alamat: { ...ayah.alamat },
        jenisWali: 'nasab',
        statusWali: 'Ayah Kandung',
      },
    }));
  };

  const collectValidationErrors = (): string[] => {
    const errors: string[] = [];

    if (form.calonSuami.nama.trim().length < 2) {
      errors.push('Nama Calon Suami wajib diisi minimal 2 karakter.');
    }
    if (!validateNik(form.calonSuami.nik).isValid) {
      errors.push('NIK Calon Suami wajib tepat 16 digit angka.');
    }
    if (form.calonIstri.nama.trim().length < 2) {
      errors.push('Nama Calon Istri wajib diisi minimal 2 karakter.');
    }
    if (!validateNik(form.calonIstri.nik).isValid) {
      errors.push('NIK Calon Istri wajib tepat 16 digit angka.');
    }

    // Orang tua NIK validation (if not almarhum or if filled)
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
      {
        label: 'NIK Wali Nikah',
        nik: form.waliNikah.nik,
        required: form.waliNikah.jenisWali === 'nasab',
      },
    ];

    if (form.suratKuasa.aktif || selectedDocs.includes('surat_kuasa')) {
      if (form.suratKuasa.pemberiNik.trim()) {
        nikChecks.push({
          label: 'NIK Pemberi Kuasa',
          nik: form.suratKuasa.pemberiNik,
          required: true,
        });
      }
      nikChecks.push({
        label: 'NIK Penerima Kuasa',
        nik: form.suratKuasa.penerimaNik,
        required: true,
      });
    }

    if (form.pernyataanBedaData.aktif || selectedDocs.includes('beda_data')) {
      if (form.pernyataanBedaData.pembuatNik.trim()) {
        nikChecks.push({
          label: 'NIK Pembuat Pernyataan Beda Data',
          nik: form.pernyataanBedaData.pembuatNik,
          required: true,
        });
      }
    }

    for (const check of nikChecks) {
      if (check.required || check.nik.trim().length > 0) {
        if (!validateNik(check.nik).isValid) {
          errors.push(`${check.label} wajib tepat 16 digit angka.`);
        }
      }
    }

    if (form.waliNikah.nama.trim().length < 2) {
      errors.push('Nama Wali Nikah wajib diisi minimal 2 karakter.');
    }
    if (!isValidIsoDateString(form.akadNikah.tanggalAkad)) {
      errors.push('Tanggal Akad Nikah wajib berformat tanggal yang valid.');
    }
    if (!normalizeJamAkad(form.akadNikah.jamAkad)) {
      errors.push('Jam Akad Nikah wajib dipilih (format HH:MM).');
    }
    if (form.akadNikah.alamatAkad.trim().length < 3) {
      errors.push('Alamat / Lokasi Akad Nikah wajib diisi minimal 3 karakter.');
    }

    return errors;
  };

  const handleSaveToFirestore = async () => {
    setSaveSuccessMsg('');
    setSaveErrorMsg('');
    const errors = collectValidationErrors();
    if (errors.length > 0) {
      setValidationBanner(errors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setValidationBanner([]);
    if (!firebaseUser) return;

    setSaving(true);
    try {
      const desaSlug = slugifyDesa(
        form.profilDesa.namaDesa || form.akadNikah.desaAkad || 'Batealit',
      ).slice(0, 60);
      const rolePengisi = profile?.role || 'umum';
      const sanitizedAkad = sanitizeAkadForRole(
        form.akadNikah,
        rolePengisi,
        editingRecord?.akadNikah?.namaPenghulu,
      );
      const normalizedJam = normalizeJamAkad(sanitizedAkad.jamAkad) || '09:00';
      const cleanAlamatAkad = sanitizedAkad.alamatAkad.trim().slice(0, 300);
      const cleanDesaAkad = (
        sanitizedAkad.desaAkad.trim() ||
        form.profilDesa.namaDesa.trim() ||
        'Batealit'
      ).slice(0, 80);
      const cleanSuami = toTitleCase(form.calonSuami.nama.trim()).slice(0, 120);
      const cleanIstri = toTitleCase(form.calonIstri.nama.trim()).slice(0, 120);
      const cleanWali = toTitleCase(form.waliNikah.nama.trim()).slice(0, 120);
      const cleanModin = toTitleCase((sanitizedAkad.namaModin || '').trim()).slice(0, 120);
      const cleanPenghulu =
        rolePengisi === 'admin_kua'
          ? (sanitizedAkad.namaPenghulu || '').trim().slice(0, 120)
          : '';

      const sanitizedForm: PendaftaranFormData = {
        ...form,
        akadNikah: {
          ...sanitizedAkad,
          jamAkad: normalizedJam,
          alamatAkad: cleanAlamatAkad,
          desaAkad: cleanDesaAkad,
        },
      };

      if (isEditingExisting && editingRecord) {
        // Admin KUA editing existing registration submitted by umum, admin_desa, or admin_kua
        await updateDoc(doc(db, 'pendaftaran_nikah', editingRecord.id), {
          ...sanitizedForm,
          desaId: desaSlug,
          updatedAt: serverTimestamp(),
        });

        if (editingRecord.jadwalPublikId) {
          const baseJadwalUpdate = {
            namaCalonSuami: cleanSuami,
            namaCalonIstri: cleanIstri,
            namaWali: cleanWali,
            alamatAkad: cleanAlamatAkad,
            desaAkad: cleanDesaAkad,
            lokasiTipe: sanitizedForm.akadNikah.lokasiTipe,
            tanggalAkad: sanitizedForm.akadNikah.tanggalAkad,
            jamAkad: normalizedJam,
            updatedAt: serverTimestamp(),
          };

          try {
            await updateDoc(doc(db, 'jadwal_publik', editingRecord.jadwalPublikId), {
              ...baseJadwalUpdate,
              namaModin: cleanModin,
              namaPenghulu: cleanPenghulu,
            });
          } catch (err) {
            const code = (err as { code?: string })?.code || '';
            if (code === 'permission-denied') {
              try {
                await updateDoc(doc(db, 'jadwal_publik', editingRecord.jadwalPublikId), {
                  ...baseJadwalUpdate,
                  namaModin: cleanModin,
                });
              } catch (err2) {
                const code2 = (err2 as { code?: string })?.code || '';
                if (code2 === 'permission-denied') {
                  try {
                    await updateDoc(
                      doc(db, 'jadwal_publik', editingRecord.jadwalPublikId),
                      baseJadwalUpdate,
                    );
                  } catch (err3) {
                    const code3 = (err3 as { code?: string })?.code || '';
                    if (code3 !== 'permission-denied' && code3 !== 'not-found') {
                      throw err3;
                    }
                  }
                } else if (code2 !== 'not-found') {
                  throw err2;
                }
              }
            } else if (code !== 'not-found') {
              throw err;
            }
          }

          try {
            await syncPenghuluAssignment({
              jadwalId: editingRecord.jadwalPublikId,
              namaPenghulu: cleanPenghulu,
              uid: firebaseUser.uid,
            });
          } catch {
            // Non-blocking mirror sync
          }
        }

        setSaveSuccessMsg(
          'Perubahan data pendaftaran berhasil disimpan dan disinkronkan ke Kalender Jadwal Nikah!',
        );
        setActiveStep(5);
        return;
      }

      const pendaftaranRef = doc(collection(db, 'pendaftaran_nikah'));
      const jadwalRef = doc(collection(db, 'jadwal_publik'));

      const commitRegistration = async (
        includeModinInPublic: boolean,
        includePenghuluInPublic: boolean,
      ) => {
        const batch = writeBatch(db);

        // Atomic write 1: Full registration archive (RBAC protected)
        batch.set(pendaftaranRef, {
          ...sanitizedForm,
          desaId: desaSlug,
          createdBy: firebaseUser.uid,
          rolePengisi,
          statusVerifikasi: 'menunggu',
          catatanVerifikasi: '',
          jadwalPublikId: jadwalRef.id,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        // Atomic write 2: Public calendar entry (strictly non-PII display fields)
        batch.set(jadwalRef, {
          namaCalonSuami: cleanSuami,
          namaCalonIstri: cleanIstri,
          namaWali: cleanWali,
          ...(includeModinInPublic ? { namaModin: cleanModin } : {}),
          ...(includePenghuluInPublic && rolePengisi === 'admin_kua'
            ? { namaPenghulu: cleanPenghulu }
            : {}),
          alamatAkad: cleanAlamatAkad,
          desaAkad: cleanDesaAkad,
          lokasiTipe: sanitizedForm.akadNikah.lokasiTipe,
          tanggalAkad: sanitizedForm.akadNikah.tanggalAkad,
          jamAkad: normalizedJam,
          sumber: 'form_online',
          pendaftaranId: pendaftaranRef.id,
          createdBy: firebaseUser.uid,
          rolePengisi,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await batch.commit();
      };

      try {
        await commitRegistration(true, rolePengisi === 'admin_kua');
      } catch (err) {
        const code = (err as { code?: string })?.code || '';
        if (code === 'permission-denied') {
          try {
            await commitRegistration(true, false);
          } catch (err2) {
            const code2 = (err2 as { code?: string })?.code || '';
            if (code2 === 'permission-denied') {
              await commitRegistration(false, false);
            } else {
              throw err2;
            }
          }
        } else {
          throw err;
        }
      }

      if (rolePengisi === 'admin_kua' && cleanPenghulu) {
        try {
          await syncPenghuluAssignment({
            jadwalId: jadwalRef.id,
            namaPenghulu: cleanPenghulu,
            uid: firebaseUser.uid,
          });
        } catch {
          // Non-blocking mirror sync
        }
      }

      setSaveSuccessMsg(
        'Pendaftaran nikah berhasil disimpan! Jadwal akad nikah otomatis tampil di Dasbor Kalender Publik dan berkas F4 siap diunduh.',
      );
      setActiveStep(5);
    } catch (error) {
      const code = (error as { code?: string })?.code || '';
      const msg = error instanceof Error ? error.message : String(error);
      try {
        handleFirestoreError(error, OperationType.WRITE, 'pendaftaran_nikah+jadwal_publik');
      } catch {
        // Structured FirestoreErrorInfo logged to console; render actionable UI recovery instead of losing form input
      }
      if (code === 'permission-denied' || msg.includes('Missing or insufficient permissions')) {
        setSaveErrorMsg(
          'Izin penyimpanan ke database Firebase ditolak (Missing or insufficient permissions). Pastikan aturan firestore.rules terbaru sudah dipublikasikan di Firebase Console proyek kua-batealit-web. Data isian Anda tetap aman dan berkas F4 tetap dapat diunduh sebagai PDF/Word.',
        );
      } else {
        setSaveErrorMsg(
          `Gagal menyimpan pendaftaran ke database: ${msg}. Data formulir Anda tetap aman dan berkas F4 tetap dapat diunduh sebagai PDF/Word.`,
        );
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = async () => {
    setDownloadErrorMsg('');
    if (selectedDocs.length === 0) return;
    setExportingPdf(true);
    try {
      await exportSelectedDocumentsToPdf(
        printAllContainerRef.current,
        `Berkas_Nikah_KUA_Batealit_${form.calonSuami.nama || 'Suami'}_${form.calonIstri.nama || 'Istri'}`,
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
      await exportSelectedDocumentsToWord(form, selectedDocs, kuaProfile);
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
            Single-Input Pemberkasan 9 Dokumen F4 · KUA Batealit
          </p>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">
            {isEditingExisting
              ? 'Edit Data Pendaftaran Nikah (Admin KUA)'
              : 'Form Pendaftaran Nikah'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Seluruh input teks otomatis berformat Capitalize Each Word dan NIK wajib tepat 16
            digit angka.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(isEditingExisting ? '/admin/pendaftaran' : '/riwayat')}
          className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0"
        >
          {isEditingExisting ? 'Kembali ke Arsip Pendaftaran' : 'Lihat Riwayat Pendaftaran'}
        </button>
      </div>

      {/* Admin KUA Edit Mode Banner */}
      {isEditingExisting && editingRecord && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
          <div className="flex items-start gap-2.5 text-xs text-amber-950">
            <Edit3 className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Mode Edit Admin KUA — Memperbarui Pendaftaran:{' '}
                {editingRecord.calonSuami?.nama} &amp; {editingRecord.calonIstri?.nama}
              </p>
              <p className="text-amber-800 mt-0.5">
                Pengisi awal:{' '}
                <strong>
                  {editingRecord.rolePengisi === 'admin_desa'
                    ? 'Admin Desa'
                    : editingRecord.rolePengisi === 'admin_kua'
                      ? 'Admin KUA'
                      : 'Masyarakat Umum'}
                </strong>{' '}
                · Perubahan akan langsung memperbarui arsip pendaftaran &amp; jadwal kalender
                publik.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveToFirestore}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingRecord(null);
                setForm(
                  createInitialPendaftaranForm(
                    desaProfiles[initialDesaId] ?? getDefaultDesaProfile(initialDesaId),
                  ),
                );
                setSaveSuccessMsg('');
                setActiveStep(1);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-amber-900 bg-white border border-amber-300 hover:bg-amber-100/60 rounded-lg"
            >
              <X className="w-3.5 h-3.5" />
              Batal Edit
            </button>
          </div>
        </div>
      )}

      {/* Stepper Tabs */}
      <nav
        aria-label="Tahapan formulir pendaftaran nikah"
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

      {/* Validation Alert Banner */}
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

      {saveErrorMsg && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-sm text-red-900 no-print"
        >
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <p className="font-semibold">{saveErrorMsg}</p>
            <Link
              to="/panduan-deploy"
              className="inline-block text-xs font-semibold text-red-800 underline hover:text-red-950"
            >
              Buka Panduan &amp; Salin firestore.rules Terbaru →
            </Link>
          </div>
        </div>
      )}

      {saveSuccessMsg && (
        <div
          role="status"
          className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3 text-sm text-emerald-900 no-print"
        >
          <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">{saveSuccessMsg}</p>
          </div>
        </div>
      )}

      {/* STEP 1: CALON SUAMI & ORANG TUA SUAMI */}
      {activeStep === 1 && (
        <div className="space-y-6">
          <CatinSectionCard
            title="A. Data Calon Suami"
            idPrefix="suami"
            data={form.calonSuami}
            usiaInfo={usiaSuami}
            onChange={(next) => updateCatin('calonSuami', () => next)}
          />
          <OrangTuaCard
            title="B. Data Ayah Calon Suami"
            idPrefix="ayah-suami"
            data={form.orangTuaSuami.ayah}
            catinAlamat={form.calonSuami.alamat}
            binLabel="Bin (Nama Kakek)"
            onChange={(next) => updateOrtu('orangTuaSuami', 'ayah', () => next)}
          />
          <OrangTuaCard
            title="C. Data Ibu Calon Suami"
            idPrefix="ibu-suami"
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
            idPrefix="istri"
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
                  Karena Calon Istri berstatus Janda, pastikan masa iddah telah berakhir pada
                  tanggal rencana akad ({form.akadNikah.tanggalAkad}).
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
              {iddahTglPeristiwa && (() => {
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
            idPrefix="ayah-istri"
            data={form.orangTuaIstri.ayah}
            catinAlamat={form.calonIstri.alamat}
            binLabel="Bin (Nama Kakek)"
            onChange={(next) => updateOrtu('orangTuaIstri', 'ayah', () => next)}
          />
          <OrangTuaCard
            title="C. Data Ibu Calon Istri"
            idPrefix="ibu-istri"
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
              Lanjut ke Wali &amp; Rencana Akad →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: WALI NIKAH, RENCANA AKAD, & PROFIL DESA KOP */}
      {activeStep === 3 && (
        <div className="space-y-6">
          {/* Wali Nikah */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">A. Data Wali Nikah</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Otomatis masuk ke Surat Keterangan Wali, SPTJM, dan Kalender Jadwal Publik.
                </p>
              </div>
              <button
                type="button"
                onClick={copyAyahIstriToWali}
                className="px-3.5 py-2 text-xs font-semibold text-[#047857] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg"
              >
                Salin dari Data Ayah Calon Istri
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="wali-jenis"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Jenis Perwalian
                </label>
                <select
                  id="wali-jenis"
                  value={form.waliNikah.jenisWali}
                  onChange={(e) => {
                    const jw = e.target.value as 'nasab' | 'hakim';
                    setForm((prev) => ({
                      ...prev,
                      waliNikah: {
                        ...prev.waliNikah,
                        jenisWali: jw,
                        statusWali:
                          jw === 'hakim'
                            ? 'Wali Hakim (Kepala KUA Batealit)'
                            : 'Ayah Kandung',
                        nama:
                          jw === 'hakim'
                            ? 'Kepala KUA Batealit'
                            : prev.waliNikah.nama,
                      },
                    }));
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  <option value="nasab">Wali Nasab</option>
                  <option value="hakim">Wali Hakim (Kepala KUA Batealit)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="wali-status"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Status / Hubungan Wali
                </label>
                <input
                  id="wali-status"
                  type="text"
                  value={form.waliNikah.statusWali}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      waliNikah: {
                        ...prev.waliNikah,
                        statusWali: toTitleCase(e.target.value, true),
                      },
                    }))
                  }
                  placeholder="Ayah Kandung / Saudara Laki-laki Sekandung"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="wali-nama"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Nama Lengkap Wali<span className="text-red-600">*</span>
                </label>
                <input
                  id="wali-nama"
                  type="text"
                  value={form.waliNikah.nama}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      waliNikah: {
                        ...prev.waliNikah,
                        nama: toTitleCase(e.target.value, true),
                      },
                    }))
                  }
                  placeholder="Contoh: H. Ahmad Sholihin"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="wali-bin"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Bin
                </label>
                <input
                  id="wali-bin"
                  type="text"
                  value={form.waliNikah.bin}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      waliNikah: {
                        ...prev.waliNikah,
                        bin: toTitleCase(e.target.value, true),
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <NikInput
                id="wali-nik"
                label="NIK Wali Nikah"
                required={form.waliNikah.jenisWali === 'nasab'}
                value={form.waliNikah.nik}
                onChange={(nik) =>
                  setForm((prev) => ({
                    ...prev,
                    waliNikah: { ...prev.waliNikah, nik },
                  }))
                }
              />

              <div>
                <label
                  htmlFor="wali-pekerjaan"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Pekerjaan Wali
                </label>
                <input
                  id="wali-pekerjaan"
                  type="text"
                  value={form.waliNikah.pekerjaan}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      waliNikah: {
                        ...prev.waliNikah,
                        pekerjaan: toTitleCase(e.target.value, true),
                      },
                    }))
                  }
                  placeholder="Wiraswasta / Petani / PNS"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="wali-tempat-lahir"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Tempat Lahir Wali
                </label>
                <input
                  id="wali-tempat-lahir"
                  type="text"
                  value={form.waliNikah.tempatLahir}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      waliNikah: {
                        ...prev.waliNikah,
                        tempatLahir: toTitleCase(e.target.value, true),
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="wali-tgl-lahir"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Tanggal Lahir Wali
                </label>
                <input
                  id="wali-tgl-lahir"
                  type="date"
                  value={form.waliNikah.tanggalLahir}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      waliNikah: { ...prev.waliNikah, tanggalLahir: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.waliNikah.samakanAlamatCatin}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setForm((prev) => ({
                    ...prev,
                    waliNikah: {
                      ...prev.waliNikah,
                      samakanAlamatCatin: checked,
                      alamat: checked ? { ...prev.calonIstri.alamat } : prev.waliNikah.alamat,
                    },
                  }));
                }}
                className="rounded border-slate-300 text-[#047857] focus:ring-[#047857]"
              />
              Samakan dengan Alamat Calon Istri
            </label>

            <AlamatCascadingInput
              idPrefix="wali-alamat"
              label="Alamat Wali Nikah"
              disabled={form.waliNikah.samakanAlamatCatin}
              value={form.waliNikah.alamat}
              onChange={(alamat) =>
                setForm((prev) => ({
                  ...prev,
                  waliNikah: { ...prev.waliNikah, alamat },
                }))
              }
            />
          </section>

          {/* Rencana Akad Nikah */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <h2 className="text-xl font-bold text-slate-900">
              B. Rencana Pelaksanaan Akad Nikah &amp; Mas Kawin
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label
                  htmlFor="akad-tanggal"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Tanggal Akad Nikah<span className="text-red-600">*</span>
                </label>
                <input
                  id="akad-tanggal"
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
                  htmlFor="akad-jam"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Jam Akad (WIB)<span className="text-red-600">*</span>
                </label>
                <input
                  id="akad-jam"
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

              <div>
                <label
                  htmlFor="akad-lokasi-tipe"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Tempat Pelaksanaan
                </label>
                <select
                  id="akad-lokasi-tipe"
                  value={form.akadNikah.lokasiTipe}
                  onChange={(e) => {
                    const tipe = e.target.value as 'kua' | 'luar_kua';
                    setForm((prev) => ({
                      ...prev,
                      akadNikah: {
                        ...prev.akadNikah,
                        lokasiTipe: tipe,
                        alamatAkad:
                          tipe === 'kua'
                            ? ALAMAT_KANTOR_KUA_BATEALIT
                            : prev.calonIstri.alamat.alamatLengkap || '',
                      },
                    }));
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  <option value="kua">Di Kantor KUA Batealit</option>
                  <option value="luar_kua">Di Luar KUA (Rumah / Masjid / Gedung)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="akad-desa"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Desa Lokasi Akad
                </label>
                <select
                  id="akad-desa"
                  value={form.akadNikah.desaAkad}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      akadNikah: { ...prev.akadNikah, desaAkad: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {DESA_BATEALIT.map((d) => (
                    <option key={d.desaId} value={d.namaDesa}>
                      Desa {d.namaDesa}
                    </option>
                  ))}
                </select>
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
                  htmlFor="akad-alamat"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Alamat Lengkap Lokasi Akad Nikah<span className="text-red-600">*</span>
                </label>
                <input
                  id="akad-alamat"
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
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label
                  htmlFor="akad-modin"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Nama Modin (Tampil di Dasbor Jadwal)
                </label>
                <input
                  id="akad-modin"
                  type="text"
                  value={form.akadNikah.namaModin || ''}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      akadNikah: {
                        ...prev.akadNikah,
                        namaModin: toTitleCase(e.target.value, true),
                      },
                    }))
                  }
                  placeholder="Contoh: H. Moh. Ridwan"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            {isAdminKua && (
              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="akad-penghulu"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-800"
                  >
                    <Award className="w-3.5 h-3.5 text-[#D97706]" />
                    Penghulu yang Menghadiri{' '}
                    <span className="font-normal text-[#047857]">
                      (Khusus Admin KUA · Pilih dari Daftar Penghulu)
                    </span>
                  </label>
                  <Link
                    to="/admin/profil#daftar-penghulu"
                    className="text-xs font-semibold text-[#047857] hover:underline"
                  >
                    + Kelola Daftar Penghulu
                  </Link>
                </div>
                <select
                  id="akad-penghulu"
                  value={form.akadNikah.namaPenghulu || ''}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      akadNikah: {
                        ...prev.akadNikah,
                        namaPenghulu: e.target.value,
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-emerald-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
                >
                  <option value="">-- Pilih Penghulu yang Menghadiri --</option>
                  {penghuluSelectOptions.map((nama) => (
                    <option key={nama} value={nama}>
                      {nama}
                    </option>
                  ))}
                </select>
                {penghuluRoster.length === 0 && (
                  <p className="text-[11px] text-amber-800">
                    Daftar Penghulu belum diisi. Tambahkan nama penghulu terlebih dahulu di menu{' '}
                    <Link
                      to="/admin/profil#daftar-penghulu"
                      className="font-semibold underline hover:text-amber-950"
                    >
                      Profil KUA &amp; Daftar Penghulu
                    </Link>
                    .
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="akad-maskawin"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Mas Kawin / Mahar
                </label>
                <input
                  id="akad-maskawin"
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
                  htmlFor="akad-bayar"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Status Pembayaran
                </label>
                <select
                  id="akad-bayar"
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

          {/* Profil Desa untuk Kop Surat & Tanda Tangan Petinggi */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">
              C. Kop Surat Desa &amp; Penandatangan (Model N1, Status, Wali)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="kop-desa"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Pilih Desa di Kecamatan Batealit
                </label>
                <select
                  id="kop-desa"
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
                  htmlFor="kop-petinggi"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Nama Petinggi / Kepala Desa
                </label>
                <input
                  id="kop-petinggi"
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
                  htmlFor="kop-tgl-surat"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Tanggal Surat
                </label>
                <input
                  id="kop-tgl-surat"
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
              <div className="sm:col-span-2 lg:col-span-3">
                <label
                  htmlFor="kop-alamat"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Alamat Kantor Desa (Kop Surat Keterangan Wali)
                </label>
                <input
                  id="kop-alamat"
                  type="text"
                  value={form.profilDesa.alamatKantorDesa}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      profilDesa: {
                        ...prev.profilDesa,
                        alamatKantorDesa: toTitleCase(e.target.value, true),
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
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
              Lanjut ke Berkas Opsional →
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: SURAT KUASA & SURAT PERNYATAAN BEDA DATA */}
      {activeStep === 4 && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Berkas 8 — Surat Kuasa (Opsional)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Isi bagian ini apabila pendaftaran nikah diwakilkan oleh pihak lain.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.suratKuasa.aktif}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setForm((prev) => ({
                      ...prev,
                      suratKuasa: { ...prev.suratKuasa, aktif: checked },
                    }));
                    if (checked) {
                      setSelectedDocs((prev) =>
                        prev.includes('surat_kuasa') ? prev : [...prev, 'surat_kuasa'],
                      );
                    }
                  }}
                />
                Aktifkan Surat Kuasa
              </label>
            </div>

            {form.suratKuasa.aktif && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nama Pemberi Kuasa (Kosongkan = Calon Suami)
                  </label>
                  <input
                    type="text"
                    value={form.suratKuasa.pemberiNama}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        suratKuasa: {
                          ...prev.suratKuasa,
                          pemberiNama: toTitleCase(e.target.value, true),
                        },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <NikInput
                  id="kuasa-pemberi-nik"
                  label="NIK Pemberi Kuasa"
                  required={false}
                  value={form.suratKuasa.pemberiNik}
                  onChange={(nik) =>
                    setForm((prev) => ({
                      ...prev,
                      suratKuasa: { ...prev.suratKuasa, pemberiNik: nik },
                    }))
                  }
                />
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nama Penerima Kuasa
                  </label>
                  <input
                    type="text"
                    value={form.suratKuasa.penerimaNama}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        suratKuasa: {
                          ...prev.suratKuasa,
                          penerimaNama: toTitleCase(e.target.value, true),
                        },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <NikInput
                  id="kuasa-penerima-nik"
                  label="NIK Penerima Kuasa"
                  required={form.suratKuasa.aktif}
                  value={form.suratKuasa.penerimaNik}
                  onChange={(nik) =>
                    setForm((prev) => ({
                      ...prev,
                      suratKuasa: { ...prev.suratKuasa, penerimaNik: nik },
                    }))
                  }
                />
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Alamat Penerima Kuasa
                  </label>
                  <input
                    type="text"
                    value={form.suratKuasa.penerimaAlamat}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        suratKuasa: {
                          ...prev.suratKuasa,
                          penerimaAlamat: toTitleCase(e.target.value, true),
                        },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            )}
          </section>

          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Berkas 9 — Surat Pernyataan Pilihan / Beda Data (Opsional)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Digunakan apabila ada perbedaan penulisan antara KTP, KK, Akta Kelahiran,
                  atau Ijazah.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.pernyataanBedaData.aktif}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setForm((prev) => ({
                      ...prev,
                      pernyataanBedaData: { ...prev.pernyataanBedaData, aktif: checked },
                    }));
                    if (checked) {
                      setSelectedDocs((prev) =>
                        prev.includes('beda_data') ? prev : [...prev, 'beda_data'],
                      );
                    }
                  }}
                />
                Aktifkan Beda Data
              </label>
            </div>

            {form.pernyataanBedaData.aktif && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Data yang Dipilih
                  </label>
                  <select
                    value={form.pernyataanBedaData.pilihanField}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        pernyataanBedaData: {
                          ...prev.pernyataanBedaData,
                          pilihanField: e.target.value as
                            | 'Nama Catin'
                            | 'Nama Ayah'
                            | 'Tanggal Lahir',
                        },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="Nama Catin">Nama Catin</option>
                    <option value="Nama Ayah">Nama Ayah</option>
                    <option value="Tanggal Lahir">Tanggal Lahir</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Sesuai Dokumen Acuan
                  </label>
                  <select
                    value={form.pernyataanBedaData.dokumenAcuan}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        pernyataanBedaData: {
                          ...prev.pernyataanBedaData,
                          dokumenAcuan: e.target.value as
                            | 'KTP'
                            | 'Kartu Keluarga'
                            | 'Akta Kelahiran'
                            | 'Ijazah',
                        },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="KTP">KTP</option>
                    <option value="Kartu Keluarga">Kartu Keluarga</option>
                    <option value="Akta Kelahiran">Akta Kelahiran</option>
                    <option value="Ijazah">Ijazah</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nilai Data yang Dipilih
                  </label>
                  <input
                    type="text"
                    value={form.pernyataanBedaData.nilaiYangDipilih}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        pernyataanBedaData: {
                          ...prev.pernyataanBedaData,
                          nilaiYangDipilih: toTitleCase(e.target.value, true),
                        },
                      }))
                    }
                    placeholder="Contoh: Muhammad Rizal Pratama"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            )}
          </section>

          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Berkas 10 &amp; 11 — Surat Keterangan &amp; Permohonan Wali Hakim (Opsional)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Aktifkan apabila mempelai wanita menggunakan Wali Hakim (Kepala KUA Batealit).
                  Menghasilkan Surat Keterangan Wali Hakim (kop resmi Kabupaten Jepara) dan Surat
                  Permohonan Menjadi Wali Hakim kepada Kepala KUA.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  id="toggle-wali-hakim"
                  type="checkbox"
                  checked={Boolean(form.waliNikah.waliHakimAktif)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setForm((prev) => ({
                      ...prev,
                      waliNikah: {
                        ...prev.waliNikah,
                        waliHakimAktif: checked,
                        jenisWali: checked ? 'hakim' : prev.waliNikah.jenisWali,
                        statusWali: checked
                          ? 'Wali Hakim (Kepala KUA Batealit)'
                          : prev.waliNikah.statusWali,
                        nama:
                          checked && !prev.waliNikah.nama.trim()
                            ? 'Kepala KUA Batealit'
                            : prev.waliNikah.nama,
                      },
                    }));
                    setSelectedDocs((prev) => {
                      const next = new Set(prev);
                      if (checked) {
                        next.add('keterangan_wali_hakim');
                        next.add('permohonan_wali_hakim');
                      } else {
                        next.delete('keterangan_wali_hakim');
                        next.delete('permohonan_wali_hakim');
                      }
                      return Array.from(next);
                    });
                  }}
                />
                Aktifkan Berkas Wali Hakim
              </label>
            </div>

            {form.waliNikah.waliHakimAktif && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label
                    htmlFor="wali-hakim-nomor"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Nomor Surat Keterangan Wali Hakim (Desa)
                  </label>
                  <input
                    id="wali-hakim-nomor"
                    type="text"
                    value={form.waliNikah.nomorSuratWaliHakim || ''}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        waliNikah: {
                          ...prev.waliNikah,
                          nomorSuratWaliHakim: e.target.value,
                        },
                      }))
                    }
                    placeholder="Kosongkan untuk mengikuti Nomor Surat Wali"
                    className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label
                    htmlFor="wali-hakim-sebab-preset"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Pilih Sebab / Alasan Wali Hakim (Cepat)
                  </label>
                  <select
                    id="wali-hakim-sebab-preset"
                    value=""
                    onChange={(e) => {
                      if (!e.target.value) return;
                      setForm((prev) => ({
                        ...prev,
                        waliNikah: {
                          ...prev.waliNikah,
                          sebabWaliHakim: e.target.value,
                        },
                      }));
                    }}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="">-- Pilih Alasan Standar PMA --</option>
                    <option value="tidak mempunyai wali nasab sama sekali">
                      Tidak mempunyai wali nasab sama sekali
                    </option>
                    <option value="wali nasab tidak diketahui keberadaannya (mafqud)">
                      Wali nasab tidak diketahui keberadaannya (Mafqud)
                    </option>
                    <option value="wali nasab berada di tempat yang sangat jauh / tidak dapat dihadirkan">
                      Wali nasab berada di tempat jauh / tidak dapat dihadirkan
                    </option>
                    <option value="wali nasab beragama non-Islam (tidak memenuhi syarat wali)">
                      Wali nasab tidak memenuhi syarat syari (beragama non-Islam)
                    </option>
                    <option value="wali nasab enggan / adhol berdasarkan Penetapan Pengadilan Agama">
                      Wali Adhol (dengan Penetapan Pengadilan Agama)
                    </option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="wali-hakim-sebab"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Alasan / Sebab Penggunaan Wali Hakim (Tercetak di Kedua Surat)
                  </label>
                  <input
                    id="wali-hakim-sebab"
                    type="text"
                    value={form.waliNikah.sebabWaliHakim || ''}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        waliNikah: {
                          ...prev.waliNikah,
                          sebabWaliHakim: e.target.value,
                        },
                      }))
                    }
                    placeholder="Contoh: tidak mempunyai wali nasab yang memenuhi syarat sebagai wali nikah"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="wali-hakim-keterangan"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Keterangan Tambahan / Nomor Penetapan PA (Opsional)
                  </label>
                  <input
                    id="wali-hakim-keterangan"
                    type="text"
                    value={form.waliNikah.keteranganWaliHakim || ''}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        waliNikah: {
                          ...prev.waliNikah,
                          keteranganWaliHakim: e.target.value,
                        },
                      }))
                    }
                    placeholder="Contoh: Sesuai Surat Pernyataan Saksi Keluarga / Penetapan PA Jepara No. ..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            )}
          </section>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setActiveStep(3)}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
            >
              ← Kembali
            </button>
            <button
              type="button"
              onClick={() => setActiveStep(5)}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg"
            >
              Buka Pratinjau F4 &amp; Unduh Berkas →
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: PRATINJAU F4, CHECKLIST BERKAS, SIMPAN, & UNDUH PDF/WORD */}
      {activeStep === 5 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Checklist & Actions */}
          <aside className="lg:col-span-4 space-y-5 no-print">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  Checklist Berkas ({selectedDocs.length}/{DOC_TEMPLATES.length})
                </h2>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedDocs(DOC_TEMPLATES.map((d) => d.key))}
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

              <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
                {DOC_TEMPLATES.map((tpl) => {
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
                  disabled={saving}
                  onClick={handleSaveToFirestore}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {saving
                    ? isEditingExisting
                      ? 'Menyimpan Perubahan...'
                      : 'Menyimpan & Sinkron Jadwal...'
                    : isEditingExisting
                      ? 'Simpan Perubahan Pendaftaran & Jadwal'
                      : 'Simpan & Sinkron ke Kalender Publik'}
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
                  Spesifikasi cetak: Kertas F4 (210 × 330 mm), Font Times New Roman 12 pt,
                  Margin Kiri &amp; Kanan 2,5 cm.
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
                  {DOC_TEMPLATES.find((d) => d.key === previewDoc)?.judul}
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
                  kuaProfile={kuaProfile}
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
                  kuaProfile={kuaProfile}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
