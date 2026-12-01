import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Download,
  FilePlus2,
  FileText,
  Trash2,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import type { PendaftaranNikahRecord } from '../types/kua';
import { formatHariTanggalIndonesia } from '../utils/formatters';

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  menunggu: { label: 'Menunggu Verifikasi', color: 'text-amber-700' },
  terverifikasi: { label: 'Terverifikasi KUA', color: 'text-[#047857]' },
  perlu_revisi: { label: 'Perlu Revisi', color: 'text-orange-700' },
  ditolak: { label: 'Ditolak', color: 'text-red-700' },
};

export function RiwayatPage() {
  const { firebaseUser, profile } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState<PendaftaranNikahRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseUser || !profile) return;

    const path = 'pendaftaran_nikah';
    let q;
    if (profile.role === 'admin_kua') {
      q = query(collection(db, path));
    } else if (profile.role === 'admin_desa' && profile.desaId) {
      q = query(collection(db, path), where('desaId', '==', profile.desaId));
    } else {
      q = query(collection(db, path), where('createdBy', '==', firebaseUser.uid));
    }

    const unsubscribe = onSnapshot(
      q,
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

    return unsubscribe;
  }, [firebaseUser, profile]);

  const handleDelete = async (rec: PendaftaranNikahRecord) => {
    const path = `pendaftaran_nikah/${rec.id}`;
    try {
      await deleteDoc(doc(db, 'pendaftaran_nikah', rec.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#047857]">
            {profile?.role === 'admin_desa'
              ? `Arsip Pendaftaran Warga Desa ${profile.namaDesa || profile.desaId}`
              : profile?.role === 'admin_kua'
                ? 'Seluruh Arsip Pendaftaran KUA Kecamatan Batealit'
                : 'Arsip Pribadi Akun Anda'}
          </p>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">
            Riwayat Pendaftaran Nikah
          </h1>
        </div>
        <Link
          to="/daftar-nikah"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg whitespace-nowrap"
        >
          <FilePlus2 className="w-4 h-4" />
          Pendaftaran Baru
        </Link>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 animate-pulse space-y-3">
          <div className="h-12 bg-slate-100 rounded-lg" />
          <div className="h-12 bg-slate-100 rounded-lg" />
        </div>
      ) : records.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <h2 className="text-lg font-semibold text-slate-900">
            Belum Ada Riwayat Pendaftaran
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Data pendaftaran nikah yang Anda simpan akan muncul di sini sehingga Anda dapat
            mengunduh ulang 9 berkas F4 (PDF &amp; Word) kapan saja.
          </p>
          <Link
            to="/daftar-nikah"
            className="inline-flex items-center gap-2 mt-2 px-4 py-2 text-sm font-semibold text-white bg-[#047857] rounded-lg"
          >
            Mulai Isi Form Pendaftaran
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200">
          {records.map((rec) => {
            const st = STATUS_LABELS[rec.statusVerifikasi] || STATUS_LABELS.menunggu;
            const canDelete =
              profile?.role === 'admin_kua' ||
              (rec.createdBy === firebaseUser?.uid &&
                rec.statusVerifikasi !== 'terverifikasi');

            return (
              <div
                key={rec.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`font-semibold ${st.color}`}>{st.label}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-slate-500">
                      Desa {rec.profilDesa?.namaDesa || rec.desaId}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="font-mono-tabular text-slate-600">
                      Akad: {formatHariTanggalIndonesia(rec.akadNikah?.tanggalAkad)} (
                      {rec.akadNikah?.jamAkad} WIB)
                    </span>
                  </div>
                  <p className="text-base font-bold text-slate-900">
                    {rec.calonSuami?.nama} &amp; {rec.calonIstri?.nama}
                  </p>
                  <p className="text-xs text-slate-600">
                    Wali: {rec.waliNikah?.nama} · Lokasi: {rec.akadNikah?.alamatAkad}
                  </p>
                  {rec.catatanVerifikasi && (
                    <p className="text-xs text-amber-800 pt-1">
                      Catatan KUA: {rec.catatanVerifikasi}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      navigate('/daftar-nikah', {
                        state: { loadRecord: rec, initialStep: 5 },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Pratinjau &amp; Unduh Berkas
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(rec)}
                      aria-label={`Hapus pendaftaran ${rec.calonSuami?.nama}`}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg border border-slate-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
