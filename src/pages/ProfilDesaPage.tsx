import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Save } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { getDefaultDesaProfile } from '../data/wilayah';
import { toTitleCase } from '../utils/formatters';

export function ProfilDesaPage() {
  const { firebaseUser, profile, desaProfiles, updateOwnDesaProfile } = useAuth();
  const desaId = profile?.desaId || 'batealit';
  const existingDesa = desaProfiles[desaId] ?? getDefaultDesaProfile(desaId);

  const [namaDesa, setNamaDesa] = useState(existingDesa.namaDesa);
  const [alamatKantorDesa, setAlamatKantorDesa] = useState(
    profile?.alamatKantorDesa || existingDesa.alamatKantorDesa,
  );
  const [namaPetinggi, setNamaPetinggi] = useState(
    profile?.namaPetinggi || existingDesa.namaPetinggi,
  );
  const [kodePos, setKodePos] = useState(existingDesa.kodePos || '59461');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const dp = desaProfiles[desaId];
    if (dp) {
      setNamaDesa(dp.namaDesa);
      setAlamatKantorDesa(dp.alamatKantorDesa);
      setNamaPetinggi(dp.namaPetinggi);
      setKodePos(dp.kodePos || '59461');
    }
  }, [desaProfiles, desaId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSaving(true);
    setSaved(false);
    const path = `desa_profiles/${desaId}`;
    try {
      const cleanDesa = toTitleCase(namaDesa.trim());
      const cleanAlamat = toTitleCase(alamatKantorDesa.trim());
      const cleanPetinggi = toTitleCase(namaPetinggi.trim());

      await setDoc(doc(db, 'desa_profiles', desaId), {
        desaId,
        namaDesa: cleanDesa,
        alamatKantorDesa: cleanAlamat,
        namaPetinggi: cleanPetinggi,
        kodePos: kodePos.trim(),
        updatedBy: firebaseUser.uid,
        updatedAt: serverTimestamp(),
      });

      await updateOwnDesaProfile({
        namaDesa: cleanDesa,
        alamatKantorDesa: cleanAlamat,
        namaPetinggi: cleanPetinggi,
      });

      setSaved(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#047857]">
          Pengaturan Admin Desa · Kecamatan Batealit
        </p>
        <h1 className="text-3xl font-bold text-slate-900 mt-1">
          Profil Desa &amp; Penandatangan Berkas
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Data di bawah ini akan otomatis terisi pada kop surat dan kolom tanda tangan
          Petinggi / Kepala Desa untuk berkas Model N1, Surat Pernyataan Status, dan Surat
          Keterangan Wali.
        </p>
      </div>

      {saved && (
        <div
          role="status"
          className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0" />
          Profil Desa berhasil disimpan dan langsung aktif pada template berkas F4.
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#047857] flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Desa {namaDesa}</p>
            <p className="text-xs text-slate-500">
              ID Desa: <span className="font-mono-tabular">{desaId}</span> · Kecamatan Batealit, Kabupaten Jepara
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="pd-nama-desa"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nama Desa
            </label>
            <input
              id="pd-nama-desa"
              type="text"
              required
              value={namaDesa}
              onChange={(e) => setNamaDesa(toTitleCase(e.target.value, true))}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label
              htmlFor="pd-kodepos"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Kode Pos
            </label>
            <input
              id="pd-kodepos"
              type="text"
              value={kodePos}
              onChange={(e) => setKodePos(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full px-3.5 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="pd-petinggi"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Nama Petinggi / Kepala Desa (Beserta Gelar Jika Ada)
          </label>
          <input
            id="pd-petinggi"
            type="text"
            required
            value={namaPetinggi}
            onChange={(e) => setNamaPetinggi(toTitleCase(e.target.value, true))}
            placeholder="Contoh: H. Sutrisno, S.Sos."
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor="pd-alamat"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Alamat Lengkap Kantor Desa (untuk Kop Surat Keterangan Wali)
          </label>
          <textarea
            id="pd-alamat"
            rows={3}
            required
            value={alamatKantorDesa}
            onChange={(e) => setAlamatKantorDesa(toTitleCase(e.target.value, true))}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg transition-colors disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Menyimpan...' : 'Simpan Profil Desa'}
        </button>
      </form>
    </div>
  );
}
