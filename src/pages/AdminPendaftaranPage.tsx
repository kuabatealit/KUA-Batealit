import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Download, Search, Trash2 } from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { DESA_BATEALIT } from '../data/wilayah';
import type { PendaftaranNikahRecord, StatusVerifikasi } from '../types/kua';
import { formatHariTanggalIndonesia } from '../utils/formatters';
import { AdminSubNav } from '../components/AdminSubNav';

export function AdminPendaftaranPage() {
  const navigate = useNavigate();
  const [records, setRecords] = useState<PendaftaranNikahRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDesa, setFilterDesa] = useState('semua');
  const [filterStatus, setFilterStatus] = useState('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState('');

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
        return (
          rec.calonSuami?.nama?.toLowerCase().includes(q) ||
          rec.calonIstri?.nama?.toLowerCase().includes(q) ||
          rec.calonSuami?.nik?.includes(q) ||
          rec.calonIstri?.nik?.includes(q)
        );
      }
      return true;
    });
  }, [records, filterDesa, filterStatus, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#047857]">Panel Khusus Admin KUA</p>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">
            Verifikasi &amp; Arsip Pendaftaran (Umum &amp; 11 Desa)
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
              placeholder="Cari nama catin atau NIK..."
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
            {filtered.map((rec) => (
              <div key={rec.id} className="p-5 space-y-3">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#047857]">
                        Desa {rec.profilDesa?.namaDesa || rec.desaId}
                      </span>
                      <span>·</span>
                      <span>Pengisi: {rec.rolePengisi}</span>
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
                      Wali: {rec.waliNikah?.nama} ({rec.waliNikah?.statusWali}) · Lokasi:{' '}
                      {rec.akadNikah?.alamatAkad}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        navigate('/daftar-nikah', {
                          state: { loadRecord: rec, initialStep: 5 },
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

                {/* Verification Controls */}
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
