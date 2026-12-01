import { formatTanggalIndonesia, parseIsoDateLocal, toIsoDateLocal } from './formatters';

/* ── 1. Kalkulator Masa Iddah (KHI Pasal 153) ── */
export type JenisPerceraian = 'cerai_hidup' | 'cerai_mati';
export type KondisiIstriIddah =
  | 'masih_haid'
  | 'tidak_haid'
  | 'sedang_hamil'
  | 'qabla_dukhul';

export interface IddahInput {
  jenisPerceraian: JenisPerceraian;
  kondisiIstri: KondisiIstriIddah;
  tanggalPeristiwa: string; // YYYY-MM-DD (Akta Cerai / Wafat Suami)
  tanggalRencanaAkad: string; // YYYY-MM-DD
}

export interface IddahResult {
  valid: boolean;
  durasiLabel: string;
  durasiHari: number | null; // null when waiting for childbirth
  tanggalBerakhirIso: string | null;
  tanggalBerakhirFormatted: string;
  statusAkad: 'boleh' | 'belum_boleh' | 'menunggu_melahirkan';
  sisaHari: number;
  dasarHukum: string;
  ringkasan: string;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function diffDays(from: Date, to: Date): number {
  const utcFrom = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const utcTo = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((utcTo - utcFrom) / 86400000);
}

export function calculateMasaIddah(input: IddahInput): IddahResult {
  const tglPeristiwa = parseIsoDateLocal(input.tanggalPeristiwa);
  const tglAkad = parseIsoDateLocal(input.tanggalRencanaAkad);

  if (!tglPeristiwa || !tglAkad) {
    return {
      valid: false,
      durasiLabel: '-',
      durasiHari: 0,
      tanggalBerakhirIso: null,
      tanggalBerakhirFormatted: '-',
      statusAkad: 'belum_boleh',
      sisaHari: 0,
      dasarHukum: 'KHI Pasal 153',
      ringkasan: 'Mohon lengkapi tanggal putusan/wafat dan tanggal rencana akad nikah.',
    };
  }

  // Sedang hamil (baik cerai hidup maupun cerai mati) -> sampai melahirkan
  if (input.kondisiIstri === 'sedang_hamil') {
    return {
      valid: true,
      durasiLabel: 'Sampai melahirkan',
      durasiHari: null,
      tanggalBerakhirIso: null,
      tanggalBerakhirFormatted: 'Setelah proses persalinan (melahirkan)',
      statusAkad: 'menunggu_melahirkan',
      sisaHari: 0,
      dasarHukum: 'KHI Pasal 153 ayat (2) huruf c',
      ringkasan:
        'Bagi istri yang sedang hamil (baik cerai hidup maupun cerai mati), masa iddah berakhir pada saat melahirkan. Akad nikah baru baru dapat dilaksanakan setelah melahirkan.',
    };
  }

  // Cerai hidup + Qabla Dukhul -> 0 hari
  if (input.jenisPerceraian === 'cerai_hidup' && input.kondisiIstri === 'qabla_dukhul') {
    const isAfterEvent = diffDays(tglPeristiwa, tglAkad) >= 0;
    return {
      valid: true,
      durasiLabel: 'Tidak ada masa iddah (0 hari)',
      durasiHari: 0,
      tanggalBerakhirIso: input.tanggalPeristiwa,
      tanggalBerakhirFormatted: formatTanggalIndonesia(input.tanggalPeristiwa),
      statusAkad: isAfterEvent ? 'boleh' : 'belum_boleh',
      sisaHari: isAfterEvent ? 0 : Math.abs(diffDays(tglAkad, tglPeristiwa)),
      dasarHukum: 'KHI Pasal 153 ayat (4)',
      ringkasan: isAfterEvent
        ? 'Cerai hidup qabla dukhul (belum pernah berhubungan) tidak memiliki masa iddah. Calon istri sudah diperbolehkan melaksanakan akad nikah.'
        : 'Tanggal rencana akad tidak boleh mendahului tanggal putusan/akta cerai.',
    };
  }

  let durasiHari = 90;
  let durasiLabel = '90 hari';
  let dasarHukum = 'KHI Pasal 153 ayat (2) huruf b';

  if (input.jenisPerceraian === 'cerai_mati') {
    durasiHari = 130; // 4 bulan 10 hari
    durasiLabel = '4 bulan 10 hari (130 hari)';
    dasarHukum = 'KHI Pasal 153 ayat (2) huruf a';
  } else if (input.kondisiIstri === 'masih_haid') {
    durasiHari = 90;
    durasiLabel = '3 kali suci (minimal 90 hari)';
    dasarHukum = 'KHI Pasal 153 ayat (2) huruf b';
  } else {
    durasiHari = 90;
    durasiLabel = '90 hari';
    dasarHukum = 'KHI Pasal 153 ayat (2) huruf b';
  }

  const berakhirDate = addDays(tglPeristiwa, durasiHari);
  const berakhirIso = toIsoDateLocal(berakhirDate);
  const delta = diffDays(berakhirDate, tglAkad);
  const boleh = delta >= 0;

  return {
    valid: true,
    durasiLabel,
    durasiHari,
    tanggalBerakhirIso: berakhirIso,
    tanggalBerakhirFormatted: formatTanggalIndonesia(berakhirIso),
    statusAkad: boleh ? 'boleh' : 'belum_boleh',
    sisaHari: boleh ? 0 : Math.abs(delta),
    dasarHukum,
    ringkasan: boleh
      ? `Masa iddah berakhir pada ${formatTanggalIndonesia(berakhirIso)}. Pada rencana akad (${formatTanggalIndonesia(input.tanggalRencanaAkad)}), calon istri SUDAH BOLEH melangsungkan akad nikah.`
      : `Masa iddah baru berakhir pada ${formatTanggalIndonesia(berakhirIso)}. Rencana akad (${formatTanggalIndonesia(input.tanggalRencanaAkad)}) masih kurang ${Math.abs(delta)} hari sehingga BELUM BOLEH dilaksanakan.`,
  };
}

/* ── 2. Kalkulator Penentuan Wali Nikah (KHI Pasal 20–23) ── */
export interface WaliRankDefinition {
  id: string;
  urutan: number;
  kelompok: string;
  label: string;
  pertanyaan: string;
}

export const WALI_NASAB_URUTAN: WaliRankDefinition[] = [
  {
    id: 'ayah_kandung',
    urutan: 1,
    kelompok: 'Kelompok I — Kerabat Laki-laki Garis Lurus ke Atas',
    label: 'Ayah Kandung',
    pertanyaan:
      'Apakah Ayah Kandung masih hidup dan memenuhi syarat sah wali (Islam, baligh, berakal, laki-laki, hadir/tidak mafqud, dan tidak adhol)?',
  },
  {
    id: 'kakek',
    urutan: 2,
    kelompok: 'Kelompok I — Kerabat Laki-laki Garis Lurus ke Atas',
    label: 'Kakek (Ayah dari Ayah)',
    pertanyaan:
      'Apakah Kakek (ayah dari ayah) masih hidup dan memenuhi syarat sah wali (Islam, baligh, berakal, tidak mafqud/adhol)?',
  },
  {
    id: 'buyut',
    urutan: 3,
    kelompok: 'Kelompok I — Kerabat Laki-laki Garis Lurus ke Atas',
    label: 'Buyut Laki-laki Garis Ayah',
    pertanyaan:
      'Apakah Buyut laki-laki dari garis ayah masih hidup dan memenuhi syarat sah wali?',
  },
  {
    id: 'saudara_sekandung',
    urutan: 4,
    kelompok: 'Kelompok II — Kerabat Saudara Laki-laki & Keturunannya',
    label: 'Saudara Laki-laki Sekandung',
    pertanyaan:
      'Apakah ada Saudara Laki-laki Sekandung (seayah & seibu) yang memenuhi syarat sah wali?',
  },
  {
    id: 'saudara_seayah',
    urutan: 5,
    kelompok: 'Kelompok II — Kerabat Saudara Laki-laki & Keturunannya',
    label: 'Saudara Laki-laki Seayah',
    pertanyaan:
      'Apakah ada Saudara Laki-laki Seayah yang memenuhi syarat sah wali?',
  },
  {
    id: 'anak_saudara_sekandung',
    urutan: 6,
    kelompok: 'Kelompok II — Kerabat Saudara Laki-laki & Keturunannya',
    label: 'Anak Laki-laki dari Saudara Laki-laki Sekandung',
    pertanyaan:
      'Apakah ada Anak Laki-laki dari Saudara Laki-laki Sekandung (keponakan laki-laki) yang memenuhi syarat sah wali?',
  },
  {
    id: 'anak_saudara_seayah',
    urutan: 7,
    kelompok: 'Kelompok II — Kerabat Saudara Laki-laki & Keturunannya',
    label: 'Anak Laki-laki dari Saudara Laki-laki Seayah',
    pertanyaan:
      'Apakah ada Anak Laki-laki dari Saudara Laki-laki Seayah yang memenuhi syarat sah wali?',
  },
  {
    id: 'paman_sekandung',
    urutan: 8,
    kelompok: 'Kelompok III — Kerabat Paman (Saudara Laki-laki Ayah) & Keturunannya',
    label: 'Paman (Saudara Laki-laki Ayah) Sekandung',
    pertanyaan:
      'Apakah ada Paman sekandung (saudara laki-laki sekandung dari ayah) yang memenuhi syarat sah wali?',
  },
  {
    id: 'paman_seayah',
    urutan: 9,
    kelompok: 'Kelompok III — Kerabat Paman (Saudara Laki-laki Ayah) & Keturunannya',
    label: 'Paman (Saudara Laki-laki Ayah) Seayah',
    pertanyaan:
      'Apakah ada Paman seayah (saudara laki-laki seayah dari ayah) yang memenuhi syarat sah wali?',
  },
  {
    id: 'sepupu_paman_sekandung',
    urutan: 10,
    kelompok: 'Kelompok III — Kerabat Paman (Saudara Laki-laki Ayah) & Keturunannya',
    label: 'Anak Laki-laki Paman Sekandung',
    pertanyaan:
      'Apakah ada Anak Laki-laki dari Paman Sekandung (sepupu laki-laki) yang memenuhi syarat sah wali?',
  },
  {
    id: 'sepupu_paman_seayah',
    urutan: 11,
    kelompok: 'Kelompok III — Kerabat Paman (Saudara Laki-laki Ayah) & Keturunannya',
    label: 'Anak Laki-laki Paman Seayah',
    pertanyaan:
      'Apakah ada Anak Laki-laki dari Paman Seayah yang memenuhi syarat sah wali?',
  },
];

export type WaliAnswer = 'ya' | 'tidak' | 'adhol';

export interface WaliResult {
  jenisWali: 'nasab' | 'hakim';
  statusWali: string;
  kelompok: string;
  dasarHukum: string;
  penjelasan: string;
  butuhPenetapanPA: boolean;
}

export function determineWaliNikah(
  answers: Partial<Record<string, WaliAnswer>>,
): WaliResult | null {
  for (const rank of WALI_NASAB_URUTAN) {
    const ans = answers[rank.id];
    if (!ans) return null; // Still in progress
    if (ans === 'adhol') {
      return {
        jenisWali: 'hakim',
        statusWali: 'Wali Hakim (Kepala KUA Kecamatan Batealit)',
        kelompok: 'Wali Hakim — Wali Nasab Adhol',
        dasarHukum: 'KHI Pasal 23 ayat (2) & PMA No. 20 Tahun 2019',
        penjelasan: `${rank.label} menolak menjadi wali (adhol). Perwalian berpindah kepada Wali Hakim (Kepala KUA Kecamatan Batealit) setelah adanya putusan/penetapan Wali Adhol dari Pengadilan Agama.`,
        butuhPenetapanPA: true,
      };
    }
    if (ans === 'ya') {
      return {
        jenisWali: 'nasab',
        statusWali: rank.label,
        kelompok: rank.kelompok,
        dasarHukum: 'KHI Pasal 20 & Pasal 21',
        penjelasan: `${rank.label} merupakan wali nasab yang paling berhak (aqrab) dan memenuhi seluruh syarat sah wali nikah (Islam, baligh, berakal, laki-laki).`,
        butuhPenetapanPA: false,
      };
    }
  }

  return {
    jenisWali: 'hakim',
    statusWali: 'Wali Hakim (Kepala KUA Kecamatan Batealit)',
    kelompok: 'Wali Hakim — Tidak Ada Wali Nasab yang Memenuhi Syarat',
    dasarHukum: 'KHI Pasal 23 ayat (1) & PMA No. 20 Tahun 2019',
    penjelasan:
      'Seluruh urutan wali nasab tidak ada, tidak memenuhi syarat, atau mafqud (tidak diketahui keberadaannya). Perwalian secara sah dilaksanakan oleh Wali Hakim (Kepala KUA Kecamatan Batealit).',
    butuhPenetapanPA: false,
  };
}

/* ── 3. Kalkulator Usia Catin (UU No. 16 Tahun 2019 & PMA) ── */
export type UsiaLegalKategori = 'dispensasi' | 'izin_ortu' | 'dewasa';

export interface UsiaDetail {
  valid: boolean;
  years: number;
  months: number;
  days: number;
  labelUsia: string;
  kategori: UsiaLegalKategori;
  statusJudul: string;
  syaratTambahan: string;
  wajibN5: boolean;
  wajibDispensasi: boolean;
}

export function calculateUsiaPadaTanggal(
  tanggalLahirIso: string,
  tanggalAcuanIso: string,
): UsiaDetail {
  const dob = parseIsoDateLocal(tanggalLahirIso);
  const ref = parseIsoDateLocal(tanggalAcuanIso);

  if (!dob || !ref || ref < dob) {
    return {
      valid: false,
      years: 0,
      months: 0,
      days: 0,
      labelUsia: '-',
      kategori: 'dispensasi',
      statusJudul: 'Tanggal tidak valid',
      syaratTambahan: 'Pastikan tanggal lahir lebih awal dari tanggal rencana akad nikah.',
      wajibN5: false,
      wajibDispensasi: false,
    };
  }

  let years = ref.getFullYear() - dob.getFullYear();
  let months = ref.getMonth() - dob.getMonth();
  let days = ref.getDate() - dob.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(ref.getFullYear(), ref.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const labelUsia = `${years} Tahun, ${months} Bulan, ${days} Hari`;

  if (years < 19) {
    return {
      valid: true,
      years,
      months,
      days,
      labelUsia,
      kategori: 'dispensasi',
      statusJudul: 'Belum Memenuhi Batas Usia Minimal (< 19 Tahun)',
      syaratTambahan:
        'Wajib melampirkan Putusan Dispensasi Kawin dari Pengadilan Agama + Model N5 (Surat Izin Orang Tua) sesuai UU No. 16 Tahun 2019.',
      wajibN5: true,
      wajibDispensasi: true,
    };
  }

  if (years < 21) {
    return {
      valid: true,
      years,
      months,
      days,
      labelUsia,
      kategori: 'izin_ortu',
      statusJudul: 'Memenuhi Batas Usia Minimal, Wajib Izin Orang Tua (19 – < 21 Tahun)',
      syaratTambahan:
        'Wajib melampirkan Model N5 (Surat Izin Orang Tua) sesuai ketentuan UU Perkawinan & PMA.',
      wajibN5: true,
      wajibDispensasi: false,
    };
  }

  return {
    valid: true,
    years,
    months,
    days,
    labelUsia,
    kategori: 'dewasa',
    statusJudul: 'Memenuhi Syarat Usia Dewasa (≥ 21 Tahun)',
    syaratTambahan: 'Dapat mendaftar nikah secara mandiri tanpa perlu melampirkan Model N5.',
    wajibN5: false,
    wajibDispensasi: false,
  };
}

export function shouldRecommendN5(
  dobSuami: string,
  dobIstri: string,
  tanggalAkad: string,
): boolean {
  const s = calculateUsiaPadaTanggal(dobSuami, tanggalAkad);
  const i = calculateUsiaPadaTanggal(dobIstri, tanggalAkad);
  return (s.valid && s.wajibN5) || (i.valid && i.wajibN5);
}
