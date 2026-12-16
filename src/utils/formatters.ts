import type { AlamatDetail } from '../types/kua';

const PRESERVED_ACRONYMS = new Set([
  'RT',
  'RW',
  'WNI',
  'WNA',
  'KUA',
  'KTP',
  'KK',
  'SPTJM',
  'PPN',
  'LN',
  'RI',
  'DKI',
  'PNS',
  'TNI',
  'POLRI',
  'BUMN',
  'BUMD',
  'SD',
  'SMP',
  'SMA',
  'SMK',
  'MTs',
  'D3',
  'S1',
  'S2',
  'S3',
]);

const LOWERCASE_PARTICLES = new Set(['bin', 'binti']);

/**
 * Formats text into Title Case (Capitalize Each Word) while preserving standard
 * Indonesian administrative acronyms (RT, RW, WNI, KUA, KTP, KK, SPTJM, etc.).
 * Preserves trailing spaces so live typing remains smooth.
 */
export function toTitleCase(input: string, preserveTrailingSpace = false): string {
  if (!input) return '';
  const hasTrailingSpace = preserveTrailingSpace && /\s$/.test(input);
  const tokens = input.split(/(\s+)/);

  const formatted = tokens
    .map((token) => {
      if (!token || /^\s+$/.test(token)) return token;
      // Preserve punctuation wrapping words (e.g., "(KUA)", "Jl.", "RT/RW")
      return token
        .split(/([/\-(),.])/)
        .map((part) => {
          if (!part || /^[/\-(),.]$/.test(part)) return part;
          const upper = part.toUpperCase();
          if (PRESERVED_ACRONYMS.has(upper)) {
            return upper;
          }
          const lower = part.toLowerCase();
          if (LOWERCASE_PARTICLES.has(lower)) {
            return lower === 'bin' ? 'Bin' : 'Binti';
          }
          // Preserve Roman numerals like II, III, IV, V, VI, VII, VIII, IX, X
          if (/^(II|III|IV|VI|VII|VIII|IX|XI|XII)$/.test(upper)) {
            return upper;
          }
          return lower.charAt(0).toUpperCase() + lower.slice(1);
        })
        .join('');
    })
    .join('');

  return hasTrailingSpace ? formatted : formatted.trimEnd();
}

/**
 * Strips all non-numeric characters and enforces a maximum of 16 digits.
 */
export function sanitizeNik(input: string): string {
  return input.replace(/\D/g, '').slice(0, 16);
}

export interface NikValidationResult {
  isValid: boolean;
  length: number;
  status: 'empty' | 'incomplete' | 'valid';
  message: string;
}

/**
 * Validates that a NIK is strictly 16 numeric digits.
 */
export function validateNik(nik: string): NikValidationResult {
  const cleaned = nik.trim();
  const isDigitsOnly = /^\d*$/.test(cleaned);
  const length = cleaned.length;

  if (length === 0) {
    return {
      isValid: false,
      length: 0,
      status: 'empty',
      message: '0/16 digit — NIK wajib tepat 16 digit angka',
    };
  }

  if (!isDigitsOnly || length !== 16) {
    return {
      isValid: false,
      length,
      status: 'incomplete',
      message: `${length}/16 digit — NIK harus tepat 16 digit`,
    };
  }

  return {
    isValid: true,
    length: 16,
    status: 'valid',
    message: '16/16 digit ✓',
  };
}

export function sanitizeRtRw(input: string): string {
  return input.replace(/\D/g, '').slice(0, 3);
}

function padTwo(val: string): string {
  const clean = val.trim();
  if (!clean) return '';
  return clean.length === 1 ? `0${clean}` : clean;
}

/**
 * Automatically composes a formal Indonesian full address string from cascading
 * regional dropdowns and manual street/hamlet + RT/RW fields.
 */
