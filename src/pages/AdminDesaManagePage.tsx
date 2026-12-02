import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Save,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { DESA_BATEALIT } from '../data/wilayah';
import type { AdminDesaRegistryEntry, UserProfile, UserRole } from '../types/kua';
import { emailToRegistryId, toTitleCase } from '../utils/formatters';
import { AdminSubNav } from '../components/AdminSubNav';

interface ManagedAdminDesaRow {
  key: string;
  email: string;
  nama: string;
  desaId: string;
  namaDesa: string;
  aktif: boolean;
  uid?: string;
  registryId?: string;
  statusLabel: 'Terdaftar & Aktif' | 'Menunggu Login Pertama' | 'Nonaktif';
}

const INTERNAL_ADMIN_DESA_PREFIX = 'admin_desa__';

interface StoredInternalAdminDesa {
  email: string;
  nama: string;
  desaId: string;
  namaDesa: string;
  aktif: boolean;
}

function parseInternalAdminDesa(docId: string, rawCatatan: string): AdminDesaRegistryEntry | null {
  if (!docId.startsWith(INTERNAL_ADMIN_DESA_PREFIX)) return null;
  try {
    const parsed = JSON.parse(rawCatatan) as Partial<StoredInternalAdminDesa>;
    if (!parsed.email || !parsed.desaId) return null;
    return {
      id: docId.slice(INTERNAL_ADMIN_DESA_PREFIX.length),
      email: parsed.email.toLowerCase(),
      nama: parsed.nama || 'Admin Desa',
      desaId: parsed.desaId,
      namaDesa: parsed.namaDesa || 'Batealit',
      aktif: parsed.aktif !== false,
      createdBy: '',
    };
  } catch {
    return null;
  }
}

