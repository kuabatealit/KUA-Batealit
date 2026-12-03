import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import {
  buildMasterPenghuluDocId,
  jadwalIdToPenghuluDocId,
  toTitleCase,
} from '../utils/formatters';

/**
 * Mirrors an Admin KUA Penghulu assignment into `desa_profiles/penghulu_<id>`.
 * Because `desa_profiles` is publicly readable and writable exclusively by Admin KUA
 * for non-village document IDs, this ensures Penghulu assignments persist and appear
 * immediately on the public calendar even if custom `jadwal_publik` rules have not yet
 * been republished on the user's Firebase Console.
 */
export async function syncPenghuluAssignment(params: {
  jadwalId: string;
  namaPenghulu: string;
  uid: string;
}): Promise<void> {
  const { jadwalId, namaPenghulu, uid } = params;
  if (!jadwalId || !uid) return;

  const docId = jadwalIdToPenghuluDocId(jadwalId);
  const cleanPenghulu = toTitleCase(namaPenghulu.trim()).slice(0, 120);
  const ref = doc(db, 'desa_profiles', docId);

  if (cleanPenghulu) {
    await setDoc(ref, {
      desaId: docId,
      namaDesa: 'Penghulu',
      namaPetinggi: cleanPenghulu,
      alamatKantorDesa: jadwalId.slice(0, 250),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } else {
    await deleteDoc(ref).catch(() => {});
  }
}

export async function deletePenghuluAssignment(jadwalId: string): Promise<void> {
  if (!jadwalId) return;
  const docId = jadwalIdToPenghuluDocId(jadwalId);
  await deleteDoc(doc(db, 'desa_profiles', docId)).catch(() => {});
}

/**
 * Adds a Penghulu name into the Admin KUA master roster (`desa_profiles/master_penghulu_*`).
 */
export async function addPenghuluToRoster(params: {
  nama: string;
  uid: string;
}): Promise<string> {
  const cleanNama = params.nama.trim().slice(0, 120);
  if (!cleanNama || !params.uid) {
    throw new Error('Nama penghulu wajib diisi.');
  }
  const docId = buildMasterPenghuluDocId(cleanNama);
  await setDoc(doc(db, 'desa_profiles', docId), {
    desaId: docId,
    namaDesa: 'Daftar Penghulu',
    namaPetinggi: cleanNama,
    alamatKantorDesa: 'Penghulu KUA Batealit',
    updatedBy: params.uid,
    updatedAt: serverTimestamp(),
  });
  return docId;
}

export async function removePenghuluFromRoster(docId: string): Promise<void> {
  if (!docId) return;
  await deleteDoc(doc(db, 'desa_profiles', docId));
}
