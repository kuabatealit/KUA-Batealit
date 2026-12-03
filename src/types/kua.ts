export type UserRole = 'umum' | 'admin_desa' | 'admin_kua';

export interface UserProfile {
  uid: string;
  email: string;
  nama: string;
  role: UserRole;
  desaId?: string;
  namaDesa?: string;
  namaPetinggi?: string;
  alamatKantorDesa?: string;
  aktif: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DesaProfile {
  desaId: string;
  namaDesa: string;
  alamatKantorDesa: string;
  namaPetinggi: string;
  kodePos?: string;
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface KuaProfile {
  namaKepalaKua: string;
  nipKepalaKua: string;
  alamatKantorKua: string;
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface AdminDesaRegistryEntry {
  id: string; // sanitized email key
  email: string;
  nama: string;
  desaId: string;
  namaDesa: string;
  aktif: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface JadwalPublik {
  id: string;
  namaCalonSuami: string;
  namaCalonIstri: string;
  namaWali: string;
  namaModin?: string;
  namaPenghulu?: string;
  alamatAkad: string;
  desaAkad: string;
  lokasiTipe: 'kua' | 'luar_kua';
  tanggalAkad: string; // YYYY-MM-DD
  jamAkad: string; // HH:mm
  sumber: 'form_online' | 'manual_admin';
  pendaftaranId?: string;
  createdBy: string;
  rolePengisi: UserRole;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PenghuluRosterEntry {
  id: string;
  nama: string;
}

export interface JadwalCatatanInternal {
  jadwalId: string;
  catatan: string;
  updatedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AlamatDetail {
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
  desa: string;
  jalanDukuh: string;
  rt: string;
  rw: string;
  alamatLengkap: string;
}

export interface CatinData {
  nama: string;
  alias: string;
  binBinti: string;
  nik: string;
  jenisKelamin: 'Laki-laki' | 'Perempuan';
  tempatLahir: string;
  tanggalLahir: string; // YYYY-MM-DD
  kewarganegaraan: string;
  agama: string;
  pekerjaan: string;
  alamat: AlamatDetail;
  statusPerkawinan: string; // Jejaka | Duda | Beristri | Perawan | Janda
  istriKe: string;
  namaPasanganTerdahulu: string;
  noHp?: string;
}

export interface OrangTuaPerson {
  nama: string;
  alias: string;
  binBinti: string;
  nik: string;
  tempatLahir: string;
  tanggalLahir: string;
  kewarganegaraan: string;
  agama: string;
  pekerjaan: string;
  alamat: AlamatDetail;
  samakanAlamatCatin: boolean;
  almarhum: boolean;
}

export interface OrangTuaPair {
  ayah: OrangTuaPerson;
  ibu: OrangTuaPerson;
}

export interface WaliNikahData {
  nama: string;
  bin: string;
  nik: string;
  tempatLahir: string;
  tanggalLahir: string;
  kewarganegaraan: string;
  agama: string;
  pekerjaan: string;
  alamat: AlamatDetail;
  samakanAlamatCatin: boolean;
  jenisWali: 'nasab' | 'hakim';
  statusWali: string; // e.g., Ayah Kandung, Kakak Kandung, Wali Hakim (Kepala KUA Batealit)
  sebabWaliHakim?: string;
  waliHakimAktif?: boolean;
  nomorSuratWaliHakim?: string;
  keteranganWaliHakim?: string;
}

export interface AkadNikahData {
  tanggalAkad: string; // YYYY-MM-DD
  jamAkad: string; // HH:mm
  lokasiTipe: 'kua' | 'luar_kua';
  tempatAkad: string;
  desaAkad: string;
  alamatAkad: string;
  namaModin?: string;
  namaPenghulu?: string;
  masKawin: string;
  pembayaranMasKawin: 'Tunai' | 'Hutang';
  lampiranTambahan7: string;
  lampiranTambahan8: string;
}

export interface SuratKuasaData {
  aktif: boolean;
  pemberiNama: string;
  pemberiNik: string;
  pemberiAlamat: string;
  penerimaNama: string;
  penerimaNik: string;
  penerimaAlamat: string;
}

export interface PernyataanBedaData {
  aktif: boolean;
  pembuatNama: string;
  pembuatNik: string;
  pembuatTempatLahir: string;
  pembuatTanggalLahir: string;
  pembuatAlamat: string;
  pilihanField: 'Nama Catin' | 'Nama Ayah' | 'Tanggal Lahir';
  nilaiYangDipilih: string;
  dokumenAcuan: 'KTP' | 'Kartu Keluarga' | 'Akta Kelahiran' | 'Ijazah';
}

export interface ProfilDesaSurat {
  desaId: string;
  namaDesa: string;
  kecamatan: string;
  kabupaten: string;
  alamatKantorDesa: string;
  namaPetinggi: string;
  nomorSuratN1Suami: string;
  nomorSuratN1Istri: string;
  nomorSuratWali: string;
  tanggalSurat: string; // YYYY-MM-DD
}

export interface PendaftaranFormData {
  calonSuami: CatinData;
  calonIstri: CatinData;
  orangTuaSuami: OrangTuaPair;
  orangTuaIstri: OrangTuaPair;
  waliNikah: WaliNikahData;
  akadNikah: AkadNikahData;
  suratKuasa: SuratKuasaData;
  pernyataanBedaData: PernyataanBedaData;
  profilDesa: ProfilDesaSurat;
}

export type StatusVerifikasi = 'menunggu' | 'terverifikasi' | 'perlu_revisi' | 'ditolak';

export interface PendaftaranNikahRecord extends PendaftaranFormData {
  id: string;
  desaId: string;
  createdBy: string;
  rolePengisi: UserRole;
  statusVerifikasi: StatusVerifikasi;
  catatanVerifikasi: string;
  jadwalPublikId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type DocTemplateKey =
  | 'n1_suami'
  | 'n1_istri'
  | 'n2'
  | 'n4'
  | 'n5'
  | 'pernyataan_status'
  | 'keterangan_wali'
  | 'sptjm'
  | 'surat_kuasa'
  | 'beda_data'
  | 'keterangan_wali_hakim'
  | 'permohonan_wali_hakim';

export interface DocTemplateMeta {
  key: DocTemplateKey;
  nomor: string;
  judul: string;
  subjudul: string;
  wajibUmum: boolean;
}

export const DOC_TEMPLATES: DocTemplateMeta[] = [
  {
    key: 'n1_suami',
    nomor: '1A',
    judul: 'Model N1 — Pengantar Nikah (Calon Suami)',
    subjudul: 'Lampiran V Kepdirjen Bimas Islam No. 473/2020',
    wajibUmum: true,
  },
  {
    key: 'n1_istri',
    nomor: '1B',
    judul: 'Model N1 — Pengantar Nikah (Calon Istri)',
    subjudul: 'Lampiran V Kepdirjen Bimas Islam No. 473/2020',
    wajibUmum: true,
  },
  {
    key: 'n2',
    nomor: '2',
    judul: 'Model N2 — Permohonan Kehendak Nikah',
    subjudul: 'Lampiran VI Kepdirjen Bimas Islam No. 473/2020',
    wajibUmum: true,
  },
  {
    key: 'n4',
    nomor: '3',
    judul: 'Model N4 — Persetujuan Calon Pengantin',
    subjudul: 'Lampiran VIII Kepdirjen Bimas Islam No. 473/2020',
    wajibUmum: true,
  },
  {
    key: 'n5',
    nomor: '4',
    judul: 'Model N5 — Surat Izin Orang Tua',
    subjudul: 'Lampiran IX Kepdirjen Bimas Islam No. 473/2020 (Wajib jika usia < 21 tahun)',
    wajibUmum: false,
  },
  {
    key: 'pernyataan_status',
    nomor: '5',
    judul: 'Surat Pernyataan Status',
    subjudul: 'Bermaterai 10.000 & Mengetahui Petinggi/Kepala Desa',
    wajibUmum: true,
  },
  {
    key: 'keterangan_wali',
    nomor: '6',
    judul: 'Surat Keterangan Wali',
    subjudul: 'Kop Resmi Pemerintah Kabupaten Jepara & Mengetahui Petinggi',
    wajibUmum: true,
  },
  {
    key: 'sptjm',
    nomor: '7',
    judul: 'SPTJM — Surat Pernyataan Tanggung Jawab Mutlak',
    subjudul: 'Ditandatangani Catin Suami, Catin Istri, & Wali Nikah',
    wajibUmum: true,
  },
  {
    key: 'surat_kuasa',
    nomor: '8',
    judul: 'Surat Kuasa Pengurusan Nikah',
    subjudul: 'Opsional apabila pendaftaran dikuasakan ke pihak lain',
    wajibUmum: false,
  },
  {
    key: 'beda_data',
    nomor: '9',
    judul: 'Surat Pernyataan (Pilihan / Beda Data)',
    subjudul: 'Opsional apabila terdapat perbedaan data KTP/KK/Akta/Ijazah',
    wajibUmum: false,
  },
  {
    key: 'keterangan_wali_hakim',
    nomor: '10',
    judul: 'Surat Keterangan Wali Hakim',
    subjudul: 'Opsional — Kop Resmi Pemerintah Kabupaten Jepara & Mengetahui Petinggi',
    wajibUmum: false,
  },
  {
    key: 'permohonan_wali_hakim',
    nomor: '11',
    judul: 'Surat Permohonan Menjadi Wali Hakim',
    subjudul: 'Opsional — Ditujukan kepada Kepala KUA Batealit',
    wajibUmum: false,
  },
];

export interface RekomendasiNikahMeta {
  mode: 'rekomendasi_nikah';
  pemohonSide: 'suami' | 'istri';
  tujuanKua: string;
  tempatKuaTujuan: string;
}

export interface RekomendasiNikahRecord {
  id: string;
  savedAt: string;
  pemohonSide: 'suami' | 'istri';
  tujuanKua: string;
  tempatKuaTujuan: string;
  form: PendaftaranFormData;
}

export const REKOMENDASI_DOC_TEMPLATES: DocTemplateMeta[] = [
  {
    key: 'n1_suami',
    nomor: '1A',
    judul: 'Model N1 — Pengantar Nikah (Calon Suami)',
    subjudul: 'Lampiran V Kepdirjen Bimas Islam No. 473/2020',
    wajibUmum: true,
  },
  {
    key: 'n1_istri',
    nomor: '1B',
    judul: 'Model N1 — Pengantar Nikah (Calon Istri)',
    subjudul: 'Lampiran V Kepdirjen Bimas Islam No. 473/2020',
    wajibUmum: true,
  },
  {
    key: 'n2',
    nomor: '2',
    judul: 'Model N2 — Permohonan Kehendak Nikah',
    subjudul: 'Bagian KUA / PPN LN tujuan diisi manual sesuai lokasi akad',
    wajibUmum: true,
  },
  {
    key: 'n4',
    nomor: '3',
    judul: 'Model N4 — Persetujuan Calon Pengantin',
    subjudul: 'Lampiran VIII Kepdirjen Bimas Islam No. 473/2020',
    wajibUmum: true,
  },
  {
    key: 'n5',
    nomor: '4',
    judul: 'Model N5 — Surat Izin Orang Tua',
    subjudul: 'Lampiran IX Kepdirjen Bimas Islam No. 473/2020 (Wajib jika usia < 21 tahun)',
    wajibUmum: false,
  },
  {
    key: 'pernyataan_status',
    nomor: '5',
    judul: 'Surat Keterangan / Pernyataan Status',
    subjudul: 'Bermaterai 10.000 & Mengetahui Petinggi/Kepala Desa',
    wajibUmum: true,
  },
];

