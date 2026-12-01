import React, { useEffect, useState } from 'react';
import { CheckCircle2, Save, ShieldCheck } from 'lucide-react';
import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { DESA_BATEALIT } from '../data/wilayah';
import type { UserProfile, UserRole } from '../types/kua';
import { AdminSubNav } from '../components/AdminSubNav';

export function AdminDesaManagePage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<
    Record<string, { role: UserRole; desaId: string; aktif: boolean }>
  >({});
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const path = 'users';
    const unsub = onSnapshot(
      collection(db, path),
      (snap) => {
        const list: UserProfile[] = snap.docs.map((d) => ({
          uid: d.id,
          ...(d.data() as Omit<UserProfile, 'uid'>),
        }));
        list.sort((a, b) => a.email.localeCompare(b.email));
        setUsers(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        handleFirestoreError(err, OperationType.LIST, path);
      },
    );
    return unsub;
  }, []);

  const getDraft = (u: UserProfile) =>
    drafts[u.uid] ?? {
      role: u.role,
      desaId: u.desaId || 'batealit',
      aktif: u.aktif !== false,
    };

  const handleSaveRole = async (u: UserProfile) => {
    const d = getDraft(u);
    const desaMeta = DESA_BATEALIT.find((x) => x.desaId === d.desaId);
    const path = `users/${u.uid}`;
    try {
      await updateDoc(doc(db, 'users', u.uid), {
        role: d.role,
        desaId: d.role === 'admin_desa' ? d.desaId : '',
        namaDesa: d.role === 'admin_desa' && desaMeta ? desaMeta.namaDesa : '',
        aktif: d.aktif,
        updatedAt: serverTimestamp(),
      });
      setFeedback(`Hak akses akun ${u.email} berhasil diperbarui.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#047857]">Panel Khusus Admin KUA</p>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">
            Kelola Akun &amp; Role Admin Desa (11 Desa)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Tetapkan atau nonaktifkan peran <strong>admin_desa</strong> untuk perangkat
            dari 11 desa se-Kecamatan Batealit.
          </p>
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

      <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
        {loading ? (
          <div className="p-8 animate-pulse space-y-3">
            <div className="h-12 bg-slate-100 rounded-lg" />
            <div className="h-12 bg-slate-100 rounded-lg" />
          </div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Belum ada akun pengguna terdaftar.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Pengguna</th>
                <th className="px-4 py-3.5 font-semibold">Role</th>
                <th className="px-4 py-3.5 font-semibold">Desa (Khusus Admin Desa)</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((u) => {
                const d = getDraft(u);
                return (
                  <tr key={u.uid} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                        {u.role === 'admin_kua' && (
                          <ShieldCheck className="w-4 h-4 text-[#047857]" />
                        )}
                        {u.nama}
                      </p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`Pilih role untuk ${u.email}`}
                        value={d.role}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [u.uid]: { ...d, role: e.target.value as UserRole },
                          }))
                        }
                        className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="umum">Masyarakat Umum (umum)</option>
                        <option value="admin_desa">Admin Desa (admin_desa)</option>
                        <option value="admin_kua">Admin KUA (admin_kua)</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`Pilih desa untuk ${u.email}`}
                        disabled={d.role !== 'admin_desa'}
                        value={d.desaId}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [u.uid]: { ...d, desaId: e.target.value },
                          }))
                        }
                        className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg disabled:bg-slate-100 disabled:text-slate-400"
                      >
                        {DESA_BATEALIT.map((desa) => (
                          <option key={desa.desaId} value={desa.desaId}>
                            Desa {desa.namaDesa}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                        <input
                          type="checkbox"
                          checked={d.aktif}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [u.uid]: { ...d, aktif: e.target.checked },
                            }))
                          }
                        />
                        {d.aktif ? 'Aktif' : 'Nonaktif'}
                      </label>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleSaveRole(u)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Simpan
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
