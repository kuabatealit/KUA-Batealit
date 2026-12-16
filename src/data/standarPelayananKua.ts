export type FungsiKuaCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export interface FungsiKuaMeta {
  code: FungsiKuaCode;
  nama: string;
  judulResmi: string;
  ringkasan: string;
}

export interface PersyaratanGroup {
  kategori?: string;
  items: string[];
}

export interface KomponenStandarDetail {
  penangananPengaduan: string;
  dasarHukum: string[];
  saranaPrasarana: string[];
  kompetensiPelaksana: string[];
  pengawasanInternal: string;
  jumlahPelaksana: string;
  jaminanPelayanan: string;
  jaminanKeamanan: string;
  evaluasiKinerja: string;
}

export interface StandarPelayananItem {
  id: string;
  nomorUrut: number;
  fungsi: FungsiKuaCode;
  namaLayanan: string;
  ringkasan: string;
  persyaratan: PersyaratanGroup[];
  prosedur: string[];
  jangkaWaktu: string;
  biaya: string;
  gratisDiKua: boolean;
  produk: string;
  halamanTerkait?: {
    label: string;
    to: string;
  };
  catatanTambahan?: string;
  komponen: KomponenStandarDetail;
}

export const REGULASI_SP_KUA = {
  nomor: 'Keputusan Direktur Jenderal Bimbingan Masyarakat Islam Nomor 888 Tahun 2026',
  tentang: 'Standar Pelayanan Kantor Urusan Agama',
  tanggalPenetapan: '28 Oktober 2026',
  tempatPenetapan: 'Jakarta',
  pejabatPenetap: 'Abu Rokhmad',
  jabatanPenetap: 'Direktur Jenderal Bimbingan Masyarakat Islam',
  pdfPath: '/assets/aistudio/KEPDIRJEN_888_TH_2026_SP_KUA_080437ff.pdf',
};

export const SALURAN_PENGADUAN_KUA = {
  pengaduanTertulis:
    'Direktorat Bina KUA dan Keluarga Sakinah, Gedung Kementerian Agama Lantai 9, Jl. MH. Thamrin No. 6, Jakarta Pusat',
  whatsappCenter: '+62 811-8010-3146',
  whatsappHref: 'https://wa.me/6281180103146',
  website: 'https://bimasislam.kemenag.go.id/',
  lapor: 'https://www.lapor.go.id/instansi/kementerian-agama',
  email: 'layanan@kemenag.go.id',
};

export const DELAPAN_FUNGSI_KUA_DIKTUM_KESATU = [
  { code: 'a', teks: 'Pelayanan, pengawasan, pencatatan pernikahan, dan pelaporan nikah dan rujuk;' },
  { code: 'b', teks: 'Pelayanan bimbingan perkawinan dan keluarga sakinah;' },
  { code: 'c', teks: 'Pelayanan bimbingan kemasjidan;' },
  { code: 'd', teks: 'Pelayanan konsultasi syariah;' },
  { code: 'e', teks: 'Pelayanan bimbingan dan penerangan agama Islam;' },
  { code: 'f', teks: 'Pelayanan bimbingan zakat dan wakaf;' },
  { code: 'g', teks: 'Pengelolaan data dan pemanfaatan informasi keagamaan;' },
  { code: 'h', teks: 'Pelaksanaan ketatausahaan dan kerumahtanggaan Kantor Urusan Agama.' },
] as const;

export const FUNGSI_KUA_LIST: FungsiKuaMeta[] = [
  {
    code: 'A',
    nama: 'Nikah & Rujuk',
    judulResmi: 'A. Pelayanan, Pengawasan, Pencatatan Pernikahan, dan Pelaporan Nikah dan Rujuk',
    ringkasan:
      'Kehendak nikah, taukil wali, rekomendasi nikah, perbaikan data, duplikat, legalisasi, bukti nikah LN, keterangan status, isbat, perjanjian perkawinan, dan rujuk.',
  },
  {
    code: 'B',
    nama: 'Keluarga Sakinah',
    judulResmi: 'B. Pelayanan Bimbingan Perkawinan dan Keluarga Sakinah',
    ringkasan:
      'Bimbingan perkawinan pra nikah (Bimwin), konsultasi keluarga sakinah, serta konsultasi dan mediasi keluarga.',
  },
  {
    code: 'C',
    nama: 'Kemasjidan',
    judulResmi: 'C. Pelayanan Bimbingan Kemasjidan',
    ringkasan:
      'Pendaftaran ID Nasional Masjid/Musala (SIMAS), pembaruan profil, rekomendasi bantuan, dan perubahan status musala menjadi masjid.',
  },
  {
    code: 'D',
    nama: 'Konsultasi Syariah',
    judulResmi: 'D. Pelayanan Konsultasi Syariah',
    ringkasan:
      'Konsultasi hukum Islam (fiqih ibadah, waris, keluarga) serta kalibrasi dan pengukuran arah kiblat.',
  },
  {
    code: 'E',
    nama: 'Penerangan & Halal',
    judulResmi: 'E. Pelayanan Bimbingan dan Penerangan Agama Islam',
    ringkasan:
      'Pendampingan sertifikasi produk halal pelaku usaha (P3H/SIHALAL) dan deteksi dini konflik sosial berdimensi keagamaan.',
  },
  {
    code: 'F',
    nama: 'Zakat & Wakaf',
    judulResmi: 'F. Pelayanan Bimbingan Zakat dan Wakaf',
    ringkasan:
      'Pembuatan Akta Ikrar Wakaf (AIW/APAIW), penerbitan salinan AIW/APAIW hilang atau rusak, dan surat pengantar penggantian nazhir.',
  },
  {
    code: 'G',
    nama: 'Data & Informasi',
    judulResmi: 'G. Pengelolaan Data dan Pemanfaatan Informasi Keagamaan',
    ringkasan:
      'Penyediaan data keagamaan dan sarana ibadah, rekomendasi bantuan keagamaan, serta bukti daftar majelis taklim.',
  },
];

const PENGADUAN_STANDAR =
  'Pengaduan tertulis ke Direktorat Bina KUA dan Keluarga Sakinah (Gd. Kemenag Lt. 9, Jl. MH. Thamrin No. 6 Jakarta Pusat), WhatsApp Center +62 811-8010-3146, Website bimasislam.kemenag.go.id, SP4N-LAPOR!, dan email layanan@kemenag.go.id.';

const SARPRAS_UMUM = [
  'Ruang pelayanan PTSP KUA dengan meja layanan dan ruang tunggu yang nyaman serta ramah difabel',
  'Perangkat komputer/laptop terhubung internet dan aplikasi layanan Kemenag (SIMKAH/SIMAS/SIWAK/SIHALAL/SIMPENAIS)',
  'Printer, scanner, alat tulis kantor, serta kotak/media pengaduan masyarakat',
];

const PENGAWASAN_UMUM =
  'Dilaksanakan secara berjenjang oleh Kepala KUA, Kepala Seksi Bimas Islam Kankemenag Kab./Kota, Kepala Kanwil Kemenag Provinsi, dan Inspektorat Jenderal Kementerian Agama.';

const JAMINAN_KEAMANAN_UMUM =
  'Perlindungan data pribadi pemohon, keamanan arsip fisik dan digital resmi negara, serta surat/dokumen dicetak sesuai format baku dengan tanda tangan pejabat berwenang dan stempel dinas.';

const EVALUASI_UMUM =
  'Survei Kepuasan Masyarakat (SKM), evaluasi capaian SLA jangka waktu layanan, rapat evaluasi bulanan KUA, dan tindak lanjut laporan pengaduan masyarakat.';

const DASAR_HUKUM_NR = [
  'UU Nomor 1 Tahun 1974 jo. UU Nomor 16 Tahun 2019 tentang Perkawinan',
  'UU Nomor 25 Tahun 2009 tentang Pelayanan Publik',
  'PP Nomor 59 Tahun 2018 tentang Jenis dan Tarif atas Jenis PNBP yang Berlaku pada Kementerian Agama',
  'PMA Nomor 30 Tahun 2024 tentang Pencatatan Pernikahan & PMA Nomor 24 Tahun 2024 tentang Organisasi dan Tata Kerja KUA',
  'Kepdirjen Bimas Islam Nomor 888 Tahun 2026 tentang Standar Pelayanan Kantor Urusan Agama',
];

