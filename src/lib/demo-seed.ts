import type { JadwalPublik } from '../types/kua';
import { toIsoDateLocal } from '../utils/formatters';

/**
 * Deterministic illustrative schedules displayed ONLY when the live Firestore
 * `jadwal_publik` collection currently has zero documents, so the public
 * dashboard calendar can be explored immediately before first submission.
 * Strictly follows public privacy filter (only 4 non-sensitive fields).
 */
export function buildIllustrativeSchedules(referenceDate = new Date()): JadwalPublik[] {
  const y = referenceDate.getFullYear();
  const m = referenceDate.getMonth();

  const makeDate = (dayOffset: number) => {
    const dt = new Date(y, m, Math.min(28, Math.max(1, referenceDate.getDate() + dayOffset)));
    return toIsoDateLocal(dt);
  };

  const d0 = makeDate(0);
  const d2 = makeDate(2);
  const d5 = makeDate(5);
  const d9 = makeDate(9);

  return [
    {
      id: 'contoh-1',
      namaCalonSuami: 'Muhammad Rizal Pratama',
      namaCalonIstri: 'Siti Nur Hidayah',
      namaWali: 'H. Ahmad Sholihin',
      namaModin: 'K.H. Moh. Ridwan',
      namaPenghulu: 'H. Ahmad Sholihin, S.Ag.',
      alamatAkad: 'Kantor KUA Batealit, Jl. Raya Mindahan - Batealit',
      desaAkad: 'Batealit',
      lokasiTipe: 'kua',
      tanggalAkad: d0,
      jamAkad: '08:30',
      sumber: 'form_online',
      createdBy: 'system',
      rolePengisi: 'admin_desa',
    },
    {
      id: 'contoh-2',
      namaCalonSuami: 'Dimas Aditya Saputra',
      namaCalonIstri: 'Aulia Rahmawati',
      namaWali: 'Budi Santoso',
      namaModin: 'Ahmad Mufid',
      namaPenghulu: 'H. Moh. Nasih, S.H.I.',
      alamatAkad: 'Dukuh Krajan RT 02 RW 01, Desa Mindahan, Kecamatan Batealit',
      desaAkad: 'Mindahan',
      lokasiTipe: 'luar_kua',
      tanggalAkad: d0,
      jamAkad: '10:00',
      sumber: 'manual_admin',
      createdBy: 'system',
      rolePengisi: 'admin_kua',
    },
    {
      id: 'contoh-3',
      namaCalonSuami: 'Fajar Kurniawan',
      namaCalonIstri: 'Laila Fitriani',
      namaWali: 'Supriyadi',
      namaModin: 'H. Abdul Ghofur',
      namaPenghulu: 'H. Abdul Qodir, S.Ag.',
      alamatAkad: 'Dukuh Kauman RT 04 RW 02, Desa Bantrung, Kecamatan Batealit',
      desaAkad: 'Bantrung',
      lokasiTipe: 'luar_kua',
      tanggalAkad: d2,
      jamAkad: '09:00',
      sumber: 'form_online',
      createdBy: 'system',
      rolePengisi: 'umum',
    },
    {
      id: 'contoh-4',
      namaCalonSuami: 'Bagus Setiawan',
      namaCalonIstri: 'Nadia Kusuma Dewi',
      namaWali: 'Slamet Riyadi',
      namaModin: 'M. Sholihul Hadi',
      namaPenghulu: 'H. Ahmad Sholihin, S.Ag.',
      alamatAkad: 'Dukuh Tengah RT 01 RW 03, Desa Bawu, Kecamatan Batealit',
      desaAkad: 'Bawu',
      lokasiTipe: 'luar_kua',
      tanggalAkad: d5,
      jamAkad: '08:00',
      sumber: 'form_online',
      createdBy: 'system',
      rolePengisi: 'admin_desa',
    },
    {
      id: 'contoh-5',
      namaCalonSuami: 'Rendy Maulana',
      namaCalonIstri: 'Dewi Kartika Sari',
      namaWali: 'Kepala KUA Batealit (Wali Hakim)',
      namaModin: 'Nurul Huda',
      namaPenghulu: 'H. Moh. Nasih, S.H.I.',
      alamatAkad: 'Kantor KUA Batealit, Jl. Raya Mindahan - Batealit',
      desaAkad: 'Raguklampitan',
      lokasiTipe: 'kua',
      tanggalAkad: d9,
      jamAkad: '09:30',
      sumber: 'manual_admin',
      createdBy: 'system',
      rolePengisi: 'admin_kua',
    },
  ];
}