export function composeAlamatLengkap(
  alamat: Omit<AlamatDetail, 'alamatLengkap'>,
): string {
  const parts: string[] = [];

  const dukuhSegment: string[] = [];
  if (alamat.jalanDukuh.trim()) {
    dukuhSegment.push(toTitleCase(alamat.jalanDukuh.trim()));
  }
  const rtClean = padTwo(alamat.rt);
  const rwClean = padTwo(alamat.rw);
  if (rtClean && rwClean) {
    dukuhSegment.push(`RT ${rtClean} RW ${rwClean}`);
  } else if (rtClean) {
    dukuhSegment.push(`RT ${rtClean}`);
  } else if (rwClean) {
    dukuhSegment.push(`RW ${rwClean}`);
  }

  if (dukuhSegment.length > 0) {
    parts.push(dukuhSegment.join(' '));
  }

  if (alamat.desa.trim()) {
    const desaClean = toTitleCase(alamat.desa.trim());
    parts.push(
      /^(Desa|Kelurahan)\s/i.test(desaClean) ? desaClean : `Desa ${desaClean}`,
    );
  }

  if (alamat.kecamatan.trim()) {
    const kecClean = toTitleCase(alamat.kecamatan.trim());
    parts.push(
      /^Kecamatan\s/i.test(kecClean) ? kecClean : `Kecamatan ${kecClean}`,
    );
  }

  if (alamat.kabupaten.trim()) {
    const kabClean = toTitleCase(alamat.kabupaten.trim());
    parts.push(
      /^(Kabupaten|Kota)\s/i.test(kabClean) ? kabClean : `Kabupaten ${kabClean}`,
    );
  }

  if (alamat.provinsi.trim()) {
    const provClean = toTitleCase(alamat.provinsi.trim());
    parts.push(
      /^Provinsi\s/i.test(provClean) ? provClean : `Provinsi ${provClean}`,
    );
  }

  return parts.join(', ');
}

export const NAMA_BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const NAMA_HARI_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

export function parseIsoDateLocal(isoDate: string): Date | null {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null;
  }
  return dt;
}