export const STANDAR_PELAYANAN_KUA: StandarPelayananItem[] = [
  // =========================================================================
  // FUNGSI A — PELAYANAN, PENGAWASAN, PENCATATAN PERNIKAHAN & RUJUK (11)
  // =========================================================================
  {
    id: 'a-kehendak-nikah',
    nomorUrut: 1,
    fungsi: 'A',
    namaLayanan: 'Pelayanan Kehendak Nikah',
    ringkasan:
      'Pendaftaran, pemeriksaan syarat nikah, pengumuman kehendak nikah, bimbingan perkawinan, hingga akad dan pencatatan nikah pada aplikasi SIMKAH.',
    persyaratan: [
      {
        kategori: 'Persyaratan Umum',
        items: [
          'Surat pengantar nikah dari desa/kelurahan tempat tinggal calon pengantin (Model N1)',
          'Permohonan kehendak nikah (Model N2)',
          'Persetujuan kedua calon pengantin (Model N4)',
          'Surat rekomendasi nikah dari KUA asal apabila menikah di luar wilayah kecamatan domisili (Model N10)',
          'Fotokopi KTP-el calon pengantin, kedua orang tua, wali nikah, dan 2 orang saksi',
          'Fotokopi Kartu Keluarga (KK) dan Akta Kelahiran calon pengantin',
          'Pasfoto berwarna latar belakang biru ukuran 2x3 (4 lembar) dan 4x6 (2 lembar)',
          'Surat keterangan kesehatan dari fasilitas kesehatan setempat',
          'Izin tertulis orang tua/wali apabila calon pengantin berusia di bawah 21 tahun (Model N5)',
          'Akta kematian atau akta cerai asli bagi calon pengantin berstatus janda atau duda',
          'Surat izin atasan/kesatuan bagi anggota TNI atau POLRI',
          'Penetapan izin poligami dari Pengadilan Agama apabila beristri lebih dari seorang',
          'Dispensasi kawin dari Pengadilan Agama apabila usia calon pengantin di bawah 19 tahun',
          'Dispensasi Camat atau Surat Pernyataan Tanggung Jawab Mutlak (SPTJM) apabila pendaftaran kurang dari 10 hari kerja sebelum akad',
        ],
      },
      {
        kategori: 'Persyaratan Khusus Warga Negara Asing (WNA)',
        items: [
          'Surat izin menikah (Certificate of No Impediment / CNI) dari kedutaan/perwakilan negara asal yang telah dilegalisasi/apostille',
          'Fotokopi paspor yang masih berlaku',
          'Data identitas orang tua WNA sesuai paspor/dokumen negara asal',
          'Seluruh dokumen berbahasa asing wajib diterjemahkan ke bahasa Indonesia oleh penerjemah tersumpah',
          'Izin poligami dari pengadilan/instansi berwenang apabila berlaku pada status perkawinan WNA',
        ],
      },
    ],
    prosedur: [
      'Pemohon mendaftarkan kehendak nikah secara daring melalui SIMKAH atau datang ke KUA minimal 10 hari kerja sebelum akad nikah.',
      'Menyerahkan berkas persyaratan (N1, N2, N4, N5 bila perlu, rekomendasi KUA jika luar domisili, dan dokumen identitas).',
      'Petugas KUA menerima berkas dan menerbitkan bukti tanda terima pendaftaran.',
      'Kepala KUA/Penghulu melakukan pemeriksaan persyaratan nikah (rafak) terhadap catin dan wali nikah serta dituangkan dalam daftar pemeriksaan (Model NB).',
      'KUA mengumumkan kehendak nikah pada papan pengumuman resmi KUA selama masa tenggang.',
      'Pemohon menerima kode billing PNBP Rp 600.000 jika akad dilaksanakan di luar KUA atau di luar jam kerja (atau menyerahkan SKTM desa/kelurahan untuk pembebasan tarif sesuai PMA 14/2024).',
      'Calon pengantin mengikuti Bimbingan Perkawinan (Bimwin) pra nikah.',
      'Penghulu menghadiri dan mengawasi pelaksanaan akad nikah sesuai jadwal dan lokasi yang disepakati.',
      'Petugas mencatatkan peristiwa nikah ke dalam Akta Nikah & SIMKAH serta menyerahkan Kutipan Akta Nikah (Buku Nikah) dan Kartu Nikah Digital.',
    ],
    jangkaWaktu:
      'Pendaftaran 15 menit; pemeriksaan berkas 30 menit per pihak; Bimwin 2 hari kerja klasikal; pencatatan & penerbitan Buku Nikah 30 menit setelah akad.',
    biaya: 'Rp 0 (Gratis) di KUA pada hari & jam kerja; Rp 600.000 di luar KUA atau di luar jam kerja (PP 59/2018).',
    gratisDiKua: true,
    produk: 'Kutipan Akta Nikah (Buku Nikah) dan Kartu Nikah Digital',
    halamanTerkait: { label: 'Isi Formulir & Berkas F4', to: '/daftar-nikah' },
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: DASAR_HUKUM_NR,
      saranaPrasarana: [
        ...SARPRAS_UMUM,
        'Balai Nikah yang representatif dan layak untuk pelaksanaan akad nikah',
      ],
      kompetensiPelaksana: [
        'Penghulu yang diangkat berdasarkan jabatan fungsional penghulu',
        'Operator SIMKAH dan penyuluh/fasilitator bimbingan perkawinan bersertifikat',
      ],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '1 petugas administrasi/SIMKAH, 3 fasilitator Bimwin, 1 Penghulu.',
      jaminanPelayanan:
        'Pelayanan dilaksanakan profesional, akuntabel, bebas pungutan liar, dan tepat waktu sesuai jadwal akad.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'a-taukil-wali',
    nomorUrut: 2,
    fungsi: 'A',
    namaLayanan: 'Penerbitan Surat Keterangan Berwakil Wali (Taukil Wali)',
    ringkasan:
      'Penerbitan surat keterangan resmi ikrar taukil wali bil kitabah/syafahiyah apabila wali nasab berhalangan hadir langsung pada akad nikah.',
    persyaratan: [
      {
        items: [
          'Fotokopi KTP-el dan Kartu Keluarga (KK) wali nasab yang mewakilkan',
          'Fotokopi KTP-el calon penerima wakil wali',
          'Fotokopi KTP-el 2 (dua) orang saksi ikrar taukil wali',
          'Fotokopi KTP-el calon pengantin',
        ],
      },
    ],
    prosedur: [
      'Wali nasab mengajukan permohonan pembuatan Surat Keterangan Berwakil Wali di KUA domisili wali.',
      'Petugas memverifikasi identitas wali nasab, status perwalian, dan identitas 2 orang saksi.',
      'Wali nasab mengucapkan ikrar taukil wali di hadapan PPN/Kepala KUA atau PPN LN dengan disaksikan 2 orang saksi.',
      'Petugas mencetak naskah Surat Keterangan Berwakil Wali (Taukil Wali).',
      'Wali nasab, 2 orang saksi, dan Kepala KUA/PPN menandatangani surat taukil wali.',
      'Petugas membubuhkan stempel dinas dan menyerahkan surat kepada pemohon.',
    ],
    jangkaWaktu: '30 menit sejak persyaratan dinyatakan lengkap.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Surat Keterangan Berwakil Wali (Taukil Wali)',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: DASAR_HUKUM_NR,
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: [
        'Kepala KUA/Penghulu yang memahami ketentuan fiqih munakahat tentang perwalian nikah',
        'Petugas administrasi layanan KUA',
      ],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang pelaksana (1 Kepala KUA/Penghulu dan 1 pengadministrasi).',
      jaminanPelayanan: 'Surat diterbitkan akurat sesuai urutan wali nasab pada KHI dalam 30 menit.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'a-rekomendasi-nikah',
    nomorUrut: 3,
    fungsi: 'A',
    namaLayanan: 'Penerbitan Surat Rekomendasi Nikah',
    ringkasan:
      'Penerbitan Surat Rekomendasi Nikah (Model N10) bagi warga Kecamatan Batealit yang hendak melangsungkan akad nikah di wilayah KUA lain.',
    persyaratan: [
      {
        kategori: 'Persyaratan Umum',
        items: [
          'Surat pengantar nikah dari desa/kelurahan (Model N1)',
          'Fotokopi Akta Kelahiran, KTP-el, dan Kartu Keluarga (KK)',
          'Surat keterangan kesehatan dari fasilitas kesehatan',
          'Surat kuasa bermeterai Rp 10.000 apabila pengurusan dikuasakan kepada orang lain',
        ],
      },
      {
        kategori: 'Persyaratan Khusus (Sesuai Kondisi)',
        items: [
          'Surat izin tertulis orang tua/wali (Model N5) jika usia di bawah 21 tahun',
          'Surat izin wali/pengampu/pengadilan bagi penyandang disabilitas mental tertentu',
          'Dispensasi kawin dari Pengadilan Agama jika usia di bawah 19 tahun',
          'Surat izin atasan/kesatuan bagi anggota TNI atau POLRI',
          'Penetapan Pengadilan Agama tentang izin poligami jika beristri lebih dari satu',
          'Akta Cerai atau Akta Kematian asli apabila berstatus duda atau janda',
        ],
      },
    ],
    prosedur: [
      'Pemohon mengajukan permohonan rekomendasi nikah secara langsung ke loket KUA atau melalui layanan digital.',
      'Petugas memverifikasi kelengkapan berkas N1, identitas kependudukan, serta persyaratan khusus.',
      'Kepala KUA melakukan verifikasi status pernikahan pemohon dan menandatangani Surat Rekomendasi Nikah menuju KUA/PPN LN tujuan.',
      'Petugas meregister nomor surat dan menyerahkan Surat Rekomendasi Nikah kepada pemohon.',
    ],
    jangkaWaktu: '30 menit sejak dokumen persyaratan dinyatakan lengkap.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Surat Rekomendasi Nikah (Model N10)',
    halamanTerkait: { label: 'Buat Berkas Rekomendasi Nikah', to: '/rekomendasi-nikah' },
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: DASAR_HUKUM_NR,
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA/Penghulu dan operator SIMKAH yang terampil memverifikasi data nikah'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang pelaksana.',
      jaminanPelayanan: 'Rekomendasi nikah diterbitkan cepat, tepat tujuan KUA, dan tanpa biaya.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'a-perbaikan-data',
    nomorUrut: 4,
    fungsi: 'A',
    namaLayanan: 'Perbaikan dan Perubahan Data Nikah',
    ringkasan:
      'Koreksi kesalahan penulisan redaksi pada Akta/Buku Nikah atau perubahan elemen identitas yang ditetapkan oleh Pengadilan Negeri.',
    persyaratan: [
      {
        kategori: 'A. Perbaikan Data (Kesalahan Penulisan Redaksi)',
        items: [
          'Kutipan Akta Nikah / Buku Nikah asli',
          'Akta Kelahiran / KTP-el / KK yang memuat data benar',
          'Surat permohonan perbaikan data nikah kepada Kepala KUA',
          'Surat kuasa bermeterai Rp 10.000 apabila pengurusan dikuasakan',
        ],
      },
      {
        kategori: 'B. Perubahan Data Identitas (Ganti Nama/Identitas)',
        items: [
          'Seluruh persyaratan pada huruf A di atas',
          'Salinan Penetapan Pengadilan Negeri yang telah berkekuatan hukum tetap mengenai perubahan identitas',
        ],
      },
    ],
    prosedur: [
      'Pemohon menyerahkan berkas permohonan dan Buku Nikah asli ke petugas loket KUA.',
      'Petugas memverifikasi arsip Akta Nikah dan mencocokkan dokumen pendukung.',
      'Operator SIMKAH memperbaiki atau mencatat perubahan data pada sistem SIMKAH.',
      'Kepala KUA menandatangani catatan pinggir pada Akta Nikah dan Buku Nikah.',
      'Petugas menyerahkan Buku Nikah yang telah diperbaiki/dicatat kepada pemohon.',
    ],
    jangkaWaktu: '30 menit sejak dokumen persyaratan dinyatakan lengkap.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Kutipan Akta Nikah / Buku Nikah dengan catatan perbaikan/perubahan data resmi',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: DASAR_HUKUM_NR,
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA/PPN dan pengadministrasi pencatatan nikah'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang pelaksana.',
      jaminanPelayanan: 'Keselarasan data buku nikah dan arsip akta nikah terjamin akurat.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'a-buku-nikah-pengganti',
    nomorUrut: 5,
    fungsi: 'A',
    namaLayanan: 'Penerbitan Kutipan Akta Nikah / Buku Nikah Pengganti',
    ringkasan:
      'Penerbitan duplikat Buku Nikah pengganti apabila Buku Nikah asli hilang atau mengalami kerusakan fisik.',
    persyaratan: [
      {
        items: [
          'Formulir permohonan penerbitan Kutipan Akta Nikah pengganti',
          'Surat keterangan kehilangan dari Kepolisian (jika Buku Nikah hilang)',
          'Buku Nikah asli yang rusak (jika pengajuan karena rusak)',
          'Fotokopi Buku Nikah lama (jika ada), fotokopi KTP-el, dan Kartu Keluarga',
          'Pasfoto berwarna latar belakang biru ukuran 2x3 sebanyak 3 lembar',
          'Surat kuasa bermeterai Rp 10.000 jika permohonan dikuasakan',
        ],
      },
    ],
    prosedur: [
      'Pemohon menyerahkan berkas permohonan ke KUA tempat peristiwa nikah dicatat.',
      'Petugas menelusuri dan memverifikasi Register Akta Nikah dan data SIMKAH.',
      'Kepala KUA menandatangani Kutipan Akta Nikah pengganti.',
      'Petugas membubuhkan stempel dinas dan menyerahkan Buku Nikah pengganti kepada pemohon.',
    ],
    jangkaWaktu: '2 (dua) hari kerja.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Kutipan Akta Nikah / Buku Nikah Pengganti (Duplikat)',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: DASAR_HUKUM_NR,
      saranaPrasarana: [...SARPRAS_UMUM, 'Ruang arsip register akta nikah yang aman dan tertata'],
      kompetensiPelaksana: ['Kepala KUA dan petugas pengelola arsip nikah & SIMKAH'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang pelaksana.',
      jaminanPelayanan: 'Pencetakan buku nikah pengganti menggunakan blanko resmi negara dan tanpa dipungut biaya.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'a-legalisasi-buku-nikah',
    nomorUrut: 6,
    fungsi: 'A',
    namaLayanan: 'Legalisasi Kutipan Akta Nikah / Buku Nikah',
    ringkasan:
      'Pengesahan kesesuaian fotokopi Kutipan Akta Nikah/Buku Nikah dengan dokumen asli serta verifikasi keabsahan register di KUA.',
    persyaratan: [
      {
        items: [
          'Fotokopi Kutipan Akta Nikah / Buku Nikah dengan menunjukkan Buku Nikah asli',
          'Fotokopi KTP-el atau surat keterangan domisili suami dan istri',
          'Fotokopi paspor yang masih berlaku (khusus WNA)',
          'Surat kuasa bermeterai apabila pengurusan dikuasakan kepada orang lain',
        ],
      },
    ],
    prosedur: [
      'Pemohon menyerahkan Buku Nikah asli beserta fotokopi yang akan dilegalisir kepada petugas KUA.',
      'Petugas memeriksa keaslian Buku Nikah dan mencocokkannya dengan arsip akta nikah/SIMKAH.',
      'Petugas menyiapkan lembar pengesahan legalisasi pada fotokopi Buku Nikah.',
      'Kepala KUA menandatangani pengesahan legalisasi.',
      'Petugas membubuhkan stempel dinas dan menyerahkan maksimal 5 lembar fotokopi terlegalisir beserta dokumen asli kepada pemohon.',
    ],
    jangkaWaktu: '2 (dua) hari kerja (disesuaikan pengecekan register bila lintas KUA).',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Fotokopi Kutipan Akta Nikah / Buku Nikah dilegalisir (hingga 5 lembar)',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: DASAR_HUKUM_NR,
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA dan petugas verifikasi arsip akta nikah'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang pelaksana.',
      jaminanPelayanan: 'Dokumen asli langsung dikembalikan setelah pencocokan dengan hasil legalisasi sah.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'a-bukti-nikah-ln',
    nomorUrut: 7,
    fungsi: 'A',
    namaLayanan: 'Pendaftaran Bukti Pernikahan Luar Negeri di KUA',
    ringkasan:
      'Pencatatan dan pelaporan bukti perkawinan WNI yang melangsungkan pernikahan di luar negeri ke KUA kecamatan domisili di Indonesia.',
    persyaratan: [
      {
        items: [
          'Buku nikah atau akta/sertifikat pernikahan negara setempat beserta terjemahan resmi bahasa Indonesia',
          'Surat keterangan/tanda bukti pelaporan pernikahan dari Perwakilan RI di luar negeri',
          'Fotokopi Akta Kelahiran suami dan istri',
          'Fotokopi KTP-el dan Kartu Keluarga (KK)',
          'Fotokopi Paspor suami dan istri',
          'Pasfoto berwarna latar belakang biru ukuran 3x4 sebanyak 3 lembar',
          'Surat pernyataan keterlambatan pelaporan apabila dilaporkan lebih dari 1 tahun setelah kembali ke Indonesia',
        ],
      },
    ],
    prosedur: [
      'Pemohon mengajukan permohonan pendaftaran bukti pernikahan luar negeri ke KUA domisili.',
      'Petugas memeriksa keabsahan dokumen nikah luar negeri, bukti lapor KBRI/KJRI, dan terjemahan tersumpah.',
      'Operator SIMKAH menginput data pendaftaran perkawinan luar negeri ke aplikasi SIMKAH.',
      'Kepala KUA/Penghulu memverifikasi dan mengesahkan surat keterangan pendaftaran.',
      'Petugas menyerahkan Surat Keterangan Pendaftaran Bukti Pernikahan Luar Negeri kepada pemohon.',
    ],
    jangkaWaktu: '60 menit sejak persyaratan dinyatakan lengkap.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Surat Keterangan Pendaftaran Bukti Pernikahan Luar Negeri (Model LN)',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: DASAR_HUKUM_NR,
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA/Penghulu, operator SIMKAH, dan pengadministrasi'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '3 orang (1 Kepala KUA/Penghulu, 1 operator SIMKAH, 1 pengadministrasi).',
      jaminanPelayanan: 'Pelaporan nikah luar negeri tercatat tertib dalam sistem informasi nikah nasional.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'a-status-pernikahan',
    nomorUrut: 8,
    fungsi: 'A',
    namaLayanan: 'Penerbitan Surat Keterangan Status Pernikahan (Belum Menikah / Janda / Duda)',
    ringkasan:
      'Penerbitan surat keterangan resmi status perkawinan warga sesuai database SIMKAH dan dokumen kependudukan desa/kelurahan.',
    persyaratan: [
      {
        items: [
          'Surat permohonan penerbitan surat keterangan status pernikahan',
          'Surat pengantar / keterangan status dari desa atau kelurahan',
          'Fotokopi KTP-el dan Kartu Keluarga (KK)',
          'Akta Cerai atau Akta Kematian pasangan asli (apabila berstatus janda atau duda)',
          'Surat pernyataan belum pernah menikah bermeterai (apabila diperlukan)',
        ],
      },
    ],
    prosedur: [
      'Pemohon menyerahkan berkas permohonan dan identitas diri di loket KUA.',
      'Petugas memeriksa riwayat pencatatan nikah pada SIMKAH dan arsip KUA.',
      'Petugas menyusun draf Surat Keterangan Status Pernikahan sesuai hasil verifikasi.',
      'Kepala KUA memeriksa dan menandatangani surat keterangan.',
      'Petugas memberi nomor agenda, stempel dinas, dan menyerahkan surat kepada pemohon.',
    ],
    jangkaWaktu: '30 menit sejak dokumen dinyatakan lengkap.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Surat Keterangan Status Belum Menikah / Janda / Duda',
    catatanTambahan:
      'Ditetapkan dalam Diktum KEDUA huruf h Kepdirjen Bimas Islam No. 888 Tahun 2026 dengan tata laksana layanan administrasi surat keterangan KUA.',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: DASAR_HUKUM_NR,
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA dan petugas operator SIMKAH/administrasi'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang pelaksana.',
      jaminanPelayanan: 'Surat keterangan diterbitkan sesuai fakta pencatatan pada SIMKAH dan dokumen kependudukan.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'a-isbat-nikah',
    nomorUrut: 9,
    fungsi: 'A',
    namaLayanan: 'Pencatatan Isbat Nikah',
    ringkasan:
      'Pencatatan perkawinan yang telah disahkan melalui penetapan Pengadilan Agama agar diterbitkan Buku Nikah dan Kartu Nikah Digital.',
    persyaratan: [
      {
        items: [
          'Salinan Penetapan Isbat Nikah dari Pengadilan Agama yang berkekuatan hukum tetap',
          'Surat permohonan pencatatan isbat nikah kepada Kepala KUA',
          'Surat pernyataan bermeterai Rp 10.000 bahwa perkawinan belum pernah dicatatkan di KUA lain',
          'Fotokopi KTP-el dan KK suami, istri, serta orang tua kedua belah pihak',
          'Fotokopi KTP-el wali nikah (atau akta kematian jika wali telah meninggal)',
          'Fotokopi KTP-el 2 (dua) orang saksi pernikahan',
          'Pasfoto berwarna latar belakang biru ukuran 2x3 (3 lembar) dan 4x6 (1 lembar)',
          'Surat kuasa bermeterai Rp 10.000 apabila pengurusan dikuasakan',
        ],
      },
    ],
    prosedur: [
      'Pemohon menyerahkan salinan Penetapan Pengadilan Agama dan berkas identitas ke KUA.',
      'Petugas memverifikasi amar penetapan isbat nikah dan kelengkapan syarat administrasi.',
      'Operator SIMKAH menginput data pencatatan isbat nikah pada sistem SIMKAH.',
      'Kepala KUA/Penghulu memeriksa dan mengesahkan pencatatan dalam Akta Nikah.',
      'Petugas mencetak dan menyerahkan Kutipan Akta Nikah (Buku Nikah) serta Kartu Nikah Digital.',
    ],
    jangkaWaktu: '1 (satu) hari kerja.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Kutipan Akta Nikah (Buku Nikah) dan Kartu Nikah Digital',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: DASAR_HUKUM_NR,
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA/Penghulu, operator SIMKAH, dan pengadministrasi'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '3 orang (Kepala KUA/Penghulu, operator SIMKAH, pengadministrasi).',
      jaminanPelayanan: 'Pencatatan isbat nikah dilakukan tepat isi penetapan Pengadilan Agama.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'a-perjanjian-perkawinan',
    nomorUrut: 10,
    fungsi: 'A',
    namaLayanan: 'Pencatatan, Perubahan, dan Pencabutan Perjanjian Perkawinan',
    ringkasan:
      'Pencatatan akta notaris perjanjian perkawinan (sebelum/saat/selama ikatan nikah) berikut perubahan atau pencabutannya pada Akta dan Buku Nikah.',
    persyaratan: [
      {
        items: [
          'Salinan asli Akta Notaris perjanjian perkawinan / akta perubahan / akta pencabutan',
          'Fotokopi akta notaris yang dilegalisir oleh Notaris pembuat akta',
          'Fotokopi KTP-el dan Kartu Keluarga (KK) suami dan istri',
          'Kutipan Akta Nikah / Buku Nikah asli (atau bukti lapor nikah LN jika dilakukan dalam masa perkawinan)',
          'Surat kuasa bermeterai Rp 10.000 apabila pengurusan dikuasakan',
        ],
      },
    ],
    prosedur: [
      'Pemohon mengajukan permohonan pencatatan/perubahan/pencabutan perjanjian perkawinan dengan membawa akta notaris.',
      'Petugas memverifikasi keabsahan salinan akta notaris serta mencocokkan Buku Nikah.',
      'Operator SIMKAH merekam data perjanjian perkawinan pada aplikasi SIMKAH.',
      'Kepala KUA/PPN menandatangani catatan pada Akta Nikah dan Buku Nikah.',
      'Petugas menyerahkan kembali Buku Nikah dengan catatan resmi pencatatan perjanjian perkawinan.',
    ],
    jangkaWaktu: '120 menit sejak persyaratan dinyatakan lengkap.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Bukti pencatatan/perubahan/pencabutan perjanjian perkawinan pada Buku Nikah dan Akta Nikah',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: [
        ...DASAR_HUKUM_NR,
        'Putusan Mahkamah Konstitusi Nomor 69/PUU-XIII/2015 tentang Perjanjian Perkawinan',
      ],
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA/Penghulu, operator SIMKAH, dan pengadministrasi'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '3 orang pelaksana.',
      jaminanPelayanan: 'Catatan resmi perjanjian perkawinan tercatat pada buku nikah kedua pihak.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'a-pencatatan-rujuk',
    nomorUrut: 11,
    fungsi: 'A',
    namaLayanan: 'Pencatatan Rujuk',
    ringkasan:
      'Pemeriksaan dan pencatatan ikrar rujuk bagi suami istri yang bercerai talak raj’i dalam masa iddah agar kembali membina rumah tangga sah.',
    persyaratan: [
      {
        items: [
          'Fotokopi KTP-el suami, istri, dan 2 (dua) orang saksi rujuk',
          'Surat permohonan kehendak rujuk secara tertulis',
          'Surat pengantar rujuk dari desa atau kelurahan setempat',
          'Akta Cerai talak asli beserta salinan putusan Pengadilan Agama',
          'Bukti pembayaran PNBP Nikah/Rujuk apabila ikrar rujuk dilaksanakan di luar KUA atau di luar jam kerja',
        ],
      },
    ],
    prosedur: [
      'Suami dan istri bersama-sama menghadap Kepala KUA/PPN dengan membawa berkas rujuk.',
      'Petugas memeriksa status talak raj’i dan memastikan masih dalam masa iddah.',
      'Suami mengucapkan ikrar rujuk dan istri menyatakan persetujuan di hadapan Kepala KUA serta 2 orang saksi.',
      'Kepala KUA/PPN mencatat ikrar rujuk ke dalam Daftar Pemeriksaan Rujuk dan Akta Rujuk pada SIMKAH.',
      'Petugas menyerahkan Kutipan Akta Rujuk kepada suami dan istri serta menginformasikan pengambilan Buku Nikah kembali.',
    ],
    jangkaWaktu: '120 menit di KUA; maksimal 3 (tiga) hari kerja apabila pelaksanaan di luar KUA.',
    biaya: 'Rp 0 (Gratis) di KUA pada jam kerja; Rp 600.000 di luar KUA atau di luar jam kerja.',
    gratisDiKua: true,
    produk: 'Kutipan Akta Rujuk',
    halamanTerkait: { label: 'Cek Masa Iddah di Kalkulator', to: '/kalkulator' },
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: DASAR_HUKUM_NR,
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA/Penghulu yang menguasai hukum munakahat tentang talak & rujuk'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '3 orang pelaksana.',
      jaminanPelayanan: 'Proses ikrar rujuk berlangsung khidmat dan sesuai ketentuan syariat & hukum negara.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },

  // =========================================================================
  // FUNGSI B — BIMBINGAN PERKAWINAN DAN KELUARGA SAKINAH (3)
  // =========================================================================
  {
    id: 'b-bimwin',
    nomorUrut: 12,
    fungsi: 'B',
    namaLayanan: 'Bimbingan Perkawinan Pra Nikah (Bimwin)',
    ringkasan:
      'Pembekalan kesiapan berumah tangga bagi calon pengantin mengenai pondasi keluarga sakinah, kesehatan reproduksi, dan pengelolaan ekonomi keluarga.',
    persyaratan: [
      {
        items: [
          'Bukti pendaftaran kehendak nikah pada KUA/SIMKAH',
          'Fotokopi KTP-el dan Kartu Keluarga calon pengantin',
          'Surat permohonan mengikuti Bimwin (apabila akan menikah di luar daerah kecamatan domisili)',
        ],
      },
    ],
    prosedur: [
      'Calon pengantin yang telah mendaftar nikah dijadwalkan mengikuti kelas Bimwin oleh petugas KUA.',
      'Peserta hadir di KUA dan melakukan registrasi kehadiran.',
      'Peserta mengerjakan pre-test kesiapan pernikahan.',
      'Fasilitator bersertifikat menyampaikan modul bimbingan perkawinan secara interaktif.',
      'Peserta mengerjakan post-test dan evaluasi kegiatan.',
      'KUA menerbitkan dan menyerahkan Sertifikat Bimbingan Perkawinan kepada kedua calon pengantin.',
    ],
    jangkaWaktu: '2 (dua) hari kerja sistem klasikal (atau sesuai jadwal angkatan Bimwin).',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Sertifikat Bimbingan Perkawinan Pra Nikah',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: [
        'UU Nomor 1 Tahun 1974 jo. UU Nomor 16 Tahun 2019 tentang Perkawinan',
        'Kepdirjen Bimas Islam Nomor 189 Tahun 2021 tentang Petunjuk Pelaksanaan Bimbingan Perkawinan',
        'Kepdirjen Bimas Islam Nomor 888 Tahun 2026 tentang Standar Pelayanan KUA',
      ],
      saranaPrasarana: ['Ruang aula/kelas Bimwin dengan LCD proyektor, modul/buku saku, dan daftar hadir'],
      kompetensiPelaksana: ['2 orang pelaksana administrasi dan 2 orang fasilitator Bimwin bersertifikat'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '4 orang (2 pelaksana dan 2 fasilitator bersertifikat).',
      jaminanPelayanan: 'Materi edukasi diberikan ramah, interaktif, dan mendukung kesiapan keluarga sakinah.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'b-konsultasi-sakinah',
    nomorUrut: 13,
    fungsi: 'B',
    namaLayanan: 'Konsultasi Keluarga Sakinah',
    ringkasan:
      'Layanan pendampingan dan bimbingan penguatan ketahanan keluarga bagi pasangan suami istri untuk mewujudkan rumah tangga harmonis.',
    persyaratan: [
      {
        items: [
          'Fotokopi KTP-el pemohon',
          'Fotokopi Kutipan Akta Nikah / Buku Nikah',
          'Surat/formulir permohonan konsultasi keluarga sakinah',
        ],
      },
    ],
    prosedur: [
      'Pemohon mendaftarkan permohonan konsultasi keluarga sakinah ke petugas loket/konselor KUA.',
      'Petugas menjadwalkan sesi pertemuan tatap muka di ruang konsultasi KUA.',
      'Konselor/Penyuluh/Penghulu memberikan layanan konsultasi dan arahan pembinaan keluarga.',
      'Petugas menerbitkan catatan atau surat keterangan telah mengikuti konsultasi keluarga sakinah.',
    ],
    jangkaWaktu: 'Maksimal 60 menit per sesi layanan.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Surat keterangan konsultasi keluarga sakinah',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: ['PMA Nomor 24 Tahun 2024 tentang Organisasi dan Tata Kerja KUA', 'Kepdirjen Bimas Islam Nomor 888 Tahun 2026'],
      saranaPrasarana: ['Ruang konsultasi tertutup yang menjaga privasi dan kenyamanan klien'],
      kompetensiPelaksana: ['Penghulu, Penyuluh Agama Islam, atau Konselor BP4/Keluarga Sakinah terlatih'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang pelaksana.',
      jaminanPelayanan: 'Kerahasiaan materi konsultasi dijamin penuh sesuai kode etik konselor.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'b-konsultasi-mediasi',
    nomorUrut: 14,
    fungsi: 'B',
    namaLayanan: 'Konsultasi dan Mediasi Keluarga',
    ringkasan:
      'Layanan penasihatan dan mediasi penyelesaian perselisihan rumah tangga secara musyawarah bersama konselor/mediator KUA.',
    persyaratan: [
      {
        items: [
          'Fotokopi KTP-el pemohon/pihak bersengketa',
          'Fotokopi Kutipan Akta Nikah / Buku Nikah',
          'Surat permohonan konsultasi dan mediasi keluarga',
        ],
      },
    ],
    prosedur: [
      'Pemohon mengajukan permohonan mediasi keluarga ke KUA dengan melampirkan identitas dan Buku Nikah.',
      'Petugas menjadwalkan sesi mediasi dengan mengundang kedua belah pihak sesuai kesepakatan.',
      'Mediator KUA memfasilitasi dialog penyelesaian permasalahan keluarga secara netral dan solutif.',
      'Petugas menyusun berita acara/surat keterangan hasil konsultasi dan mediasi keluarga.',
    ],
    jangkaWaktu: 'Maksimal 60 menit per sesi mediasi.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Surat keterangan konsultasi dan mediasi keluarga',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: ['UU Nomor 1 Tahun 1974 tentang Perkawinan', 'PMA Nomor 24 Tahun 2024', 'Kepdirjen Bimas Islam Nomor 888 Tahun 2026'],
      saranaPrasarana: ['Ruang mediasi privat yang aman dan kondusif'],
      kompetensiPelaksana: ['Penghulu / Penyuluh Agama Islam yang memiliki kompetensi mediasi keluarga'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang pelaksana.',
      jaminanPelayanan: 'Mediasi dilakukan secara adil, netral, dan mengutamakan keutuhan keluarga.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },

  // =========================================================================
  // FUNGSI C — BIMBINGAN KEMASJIDAN (4)
  // =========================================================================
  {
    id: 'c-simas-pendaftaran',
    nomorUrut: 15,
    fungsi: 'C',
    namaLayanan: 'Pendaftaran Nomor Identitas Nasional Masjid/Musala (SIMAS)',
    ringkasan:
      'Pendataan dan penerbitan Nomor Identitas Nasional Masjid atau Musala melalui aplikasi Sistem Informasi Masjid (SIMAS) Kementerian Agama.',
    persyaratan: [
      {
        items: [
          'Surat permohonan pendaftaran ID Masjid/Musala dari pengurus/takmir',
          'Fotokopi KTP-el Ketua, Sekretaris, dan Bendahara takmir',
          'Surat Keputusan (SK) kepengurusan takmir masjid/musala',
          'Surat keterangan status kepemilikan/tanah wakaf/hibah masjid/musala',
          'Profil singkat masjid/musala dan softcopy foto fisik bangunan tampak depan & dalam',
          'Sertifikat arah kiblat (jika sudah dilakukan pengukuran)',
          'Surat keterangan domisili dari desa/kelurahan setempat',
        ],
      },
    ],
    prosedur: [
      'Pengurus takmir mengajukan permohonan dan berkas fisik/digital ke loket layanan KUA.',
      'Operator SIMAS KUA memverifikasi kelengkapan dokumen persyaratan.',
      'Petugas verifikator melakukan peninjauan lapangan (verifikasi faktual) ke lokasi masjid/musala.',
      'Operator SIMAS menginput profil serta titik koordinat masjid/musala ke aplikasi SIMAS Kemenag.',
      'Kepala KUA/Kankemenag melakukan validasi dan pengesahan data.',
      'KUA menerbitkan Surat Keterangan Terdaftar (SKT) SIMAS dan Kartu ID Nasional Masjid/Musala.',
    ],
    jangkaWaktu: '2 (dua) hari kerja.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'SKT SIMAS dan Kartu ID Nasional Masjid/Musala',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: [
        'KMA Nomor 394 Tahun 2004 tentang Penetapan Status Masjid Wilayah',
        'Kepdirjen Bimas Islam Nomor DJ.II/802 Tahun 2014 tentang Standar Pembinaan Manajemen Masjid',
        'Kepdirjen Bimas Islam Nomor 888 Tahun 2026',
      ],
      saranaPrasarana: [...SARPRAS_UMUM, 'Perangkat GPS/ponsel untuk validasi koordinat masjid'],
      kompetensiPelaksana: ['Operator SIMAS, verifikator lapangan, dan pejabat pengesah KUA'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '4 orang (1 operator SIMAS, 1 verifikator, 2 pengesahan).',
      jaminanPelayanan: 'Data masjid tercatat resmi secara nasional pada portal SIMAS Kemenag.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'c-simas-perubahan-data',
    nomorUrut: 16,
    fungsi: 'C',
    namaLayanan: 'Perubahan Data Masjid / Musala',
    ringkasan:
      'Pemutakhiran data profil, kepengurusan takmir, luas tanah/bangunan, atau foto terbaru masjid/musala pada aplikasi SIMAS.',
    persyaratan: [
      {
        items: [
          'Surat permohonan perubahan data dari takmir masjid/musala',
          'Fotokopi ID Nasional Masjid/Musala (SIMAS)',
          'Dokumen perubahan pendukung (SK Takmir terbaru, sertifikat tanah/wakaf, atau foto terbaru)',
          'Fotokopi KTP-el ketua/sekretaris pemohon',
          'Titik koordinat lokasi dan profil terbaru (jika mengalami pembaruan fisik)',
          'Surat keterangan desa/kelurahan bila perubahan alamat/wilayah',
          'Softcopy dokumen pendukung dalam format digital',
        ],
      },
    ],
    prosedur: [
      'Pengurus takmir menyampaikan permohonan perubahan data beserta bukti pendukung ke KUA.',
      'Operator SIMAS memeriksa keabsahan berkas perubahan data.',
      'Petugas memperbarui data profil masjid/musala pada aplikasi SIMAS dan mengajukan persetujuan.',
      'KUA menerbitkan Surat Keterangan Perubahan Profil dan cetakan profil SIMAS terbaru.',
    ],
    jangkaWaktu: '1 (satu) hari kerja.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Surat Keterangan Perubahan Profil dan cetakan SIMAS terbaru',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: ['Kepdirjen Bimas Islam Nomor DJ.II/802 Tahun 2014', 'Kepdirjen Bimas Islam Nomor 888 Tahun 2026'],
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA dan operator aplikasi SIMAS'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang pelaksana.',
      jaminanPelayanan: 'Pemutakhiran data SIMAS dilakukan segera tanpa biaya.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'c-rekomendasi-bantuan-masjid',
    nomorUrut: 17,
    fungsi: 'C',
    namaLayanan: 'Penerbitan Surat Rekomendasi Bantuan Masjid / Musala',
    ringkasan:
      'Penerbitan surat rekomendasi resmi dari KUA sebagai syarat pengajuan bantuan pembangunan atau operasional masjid/musala.',
    persyaratan: [
      {
        items: [
          'Surat permohonan rekomendasi bantuan dari pengurus takmir masjid/musala',
          'Fotokopi Kartu ID Nasional Masjid/Musala (terdaftar di SIMAS)',
          'Proposal permohonan bantuan pembangunan/sarana masjid/musala yang lengkap',
        ],
      },
    ],
    prosedur: [
      'Takmir mengajukan surat permohonan rekomendasi dilengkapi ID SIMAS dan proposal.',
      'Operator SIMAS memverifikasi status aktif masjid/musala di database SIMAS.',
      'Petugas menyusun draf Surat Rekomendasi Bantuan Masjid/Musala.',
      'Kepala KUA memeriksa dan menandatangani surat rekomendasi.',
      'Petugas memberikan penomoran, stempel dinas, dan menyerahkan rekomendasi kepada pemohon.',
    ],
    jangkaWaktu: '30 menit sejak berkas dinyatakan lengkap.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Surat Rekomendasi Bantuan Masjid / Musala',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: ['Kepdirjen Bimas Islam Nomor 888 Tahun 2026'],
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA dan operator SIMAS'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang (1 Kepala KUA dan 1 operator SIMAS).',
      jaminanPelayanan: 'Surat rekomendasi terbit dalam 30 menit bagi masjid/musala terdaftar SIMAS.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'c-ubah-status-musala-masjid',
    nomorUrut: 18,
    fungsi: 'C',
    namaLayanan: 'Perubahan Status Musala Menjadi Masjid pada Aplikasi SIMAS',
    ringkasan:
      'Penyesuaian tipologi dan ID Nasional pada aplikasi SIMAS apabila musala telah memenuhi syarat digunakan untuk salat Jumat sebagai masjid.',
    persyaratan: [
      {
        items: [
          'Surat permohonan perubahan status musala menjadi masjid dari pengurus takmir',
          'Fotokopi ID Nasional Musala (SIMAS) sebelumnya',
          'Surat keterangan/berita acara kesepakatan warga atau rekomendasi pelaksanaan salat Jumat',
        ],
      },
    ],
    prosedur: [
      'Pengurus takmir mengajukan permohonan perubahan status beserta persyaratan ke KUA.',
      'Petugas memverifikasi kelayakan dan kelengkapan dokumen perubahan tipologi.',
      'Operator SIMAS memproses perubahan status dari musala menjadi masjid pada aplikasi SIMAS.',
      'Kepala KUA mengesahkan surat keterangan perubahan status.',
      'Petugas menyerahkan SK Perubahan Status dan ID Nasional Masjid terbaru.',
    ],
    jangkaWaktu: '1 (satu) jam sejak persyaratan dinyatakan lengkap.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'SK Perubahan Status dan ID Nasional Masjid terbaru',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: ['KMA Nomor 394 Tahun 2004', 'Kepdirjen Bimas Islam Nomor 888 Tahun 2026'],
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA dan operator aplikasi SIMAS'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang (1 Kepala KUA dan 1 petugas SIMAS).',
      jaminanPelayanan: 'Perubahan tipologi dan ID Nasional diproses cepat dan transparan.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },

  // =========================================================================
  // FUNGSI D — KONSULTASI SYARIAH (2)
  // =========================================================================
  {
    id: 'd-konsultasi-hukum-islam',
    nomorUrut: 19,
    fungsi: 'D',
    namaLayanan: 'Konsultasi Hukum Islam (Fiqih Ibadah, Waris, dan Keluarga)',
    ringkasan:
      'Layanan konsultasi keagamaan dan syariah bersama Penghulu atau Penyuluh Agama Islam terkait ibadah, pembagian waris Islam (faraidh), dan munakahat.',
    persyaratan: [
      {
        items: [
          'Fotokopi atau menunjukkan KTP-el pemohon',
          'Formulir/surat permohonan konsultasi hukum Islam (lisan atau tertulis di loket KUA)',
        ],
      },
    ],
    prosedur: [
      'Pemohon mendaftarkan topik konsultasi hukum Islam di loket pelayanan KUA.',
      'Petugas mengarahkan pemohon kepada Penghulu atau Penyuluh Agama Islam yang bertugas.',
      'Pelaksana memberikan penjelasan dan fatwa/arahan hukum Islam sesuai persoalan pemohon.',
      'Petugas mencatat ringkasan dan menerbitkan Berita Acara/Surat Keterangan Hasil Konsultasi jika dibutuhkan.',
    ],
    jangkaWaktu: 'Maksimal 60 menit per sesi.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Berita Acara / Surat Keterangan Hasil Konsultasi Syariah',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: ['PMA Nomor 24 Tahun 2024 tentang OTK KUA', 'Kompilasi Hukum Islam (KHI)', 'Kepdirjen Bimas Islam Nomor 888 Tahun 2026'],
      saranaPrasarana: ['Ruang konsultasi syariah dan kitab/literatur hukum Islam serta KHI'],
      kompetensiPelaksana: ['Penghulu atau Penyuluh Agama Islam Ahli berlatar belakang pendidikan syariah'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: 'Minimal 1 orang pegawai fungsional (Penghulu/Penyuluh).',
      jaminanPelayanan: 'Jawaban syariah disampaikan objektif, moderat, dan berdasar dalil yang shahih.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'd-kalibrasi-kiblat',
    nomorUrut: 20,
    fungsi: 'D',
    namaLayanan: 'Kalibrasi dan Pengukuran Arah Kiblat',
    ringkasan:
      'Pengukuran presisi arah kiblat menggunakan instrumen hisab rukyat untuk masjid, musala, pemakaman, maupun fasilitas ibadah umum.',
    persyaratan: [
      {
        items: [
          'Surat permohonan kalibrasi/pengukuran arah kiblat dari pengurus masjid/musala/pemohon',
          'Fotokopi KTP-el ketua pengurus atau pemohon',
        ],
      },
    ],
    prosedur: [
      'Pemohon mengajukan surat permohonan pengukuran arah kiblat ke KUA.',
      'Petugas menerima berkas dan berkoordinasi dengan Tim Kalibrasi Arah Kiblat KUA/Kankemenag.',
      'Tim menentukan jadwal pengukuran lapangan dan memberitahu pengurus/pemohon.',
      'Tim turun ke lokasi membawa peralatan (teodolit, kompas kiblat, GPS, dan pengukur sudut).',
      'Melakukan penghitungan koordinat lintang-bujur lokasi dan pengukuran azimut kiblat secara langsung.',
      'Membuat garis penanda arah kiblat dan menandatangani berita acara pengukuran bersama takmir/saksi.',
      'KUA menerbitkan Sertifikat Kalibrasi Arah Kiblat resmi.',
    ],
    jangkaWaktu: '5 (lima) hari setelah berkas persyaratan dinyatakan lengkap.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Sertifikat Kalibrasi Arah Kiblat dan Berita Acara Pengukuran',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: ['Kepdirjen Bimas Islam Nomor 888 Tahun 2026', 'Pedoman Hisab Rukyat Kementerian Agama'],
      saranaPrasarana: ['Teodolit / Kompas Kiblat presisi, GPS, meteran, dan benang penanda kiblat'],
      kompetensiPelaksana: ['Petugas bersertifikat kompetensi pengukuran arah kiblat/ilmu falak'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '3 orang (1 administrator, 1 petugas pengukuran kiblat, 1 pengesahan).',
      jaminanPelayanan: 'Pengukuran kiblat akurat secara astronomis (ilmu falak) dan bebas biaya.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },

  // =========================================================================
  // FUNGSI E — BIMBINGAN DAN PENERANGAN AGAMA ISLAM (2)
  // =========================================================================
  {
    id: 'e-pendampingan-halal',
    nomorUrut: 21,
    fungsi: 'E',
    namaLayanan: 'Pendampingan Proses Produk Halal',
    ringkasan:
      'Fasilitasi pendaftaran sertifikat halal skema Self Declare melalui aplikasi SIHALAL BPJPH bersama Pendamping Proses Produk Halal (P3H) KUA.',
    persyaratan: [
      {
        items: [
          'Fotokopi KTP-el pelaku usaha',
          'Nomor Induk Berusaha (NIB) berbasis risiko yang masih berlaku',
          'Profil pelaku usaha dan daftar bahan baku/proses produksi',
          'Data lengkap dan foto produk yang diajukan sertifikasi halal',
        ],
      },
    ],
    prosedur: [
      'Pelaku usaha mengajukan permohonan pendampingan halal kepada Penyuluh/P3H di KUA.',
      'Petugas memeriksa kelayakan jenis usaha dan kelengkapan bahan serta NIB.',
      'P3H mendampingi pelaku usaha membuat akun pada aplikasi SIHALAL (ptsp.halal.go.id).',
      'Pelaku usaha dibantu mengunggah dokumen pernyataan pelaku usaha dan daftar produk.',
      'P3H melakukan verifikasi dan validasi (verval) ke tempat usaha pelaku UMKM.',
      'Data diajukan ke Komite Fatwa Produk Halal melalui sistem SIHALAL.',
      'KUA menerbitkan Surat Keterangan Pendampingan Produk Halal sebagai bukti layanan pendampingan.',
    ],
    jangkaWaktu: 'Maksimal 14 hari kerja hingga proses pengajuan verval selesai.',
    biaya: 'Rp 0 (Gratis) untuk pendampingan P3H KUA.',
    gratisDiKua: true,
    produk: 'Surat Keterangan Pendampingan Produk Halal dan pengajuan aktif di SIHALAL',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: [
        'UU Nomor 33 Tahun 2014 tentang Jaminan Produk Halal',
        'PP Nomor 42 Tahun 2024 tentang Penyelenggaraan Bidang Jaminan Produk Halal',
        'Kepdirjen Bimas Islam Nomor 888 Tahun 2026',
      ],
      saranaPrasarana: [...SARPRAS_UMUM, 'Akses aplikasi SIHALAL BPJPH'],
      kompetensiPelaksana: ['Penyuluh Agama Islam yang memiliki sertifikat Pendamping Proses Produk Halal (P3H)'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang (1 Kepala KUA dan 1 Penyuluh Agama Islam/P3H).',
      jaminanPelayanan: 'Pendampingan dilakukan hingga dokumen pelaku usaha lolos tahap verval sistem.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'e-deteksi-dini-konflik',
    nomorUrut: 22,
    fungsi: 'E',
    namaLayanan: 'Deteksi Dini Konflik Sosial Berdimensi Keagamaan',
    ringkasan:
      'Penerimaan informasi, identifikasi, klarifikasi lapangan, dan pelaporan potensi konflik sosial keagamaan melalui SIPAHAM/KUA.',
    persyaratan: [
      {
        items: [
          'Data atau kronologi singkat permasalahan/potensi konflik keagamaan',
          'Identitas dan nomor kontak pelapor yang dapat dihubungi untuk konfirmasi',
        ],
      },
    ],
    prosedur: [
      'Masyarakat atau tokoh agama melaporkan potensi isu keagamaan melalui aplikasi SIPAHAM/Chatbot Kemenag atau datang langsung ke KUA.',
      'Petugas/Penyuluh mencatat kronologi laporan dan memverifikasi validitas informasi awal.',
      'Kepala KUA dan Penyuluh melakukan koordinasi dengan tokoh agama, FKUB/Forkopimcam, dan pihak terkait di lapangan.',
      'KUA melakukan langkah mediasi persuasif atau pencegahan eskalasi konflik.',
      'KUA menyusun dan menyampaikan Laporan Tindak Lanjut Potensi Konflik secara berjenjang.',
    ],
    jangkaWaktu: '7 (tujuh) hari kerja untuk penanganan dan pelaporan tindak lanjut.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Laporan Tindak Lanjut Penanganan Potensi Konflik Sosial Keagamaan',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: ['KMA tentang Sistem Peringatan Dini Konflik Keagamaan', 'Kepdirjen Bimas Islam Nomor 888 Tahun 2026'],
      saranaPrasarana: [...SARPRAS_UMUM, 'Akses Sistem Informasi Pemantauan Paham Keagamaan (SIPAHAM)'],
      kompetensiPelaksana: ['Kepala KUA dan Penyuluh Agama Islam terlatih moderasi beragama'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang (1 Kepala KUA dan 1 Penyuluh Agama Islam).',
      jaminanPelayanan: 'Penanganan laporan bersifat cepat, bijak, dan menjaga kerukunan umat.',
      jaminanKeamanan: 'Kerahasiaan identitas pelapor dilindungi sesuai ketentuan.',
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },

  // =========================================================================
  // FUNGSI F — BIMBINGAN ZAKAT DAN WAKAF (3)
  // =========================================================================
  {
    id: 'f-pembuatan-aiw-apaiw',
    nomorUrut: 23,
    fungsi: 'F',
    namaLayanan: 'Pembuatan Akta Ikrar Wakaf (AIW) / Akta Pengganti AIW (APAIW)',
    ringkasan:
      'Pelaksanaan ikrar wakaf tanah di hadapan PPAIW (Kepala KUA), pencatatan pada aplikasi SIWAK, dan penerbitan Akta Ikrar Wakaf resmi.',
    persyaratan: [
      {
        kategori: 'Dokumen Tanah & Wakif',
        items: [
          'Sertifikat tanah asli atau bukti kepemilikan tanah sah (Girik/Letter C/Surat keterangan tidak sengketa dari desa)',
          'Identitas Wakif (KTP-el perorangan, AD/ART & pengesahan organisasi/badan hukum bila atas nama lembaga)',
          'Surat pernyataan kehendak wakaf / pernyataan tidak dalam sengketa',
        ],
      },
      {
        kategori: 'Dokumen Nazhir & Saksi',
        items: [
          'Fotokopi KTP-el Nazhir perorangan (minimal 3 orang), susunan pengurus Nazhir organisasi/badan hukum',
          'Fotokopi KTP-el 2 (dua) orang saksi ikrar wakaf',
          'Surat pengesahan Nazhir dari KUA / BWI',
        ],
      },
    ],
    prosedur: [
      'Wakif dan Nazhir mengajukan permohonan pembuatan AIW/APAIW ke KUA dengan berkas tanah lengkap.',
      'Petugas memverifikasi kelengkapan dokumen tanah, status wakif, dan susunan nazhir.',
      'Operator menginput data ke Sistem Informasi Wakaf (siwak.kemenag.go.id).',
      'Kepala KUA selaku PPAIW menetapkan jadwal pelaksanaan ikrar wakaf.',
      'Wakif mengucapkan ikrar wakaf di hadapan PPAIW dan 2 orang saksi (untuk AIW), atau pemeriksaan bukti wakaf terdahulu (untuk APAIW).',
      'PPAIW, Wakif, Nazhir, dan 2 saksi menandatangani Akta Ikrar Wakaf / APAIW.',
      'KUA menerbitkan salinan AIW/APAIW dan surat pengantar pendaftaran sertifikat tanah wakaf ke BPN/ATR.',
    ],
    jangkaWaktu: '15 hari kerja sejak seluruh dokumen persyaratan dinyatakan lengkap.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Akta Ikrar Wakaf (AIW) atau Akta Pengganti Akta Ikrar Wakaf (APAIW)',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: [
        'UU Nomor 41 Tahun 2004 tentang Wakaf',
        'PP Nomor 42 Tahun 2006 jo. PP Nomor 25 Tahun 2018 tentang Pelaksanaan UU Wakaf',
        'Kepdirjen Bimas Islam Nomor 888 Tahun 2026',
      ],
      saranaPrasarana: [...SARPRAS_UMUM, 'Blanko resmi AIW/APAIW dan akses aplikasi SIWAK Kemenag'],
      kompetensiPelaksana: ['Kepala KUA selaku Pejabat Pembuat Akta Ikrar Wakaf (PPAIW), Penghulu/Penyuluh, operator SIWAK'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '3 orang (1 Kepala KUA, 1 Penghulu/Penyuluh, 1 pelaksana).',
      jaminanPelayanan: 'Akta diterbitkan sah secara hukum guna menjamin kepastian aset wakaf umat.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'f-salinan-aiw-apaiw',
    nomorUrut: 24,
    fungsi: 'F',
    namaLayanan: 'Pembuatan Salinan AIW / APAIW yang Hilang atau Rusak',
    ringkasan:
      'Penerbitan salinan resmi Akta Ikrar Wakaf / APAIW terlegalisir untuk menggantikan dokumen milik nazhir yang hilang atau rusak.',
    persyaratan: [
      {
        items: [
          'Surat permohonan pembuatan salinan AIW/APAIW dari Nazhir atau ahli waris wakif',
          'Bukti fisik AIW/APAIW asli yang rusak (apabila pengajuan karena rusak)',
          'Surat Keterangan Kehilangan dari Kepolisian (apabila pengajuan karena hilang)',
          'Penetapan Pengadilan dan SK BWI apabila disertai pergantian kepengurusan nazhir',
          'Fotokopi KTP-el pemohon/nazhir',
        ],
      },
    ],
    prosedur: [
      'Pemohon mengajukan permohonan pembuatan salinan AIW/APAIW beserta surat kehilangan/dokumen rusak.',
      'Petugas menelusuri arsip minuta AIW/APAIW pada bundel arsip KUA dan database SIWAK.',
      'Petugas mencetak/menggandakan salinan sesuai minuta akta asli.',
      'Kepala KUA selaku PPAIW menandatangani pengesahan salinan.',
      'Petugas membubuhkan stempel dinas dan menyerahkan salinan AIW/APAIW dilegalisir.',
    ],
    jangkaWaktu: '1 (satu) jam sejak arsip ditemukan dan persyaratan lengkap.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Salinan AIW / APAIW dilegalisir resmi',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: ['UU Nomor 41 Tahun 2004 tentang Wakaf', 'Kepdirjen Bimas Islam Nomor 888 Tahun 2026'],
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA/PPAIW dan pengadministrasi arsip wakaf'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang (1 Kepala KUA dan 1 pelaksana).',
      jaminanPelayanan: 'Salinan sah diterbitkan sesuai arsip minuta akta negara.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'f-penggantian-nazhir',
    nomorUrut: 25,
    fungsi: 'F',
    namaLayanan: 'Surat Pengantar Permohonan Penggantian Nazhir',
    ringkasan:
      'Penerbitan surat pengantar KUA untuk pengajuan penggantian atau pembaruan pengurus Nazhir tanah wakaf kepada Badan Wakaf Indonesia (BWI).',
    persyaratan: [
      {
        items: [
          'Fotokopi KTP-el calon Nazhir baru minimal 3 orang (masing-masing 2 lembar)',
          'Berita Acara Musyawarah penggantian Nazhir bermeterai Rp 10.000 yang ditandatangani peserta rapat',
          'Fotokopi Akta Ikrar Wakaf (AIW) atau APAIW terkait',
          'Surat permohonan resmi penggantian Nazhir kepada Kepala KUA',
        ],
      },
    ],
    prosedur: [
      'Pengurus/wakif mengajukan berkas permohonan penggantian nazhir ke KUA.',
      'Petugas memverifikasi Berita Acara Musyawarah, kecocokan AIW/APAIW, serta identitas calon nazhir baru.',
      'Petugas menyusun draf Surat Pengantar Permohonan Penggantian Nazhir.',
      'Kepala KUA memeriksa dan menandatangani surat pengantar.',
      'Petugas menyerahkan surat pengantar resmi untuk diteruskan ke BWI Kab./Kota/Kankemenag.',
    ],
    jangkaWaktu: '1 (satu) hari kerja.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Surat Pengantar Penggantian Nazhir ke BWI',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: ['UU Nomor 41 Tahun 2004 tentang Wakaf', 'Peraturan BWI tentang Pengelolaan Nazhir', 'Kepdirjen Bimas Islam Nomor 888 Tahun 2026'],
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA dan pengelola administrasi wakaf'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang (1 Kepala KUA dan 1 pelaksana).',
      jaminanPelayanan: 'Proses verifikasi transparan sesuai hasil musyawarah masyarakat wakaf.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },

  // =========================================================================
  // FUNGSI G — PENGELOLAAN DATA DAN INFORMASI KEAGAMAAN (3)
  // =========================================================================
  {
    id: 'g-penyediaan-data',
    nomorUrut: 26,
    fungsi: 'G',
    namaLayanan: 'Penyediaan Data Keagamaan dan Data Sarana Keagamaan',
    ringkasan:
      'Layanan permintaan data statistik nikah-rujuk, data masjid/musala, majelis taklim, atau informasi keagamaan wilayah kecamatan.',
    persyaratan: [
      {
        items: [
          'Surat permohonan permintaan data resmi dari instansi/peneliti/masyarakat',
          'Fotokopi KTP-el pemohon atau kartu pengenal instansi/mahasiswa',
          'Surat pengantar dari instansi atau perguruan tinggi (apabila untuk keperluan riset/penelitian)',
        ],
      },
    ],
    prosedur: [
      'Pemohon menyerahkan surat permohonan data beserta identitas ke loket KUA.',
      'Petugas memverifikasi jenis data yang diminta dan keterbukaannya sesuai aturan PPID/PDP.',
      'Petugas menyiapkan rekapitulasi data keagamaan/sarana keagamaan dari sistem KUA.',
      'Kepala KUA menandatangani berita acara/surat keterangan penyediaan data dan menyerahkannya kepada pemohon.',
    ],
    jangkaWaktu: '1 (satu) hari kerja.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Berita acara atau surat keterangan informasi data keagamaan',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: [
        'UU Nomor 14 Tahun 2008 tentang Keterbukaan Informasi Publik',
        'UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi',
        'Kepdirjen Bimas Islam Nomor 888 Tahun 2026',
      ],
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA dan pengelola data/operator informasi keagamaan'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '2 orang (1 Kepala KUA dan 1 pelaksana).',
      jaminanPelayanan: 'Data agregat disampaikan akurat dengan tetap melindungi data pribadi penduduk.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'g-rekomendasi-bantuan-keagamaan',
    nomorUrut: 27,
    fungsi: 'G',
    namaLayanan: 'Penerbitan Surat Rekomendasi Bantuan Keagamaan',
    ringkasan:
      'Penerbitan surat rekomendasi KUA bagi majelis taklim, TPQ/TPA, atau lembaga keagamaan yang mengajukan bantuan operasional/sarana.',
    persyaratan: [
      {
        items: [
          'Surat permohonan rekomendasi bantuan keagamaan dari pimpinan lembaga',
          'Fotokopi Surat Keterangan Terdaftar (SKT) lembaga',
          'Fotokopi Bukti Daftar Majelis Taklim / TPQ / lembaga keagamaan yang masih berlaku',
        ],
      },
    ],
    prosedur: [
      'Pengurus lembaga menyerahkan surat permohonan beserta SKT dan bukti daftar kepada petugas KUA.',
      'Penyuluh/Petugas memverifikasi keaktifan lembaga keagamaan pada wilayah kecamatan.',
      'Kepala KUA menandatangani Surat Rekomendasi Bantuan Keagamaan dan diserahkan kepada pemohon.',
    ],
    jangkaWaktu: '30 menit sejak persyaratan dinyatakan lengkap.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Surat Rekomendasi Bantuan Keagamaan',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: ['PMA Nomor 29 Tahun 2019 tentang Majelis Taklim', 'Kepdirjen Bimas Islam Nomor 888 Tahun 2026'],
      saranaPrasarana: SARPRAS_UMUM,
      kompetensiPelaksana: ['Kepala KUA, Penyuluh Agama Islam, dan petugas administrasi'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '3 orang (1 Kepala KUA, 1 Penyuluh, 1 pelaksana).',
      jaminanPelayanan: 'Rekomendasi terbit cepat bagi lembaga keagamaan yang aktif dan terdaftar.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
  {
    id: 'g-bukti-daftar-majelis-taklim',
    nomorUrut: 28,
    fungsi: 'G',
    namaLayanan: 'Bukti Daftar Majelis Taklim',
    ringkasan:
      'Pendaftaran resmi Majelis Taklim pada sistem SIMPENAIS Kementerian Agama untuk memperoleh Surat Keterangan Terdaftar (SKT) Majelis Taklim.',
    persyaratan: [
      {
        items: [
          'Fotokopi KTP-el pengurus inti minimal 3 orang (Ketua, Sekretaris, Bendahara)',
          'Susunan struktur kepengurusan Majelis Taklim yang disahkan pengurus',
          'Surat keterangan domisili Majelis Taklim dari desa/kelurahan setempat',
          'Fotokopi KTP-el jamaah aktif minimal 15 orang',
        ],
      },
    ],
    prosedur: [
      'Pengurus Majelis Taklim menyerahkan berkas pendaftaran ke loket KUA.',
      'Penyuluh Agama Islam memverifikasi kepengurusan, lokasi domisili, dan daftar jamaah.',
      'Petugas/operator menginput data Majelis Taklim ke aplikasi SIMPENAIS Kemenag.',
      'Verifikasi faktual lokasi kegiatan pengajian apabila diperlukan.',
      'Kepala KUA/Kankemenag mengesahkan penerbitan SKT.',
      'Petugas menyerahkan Surat Keterangan Terdaftar (SKT) Majelis Taklim kepada pengurus.',
    ],
    jangkaWaktu: '1 (satu) hari kerja.',
    biaya: 'Rp 0 (Gratis).',
    gratisDiKua: true,
    produk: 'Surat Keterangan Terdaftar (SKT) Majelis Taklim',
    komponen: {
      penangananPengaduan: PENGADUAN_STANDAR,
      dasarHukum: ['PMA Nomor 29 Tahun 2019 tentang Majelis Taklim', 'Kepdirjen Bimas Islam Nomor 888 Tahun 2026'],
      saranaPrasarana: [...SARPRAS_UMUM, 'Akses aplikasi SIMPENAIS Kemenag'],
      kompetensiPelaksana: ['Kepala KUA, Penyuluh Agama Islam pembina majelis taklim, dan operator SIMPENAIS'],
      pengawasanInternal: PENGAWASAN_UMUM,
      jumlahPelaksana: '3 orang (1 Kepala KUA, 1 Penyuluh, 1 pelaksana).',
      jaminanPelayanan: 'Majelis Taklim memperoleh legalitas resmi Kementerian Agama tanpa biaya.',
      jaminanKeamanan: JAMINAN_KEAMANAN_UMUM,
      evaluasiKinerja: EVALUASI_UMUM,
    },
  },
];

export function filterStandarPelayanan(
  fungsiFilter: FungsiKuaCode | 'SEMUA',
  query: string,
): StandarPelayananItem[] {
  const q = query.trim().toLowerCase();
  const base = STANDAR_PELAYANAN_KUA.filter(
    (item) => fungsiFilter === 'SEMUA' || item.fungsi === fungsiFilter,
  );
  if (!q) return base;

  const tokens = q.split(/\s+/).filter(Boolean);
  const fungsiNameByCode = new Map(
    FUNGSI_KUA_LIST.map((f) => [f.code, `${f.nama} ${f.judulResmi}`.toLowerCase()]),
  );

  const scored: { item: StandarPelayananItem; score: number }[] = [];

  for (const item of base) {
    const titleLower = item.namaLayanan.toLowerCase();
    const produkLower = item.produk.toLowerCase();
    const ringkasanLower = item.ringkasan.toLowerCase();
    const fungsiLower = fungsiNameByCode.get(item.fungsi) || '';
    const nomorLabel = `${item.nomorUrut} ${String(item.nomorUrut).padStart(2, '0')} fungsi ${item.fungsi.toLowerCase()}`;

    const haystack = [
      nomorLabel,
      fungsiLower,
      titleLower,
      ringkasanLower,
      produkLower,
      item.biaya.toLowerCase(),
      item.jangkaWaktu.toLowerCase(),
      (item.catatanTambahan || '').toLowerCase(),
      ...item.persyaratan.flatMap((g) => g.items.map((s) => s.toLowerCase())),
      ...item.prosedur.map((p) => p.toLowerCase()),
      ...item.komponen.dasarHukum.map((d) => d.toLowerCase()),
    ].join(' ');

    const allMatch = tokens.every((t) => haystack.includes(t));
    if (!allMatch) continue;

    let score = 1;
    if (titleLower === q) score += 200;
    else if (titleLower.includes(q)) score += 100;
    else if (tokens.every((t) => titleLower.includes(t))) score += 60;
    else if (produkLower.includes(q)) score += 25;
    else if (ringkasanLower.includes(q)) score += 12;

    scored.push({ item, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.item.nomorUrut - b.item.nomorUrut;
  });

  return scored.map((entry) => entry.item);
}

const VALID_FUNGSI_CODES: ReadonlySet<string> = new Set(['A', 'B', 'C', 'D', 'E', 'F', 'G']);

export function parseFungsiParam(raw: string | null | undefined): FungsiKuaCode | 'SEMUA' {
  if (!raw) return 'SEMUA';
  const normalized = raw.trim().toUpperCase();
  return VALID_FUNGSI_CODES.has(normalized) ? (normalized as FungsiKuaCode) : 'SEMUA';
}

