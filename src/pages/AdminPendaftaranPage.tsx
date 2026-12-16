import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Download,
  Edit3,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import {
  deletePenghuluAssignment,
  syncPenghuluAssignment,
} from '../lib/penghulu-sync';
import { DESA_BATEALIT } from '../data/wilayah';
import type { PendaftaranNikahRecord, StatusVerifikasi } from '../types/kua';
import {
  formatHariTanggalIndonesia,
  formatPenghuluLabel,
  mergePenghuluOptions,
} from '../utils/formatters';
import { AdminSubNav } from '../components/AdminSubNav';

const ROLE_LABELS: Record<string, string> = {
  umum: 'Masyarakat Umum',
  admin_desa: 'Admin Desa',
  admin_kua: 'Admin KUA',
};

export function AdminPendaftaranPage() {
  const { firebaseUser, jadwalList, penghuluRoster } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState<PendaftaranNikahRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDesa, setFilterDesa] = useState('semua');
  const [filterStatus, setFilterStatus] = useState('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [penghuluDraft, setPenghuluDraft] = useState<Record<string, string>>({});
  const [savingPenghuluId, setSavingPenghuluId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const jadwalById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const j of jadwalList) {
      if (j.namaPenghulu?.trim()) {
        map[j.id] = j.namaPenghulu.trim();
      }
    }
    return map;
  }, [jadwalList]);

  useEffect(() => {
    const path = 'pendaftaran_nikah';
    const unsub = onSnapshot(
      collection(db, path),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PendaftaranNikahRecord, 'id'>),
        }));
        list.sort((a, b) =>
          (b.akadNikah?.tanggalAkad || '').localeCompare(a.akadNikah?.tanggalAkad || ''),
        );
        setRecords(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        handleFirestoreError(err, OperationType.LIST, path);
      },
    );
    return unsub;
  }, []);

  const resolveCurrentPenghulu = (rec: PendaftaranNikahRecord): string => {
    return (
      jadwalById[rec.jadwalPublikId] ||
      rec.akadNikah?.namaPenghulu?.trim() ||
      ''
    );
  };

  const handleSavePenghulu = async (rec: PendaftaranNikahRecord) => {
    if (!firebaseUser) return;
    const rawVal = penghuluDraft[rec.id] ?? resolveCurrentPenghulu(rec);
    const cleanPenghulu = rawVal.trim().slice(0, 120);
    setSavingPenghuluId(rec.id);
    setFeedback('');

    try {
      let persistedAny = false;
      try {
        await updateDoc(doc(db, 'pendaftaran_nikah', rec.id), {
          akadNikah: {
            ...rec.akadNikah,
            namaPenghulu: cleanPenghulu,
          },
          updatedAt: serverTimestamp(),
        });
        persistedAny = true;
      } catch (err) {
        const code = (err as { code?: string })?.code || '';
        if (code !== 'permission-denied') {
          throw err;
        }
      }

      if (rec.jadwalPublikId) {
        try {
          await updateDoc(doc(db, 'jadwal_publik', rec.jadwalPublikId), {
            namaPenghulu: cleanPenghulu,
            updatedAt: serverTimestamp(),
          });
          persistedAny = true;
        } catch (err) {
          const code = (err as { code?: string })?.code || '';
          if (code !== 'permission-denied' && code !== 'not-found') {
            throw err;
          }
        }
        await syncPenghuluAssignment({
          jadwalId: rec.jadwalPublikId,
          namaPenghulu: cleanPenghulu,
          uid: firebaseUser.uid,
        });
        persistedAny = true;
      }

      if (!persistedAny) {
        throw new Error('Missing or insufficient permissions.');
      }

      setFeedback(
        `Penghulu untuk ${rec.calonSuami?.nama} & ${rec.calonIstri?.nama} diperbarui menjadi "${cleanPenghulu || '-'}".`,
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `pendaftaran_nikah/${rec.id}`);
    } finally {
      setSavingPenghuluId(null);
    }
  };

  const handleUpdateStatus = async (
    rec: PendaftaranNikahRecord,
    nextStatus: StatusVerifikasi,
  ) => {
    const path = `pendaftaran_nikah/${rec.id}`;
    const catatan = notesDraft[rec.id] ?? rec.catatanVerifikasi ?? '';
    try {
      await updateDoc(doc(db, 'pendaftaran_nikah', rec.id), {
        statusVerifikasi: nextStatus,
        catatanVerifikasi: catatan,
        updatedAt: serverTimestamp(),
      });
      setFeedback(
        `Status pendaftaran ${rec.calonSuami.nama} & ${rec.calonIstri.nama} diperbarui menjadi ${nextStatus}.`,
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleDelete = async (rec: PendaftaranNikahRecord) => {
    try {
      await deleteDoc(doc(db, 'pendaftaran_nikah', rec.id));
      if (rec.jadwalPublikId) {
        await deleteDoc(doc(db, 'jadwal_publik', rec.jadwalPublikId)).catch(() => {});
        await deletePenghuluAssignment(rec.jadwalPublikId);
      }
      setFeedback('Data pendaftaran dan jadwal terkait telah dihapus.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `pendaftaran_nikah/${rec.id}`);
    }
  };

  const filtered = useMemo(() => {
    return records.filter((rec) => {
      if (filterDesa !== 'semua' && rec.desaId !== filterDesa) return false;
      if (filterStatus !== 'semua' && rec.statusVerifikasi !== filterStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const penghulu = resolveCurrentPenghulu(rec).toLowerCase();
        return (
          rec.calonSuami?.nama?.toLowerCase().includes(q) ||
          rec.calonIstri?.nama?.toLowerCase().includes(q) ||
          rec.calonSuami?.nik?.includes(q) ||
          rec.calonIstri?.nik?.includes(q) ||
          penghulu.includes(q)
        );
      }
      return true;
    });
  }, [records, filterDesa, filterStatus, searchQuery, jadwalById]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#047857]">Panel Khusus Admin KUA</p>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">
            Verifikasi, Edit &amp; Arsip Pendaftaran (Umum &amp; 11 Desa)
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

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama catin, NIK, atau penghulu..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <select
            aria-label="Filter desa pendaftaran"
            value={filterDesa}
            onChange={(e) => setFilterDesa(e.target.value)}
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
          >
            <option value="semua">Semua 11 Desa</option>
            {DESA_BATEALIT.map((d) => (
              <option key={d.desaId} value={d.desaId}>
                Desa {d.namaDesa}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter status verifikasi"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
          >
            <option value="semua">Semua Status</option>
            <option value="menunggu">Menunggu</option>
            <option value="terverifikasi">Terverifikasi</option>
            <option value="perlu_revisi">Perlu Revisi</option>
            <option value="ditolak">Ditolak</option>
          </select>
        </div>

        {loading ? (
          <div className="p-8 animate-pulse space-y-3">
            <div className="h-14 bg-slate-100 rounded-lg" />
            <div className="h-14 bg-slate-100 rounded-lg" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Belum ada berkas pendaftaran yang sesuai filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filtered.map((rec) => {
              const currentPenghulu = resolveCurrentPenghulu(rec);
              const draftVal = penghuluDraft[rec.id] ?? currentPenghulu;
              const recordWithPenghulu: PendaftaranNikahRecord = {
                ...rec,
                akadNikah: {
                  ...rec.akadNikah,
                  namaPenghulu: currentPenghulu,
                },
              };

              return (
                <div key={rec.id} className="p-5 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-[#047857]">
                          Desa {rec.profilDesa?.namaDesa || rec.desaId}
                        </span>
                        <span>·</span>
                        <span>
                          Pengisi: {ROLE_LABELS[rec.rolePengisi] || rec.rolePengisi}
                        </span>
                        <span>·</span>
                        <span className="font-mono-tabular">
                          Akad: {formatHariTanggalIndonesia(rec.akadNikah?.tanggalAkad)} (
                          {rec.akadNikah?.jamAkad} WIB)
                        </span>
                      </div>
                      <p className="text-base font-bold text-slate-900">
                        {rec.calonSuami?.nama} &amp; {rec.calonIstri?.nama}
                      </p>
                      <p className="text-xs font-mono-tabular text-slate-600">
                        NIK Suami: {rec.calonSuami?.nik} · NIK Istri: {rec.calonIstri?.nik}
                      </p>
                      <p className="text-xs text-slate-600">
                        Wali: {rec.waliNikah?.nama} ({rec.waliNikah?.statusWali}) · Modin:{' '}
                        {rec.akadNikah?.namaModin?.trim() || '-'} ·{' '}
                        <strong className="font-semibold text-[#047857]">
                          {formatPenghuluLabel(currentPenghulu)}
                        </strong>
                      </p>
                      <p className="text-xs text-slate-500">
                        Lokasi: {rec.akadNikah?.alamatAkad}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          navigate('/daftar-nikah', {
                            state: {
                              loadRecord: recordWithPenghulu,
                              editMode: true,
                              initialStep: 1,
                            },
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#047857] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit Data
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate('/daftar-nikah', {
                            state: {
                              loadRecord: recordWithPenghulu,
                              editMode: true,
                              initialStep: 5,
                            },
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Buka 9 Berkas F4
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(rec)}
                        aria-label={`Hapus data ${rec.calonSuami?.nama}`}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg border border-slate-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Admin KUA Penghulu Assignment */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-2.5">
                    <label
                      htmlFor={`penghulu-${rec.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 shrink-0"
                    >
                      <Award className="w-3.5 h-3.5 text-[#D97706]" />
                      Penghulu yang Menghadiri:
                    </label>
                    <select
                      id={`penghulu-${rec.id}`}
                      value={draftVal}
                      onChange={(e) =>
                        setPenghuluDraft((prev) => ({
                          ...prev,
                          [rec.id]: e.target.value,
                        }))
                      }
                      className="flex-1 px-3 py-1.5 text-xs border border-emerald-300 bg-emerald-50/30 rounded-lg"
                    >
                      <option value="">— Pilih Penghulu dari Daftar —</option>
                      {mergePenghuluOptions(
                        penghuluRoster.map((p) => p.nama),
                        draftVal,
                      ).map((nama) => (
                        <option key={nama} value={nama}>
                          {nama}
                        </option>
                      ))}
                    </select>
                    {penghuluRoster.length === 0 && (
                      <Link
                        to="/admin/profil#daftar-penghulu"
                        className="text-[11px] font-semibold text-[#047857] hover:underline shrink-0"
                      >
                        + Isi Daftar Penghulu
                      </Link>
                    )}
                    <button
                      type="button"
                      disabled={savingPenghuluId === rec.id}
                      onClick={() => handleSavePenghulu(rec)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg disabled:opacity-60 shrink-0"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {savingPenghuluId === rec.id ? 'Menyimpan...' : 'Simpan Penghulu'}
                    </button>
                  </div>

                  {/* Verification Controls */}
                  <div className="pt-2.5 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      placeholder="Catatan verifikasi KUA (opsional)..."
                      value={notesDraft[rec.id] ?? rec.catatanVerifikasi ?? ''}
                      onChange={(e) =>
                        setNotesDraft((prev) => ({ ...prev, [rec.id]: e.target.value }))
                      }
                      className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { st: 'terverifikasi', label: 'Verifikasi', cls: 'bg-[#047857] text-white' },
                          { st: 'perlu_revisi', label: 'Perlu Revisi', cls: 'bg-amber-100 text-amber-900' },
                          { st: 'ditolak', label: 'Tolak', cls: 'bg-red-100 text-red-800' },
                        ] as const
                      ).map((btn) => (
                        <button
                          key={btn.st}
                          type="button"
                          onClick={() => handleUpdateStatus(rec, btn.st)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-opacity ${
                            rec.statusVerifikasi === btn.st
                              ? `${btn.cls} ring-2 ring-slate-900/20`
                              : `${btn.cls} opacity-75 hover:opacity-100`
                          }`}
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