export function toIsoDateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatTanggalIndonesia(isoDate: string): string {
  const dt = parseIsoDateLocal(isoDate);
  if (!dt) return isoDate || '.......................';
  return `${dt.getDate()} ${NAMA_BULAN_ID[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function formatHariTanggalIndonesia(isoDate: string): string {
  const dt = parseIsoDateLocal(isoDate);
  if (!dt) return isoDate || '.......................';
  return `${NAMA_HARI_ID[dt.getDay()]}, ${dt.getDate()} ${NAMA_BULAN_ID[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function formatTtl(tempatLahir: string, tanggalLahir: string): string {
  const tempat = tempatLahir.trim() ? toTitleCase(tempatLahir.trim()) : '..............';
  const tgl = tanggalLahir ? formatTanggalIndonesia(tanggalLahir) : '..............';
  return `${tempat}, ${tgl}`;
}

export function sanitizePhone(input: string): string {
  return input.replace(/[^0-9+\-\s]/g, '').slice(0, 22);
}

/**
 * Converts an email address into a deterministic Firestore document ID that
 * matches `^[a-zA-Z0-9_-]+$` for `admin_desa_registry/{emailKey}`.
 */
export function emailToRegistryId(email: string): string {
  return email
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_')
    .slice(0, 120);
}

export const KUA_PROFILE_DESA_DOC_ID = 'kua_batealit';

/**
 * Encodes NIP Kepala KUA and Alamat Kantor KUA into the 250-char `alamatKantorDesa`
 * field of `desa_profiles/kua_batealit` so it works seamlessly with existing Firestore rules.
 */
export function encodeKuaAlamatAndNip(nip: string, alamat: string): string {
  const cleanNip = nip.trim().slice(0, 40);
  const cleanAlamat = alamat.trim();
  const prefix = `NIP:${cleanNip}||`;
  const maxAlamatLen = Math.max(0, 250 - prefix.length);
  return `${prefix}${cleanAlamat.slice(0, maxAlamatLen)}`;
}

export function decodeKuaAlamatAndNip(raw: string): {
  nipKepalaKua: string;
  alamatKantorKua: string;
} {
  if (!raw) {
    return { nipKepalaKua: '', alamatKantorKua: '' };
  }
  const match = raw.match(/^NIP:([^|]*)\|\|([\s\S]*)$/);
  if (!match) {
    return { nipKepalaKua: '', alamatKantorKua: raw.trim() };
  }
  return {
    nipKepalaKua: match[1].trim(),
    alamatKantorKua: match[2].trim(),
  };
}

export const PENGHULU_DESA_DOC_PREFIX = 'penghulu_';

/**
 * Generates a deterministic Firestore document ID inside `desa_profiles` for
 * mirroring Penghulu assignments so public calendar reads work even before
 * custom `jadwal_publik` rules are republished, while restricting writes to Admin KUA.
 */
export function jadwalIdToPenghuluDocId(jadwalId: string): string {
  const clean = jadwalId
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_');
  const maxBody = 60 - PENGHULU_DESA_DOC_PREFIX.length;
  return `${PENGHULU_DESA_DOC_PREFIX}${(clean || 'item').slice(0, maxBody)}`;
}

/**
 * Formats the attending Penghulu label for the wedding schedule calendar.
 */
export function formatPenghuluLabel(namaPenghulu?: string): string {
  const clean = (namaPenghulu || '').trim();
  return `Penghulu : ${clean || '-'}`;
}

/**
 * Enforces RBAC on `akadNikah.namaPenghulu`: only `admin_kua` can set or edit
 * the attending Penghulu name. Other roles cannot inject or modify it.
 */
export function sanitizeAkadForRole<T extends { namaPenghulu?: string }>(
  akad: T,
  role?: string | null,
  preservedPenghulu?: string,
): T {
  if (role === 'admin_kua') {
    return {
      ...akad,
      namaPenghulu: akad.namaPenghulu ? toTitleCase(akad.namaPenghulu.trim()) : '',
    };
  }
  return {
    ...akad,
    namaPenghulu: preservedPenghulu ? preservedPenghulu.trim() : '',
  };
}

export const MASTER_PENGHULU_DOC_PREFIX = 'master_penghulu_';

/**
 * Generates a deterministic, rules-safe Firestore ID inside `desa_profiles`
 * (`^[a-z0-9_-]+$`, length <= 60) for storing an Admin KUA Penghulu roster entry.
 */
export function buildMasterPenghuluDocId(
  nama: string,
  uniqueSuffix = Date.now().toString(36),
): string {
  const slug = nama
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 30);
  const suffix = uniqueSuffix
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(-8);
  const body = `${slug || 'penghulu'}_${suffix || '1'}`;
  const maxBody = 60 - MASTER_PENGHULU_DOC_PREFIX.length;
  return `${MASTER_PENGHULU_DOC_PREFIX}${body.slice(0, maxBody)}`;
}

/**
 * Combines Admin KUA's Penghulu roster with an optional existing assigned value
 * so previously saved schedules remain selectable without losing data.
 */
export function mergePenghuluOptions(
  rosterNames: string[],
  currentValue?: string,
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of rosterNames) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }

  const currentClean = (currentValue || '').trim();
  if (currentClean && !seen.has(currentClean.toLowerCase())) {
    result.unshift(currentClean);
  }

  return result;
}

/**
 * Normalizes time strings (e.g. "9:5", "09:00:00", "09.00") into strict "HH:mm"
 * 24-hour format required by Firestore security rules (`^[0-2][0-9]:[0-5][0-9]$`).
 */
export function normalizeJamAkad(input?: string): string {
  const raw = (input || '').trim().replace('.', ':');
  const match = raw.match(/^(\d{1,2}):(\d{1,2})(?::\d{1,2})?$/);
  if (!match) return '';
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  if (!Number.isInteger(hh) || !Number.isInteger(mm) || hh < 0 || hh > 23 || mm < 0 || mm > 59) {
    return '';
  }
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function isValidIsoDateString(input?: string): boolean {
  return Boolean(input && parseIsoDateLocal(input.trim()) !== null);
}


