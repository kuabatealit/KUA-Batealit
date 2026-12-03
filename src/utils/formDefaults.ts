import type {
  AlamatDetail,
  CatinData,
  DesaProfile,
  KuaProfile,
  OrangTuaPerson,
  PendaftaranFormData,
} from '../types/kua';
import { ALAMAT_KANTOR_KUA_BATEALIT, getDefaultDesaProfile } from '../data/wilayah';
import { composeAlamatLengkap, toIsoDateLocal } from './formatters';

export const DEFAULT_KUA_PROFILE: KuaProfile = {
  namaKepalaKua: '',
  nipKepalaKua: '',
  alamatKantorKua: ALAMAT_KANTOR_KUA_BATEALIT,
};

export function createDefaultAlamat(desa = 'Batealit'): AlamatDetail {
  const base = {
    provinsi: 'Jawa Tengah',
    kabupaten: 'Kabupaten Jepara',
    kecamatan: 'Batealit',
    desa,
    jalanDukuh: '',
    rt: '',
    rw: '',
  };
  return {
    ...base,
    alamatLengkap: composeAlamatLengkap(base),
  };
}

export function createDefaultCatin(
  jenisKelamin: 'Laki-laki' | 'Perempuan',
  desa = 'Batealit',
): CatinData {
  return {
    nama: '',
    alias: '',
    binBinti: '',
    nik: '',
    jenisKelamin,
    tempatLahir: 'Jepara',
    tanggalLahir: '',
    kewarganegaraan: 'WNI',
    agama: 'Islam',
    pekerjaan: '',
    alamat: createDefaultAlamat(desa),
    statusPerkawinan: jenisKelamin === 'Laki-laki' ? 'Jejaka' : 'Perawan',
    istriKe: '',
    namaPasanganTerdahulu: '',
    noHp: '',
  };
}

export function createDefaultOrangTua(desa = 'Batealit'): OrangTuaPerson {
  return {
    nama: '',
    alias: '',
    binBinti: '',
    nik: '',
    tempatLahir: 'Jepara',
    tanggalLahir: '',
    kewarganegaraan: 'WNI',
    agama: 'Islam',
    pekerjaan: '',
    alamat: createDefaultAlamat(desa),
    samakanAlamatCatin: true,
    almarhum: false,
  };
}

export function createInitialPendaftaranForm(
  desaProfile?: DesaProfile,
): PendaftaranFormData {
  const profil = desaProfile ?? getDefaultDesaProfile('batealit');
  const today = new Date();
  const nextMonth = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 14);
  const todayIso = toIsoDateLocal(today);
  const akadIso = toIsoDateLocal(nextMonth);

  return {
    calonSuami: createDefaultCatin('Laki-laki', profil.namaDesa),
    calonIstri: createDefaultCatin('Perempuan', profil.namaDesa),
    orangTuaSuami: {
      ayah: createDefaultOrangTua(profil.namaDesa),
      ibu: createDefaultOrangTua(profil.namaDesa),
    },
    orangTuaIstri: {
      ayah: createDefaultOrangTua(profil.namaDesa),
      ibu: createDefaultOrangTua(profil.namaDesa),
    },
    waliNikah: {
      nama: '',
      bin: '',
      nik: '',
      tempatLahir: 'Jepara',
      tanggalLahir: '',
      kewarganegaraan: 'WNI',
      agama: 'Islam',
      pekerjaan: '',
      alamat: createDefaultAlamat(profil.namaDesa),
      samakanAlamatCatin: true,
      jenisWali: 'nasab',
      statusWali: 'Ayah Kandung',
      sebabWaliHakim: 'Tidak mempunyai wali nasab (Mafqud / Sebatang Kara)',
      waliHakimAktif: false,
      nomorSuratWaliHakim: `474.2 /       / ${today.getFullYear()}`,
      keteranganWaliHakim: '',
    },
    akadNikah: {
      tanggalAkad: akadIso,
      jamAkad: '09:00',
      lokasiTipe: 'kua',
      tempatAkad: 'Kantor KUA Batealit',
      desaAkad: profil.namaDesa,
      alamatAkad: ALAMAT_KANTOR_KUA_BATEALIT,
      namaModin: '',
      namaPenghulu: '',
      masKawin: 'Seperangkat Alat Sholat Dan Uang Tunai Rp 500.000,-',
      pembayaranMasKawin: 'Tunai',
      lampiranTambahan7: '',
      lampiranTambahan8: '',
    },
    suratKuasa: {
      aktif: false,
      pemberiNama: '',
      pemberiNik: '',
      pemberiAlamat: '',
      penerimaNama: '',
      penerimaNik: '',
      penerimaAlamat: '',
    },
    pernyataanBedaData: {
      aktif: false,
      pembuatNama: '',
      pembuatNik: '',
      pembuatTempatLahir: 'Jepara',
      pembuatTanggalLahir: '',
      pembuatAlamat: '',
      pilihanField: 'Nama Catin',
      nilaiYangDipilih: '',
      dokumenAcuan: 'KTP',
    },
    profilDesa: {
      desaId: profil.desaId,
      namaDesa: profil.namaDesa,
      kecamatan: 'Batealit',
      kabupaten: 'Jepara',
      alamatKantorDesa: profil.alamatKantorDesa,
      namaPetinggi: profil.namaPetinggi,
      nomorSuratN1Suami: `474.2 /       / ${today.getFullYear()}`,
      nomorSuratN1Istri: `474.2 /       / ${today.getFullYear()}`,
      nomorSuratWali: `474.2 /       / ${today.getFullYear()}`,
      tanggalSurat: todayIso,
    },
  };
}
