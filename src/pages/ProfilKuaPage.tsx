import React, { useEffect, useState } from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import {
  addPenghuluToRoster,
  removePenghuluFromRoster,
} from '../lib/penghulu-sync';
import { DESA_BATEALIT, getDefaultDesaProfile } from '../data/wilayah';
import {
  encodeKuaAlamatAndNip,
  KUA_PROFILE_DESA_DOC_ID,
  toTitleCase,
} from '../utils/formatters';
import { AdminSubNav } from '../components/AdminSubNav';

interface DesaDraft {
  namaPetinggi: string;
  alamatKantorDesa: string;
}

export function ProfilKuaPage() {
  const { firebaseUser, kuaProfile, desaProfiles, penghuluRoster } = useAuth();

  // KUA Head Profile state
  const [namaKepalaKua, setNamaKepalaKua] = useState(kuaProfile.namaKepalaKua || '');
  const [nipKepalaKua, setNipKepalaKua] = useState(kuaProfile.nipKepalaKua || '');
  const [alamatKantorKua, setAlamatKantorKua] = useState(kuaProfile.alamatKantorKua || '');
  const [savingKua, setSavingKua] = useState(false);

  // Penghulu Roster state
  const [newPenghuluNama, setNewPenghuluNama] = useState('');
  const [savingPenghulu, setSavingPenghulu] = useState(false);
  const [deletingPenghuluId, setDeletingPenghuluId] = useState<string | null>(null);

  // 11 Villages Petinggi state
  const [desaDrafts, setDesaDrafts] = useState<Record<string, DesaDraft>>({});
  const [savingDesaId, setSavingDesaId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setNamaKepalaKua(kuaProfile.namaKepalaKua || '');
    setNipKepalaKua(kuaProfile.nipKepalaKua || '');
    setAlamatKantorKua(kuaProfile.alamatKantorKua || '');
  }, [kuaProfile]);

  const getDesaDraft = (desaId: string): DesaDraft => {
    if (desaDrafts[desaId]) return desaDrafts[desaId];
    const dp = desaProfiles[desaId] ?? getDefaultDesaProfile(desaId);
    return {
      namaPetinggi: dp.namaPetinggi || '',
      alamatKantorDesa: dp.alamatKantorDesa || '',
    };
  };

  const handleSaveKuaProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSavingKua(true);
    setFeedback('');
    const path = `desa_profiles/${KUA_PROFILE_DESA_DOC_ID}`;
    try {
      await setDoc(doc(db, 'desa_profiles', KUA_PROFILE_DESA_DOC_ID), {
        desaId: KUA_PROFILE_DESA_DOC_ID,
        namaDesa: 'KUA Batealit',
        namaPetinggi: namaKepalaKua.trim().slice(0, 120),
        alamatKantorDesa: encodeKuaAlamatAndNip(nipKepalaKua, alamatKantorKua),
        kodePos: '59461',
        updatedBy: firebaseUser.uid,
        updatedAt: serverTimestamp(),
      });
      setFeedback(
        'Profil Kepala KUA & NIP berhasil disimpan dan langsung aktif pada formulir Model N2.',
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setSavingKua(false);
    }
  };

  const handleSaveDesaPetinggi = async (desaId: string) => {
    if (!firebaseUser) return;
    const base = desaProfiles[desaId] ?? getDefaultDesaProfile(desaId);
    const draft = getDesaDraft(desaId);
    setSavingDesaId(desaId);
    setFeedback('');
    const path = `desa_profiles/${desaId}`;
    try {
      await setDoc(doc(db, 'desa_profiles', desaId), {
        desaId,
        namaDesa: base.namaDesa,
        namaPetinggi: draft.namaPetinggi.trim(),
        alamatKantorDesa: draft.alamatKantorDesa.trim(),
        kodePos: base.kodePos || '59461',
        updatedBy: firebaseUser.uid,
        updatedAt: serverTimestamp(),
      });
      setDesaDrafts((prev) => {
        const next = { ...prev };
        delete next[desaId];
        return next;
      });
      setFeedback(
        `Nama Petinggi & profil Desa ${base.namaDesa} berhasil diperbarui untuk berkas N1, Status, dan Wali.`,
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setSavingDesaId(null);
    }
  };

  const handleAddPenghulu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    const clean = newPenghuluNama.trim();
    if (!clean) return;
    const alreadyExists = penghuluRoster.some(
      (p) => p.nama.toLowerCase() === clean.toLowerCase(),
    );
    if (alreadyExists) {
      setFeedback(`Nama penghulu "${clean}" sudah ada di dalam daftar.`);
      return;
    }

    setSavingPenghulu(true);
    setFeedback('');
    try {
      await addPenghuluToRoster({ nama: clean, uid: firebaseUser.uid });
      setNewPenghuluNama('');
      setFeedback(
        `Penghulu "${clean}" berhasil ditambahkan dan siap dipilih pada kolom Penghulu yang Menghadiri.`,
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'desa_profiles');
    } finally {
      setSavingPenghulu(false);
    }
  };

  const handleDeletePenghulu = async (id: string, nama: string) => {
    setDeletingPenghuluId(id);
    setFeedback('');
    try {
      await removePenghuluFromRoster(id);
      setFeedback(`Penghulu "${nama}" dihapus dari daftar pilihan.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `desa_profiles/${id}`);
    } finally {
      setDeletingPenghuluId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#047857]">Panel Khusus Admin KUA</p>
          <h1 className="text-3xl font-bold text-slate-900 mt-1">
            Profil Admin KUA, Daftar Penghulu &amp; Petinggi 11 Desa
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Atur Nama Kepala KUA &amp; NIP untuk Model N2, kelola daftar nama Penghulu untuk
            pilihan jadwal akad, serta perbarui Nama Petinggi seluruh 11 desa se-Kecamatan Batealit.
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

      {/* Section 1: Profil Kepala KUA & NIP */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveKuaProfile}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#047857] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Profil Kepala KUA Batealit
              </h2>
              <p className="text-xs text-slate-500">
                Otomatis terisi pada kolom tanda tangan Kepala KUA di formulir Model N2.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="kua-nama-kepala"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Nama Kepala KUA (Beserta Gelar)<span className="text-red-600">*</span>
              </label>
              <input
                id="kua-nama-kepala"
                type="text"
                required
                value={namaKepalaKua}
                onChange={(e) => setNamaKepalaKua(e.target.value)}
                placeholder="Contoh: H. Ahmad Sholihin, S.Ag., M.H."
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
              />
            </div>

            <div>
              <label
                htmlFor="kua-nip-kepala"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                NIP Kepala KUA<span className="text-red-600">*</span>
              </label>
              <input
                id="kua-nip-kepala"
                type="text"
                required
                value={nipKepalaKua}
                onChange={(e) =>
                  setNipKepalaKua(e.target.value.replace(/[^0-9\s]/g, '').slice(0, 30))
                }
                placeholder="Contoh: 19750512 200003 1 002"
                className="w-full px-3.5 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="kua-alamat"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Alamat Kantor KUA Batealit
            </label>
            <textarea
              id="kua-alamat"
              rows={2}
              value={alamatKantorKua}
              onChange={(e) => setAlamatKantorKua(toTitleCase(e.target.value, true))}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
            />
          </div>

          <button
            type="submit"
            disabled={savingKua}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {savingKua ? 'Menyimpan...' : 'Simpan Profil Kepala KUA'}
          </button>
        </form>

        {/* Live Signature Block Preview */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <p className="text-xs font-semibold text-[#047857]">
            Pratinjau Kolom Tanda Tangan Model N2
          </p>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-center font-serif text-sm text-slate-900 space-y-1">
            <p>Diterima tanggal : .............................</p>
            <p>Yang menerima,</p>
            <p>Kepala KUA Batealit</p>
            <div className="h-14" />
            {namaKepalaKua.trim() ? (
              <>
                <p className="font-bold underline">{namaKepalaKua.trim()}</p>
                {nipKepalaKua.trim() && (
                  <p className="text-xs">NIP. {nipKepalaKua.trim()}</p>
                )}
              </>
            ) : (
              <p className="text-slate-500">
                ( ................................................. )
              </p>
            )}
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Setiap perubahan Nama Kepala KUA dan NIP langsung tersinkronisasi ke pratinjau F4,
            cetak PDF, dan unduhan Word (.docx) seluruh pengguna.
          </p>
        </aside>
      </section>

      {/* Section 2: Daftar Nama Penghulu KUA Batealit */}
      <section
        id="daftar-penghulu"
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Daftar Nama Penghulu KUA Batealit
              </h2>
              <p className="text-xs text-slate-500">
                Tambahkan nama Penghulu di sini agar langsung tersedia sebagai pilihan dropdown
                pada kolom &ldquo;Penghulu yang Menghadiri&rdquo; di menu Jadwal &amp; Pendaftaran.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono-tabular font-semibold text-[#047857] bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg self-start sm:self-center">
            {penghuluRoster.length} Penghulu Terdaftar
          </span>
        </div>

        <form
          onSubmit={handleAddPenghulu}
          className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
        >
          <div className="flex-1">
            <label
              htmlFor="tambah-nama-penghulu"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nama Penghulu (Beserta Gelar)<span className="text-red-600">*</span>
            </label>
            <input
              id="tambah-nama-penghulu"
              type="text"
              required
              value={newPenghuluNama}
              onChange={(e) => setNewPenghuluNama(e.target.value)}
              placeholder="Contoh: H. Ahmad Sholihin, S.Ag."
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857]"
            />
          </div>
          <button
            type="submit"
            disabled={savingPenghulu}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {savingPenghulu ? 'Menambahkan...' : 'Tambahkan Penghulu'}
          </button>
        </form>

        {penghuluRoster.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
            Belum ada nama penghulu dalam daftar. Gunakan kolom di atas untuk menambahkan nama
            penghulu yang bertugas di KUA Batealit.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {penghuluRoster.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-mono-tabular text-slate-400">
                    Penghulu #{idx + 1}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {item.nama}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={deletingPenghuluId === item.id}
                  onClick={() => handleDeletePenghulu(item.id, item.nama)}
                  aria-label={`Hapus penghulu ${item.nama}`}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg border border-slate-200 bg-white disabled:opacity-50 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Ubah Nama Petinggi 11 Desa */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#047857] flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Ubah Nama Petinggi / Kepala Desa (11 Desa Kecamatan Batealit)
            </h2>
            <p className="text-xs text-slate-500">
              Data Petinggi di bawah ini otomatis terisi pada Model N1, Surat Pernyataan Status,
              dan Surat Keterangan Wali.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="px-5 py-3.5 font-semibold w-44">Nama Desa</th>
                <th className="px-4 py-3.5 font-semibold">Nama Petinggi / Kepala Desa</th>
                <th className="px-4 py-3.5 font-semibold">Alamat Kantor Desa</th>
                <th className="px-5 py-3.5 font-semibold text-right w-32">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {DESA_BATEALIT.map((desa) => {
                const draft = getDesaDraft(desa.desaId);
                const isSaving = savingDesaId === desa.desaId;
                return (
                  <tr key={desa.desaId} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 align-top">
                      <p className="font-semibold text-slate-900">Desa {desa.namaDesa}</p>
                      <p className="text-[11px] font-mono-tabular text-slate-500">
                        Kode Pos {desa.kodePos}
                      </p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <input
                        type="text"
                        aria-label={`Nama Petinggi Desa ${desa.namaDesa}`}
                        value={draft.namaPetinggi}
                        onChange={(e) =>
                          setDesaDrafts((prev) => ({
                            ...prev,
                            [desa.desaId]: {
                              ...draft,
                              namaPetinggi: e.target.value,
                            },
                          }))
                        }
                        placeholder="Masukkan Nama Petinggi..."
                        className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg"
                      />
                    </td>
                    <td className="px-4 py-3 align-top">
                      <input
                        type="text"
                        aria-label={`Alamat Kantor Desa ${desa.namaDesa}`}
                        value={draft.alamatKantorDesa}
                        onChange={(e) =>
                          setDesaDrafts((prev) => ({
                            ...prev,
                            [desa.desaId]: {
                              ...draft,
                              alamatKantorDesa: toTitleCase(e.target.value, true),
                            },
                          }))
                        }
                        className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg"
                      />
                    </td>
                    <td className="px-5 py-3 align-top text-right">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleSaveDesaPetinggi(desa.desaId)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg disabled:opacity-60 whitespace-nowrap"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {isSaving ? 'Menyimpan...' : 'Simpan'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