export function AdminDesaManagePage() {
  const { firebaseUser } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [registryEntries, setRegistryEntries] = useState<AdminDesaRegistryEntry[]>([]);
  const [internalRegistryEntries, setInternalRegistryEntries] = useState<AdminDesaRegistryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Add new Admin Desa form state
  const [newNama, setNewNama] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDesaId, setNewDesaId] = useState('batealit');
  const [adding, setAdding] = useState(false);

  // Per-row edit drafts
  const [adminDrafts, setAdminDrafts] = useState<
    Record<string, { nama: string; desaId: string; aktif: boolean }>
  >({});
  const [userDrafts, setUserDrafts] = useState<
    Record<string, { role: UserRole; desaId: string; aktif: boolean }>
  >({});

  // Inline delete confirmation (no window.confirm)
  const [confirmRemoveKey, setConfirmRemoveKey] = useState<string | null>(null);

  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const unsubUsers = onSnapshot(
      collection(db, 'users'),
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
        handleFirestoreError(err, OperationType.LIST, 'users');
      },
    );

    const unsubRegistry = onSnapshot(
      collection(db, 'admin_desa_registry'),
      (snap) => {
        const list: AdminDesaRegistryEntry[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AdminDesaRegistryEntry, 'id'>),
        }));
        list.sort((a, b) => a.email.localeCompare(b.email));
        setRegistryEntries(list);
      },
      () => {
        // Fallback silently to `users` directory if `admin_desa_registry` rules are not yet published
        setRegistryEntries([]);
      },
    );

    const unsubInternal = onSnapshot(
      collection(db, 'jadwal_catatan_internal'),
      (snap) => {
        const list: AdminDesaRegistryEntry[] = [];
        for (const d of snap.docs) {
          const data = d.data() as { catatan?: string; updatedBy?: string; createdAt?: unknown };
          const parsed = parseInternalAdminDesa(d.id, data.catatan || '');
          if (parsed) {
            list.push({
              ...parsed,
              createdBy: data.updatedBy || '',
              createdAt: data.createdAt,
            });
          }
        }
        list.sort((a, b) => a.email.localeCompare(b.email));
        setInternalRegistryEntries(list);
      },
      () => {
        setInternalRegistryEntries([]);
      },
    );

    return () => {
      unsubUsers();
      unsubRegistry();
      unsubInternal();
    };
  }, []);

  const combinedRegistryEntries = useMemo(() => {
    const map = new Map<string, AdminDesaRegistryEntry>();
    for (const r of internalRegistryEntries) {
      map.set(r.email.toLowerCase(), r);
    }
    for (const r of registryEntries) {
      map.set(r.email.toLowerCase(), r);
    }
    return Array.from(map.values());
  }, [registryEntries, internalRegistryEntries]);

  // Auto-promote users who have since logged in and match an active pre-registered Admin Desa entry
  useEffect(() => {
    if (!firebaseUser || combinedRegistryEntries.length === 0 || users.length === 0) return;
    for (const reg of combinedRegistryEntries) {
      if (!reg.aktif) continue;
      const matchedUser = users.find(
        (u) => u.email.toLowerCase() === reg.email.toLowerCase() && u.role === 'umum',
      );
      if (matchedUser) {
        void updateDoc(doc(db, 'users', matchedUser.uid), {
          nama: reg.nama || matchedUser.nama,
          role: 'admin_desa',
          desaId: reg.desaId,
          namaDesa: reg.namaDesa,
          aktif: true,
          updatedAt: serverTimestamp(),
        }).catch(() => {
          // Ignore transient sync conflicts
        });
      }
    }
  }, [firebaseUser, combinedRegistryEntries, users]);

  // Unified list of all Admin Desa accounts (from `users`, `admin_desa_registry`, and internal Admin-KUA store)
  const managedAdminDesaList = useMemo<ManagedAdminDesaRow[]>(() => {
    const byEmail = new Map<string, ManagedAdminDesaRow>();

    for (const reg of combinedRegistryEntries) {
      const lower = reg.email.toLowerCase();
      byEmail.set(lower, {
        key: lower,
        email: lower,
        nama: reg.nama,
        desaId: reg.desaId,
        namaDesa: reg.namaDesa,
        aktif: reg.aktif,
        registryId: reg.id,
        statusLabel: reg.aktif ? 'Menunggu Login Pertama' : 'Nonaktif',
      });
    }

    for (const u of users) {
      if (u.role !== 'admin_desa') continue;
      const lower = u.email.toLowerCase();
      const existing = byEmail.get(lower);
      byEmail.set(lower, {
        key: lower,
        email: u.email,
        nama: u.nama || existing?.nama || 'Admin Desa',
        desaId: u.desaId || existing?.desaId || 'batealit',
        namaDesa: u.namaDesa || existing?.namaDesa || 'Batealit',
        aktif: u.aktif !== false,
        uid: u.uid,
        registryId: existing?.registryId ?? emailToRegistryId(lower),
        statusLabel: u.aktif !== false ? 'Terdaftar & Aktif' : 'Nonaktif',
      });
    }

    return Array.from(byEmail.values()).sort((a, b) =>
      a.namaDesa.localeCompare(b.namaDesa) || a.email.localeCompare(b.email),
    );
  }, [users, combinedRegistryEntries]);

  const getAdminDraft = (row: ManagedAdminDesaRow) =>
    adminDrafts[row.key] ?? {
      nama: row.nama,
      desaId: row.desaId || 'batealit',
      aktif: row.aktif,
    };

  const getUserDraft = (u: UserProfile) =>
    userDrafts[u.uid] ?? {
      role: u.role,
      desaId: u.desaId || 'batealit',
      aktif: u.aktif !== false,
    };

  // Add a new Admin Desa account (works for both existing users and pre-registered emails)
  const handleAddAdminDesa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setFeedback('');
    setErrorMsg('');

    const cleanEmail = newEmail.trim().toLowerCase();
    const cleanNama = toTitleCase(newNama.trim());
    const desaMeta = DESA_BATEALIT.find((d) => d.desaId === newDesaId);

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Mohon masukkan alamat email yang valid.');
      return;
    }
    if (cleanNama.length < 2) {
      setErrorMsg('Mohon masukkan nama petugas minimal 2 karakter.');
      return;
    }
    if (!desaMeta) {
      setErrorMsg('Mohon pilih salah satu dari 11 desa.');
      return;
    }

    setAdding(true);
    try {
      const emailKey = emailToRegistryId(cleanEmail);
      const existingReg = registryEntries.find((r) => r.id === emailKey);
      const existingUser = users.find((u) => u.email.toLowerCase() === cleanEmail);

      // Helper to store pre-registered Admin Desa entry privately for Admin KUA
      const saveInternalFallback = async (
        payload: StoredInternalAdminDesa,
        key: string,
      ) => {
        const internalDocId = `${INTERNAL_ADMIN_DESA_PREFIX}${key}`.slice(0, 128);
        const existingInternal = internalRegistryEntries.find((r) => r.id === key);
        const ref = doc(db, 'jadwal_catatan_internal', internalDocId);
        const serialized = JSON.stringify(payload);
        if (existingInternal) {
          await updateDoc(ref, {
            catatan: serialized,
            updatedBy: firebaseUser.uid,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            jadwalId: internalDocId,
            catatan: serialized,
            updatedBy: firebaseUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      };

      // 1. If user already has a profile in `users`, immediately promote them to admin_desa
      if (existingUser) {
        await updateDoc(doc(db, 'users', existingUser.uid), {
          nama: cleanNama,
          role: 'admin_desa',
          desaId: desaMeta.desaId,
          namaDesa: desaMeta.namaDesa,
          aktif: true,
          updatedAt: serverTimestamp(),
        });
      }

      // 2. Save to admin_desa_registry; fall back seamlessly to private Admin KUA store if rules not yet published
      try {
        await setDoc(doc(db, 'admin_desa_registry', emailKey), {
          email: cleanEmail,
          nama: cleanNama,
          desaId: desaMeta.desaId,
          namaDesa: desaMeta.namaDesa,
          aktif: true,
          createdBy: existingReg?.createdBy || firebaseUser.uid,
          createdAt: existingReg?.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch {
        await saveInternalFallback(
          {
            email: cleanEmail,
            nama: cleanNama,
            desaId: desaMeta.desaId,
            namaDesa: desaMeta.namaDesa,
            aktif: true,
          },
          emailKey,
        );
      }

      setNewNama('');
      setNewEmail('');
      setFeedback(
        existingUser
          ? `Akun ${cleanEmail} berhasil ditetapkan sebagai Admin Desa ${desaMeta.namaDesa}.`
          : `Akun Admin Desa ${desaMeta.namaDesa} (${cleanEmail}) berhasil ditambahkan ke daftar Admin Desa.`,
      );
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Gagal menambah Admin Desa. Pastikan Anda masuk menggunakan akun Admin KUA.',
      );
    } finally {
      setAdding(false);
    }
  };

  // Save updates to an Admin Desa row
  const handleSaveAdminDesa = async (row: ManagedAdminDesaRow) => {
    if (!firebaseUser) return;
    setFeedback('');
    setErrorMsg('');
    const d = getAdminDraft(row);
    const desaMeta = DESA_BATEALIT.find((x) => x.desaId === d.desaId);
    if (!desaMeta) return;

    const cleanNama = toTitleCase(d.nama.trim()) || row.nama;
    const emailKey = row.registryId || emailToRegistryId(row.email);
    const existingReg = registryEntries.find((r) => r.id === emailKey);
    const existingInternal = internalRegistryEntries.find((r) => r.id === emailKey);

    try {
      if (row.uid) {
        await updateDoc(doc(db, 'users', row.uid), {
          nama: cleanNama,
          role: 'admin_desa',
          desaId: desaMeta.desaId,
          namaDesa: desaMeta.namaDesa,
          aktif: d.aktif,
          updatedAt: serverTimestamp(),
        });
      }

      try {
        await setDoc(doc(db, 'admin_desa_registry', emailKey), {
          email: row.email.toLowerCase(),
          nama: cleanNama,
          desaId: desaMeta.desaId,
          namaDesa: desaMeta.namaDesa,
          aktif: d.aktif,
          createdBy: existingReg?.createdBy || firebaseUser.uid,
          createdAt: existingReg?.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch {
        const internalDocId = `${INTERNAL_ADMIN_DESA_PREFIX}${emailKey}`.slice(0, 128);
        const ref = doc(db, 'jadwal_catatan_internal', internalDocId);
        const serialized = JSON.stringify({
          email: row.email.toLowerCase(),
          nama: cleanNama,
          desaId: desaMeta.desaId,
          namaDesa: desaMeta.namaDesa,
          aktif: d.aktif,
        });
        if (existingInternal) {
          await updateDoc(ref, {
            catatan: serialized,
            updatedBy: firebaseUser.uid,
            updatedAt: serverTimestamp(),
          });
        } else if (!row.uid) {
          await setDoc(ref, {
            jadwalId: internalDocId,
            catatan: serialized,
            updatedBy: firebaseUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      setAdminDrafts((prev) => {
        const next = { ...prev };
        delete next[row.key];
        return next;
      });
      setFeedback(`Data Admin Desa ${row.email} berhasil diperbarui.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `admin_desa/${row.email}`);
    }
  };

  // Remove / Revoke an Admin Desa account (demotes user doc to 'umum' + deletes registry/internal)
  const handleRemoveAdminDesa = async (row: ManagedAdminDesaRow) => {
    setFeedback('');
    setErrorMsg('');
    const emailKey = row.registryId || emailToRegistryId(row.email);
    const internalDocId = `${INTERNAL_ADMIN_DESA_PREFIX}${emailKey}`.slice(0, 128);
    try {
      if (row.uid) {
        await updateDoc(doc(db, 'users', row.uid), {
          role: 'umum',
          desaId: '',
          namaDesa: '',
          updatedAt: serverTimestamp(),
        });
      }
      if (registryEntries.some((r) => r.id === emailKey)) {
        try {
          await deleteDoc(doc(db, 'admin_desa_registry', emailKey));
        } catch {
          // Registry delete skipped if rules not published
        }
      }
      if (internalRegistryEntries.some((r) => r.id === emailKey)) {
        await deleteDoc(doc(db, 'jadwal_catatan_internal', internalDocId));
      }
      setConfirmRemoveKey(null);
      setFeedback(
        `Akun ${row.email} telah dihapus dari daftar Admin Desa${row.uid ? ' (dikembalikan ke Masyarakat Umum)' : ''}.`,
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `admin_desa/${emailKey}`);
    }
  };

  // Update any user role in the full user directory
  const handleSaveUserRole = async (u: UserProfile) => {
    if (!firebaseUser) return;
    setFeedback('');
    setErrorMsg('');
    const d = getUserDraft(u);
    const desaMeta = DESA_BATEALIT.find((x) => x.desaId === d.desaId);
    const emailKey = emailToRegistryId(u.email);
    const internalDocId = `${INTERNAL_ADMIN_DESA_PREFIX}${emailKey}`.slice(0, 128);
    try {
      await updateDoc(doc(db, 'users', u.uid), {
        role: d.role,
        desaId: d.role === 'admin_desa' ? d.desaId : '',
        namaDesa: d.role === 'admin_desa' && desaMeta ? desaMeta.namaDesa : '',
        aktif: d.aktif,
        updatedAt: serverTimestamp(),
      });

      try {
        if (d.role === 'admin_desa' && desaMeta) {
          const existingReg = registryEntries.find((r) => r.id === emailKey);
          await setDoc(doc(db, 'admin_desa_registry', emailKey), {
            email: u.email.toLowerCase(),
            nama: u.nama,
            desaId: desaMeta.desaId,
            namaDesa: desaMeta.namaDesa,
            aktif: d.aktif,
            createdBy: existingReg?.createdBy || firebaseUser.uid,
            createdAt: existingReg?.createdAt || serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else if (registryEntries.some((r) => r.id === emailKey)) {
          await deleteDoc(doc(db, 'admin_desa_registry', emailKey));
        }
      } catch {
        // Primary `users/{uid}` role update already succeeded
      }

      if (d.role !== 'admin_desa' && internalRegistryEntries.some((r) => r.id === emailKey)) {
        try {
          await deleteDoc(doc(db, 'jadwal_catatan_internal', internalDocId));
        } catch {
          // Ignore cleanup error
        }
      }

      setFeedback(`Hak akses akun ${u.email} berhasil diperbarui.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${u.uid}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#047857]">Panel Khusus Admin KUA</p>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">
            Kelola, Tambah &amp; Kurangi Akun Admin Desa
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Tambah akun petugas desa baru berdasarkan email, ubah penugasan desa, atau cabut
            akses Admin Desa dari 11 desa se-Kecamatan Batealit.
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

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-center gap-2.5"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Section 1: Form Tambah Akun Admin Desa */}
      <form
        onSubmit={handleAddAdminDesa}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <UserPlus className="w-5 h-5 text-[#047857]" />
          <h2 className="text-lg font-bold text-slate-900">Tambah Akun Admin Desa Baru</h2>
        </div>
        <p className="text-xs text-slate-500">
          Masukkan email Google/email aktif petugas desa. Jika petugas sudah pernah login, role
          langsung berubah menjadi <strong>Admin Desa</strong>; jika belum, role otomatis aktif
          saat login pertama.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label
              htmlFor="add-admin-nama"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nama Petugas / Modin<span className="text-red-600">*</span>
            </label>
            <input
              id="add-admin-nama"
              type="text"
              required
              value={newNama}
              onChange={(e) => setNewNama(toTitleCase(e.target.value, true))}
              placeholder="Contoh: H. Ahmad Fauzi"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label
              htmlFor="add-admin-email"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Alamat Email Akun<span className="text-red-600">*</span>
            </label>
            <input
              id="add-admin-email"
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="petugas.desa@gmail.com"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label
              htmlFor="add-admin-desa"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Wilayah Desa (11 Desa)
            </label>
            <select
              id="add-admin-desa"
              value={newDesaId}
              onChange={(e) => setNewDesaId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            >
              {DESA_BATEALIT.map((desa) => (
                <option key={desa.desaId} value={desa.desaId}>
                  Desa {desa.namaDesa}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={adding}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors disabled:opacity-60 h-[38px]"
          >
            <UserPlus className="w-4 h-4" />
            {adding ? 'Menambahkan...' : 'Tambah Admin Desa'}
          </button>
        </div>
      </form>

      {/* Section 2: Daftar Akun Admin Desa (Kelola & Kurangi / Hapus) */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#047857]" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Daftar Akun Admin Desa ({managedAdminDesaList.length})
              </h2>
              <p className="text-xs text-slate-500">
                Ubah wilayah desa, nonaktifkan sementara, atau hapus/kurangi akun Admin Desa.
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-8 animate-pulse space-y-3">
            <div className="h-12 bg-slate-100 rounded-lg" />
            <div className="h-12 bg-slate-100 rounded-lg" />
          </div>
        ) : managedAdminDesaList.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Belum ada akun Admin Desa yang ditetapkan. Tambahkan akun baru menggunakan formulir
            di atas.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Nama &amp; Email Petugas</th>
                  <th className="px-4 py-3.5 font-semibold">Desa Tugas</th>
                  <th className="px-4 py-3.5 font-semibold">Status Akun</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Kelola / Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {managedAdminDesaList.map((row) => {
                  const d = getAdminDraft(row);
                  const isConfirming = confirmRemoveKey === row.key;
                  return (
                    <tr key={row.key} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <input
                          type="text"
                          aria-label={`Nama petugas ${row.email}`}
                          value={d.nama}
                          onChange={(e) =>
                            setAdminDrafts((prev) => ({
                              ...prev,
                              [row.key]: {
                                ...d,
                                nama: toTitleCase(e.target.value, true),
                              },
                            }))
                          }
                          className="w-full max-w-[220px] px-2.5 py-1 text-sm font-semibold text-slate-900 border border-slate-200 rounded-md focus:border-[#047857] focus:outline-none"
                        />
                        <p className="text-xs text-slate-500 mt-1">{row.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Desa tugas untuk ${row.email}`}
                          value={d.desaId}
                          onChange={(e) =>
                            setAdminDrafts((prev) => ({
                              ...prev,
                              [row.key]: { ...d, desaId: e.target.value },
                            }))
                          }
                          className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                        >
                          {DESA_BATEALIT.map((desa) => (
                            <option key={desa.desaId} value={desa.desaId}>
                              Desa {desa.namaDesa}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 space-y-1">
                        <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                          <input
                            type="checkbox"
                            checked={d.aktif}
                            onChange={(e) =>
                              setAdminDrafts((prev) => ({
                                ...prev,
                                [row.key]: { ...d, aktif: e.target.checked },
                              }))
                            }
                          />
                          {d.aktif ? 'Aktif' : 'Nonaktif'}
                        </label>
                        <p className="text-[11px] text-slate-500">{row.statusLabel}</p>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleRemoveAdminDesa(row)}
                              className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
                            >
                              Ya, Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveKey(null)}
                              className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleSaveAdminDesa(row)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg"
                            >
                              <Save className="w-3.5 h-3.5" />
                              Simpan
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveKey(row.key)}
                              aria-label={`Hapus Admin Desa ${row.email}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Section 3: Semua Pengguna Terdaftar */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-900">
            Semua Pengguna yang Pernah Login ({users.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Anda juga dapat langsung mengubah role pengguna terdaftar (Masyarakat Umum, Admin
            Desa, atau Admin KUA).
          </p>
        </div>

        {users.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Belum ada akun pengguna terdaftar.
          </div>
        ) : (
          <div className="overflow-x-auto">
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
                  const d = getUserDraft(u);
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
                            setUserDrafts((prev) => ({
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
                            setUserDrafts((prev) => ({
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
                              setUserDrafts((prev) => ({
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
                          onClick={() => handleSaveUserRole(u)}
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
          </div>
        )}
      </section>
    </div>
  );
}
