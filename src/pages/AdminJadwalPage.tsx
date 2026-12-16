import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarPlus,
  CheckCircle2,
  Edit3,
  Lock,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import {
  addPenghuluToRoster,
  deletePenghuluAssignment,
  syncPenghuluAssignment,
} from '../lib/penghulu-sync';
import { ALAMAT_KANTOR_KUA_BATEALIT, DESA_BATEALIT } from '../data/wilayah';
import type { JadwalCatatanInternal, JadwalPublik } from '../types/kua';
import {
  formatHariTanggalIndonesia,
  formatPenghuluLabel,
  mergePenghuluOptions,
  normalizeJamAkad,
  toIsoDateLocal,
  toTitleCase,
} from '../utils/formatters';
import { AdminSubNav } from '../components/AdminSubNav';

export function AdminJadwalPage() {
  const { firebaseUser, jadwalList, isUsingIllustrativeJadwal, penghuluRoster } = useAuth();
  const realSchedules = isUsingIllustrativeJadwal ? [] : jadwalList;

  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form fields
  const [namaCalonSuami, setNamaCalonSuami] = useState('');
  const [namaCalonIstri, setNamaCalonIstri] = useState('');
  const [namaWali, setNamaWali] = useState('');
  const [namaModin, setNamaModin] = useState('');
  const [namaPenghulu, setNamaPenghulu] = useState('');
  const [tanggalAkad, setTanggalAkad] = useState(() => toIsoDateLocal(new Date()));
  const [jamAkad, setJamAkad] = useState('09:00');
  const [lokasiTipe, setLokasiTipe] = useState<'kua' | 'luar_kua'>('kua');
  const [desaAkad, setDesaAkad] = useState('Batealit');
  const [alamatAkad, setAlamatAkad] = useState(ALAMAT_KANTOR_KUA_BATEALIT);
  const [catatanInternal, setCatatanInternal] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [showQuickAddPenghulu, setShowQuickAddPenghulu] = useState(false);
  const [quickPenghuluNama, setQuickPenghuluNama] = useState('');
  const [addingQuickPenghulu, setAddingQuickPenghulu] = useState(false);

  const penghuluOptions = useMemo(
    () =>
      mergePenghuluOptions(
        penghuluRoster.map((p) => p.nama),
        namaPenghulu,
      ),
    [penghuluRoster, namaPenghulu],
  );

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBulan, setFilterBulan] = useState('');
  const [filterDesa, setFilterDesa] = useState('semua');

  // Subscribe to isolated internal admin notes
  useEffect(() => {
    const path = 'jadwal_catatan_internal';
    const unsub = onSnapshot(
      collection(db, path),
      (snap) => {
        const next: Record<string, string> = {};
        for (const d of snap.docs) {
          const data = d.data() as JadwalCatatanInternal;
          next[d.id] = data.catatan || '';
        }
        setNotesMap(next);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      },
    );
    return unsub;
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setNamaCalonSuami('');
    setNamaCalonIstri('');
    setNamaWali('');
    setNamaModin('');
    setNamaPenghulu('');
    setTanggalAkad(toIsoDateLocal(new Date()));
    setJamAkad('09:00');
    setLokasiTipe('kua');
    setDesaAkad('Batealit');
    setAlamatAkad(ALAMAT_KANTOR_KUA_BATEALIT);
    setCatatanInternal('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSaving(true);
    setFeedback('');

    const cleanSuami = toTitleCase(namaCalonSuami.trim()).slice(0, 120);
    const cleanIstri = toTitleCase(namaCalonIstri.trim()).slice(0, 120);
    const cleanWali = toTitleCase(namaWali.trim()).slice(0, 120);
    const cleanModin = toTitleCase(namaModin.trim()).slice(0, 120);
    const cleanPenghulu = namaPenghulu.trim().slice(0, 120);
    const cleanAlamat = toTitleCase(alamatAkad.trim()).slice(0, 300);
    const cleanJam = normalizeJamAkad(jamAkad) || '09:00';

    const baseJadwalFields = {
      namaCalonSuami: cleanSuami,
      namaCalonIstri: cleanIstri,
      namaWali: cleanWali,
      alamatAkad: cleanAlamat,
      desaAkad: desaAkad.slice(0, 80),
      lokasiTipe,
      tanggalAkad,
      jamAkad: cleanJam,
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingId) {
        try {
          await updateDoc(doc(db, 'jadwal_publik', editingId), {
            ...baseJadwalFields,
            namaModin: cleanModin,
            namaPenghulu: cleanPenghulu,
          });
        } catch (err) {
          const code = (err as { code?: string })?.code || '';
          if (code === 'permission-denied') {
            try {
              await updateDoc(doc(db, 'jadwal_publik', editingId), {
                ...baseJadwalFields,
                namaModin: cleanModin,
              });
            } catch (err2) {
              const code2 = (err2 as { code?: string })?.code || '';
              if (code2 === 'permission-denied') {
                await updateDoc(doc(db, 'jadwal_publik', editingId), baseJadwalFields);
              } else {
                throw err2;
              }
            }
          } else {
            throw err;
          }
        }

        try {
          await syncPenghuluAssignment({
            jadwalId: editingId,
            namaPenghulu: cleanPenghulu,
            uid: firebaseUser.uid,
          });
        } catch {
          // Non-blocking mirror sync
        }

        const noteRef = doc(db, 'jadwal_catatan_internal', editingId);
        if (catatanInternal.trim()) {
          if (notesMap[editingId] !== undefined) {
            await updateDoc(noteRef, {
              catatan: catatanInternal.trim(),
              updatedBy: firebaseUser.uid,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(noteRef, {
              jadwalId: editingId,
              catatan: catatanInternal.trim(),
              updatedBy: firebaseUser.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        setFeedback('Jadwal akad nikah & Penghulu berhasil diperbarui secara real-time.');
      } else {
        const jadwalRef = doc(collection(db, 'jadwal_publik'));
        const commitCreate = async (includeModin: boolean, includePenghulu: boolean) => {
          const batch = writeBatch(db);
          batch.set(jadwalRef, {
            ...baseJadwalFields,
            ...(includeModin ? { namaModin: cleanModin } : {}),
            ...(includePenghulu ? { namaPenghulu: cleanPenghulu } : {}),
            sumber: 'manual_admin',
            createdBy: firebaseUser.uid,
            rolePengisi: 'admin_kua',
            createdAt: serverTimestamp(),
          });

          if (catatanInternal.trim()) {
            batch.set(doc(db, 'jadwal_catatan_internal', jadwalRef.id), {
              jadwalId: jadwalRef.id,
              catatan: catatanInternal.trim(),
              updatedBy: firebaseUser.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          await batch.commit();
        };

        try {
          await commitCreate(true, true);
        } catch (err) {
          const code = (err as { code?: string })?.code || '';
          if (code === 'permission-denied') {
            try {
              await commitCreate(true, false);
            } catch (err2) {
              const code2 = (err2 as { code?: string })?.code || '';
              if (code2 === 'permission-denied') {
                await commitCreate(false, false);
              } else {
                throw err2;
              }
            }
          } else {
            throw err;
          }
        }

        if (cleanPenghulu) {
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
        setFeedback('Jadwal manual loket KUA berhasil ditambahkan ke Kalender Publik.');
      }
      resetForm();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'jadwal_publik');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: JadwalPublik) => {
    setEditingId(item.id);
    setNamaCalonSuami(item.namaCalonSuami);
    setNamaCalonIstri(item.namaCalonIstri);
    setNamaWali(item.namaWali);
    setNamaModin(item.namaModin || '');
    setNamaPenghulu(item.namaPenghulu || '');
    setTanggalAkad(item.tanggalAkad);
    setJamAkad(item.jamAkad);
    setLokasiTipe(item.lokasiTipe);
    setDesaAkad(item.desaAkad);
    setAlamatAkad(item.alamatAkad);
    setCatatanInternal(notesMap[item.id] || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'jadwal_publik', id));
      await deletePenghuluAssignment(id);
      if (notesMap[id] !== undefined) {
        await deleteDoc(doc(db, 'jadwal_catatan_internal', id));
      }
      setFeedback('Jadwal telah dihapus dari Kalender Publik.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `jadwal_publik/${id}`);
    }
  };

  const filtered = useMemo(() => {
    return realSchedules
      .filter((item) => {
        if (filterDesa !== 'semua' && item.desaAkad !== filterDesa) return false;
        if (filterBulan && !item.tanggalAkad.startsWith(filterBulan)) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            item.namaCalonSuami.toLowerCase().includes(q) ||
            item.namaCalonIstri.toLowerCase().includes(q) ||
            item.namaWali.toLowerCase().includes(q) ||
            (item.namaModin || '').toLowerCase().includes(q) ||
            (item.namaPenghulu || '').toLowerCase().includes(q) ||
            item.alamatAkad.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) =>
        `${a.tanggalAkad} ${a.jamAkad}`.localeCompare(`${b.tanggalAkad} ${b.jamAkad}`),
      );
  }, [realSchedules, filterDesa, filterBulan, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#047857]">Panel Khusus Admin KUA</p>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">
            Input Jadwal Manual (Loket Offline KUA)
          </h1>
        </div>
        <AdminSubNav />
      </div>

      {feedback && (
        <div
          role="status"
          className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0" />
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Tambah / Edit */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {editingId ? 'Edit Jadwal Pernikahan' : 'Tambah Jadwal Manual'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900"
              >
                <X className="w-3.5 h-3.5" />
                Batal Edit
              </button>
            )}
          </div>

          <div>
            <label
              htmlFor="mj-suami"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Nama Calon Suami<span className="text-red-600">*</span>
            </label>
            <input
              id="mj-suami"
              type="text"
              required
              value={namaCalonSuami}
              onChange={(e) => setNamaCalonSuami(toTitleCase(e.target.value, true))}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label
              htmlFor="mj-istri"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Nama Calon Istri<span className="text-red-600">*</span>
            </label>
            <input
              id="mj-istri"
              type="text"
              required
              value={namaCalonIstri}
              onChange={(e) => setNamaCalonIstri(toTitleCase(e.target.value, true))}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label
              htmlFor="mj-wali"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Nama Wali Nikah<span className="text-red-600">*</span>
            </label>
            <input
              id="mj-wali"
              type="text"
              required
              value={namaWali}
              onChange={(e) => setNamaWali(toTitleCase(e.target.value, true))}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label
              htmlFor="mj-modin"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Nama Modin (Tampil di Dasbor Publik)
            </label>
            <input
              id="mj-modin"
              type="text"
              value={namaModin}
              onChange={(e) => setNamaModin(toTitleCase(e.target.value, true))}
              placeholder="Contoh: K.H. Moh. Ridwan"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label
                htmlFor="mj-penghulu"
                className="block text-xs font-medium text-slate-700"
              >
                Penghulu yang Menghadiri{' '}
                <span className="text-[11px] font-normal text-[#047857]">
                  (Khusus Admin KUA)
                </span>
              </label>
              <button
                type="button"
                onClick={() => setShowQuickAddPenghulu((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#047857] hover:underline"
              >
                <Plus className="w-3 h-3" />
                {showQuickAddPenghulu ? 'Tutup' : 'Tambah ke List'}
              </button>
            </div>
            <select
              id="mj-penghulu"
              value={namaPenghulu}
              onChange={(e) => setNamaPenghulu(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-emerald-300 bg-emerald-50/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#047857]/30"
            >
              <option value="">— Pilih Penghulu dari Daftar —</option>
              {penghuluOptions.map((nama) => (
                <option key={nama} value={nama}>
                  {nama}
                </option>
              ))}
            </select>
            {penghuluOptions.length === 0 && !showQuickAddPenghulu && (
              <p className="text-[11px] text-amber-700 mt-1">
                Daftar penghulu masih kosong. Klik{' '}
                <button
                  type="button"
                  onClick={() => setShowQuickAddPenghulu(true)}
                  className="font-semibold underline"
                >
                  Tambah ke List
                </button>{' '}
                atau kelola di{' '}
                <Link to="/admin/profil#daftar-penghulu" className="font-semibold underline">
                  Menu Profil KUA
                </Link>
                .
              </p>
            )}
            {showQuickAddPenghulu && (
              <div className="mt-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2">
                <input
                  type="text"
                  value={quickPenghuluNama}
                  onChange={(e) => setQuickPenghuluNama(e.target.value)}
                  placeholder="Nama Penghulu baru..."
                  className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
                <button
                  type="button"
                  disabled={addingQuickPenghulu || !quickPenghuluNama.trim()}
                  onClick={async () => {
                    if (!firebaseUser || !quickPenghuluNama.trim()) return;
                    const clean = quickPenghuluNama.trim();
                    setAddingQuickPenghulu(true);
                    try {
                      await addPenghuluToRoster({ nama: clean, uid: firebaseUser.uid });
                      setNamaPenghulu(clean);
                      setQuickPenghuluNama('');
                      setShowQuickAddPenghulu(false);
                      setFeedback(`Penghulu "${clean}" ditambahkan ke daftar pilihan.`);
                    } catch (err) {
                      handleFirestoreError(err, OperationType.WRITE, 'desa_profiles');
                    } finally {
                      setAddingQuickPenghulu(false);
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-md disabled:opacity-50"
                >
                  {addingQuickPenghulu ? '...' : 'Simpan'}
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="mj-tgl"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Tanggal Akad<span className="text-red-600">*</span>
              </label>
              <input
                id="mj-tgl"
                type="date"
                required
                value={tanggalAkad}
                onChange={(e) => setTanggalAkad(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label
                htmlFor="mj-jam"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Jam Akad (WIB)<span className="text-red-600">*</span>
              </label>
              <input
                id="mj-jam"
                type="time"
                required
                value={jamAkad}
                onChange={(e) => setJamAkad(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="mj-lokasi"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Lokasi Akad
              </label>
              <select
                id="mj-lokasi"
                value={lokasiTipe}
                onChange={(e) => {
                  const val = e.target.value as 'kua' | 'luar_kua';
                  setLokasiTipe(val);
                  if (val === 'kua') {
                    setAlamatAkad(ALAMAT_KANTOR_KUA_BATEALIT);
                  } else {
                    setAlamatAkad('');
                  }
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="kua">Di Kantor KUA Batealit</option>
                <option value="luar_kua">Luar KUA</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="mj-desa"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Desa
              </label>
              <select
                id="mj-desa"
                value={desaAkad}
                onChange={(e) => setDesaAkad(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                {DESA_BATEALIT.map((d) => (
                  <option key={d.desaId} value={d.namaDesa}>
                    {d.namaDesa}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="mj-alamat"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Alamat Lengkap Lokasi Akad<span className="text-red-600">*</span>
            </label>
            <input
              id="mj-alamat"
              type="text"
              required
              value={alamatAkad}
              onChange={(e) => setAlamatAkad(toTitleCase(e.target.value, true))}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label
              htmlFor="mj-catatan"
              className="flex items-center gap-1.5 text-xs font-medium text-slate-700 mb-1"
            >
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              Catatan Internal Admin (Privat — Tidak Tampil di Kalender Publik)
            </label>
            <textarea
              id="mj-catatan"
              rows={2}
              value={catatanInternal}
              onChange={(e) => setCatatanInternal(e.target.value)}
              placeholder="Contoh: Penghulu bertugas Pak Ahmad, berkas fisik sudah diterima..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors disabled:opacity-60"
          >
            <CalendarPlus className="w-4 h-4" />
            {saving
              ? 'Menyimpan...'
              : editingId
                ? 'Simpan Perubahan Jadwal'
                : 'Simpan ke Kalender Publik'}
          </button>
        </form>

        {/* Tabel & Filter CRUD */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari catin, wali, atau alamat..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <input
              type="month"
              aria-label="Filter bulan jadwal"
              value={filterBulan}
              onChange={(e) => setFilterBulan(e.target.value)}
              className="px-3 py-2 text-xs font-mono-tabular border border-slate-300 rounded-lg"
            />
            <select
              aria-label="Filter desa jadwal"
              value={filterDesa}
              onChange={(e) => setFilterDesa(e.target.value)}
              className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="semua">Semua Desa</option>
              {DESA_BATEALIT.map((d) => (
                <option key={d.desaId} value={d.namaDesa}>
                  Desa {d.namaDesa}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Belum ada jadwal tersimpan di Cloud Firestore untuk filter ini. Tambahkan
              jadwal manual melalui formulir di samping.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono-tabular font-semibold text-[#047857]">
                        {formatHariTanggalIndonesia(item.tanggalAkad)} · {item.jamAkad} WIB
                      </span>
                      <span>·</span>
                      <span>Desa {item.desaAkad}</span>
                      <span>·</span>
                      <span>
                        {item.sumber === 'manual_admin' ? 'Loket Manual' : 'Form Online'}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">
                      {item.namaCalonSuami} &amp; {item.namaCalonIstri}
                    </p>
                    <p className="text-xs text-slate-600">
                      Wali: {item.namaWali} · Modin: {item.namaModin?.trim() || '-'} ·{' '}
                      <strong className="font-semibold text-[#047857]">
                        {formatPenghuluLabel(item.namaPenghulu)}
                      </strong>
                    </p>
                    <p className="text-xs text-slate-500">{item.alamatAkad}</p>
                    {notesMap[item.id] && (
                      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1 mt-1">
                        Catatan Internal: {notesMap[item.id]}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      aria-label={`Edit jadwal ${item.namaCalonSuami}`}
                      className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg border border-slate-200"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Hapus jadwal ${item.namaCalonSuami}`}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg border border-slate-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
