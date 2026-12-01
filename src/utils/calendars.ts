import { NAMA_BULAN_ID, NAMA_HARI_ID, parseIsoDateLocal } from './formatters';

export type PasaranJawa = 'Legi' | 'Pahing' | 'Pon' | 'Wage' | 'Kliwon';

export const NEPTU_HARI: Record<number, { nama: string; neptu: number }> = {
  0: { nama: 'Minggu', neptu: 5 },
  1: { nama: 'Senin', neptu: 4 },
  2: { nama: 'Selasa', neptu: 3 },
  3: { nama: 'Rabu', neptu: 7 },
  4: { nama: 'Kamis', neptu: 8 },
  5: { nama: 'Jumat', neptu: 6 },
  6: { nama: 'Sabtu', neptu: 9 },
};

export const NEPTU_PASARAN: Record<PasaranJawa, number> = {
  Legi: 5,
  Pahing: 9,
  Pon: 7,
  Wage: 4,
  Kliwon: 8,
};

const PASARAN_CYCLE: PasaranJawa[] = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'];

const BULAN_HIJRIYAH_ID = [
  'Muharram',
  'Safar',
  'Rabiul Awal',
  'Rabiul Akhir',
  'Jumadil Awal',
  'Jumadil Akhir',
  'Rajab',
  'Syaban',
  'Ramadhan',
  'Syawal',
  'Dzulqaidah',
  'Dzulhijjah',
];

const BULAN_JAWA_ID = [
  'Sura',
  'Sapar',
  'Mulud',
  'Bakda Mulud',
  'Jumadil Awal',
  'Jumadil Akhir',
  'Rejeb',
  'Ruwah',
  'Pasa',
  'Sawal',
  'Dulkangidah',
  'Besar',
];

const KETERANGAN_WETON_BY_NEPTU: Record<number, string> = {
  7: 'Neptu 7 (Pendito Kang Lelaku) — Ringkas dan tenang; cocok untuk ikhtiar ketenteraman dan doa bersama keluarga.',
  8: 'Neptu 8 (Lakuning Geni) — Semangat kuat dan tegas; dianjurkan menjaga komunikasi lembut dalam rumah tangga.',
  9: 'Neptu 9 (Lakuning Angin) — Luwes dan adaptif; mudah menjalin silaturahmi dengan keluarga besar kedua pihak.',
  10: 'Neptu 10 (Pendito Mbangun Teki) — Bijaksana dan tekun; menandakan kematangan dalam membangun bahtera keluarga.',
  11: 'Neptu 11 (Lakuning Setan / Dinamis) — Berani mengambil keputusan; dianjurkan memperkuat musyawarah pasangan.',
  12: 'Neptu 12 (Lakuning Kembang) — Harmonis dan membawa keteduhan; hari yang ramah untuk hajatan dan silaturahmi.',
  13: 'Neptu 13 (Lakuning Lintang) — Berwibawa dan memancarkan pesona baik; melambangkan harapan keluarga sakinah.',
  14: 'Neptu 14 (Lakuning Rembulan) — Menerangi dan menenteramkan; populer sebagai hari baik untuk akad nikah dan walimah.',
  15: 'Neptu 15 (Lakuning Srengenge) — Berkarisma, mandiri, dan penuh tanggung jawab dalam memimpin keluarga.',
  16: 'Neptu 16 (Lakuning Bumi) — Pengayom, sabar, dan membawa keberkahan rezeki; sangat disukai dalam tradisi Jawa.',
  17: 'Neptu 17 (Lakuning Gunung) — Kokoh, teduh, dan penuh keteguhan hati dalam menjaga ikatan pernikahan.',
  18: 'Neptu 18 (Lakuning Paripurna) — Neptu tertinggi yang melambangkan kemantapan niat dan kelapangan hati.',
};

export interface CalendarDetailInfo {
  isoDate: string;
  masehiLengkap: string;
  hariMasehi: string;
  hijriyahLengkap: string;
  hijriyahDay: number;
  hijriyahMonthName: string;
  hijriyahYear: number;
  pasaran: PasaranJawa;
  wetonLabel: string; // e.g., "Senin Pon"
  jawaLengkap: string; // e.g., "4 Rejeb 1960 Jw"
  jawaDay: number;
  jawaMonthName: string;
  jawaYear: number;
  neptuHari: number;
  neptuPasaran: number;
  totalNeptu: number;
  keteranganWeton: string;
}

/**
 * Tabular Islamic (Civil/Kuwaiti) conversion fallback when Intl islamic-umalqura
 * is unavailable in a given runtime.
 */
function gregorianToHijriFallback(year: number, month: number, day: number): {
  day: number;
  month: number;
  year: number;
} {
  let m = month;
  let y = year;
  if (m < 3) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jd =
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    b -
    1524;

  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hMonth = Math.floor((24 * l) / 709);
  const hDay = l - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;
  return { day: hDay, month: hMonth, year: hYear };
}

function getHijriComponents(date: Date): {
  day: number;
  monthIndex: number; // 0..11
  monthName: string;
  year: number;
} {
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = formatter.formatToParts(date);
    const dayPart = Number(parts.find((p) => p.type === 'day')?.value);
    const monthPart = Number(parts.find((p) => p.type === 'month')?.value);
    const yearPart = Number(parts.find((p) => p.type === 'year')?.value);

    if (
      Number.isFinite(dayPart) &&
      Number.isFinite(monthPart) &&
      Number.isFinite(yearPart) &&
      monthPart >= 1 &&
      monthPart <= 12 &&
      yearPart > 1300 &&
      yearPart < 1700
    ) {
      return {
        day: dayPart,
        monthIndex: monthPart - 1,
        monthName: BULAN_HIJRIYAH_ID[monthPart - 1],
        year: yearPart,
      };
    }
  } catch {
    // Fall through to deterministic mathematical conversion
  }

  const fb = gregorianToHijriFallback(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
  );
  const idx = Math.max(0, Math.min(11, fb.month - 1));
  return {
    day: fb.day,
    monthIndex: idx,
    monthName: BULAN_HIJRIYAH_ID[idx],
    year: fb.year,
  };
}

/**
 * Computes Javanese Pasaran using UTC day difference from 1970-01-01 (Kamis Wage, index 3).
 * Verified against 1945-08-17 (Jumat Legi) and 2024-01-01 (Senin Pahing).
 */
export function getPasaranJawa(year: number, month: number, day: number): PasaranJawa {
  const utcMs = Date.UTC(year, month - 1, day);
  const dayNumber = Math.floor(utcMs / 86400000);
  // 1970-01-01 => dayNumber 0 => Wage (index 3 in ['Legi','Pahing','Pon','Wage','Kliwon'])
  const idx = (((dayNumber + 3) % 5) + 5) % 5;
  return PASARAN_CYCLE[idx];
}

export function getCalendarDetailForIsoDate(isoDate: string): CalendarDetailInfo {
  const parsed = parseIsoDateLocal(isoDate) ?? new Date();
  const year = parsed.getFullYear();
  const month = parsed.getMonth() + 1;
  const day = parsed.getDate();

  const dayOfWeek = parsed.getDay();
  const hariInfo = NEPTU_HARI[dayOfWeek];
  const pasaran = getPasaranJawa(year, month, day);
  const neptuPasaran = NEPTU_PASARAN[pasaran];
  const totalNeptu = hariInfo.neptu + neptuPasaran;

  const hijri = getHijriComponents(parsed);
  const jawaYear = hijri.year + 512; // Anno Javanico (Sultan Agung calendar offset)
  const jawaMonthName = BULAN_JAWA_ID[hijri.monthIndex];

  const masehiLengkap = `${NAMA_HARI_ID[dayOfWeek]}, ${day} ${NAMA_BULAN_ID[month - 1]} ${year}`;
  const hijriyahLengkap = `${hijri.day} ${hijri.monthName} ${hijri.year} H`;
  const jawaLengkap = `${hijri.day} ${jawaMonthName} ${jawaYear} Jw`;

  return {
    isoDate: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    masehiLengkap,
    hariMasehi: hariInfo.nama,
    hijriyahLengkap,
    hijriyahDay: hijri.day,
    hijriyahMonthName: hijri.monthName,
    hijriyahYear: hijri.year,
    pasaran,
    wetonLabel: `${hariInfo.nama} ${pasaran}`,
    jawaLengkap,
    jawaDay: hijri.day,
    jawaMonthName,
    jawaYear,
    neptuHari: hariInfo.neptu,
    neptuPasaran,
    totalNeptu,
    keteranganWeton:
      KETERANGAN_WETON_BY_NEPTU[totalNeptu] ??
      'Setiap hari dalam syariat Islam adalah hari baik selama memenuhi rukun dan syarat nikah.',
  };
}
