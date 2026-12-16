import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Packer } from 'docx';
import {
  buildMasterPenghuluDocId,
  composeAlamatLengkap,
  decodeKuaAlamatAndNip,
  emailToRegistryId,
  encodeKuaAlamatAndNip,
  formatPenghuluLabel,
  isValidIsoDateString,
  jadwalIdToPenghuluDocId,
  MASTER_PENGHULU_DOC_PREFIX,
  mergePenghuluOptions,
  normalizeJamAkad,
  sanitizeAkadForRole,
  sanitizeNik,
  sanitizePhone,
  toTitleCase,
  validateNik,
} from './formatters';
import { getCalendarDetailForIsoDate, getPasaranJawa } from './calendars';
import {
  calculateMasaIddah,
  calculateUsiaPadaTanggal,
  determineWaliNikah,
  shouldRecommendN5,
  WALI_NASAB_URUTAN,
} from './calculators';
import { createInitialPendaftaranForm } from './formDefaults';
import { buildIllustrativeSchedules } from '../lib/demo-seed';
import { DocumentTemplateRenderer } from '../components/documents/DocumentTemplates';
import { buildWordDocument } from './exportWord';
import { DOC_TEMPLATES } from '../types/kua';
import {
  DELAPAN_FUNGSI_KUA_DIKTUM_KESATU,
  filterStandarPelayanan,
  FUNGSI_KUA_LIST,
  parseFungsiParam,
  REGULASI_SP_KUA,
  SALURAN_PENGADUAN_KUA,
  STANDAR_PELAYANAN_KUA,
} from '../data/standarPelayananKua';

test('toTitleCase capitalizes each word while preserving standard Indonesian acronyms', () => {
  assert.equal(
    toTitleCase('ahmad fauzi wni di kua batealit rt 02 rw 01 ktp kk sptjm'),
    'Ahmad Fauzi WNI Di KUA Batealit RT 02 RW 01 KTP KK SPTJM',
  );
  assert.equal(toTitleCase('dukuh krajan ', true), 'Dukuh Krajan ');
});

test('NIK sanitization and strict 16-digit validation', () => {
  assert.equal(sanitizeNik('3320-0812-3456-7890-99'), '3320081234567890');
  assert.equal(validateNik('3320081234567890').isValid, true);
  assert.equal(validateNik('332008123456789').isValid, false);
  assert.equal(validateNik('33200812345678901').isValid, false);
  assert.equal(validateNik('').isValid, false);
});

test('sanitizePhone, emailToRegistryId, and KUA NIP+address encoding round-trip safely', () => {
  assert.equal(sanitizePhone('0812-3456-7890 (WA)'), '0812-3456-7890 ');
  assert.equal(sanitizePhone('+62 812 3456 7890 abc'), '+62 812 3456 7890 ');
  assert.equal(emailToRegistryId('  Petugas.Batealit@Gmail.com '), 'petugas_batealit_gmail_com');
  assert.match(emailToRegistryId('admin-desa+1@kua.go.id'), /^[a-z0-9_]+$/);

  const encoded = encodeKuaAlamatAndNip(
    '19750512 200003 1 002',
    'Jl. Raya Mindahan - Batealit KM 8, Jepara',
  );
  assert.ok(encoded.length <= 250);
  const decoded = decodeKuaAlamatAndNip(encoded);
  assert.equal(decoded.nipKepalaKua, '19750512 200003 1 002');
  assert.equal(decoded.alamatKantorKua, 'Jl. Raya Mindahan - Batealit KM 8, Jepara');
});

test('composeAlamatLengkap generates official Indonesian address format', () => {
  const result = composeAlamatLengkap({
    provinsi: 'Jawa Tengah',
    kabupaten: 'Kabupaten Jepara',
    kecamatan: 'Batealit',
    desa: 'Batealit',
    jalanDukuh: 'dukuh krajan',
    rt: '2',
    rw: '1',
  });
  assert.equal(
    result,
    'Dukuh Krajan RT 02 RW 01, Desa Batealit, Kecamatan Batealit, Kabupaten Jepara, Provinsi Jawa Tengah',
  );
});

test('Javanese Pasaran and Weton/Neptu match known historical dates', () => {
  // 17 Agustus 1945 = Jumat Legi (Neptu: Jumat 6 + Legi 5 = 11)
  assert.equal(getPasaranJawa(1945, 8, 17), 'Legi');
  const proklamasi = getCalendarDetailForIsoDate('1945-08-17');
  assert.equal(proklamasi.wetonLabel, 'Jumat Legi');
  assert.equal(proklamasi.neptuHari, 6);
  assert.equal(proklamasi.neptuPasaran, 5);
  assert.equal(proklamasi.totalNeptu, 11);

  // 1 Januari 2024 = Senin Pahing (Neptu: Senin 4 + Pahing 9 = 13)
  assert.equal(getPasaranJawa(2024, 1, 1), 'Pahing');
  const jan2024 = getCalendarDetailForIsoDate('2024-01-01');
  assert.equal(jan2024.wetonLabel, 'Senin Pahing');
  assert.equal(jan2024.totalNeptu, 13);
  assert.ok(jan2024.hijriyahLengkap.endsWith(' H'));
  assert.ok(jan2024.jawaLengkap.endsWith(' Jw'));
});

test('Kalkulator Masa Iddah follows KHI Pasal 153 accurately', () => {
  // Cerai Hidup + Qabla Dukhul => 0 hari
  const qabla = calculateMasaIddah({
    jenisPerceraian: 'cerai_hidup',
    kondisiIstri: 'qabla_dukhul',
    tanggalPeristiwa: '2026-10-01',
    tanggalRencanaAkad: '2026-10-02',
  });
  assert.equal(qabla.durasiHari, 0);
  assert.equal(qabla.statusAkad, 'boleh');

  // Cerai Hidup + Masih Haid => 90 hari
  const haidBelum = calculateMasaIddah({
    jenisPerceraian: 'cerai_hidup',
    kondisiIstri: 'masih_haid',
    tanggalPeristiwa: '2026-09-01',
    tanggalRencanaAkad: '2026-11-15',
  });
  assert.equal(haidBelum.durasiHari, 90);
  assert.equal(haidBelum.tanggalBerakhirIso, '2026-11-30');
  assert.equal(haidBelum.statusAkad, 'belum_boleh');

  // Cerai Mati => 130 hari (4 bulan 10 hari)
  const wafatBoleh = calculateMasaIddah({
    jenisPerceraian: 'cerai_mati',
    kondisiIstri: 'tidak_haid',
    tanggalPeristiwa: '2026-06-01',
    tanggalRencanaAkad: '2026-10-15',
  });
  assert.equal(wafatBoleh.durasiHari, 130);
  assert.equal(wafatBoleh.tanggalBerakhirIso, '2026-10-09');
  assert.equal(wafatBoleh.statusAkad, 'boleh');

  // Sedang Hamil => sampai melahirkan
  const hamil = calculateMasaIddah({
    jenisPerceraian: 'cerai_mati',
    kondisiIstri: 'sedang_hamil',
    tanggalPeristiwa: '2026-09-01',
    tanggalRencanaAkad: '2026-12-20',
  });
  assert.equal(hamil.statusAkad, 'menunggu_melahirkan');
});

test('Kalkulator Wali Nikah resolves ordered Wali Nasab and Wali Hakim', () => {
  const ayah = determineWaliNikah({ ayah_kandung: 'ya' });
  assert.equal(ayah?.jenisWali, 'nasab');
  assert.equal(ayah?.statusWali, 'Ayah Kandung');

  const adhol = determineWaliNikah({ ayah_kandung: 'adhol' });
  assert.equal(adhol?.jenisWali, 'hakim');
  assert.equal(adhol?.butuhPenetapanPA, true);

  const allTidak: Record<string, 'tidak'> = {};
  for (const r of WALI_NASAB_URUTAN) allTidak[r.id] = 'tidak';
  const hakim = determineWaliNikah(allTidak);
  assert.equal(hakim?.jenisWali, 'hakim');
  assert.ok(hakim?.statusWali.includes('Kepala KUA Batealit'));
});

test('Kalkulator Usia Catin enforces UU No. 16 Tahun 2019 thresholds', () => {
  const dibawah19 = calculateUsiaPadaTanggal('2008-05-10', '2026-12-14');
  assert.equal(dibawah19.years, 18);
  assert.equal(dibawah19.kategori, 'dispensasi');
  assert.equal(dibawah19.wajibDispensasi, true);
  assert.equal(dibawah19.wajibN5, true);

  const antara19dan21 = calculateUsiaPadaTanggal('2006-10-01', '2026-12-14');
  assert.equal(antara19dan21.years, 20);
  assert.equal(antara19dan21.kategori, 'izin_ortu');
  assert.equal(antara19dan21.wajibN5, true);
  assert.equal(antara19dan21.wajibDispensasi, false);

  const dewasa = calculateUsiaPadaTanggal('2000-01-15', '2026-12-14');
  assert.equal(dewasa.years, 26);
  assert.equal(dewasa.kategori, 'dewasa');
  assert.equal(dewasa.wajibN5, false);

  assert.equal(shouldRecommendN5('2000-01-15', '2006-10-01', '2026-12-14'), true);
  assert.equal(shouldRecommendN5('2000-01-15', '2001-03-20', '2026-12-14'), false);
});

test('Model N1 renders KANTOR DESA/KELURAHAN on a single non-wrapping line aligned with KECAMATAN and KABUPATEN/KOTA', () => {
  const form = createInitialPendaftaranForm();
  const html = renderToStaticMarkup(
    React.createElement(DocumentTemplateRenderer, { templateKey: 'n1_suami', form }),
  );
  assert.match(html, /width:198pt;white-space:nowrap[^>]*>KANTOR DESA\/KELURAHAN<\/td>/);
  assert.match(html, /white-space:nowrap[^>]*>KECAMATAN<\/td><td>:<\/td>/);
  assert.match(html, /white-space:nowrap[^>]*>KABUPATEN\/KOTA<\/td><td>:<\/td>/);
  assert.ok(!html.includes('Nomor Induk Kependudukan (NIK)'));
  assert.ok(html.includes('>NIK<'));
});

test('Model N4 renders NIK instead of Nomor Induk Kependudukan (NIK)', () => {
  const form = createInitialPendaftaranForm();
  const html = renderToStaticMarkup(
    React.createElement(DocumentTemplateRenderer, { templateKey: 'n4', form }),
  );
  assert.ok(!html.includes('Nomor Induk Kependudukan (NIK)'));
  assert.ok(html.includes('>NIK<'));
});

test('Model N2 renders NO HP CATIN LAKI-LAKI, NO HP CATIN PEREMPUAN, and Kepala KUA + NIP', () => {
  const form = createInitialPendaftaranForm();
  form.calonSuami.noHp = '081234567890';
  form.calonIstri.noHp = '085678901234';
  const html = renderToStaticMarkup(
    React.createElement(DocumentTemplateRenderer, {
      templateKey: 'n2',
      form,
      kuaProfile: {
        namaKepalaKua: 'H. Ahmad Sholihin, S.Ag., M.H.',
        nipKepalaKua: '19750512 200003 1 002',
        alamatKantorKua: 'Jl. Raya Batealit KM 8, Jepara',
      },
    }),
  );
  assert.ok(html.includes('H. Ahmad Sholihin, S.Ag., M.H.'));
  assert.ok(html.includes('NIP. 19750512 200003 1 002'));
  assert.ok(html.includes('NO HP CATIN LAKI-LAKI'));
  assert.ok(html.includes('081234567890'));
  assert.ok(html.includes('NO HP CATIN PEREMPUAN'));
  assert.ok(html.includes('085678901234'));
});

test('Surat Keterangan Wali uses uploaded Kabupaten Jepara logo and balanced 3-column kop surat', () => {
  const form = createInitialPendaftaranForm();
  const html = renderToStaticMarkup(
    React.createElement(DocumentTemplateRenderer, {
      templateKey: 'keterangan_wali',
      form,
    }),
  );
  assert.ok(
    html.includes('/assets/aistudio/GKL10_Logo_Kabupaten_Jepara_-_Koleksilogo.com_44836cd8.png'),
  );
  assert.ok(html.includes('PEMERINTAH KABUPATEN JEPARA'));
  assert.ok(html.includes('table-layout:fixed'));
});

test('Rekomendasi Nikah Model N2 supports manual KUA / PPN LN input and dotted blank fallback', () => {
  const form = createInitialPendaftaranForm();
  form.calonSuami.nama = 'Ahmad Fauzi';
  form.calonIstri.nama = 'Siti Rahmawati';
  form.calonSuami.noHp = '081111111111';
  form.calonIstri.noHp = '082222222222';

  // Case 1: Left blank for manual handwritten fill
  const htmlBlank = renderToStaticMarkup(
    React.createElement(DocumentTemplateRenderer, {
      templateKey: 'n2',
      form,
      kuaProfile: {
        namaKepalaKua: 'H. Ahmad Sholihin, S.Ag., M.H.',
        nipKepalaKua: '19750512 200003 1 002',
        alamatKantorKua: 'Jl. Raya Batealit KM 8, Jepara',
      },
      rekomendasi: {
        mode: 'rekomendasi_nikah',
        pemohonSide: 'suami',
        tujuanKua: '',
        tempatKuaTujuan: '',
      },
    }),
  );
  assert.ok(htmlBlank.includes('Kepala KUA / PPN LN'));
  assert.ok(htmlBlank.includes('........................................................'));
  assert.ok(!htmlBlank.includes('Kepala KUA Batealit'));
  assert.ok(!htmlBlank.includes('NIP. 19750512'));
  assert.ok(htmlBlank.includes('NO HP CATIN LAKI-LAKI'));
  assert.ok(htmlBlank.includes('NO HP CATIN PEREMPUAN'));
  assert.ok(htmlBlank.includes('list-style-type:decimal'));

  // Case 2: Filled manually with destination KUA + pemohonSide = istri
  const htmlManual = renderToStaticMarkup(
    React.createElement(DocumentTemplateRenderer, {
      templateKey: 'n2',
      form,
      rekomendasi: {
        mode: 'rekomendasi_nikah',
        pemohonSide: 'istri',
        tujuanKua: 'Kecamatan Tahunan',
        tempatKuaTujuan: 'Tahunan, Jepara',
      },
    }),
  );
  assert.ok(htmlManual.includes('Kepala KUA / PPN LN Kecamatan Tahunan'));
  assert.ok(htmlManual.includes('di Tahunan, Jepara'));
  assert.ok(htmlManual.includes('Siti Rahmawati'));

  // Surat Pernyataan Status reflects pemohonSide = istri
  const htmlStatus = renderToStaticMarkup(
    React.createElement(DocumentTemplateRenderer, {
      templateKey: 'pernyataan_status',
      form,
      rekomendasi: {
        mode: 'rekomendasi_nikah',
        pemohonSide: 'istri',
        tujuanKua: 'Kecamatan Tahunan',
        tempatKuaTujuan: 'Tahunan, Jepara',
      },
    }),
  );
  assert.ok(htmlStatus.includes('Siti Rahmawati'));
  assert.ok(htmlStatus.includes('Perempuan'));
});

test('Penghulu calendar label, fallback doc ID, demo seed, and Admin KUA-only RBAC sanitization', () => {
  assert.equal(
    formatPenghuluLabel('H. Ahmad Sholihin, S.Ag.'),
    'Penghulu : H. Ahmad Sholihin, S.Ag.',
  );
  assert.equal(formatPenghuluLabel('   '), 'Penghulu : -');
  assert.equal(formatPenghuluLabel(undefined), 'Penghulu : -');

  const docId = jadwalIdToPenghuluDocId('AbC123-XyZ_999999999999999999999999999999999999999999999999');
  assert.ok(docId.startsWith('penghulu_'));
  assert.ok(docId.length >= 2 && docId.length <= 60);
  assert.match(docId, /^[a-z0-9_-]+$/);

  const demo = buildIllustrativeSchedules(new Date(2026, 11, 1));
  assert.ok(demo.length >= 5);
  for (const item of demo) {
    assert.ok(item.namaPenghulu && item.namaPenghulu.trim().length > 0);
    assert.ok(formatPenghuluLabel(item.namaPenghulu).startsWith('Penghulu : '));
  }

  // Only admin_kua can set/edit namaPenghulu; umum and admin_desa cannot inject it
  const umumAkad = sanitizeAkadForRole({ namaPenghulu: 'Pak Hacker' }, 'umum');
  assert.equal(umumAkad.namaPenghulu, '');

  const desaAkad = sanitizeAkadForRole(
    { namaPenghulu: 'Pak Desa' },
    'admin_desa',
    'H. Ahmad Sholihin, S.Ag.',
  );
  assert.equal(desaAkad.namaPenghulu, 'H. Ahmad Sholihin, S.Ag.');

  const kuaAkad = sanitizeAkadForRole({ namaPenghulu: 'h. ahmad sholihin' }, 'admin_kua');
  assert.equal(kuaAkad.namaPenghulu, 'H. Ahmad Sholihin');
});

test('Master Penghulu roster doc ID & dropdown merge helpers preserve rules safety and existing values', () => {
  const id = buildMasterPenghuluDocId('H. Ahmad Sholihin, S.Ag., M.H.', 'abc123');
  assert.ok(id.startsWith(MASTER_PENGHULU_DOC_PREFIX));
  assert.ok(id.length <= 60);
  assert.match(id, /^[a-z0-9_-]+$/);

  const merged = mergePenghuluOptions(
    ['H. Ahmad Sholihin, S.Ag.', 'Drs. H. Abdul Aziz', 'h. ahmad sholihin, s.ag.'],
    'H. Muhammad Yusuf, S.H.I.',
  );
  assert.deepEqual(merged, [
    'H. Muhammad Yusuf, S.H.I.',
    'H. Ahmad Sholihin, S.Ag.',
    'Drs. H. Abdul Aziz',
  ]);

  const mergedExistingInRoster = mergePenghuluOptions(
    ['H. Ahmad Sholihin, S.Ag.', 'Drs. H. Abdul Aziz'],
    'H. Ahmad Sholihin, S.Ag.',
  );
  assert.deepEqual(mergedExistingInRoster, [
    'H. Ahmad Sholihin, S.Ag.',
    'Drs. H. Abdul Aziz',
  ]);
});

test('Optional Wali Hakim templates render official Kabupaten Jepara kop and Kepala KUA petition', () => {
  assert.ok(DOC_TEMPLATES.some((d) => d.key === 'keterangan_wali_hakim'));
  assert.ok(DOC_TEMPLATES.some((d) => d.key === 'permohonan_wali_hakim'));

  const form = createInitialPendaftaranForm();
  form.calonSuami.nama = 'Muhammad Rizal';
  form.calonSuami.binBinti = 'Sutrisno';
  form.calonSuami.nik = '3320080101980001';
  form.calonIstri.nama = 'Siti Aminah';
  form.calonIstri.binBinti = 'Karsono';
  form.calonIstri.nik = '3320080505990002';
  form.profilDesa.namaDesa = 'Batealit';
  form.profilDesa.namaPetinggi = 'H. Agus Salim';
  form.waliNikah.waliHakimAktif = true;
  form.waliNikah.nomorSuratWaliHakim = '474.2/099/2026';
  form.waliNikah.sebabWaliHakim = 'tidak mempunyai wali nasab sama sekali';
  form.waliNikah.keteranganWaliHakim = 'Sesuai Surat Pernyataan Saksi Keluarga';

  const htmlKet = renderToStaticMarkup(
    React.createElement(DocumentTemplateRenderer, {
      templateKey: 'keterangan_wali_hakim',
      form,
    }),
  );
  assert.ok(
    htmlKet.includes('/assets/aistudio/GKL10_Logo_Kabupaten_Jepara_-_Koleksilogo.com_44836cd8.png'),
  );
  assert.ok(htmlKet.includes('PEMERINTAH KABUPATEN JEPARA'));
  assert.ok(htmlKet.includes('SURAT KETERANGAN WALI HAKIM'));
  assert.ok(htmlKet.includes('474.2/099/2026'));
  assert.ok(htmlKet.includes('tidak mempunyai wali nasab sama sekali'));
  assert.ok(htmlKet.includes('Sesuai Surat Pernyataan Saksi Keluarga'));
  assert.ok(htmlKet.includes('H. Agus Salim'));

  const htmlPermohonan = renderToStaticMarkup(
    React.createElement(DocumentTemplateRenderer, {
      templateKey: 'permohonan_wali_hakim',
      form,
      kuaProfile: {
        namaKepalaKua: 'H. Ahmad Sholihin, S.Ag., M.H.',
        nipKepalaKua: '19750512 200003 1 002',
        alamatKantorKua: 'Jl. Raya Batealit KM 8, Jepara',
      },
    }),
  );
  assert.ok(htmlPermohonan.includes('SURAT PERMOHONAN MENJADI WALI HAKIM'));
  assert.ok(htmlPermohonan.includes('Permohonan Menjadi Wali Hakim'));
  assert.ok(htmlPermohonan.includes('Kepala KUA Batealit'));
  assert.ok(htmlPermohonan.includes('H. Ahmad Sholihin, S.Ag., M.H.'));
  assert.ok(htmlPermohonan.includes('Hormat saya / Pemohon,'));
  assert.ok(htmlPermohonan.includes('Materai'));
  assert.ok(htmlPermohonan.includes('Siti Aminah'));
});

test('normalizeJamAkad and isValidIsoDateString enforce strict Firestore rules formatting', () => {
  assert.equal(normalizeJamAkad('9:5'), '09:05');
  assert.equal(normalizeJamAkad('09:00:00'), '09:00');
  assert.equal(normalizeJamAkad('14.30'), '14:30');
  assert.equal(normalizeJamAkad('23:59'), '23:59');
  assert.equal(normalizeJamAkad('25:99'), '');
  assert.equal(normalizeJamAkad(''), '');

  assert.equal(isValidIsoDateString('2026-12-14'), true);
  assert.equal(isValidIsoDateString('2024-02-29'), true);
  assert.equal(isValidIsoDateString('2026-02-30'), false);
  assert.equal(isValidIsoDateString('14-12-2026'), false);
  assert.equal(isValidIsoDateString(''), false);
});

function extractZipEntryText(zipBuf: Buffer, entryName: string): string {
  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  for (let i = zipBuf.length - 22; i >= Math.max(0, zipBuf.length - 65557); i -= 1) {
    if (zipBuf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('EOCD not found in ZIP');
  }
  const cdTotalEntries = zipBuf.readUInt16LE(eocdOffset + 10);
  let cdOffset = zipBuf.readUInt32LE(eocdOffset + 16);

  for (let i = 0; i < cdTotalEntries; i += 1) {
    if (zipBuf.readUInt32LE(cdOffset) !== 0x02014b50) break;
    const compression = zipBuf.readUInt16LE(cdOffset + 10);
    const compressedSize = zipBuf.readUInt32LE(cdOffset + 20);
    const nameLen = zipBuf.readUInt16LE(cdOffset + 28);
    const extraLen = zipBuf.readUInt16LE(cdOffset + 30);
    const commentLen = zipBuf.readUInt16LE(cdOffset + 32);
    const localHeaderOffset = zipBuf.readUInt32LE(cdOffset + 42);
    const name = zipBuf.subarray(cdOffset + 46, cdOffset + 46 + nameLen).toString('utf8');

    if (name === entryName) {
      const localNameLen = zipBuf.readUInt16LE(localHeaderOffset + 26);
      const localExtraLen = zipBuf.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const slice = zipBuf.subarray(dataStart, dataStart + compressedSize);
      const raw = compression === 8 ? zlib.inflateRawSync(slice) : slice;
      return raw.toString('utf8');
    }

    cdOffset += 46 + nameLen + extraLen + commentLen;
  }
  throw new Error(`ZIP entry ${entryName} not found`);
}

test('buildWordDocument generates exact F4 (210x330mm) .docx XML matching preview templates', async () => {
  const form = createInitialPendaftaranForm();
  form.calonSuami.nama = 'Ahmad Fauzi';
  form.calonSuami.nik = '3320080101980001';
  form.calonSuami.noHp = '081234567890';
  form.calonIstri.nama = 'Siti Aminah';
  form.calonIstri.nik = '3320080505990002';
  form.calonIstri.noHp = '085678901234';
  form.pernyataanBedaData.aktif = true;
  form.pernyataanBedaData.pilihanField = 'Nama Ayah';
  form.pernyataanBedaData.dokumenAcuan = 'Kartu Keluarga';
  form.pernyataanBedaData.nilaiYangDipilih = 'H. Sutrisno';
  form.waliNikah.waliHakimAktif = true;
  form.waliNikah.sebabWaliHakim = 'tidak mempunyai wali nasab sama sekali';

  const logoPath = path.resolve(
    process.cwd(),
    'public/assets/aistudio/GKL10_Logo_Kabupaten_Jepara_-_Koleksilogo.com_44836cd8.png',
  );
  const logoBytes = new Uint8Array(fs.readFileSync(logoPath));

  const allKeys = DOC_TEMPLATES.map((d) => d.key);
  const doc = buildWordDocument(
    form,
    allKeys,
    {
      namaKepalaKua: 'H. Moh. Rotib, S.Ag.',
      nipKepalaKua: '19750512 200003 1 002',
      alamatKantorKua: 'Jl. Raya Batealit KM 8, Jepara',
    },
    undefined,
    logoBytes,
  );

  const buf = await Packer.toBuffer(doc);
  assert.ok(buf.length > 10000);

  const xml = extractZipEntryText(buf, 'word/document.xml');

  // Verify exact F4 page size (210mm x 330mm = 11906 x 18709 twips) & 2.5cm L/R margins across all 12 sections
  const pgSzMatches = xml.match(/w:pgSz w:w="11906" w:h="18709"/g) || [];
  assert.equal(pgSzMatches.length, allKeys.length);

  const pgMarMatches = xml.match(/w:pgMar[^>]*w:right="1417"[^>]*w:left="1417"/g) || [];
  assert.equal(pgMarMatches.length, allKeys.length);

  // Verify fixed table layouts and zero percentage tables that scramble Word columns
  assert.ok(xml.includes('w:tblLayout w:type="fixed"'));
  assert.ok(!xml.includes('w:type="pct"'));

  // Verify Model N1 single-line label width (3960 twips = 198pt) and Model N2 NO HP + Perihal
  assert.ok(xml.includes('w:gridCol w:w="3960"'));
  assert.ok(xml.includes('KANTOR DESA/KELURAHAN'));
  assert.ok(xml.includes('NO HP CATIN LAKI-LAKI'));
  assert.ok(xml.includes('NO HP CATIN PEREMPUAN'));
  assert.ok(xml.includes('Perihal : Permohonan Kehendak Nikah'));

  // Verify Materai box, Kabupaten Jepara kop, Wali Hakim, 3-row signature height lock, and strikethrough on Beda Data
  assert.ok(xml.includes('PEMERINTAH KABUPATEN JEPARA'));
  assert.ok(xml.includes('SURAT KETERANGAN WALI HAKIM'));
  assert.ok(xml.includes('SURAT PERMOHONAN MENJADI WALI HAKIM'));
  assert.ok(xml.includes('Materai'));
  assert.ok(xml.includes('<w:trHeight w:val="1120"'));
  assert.ok(xml.includes('<w:strike/>'));
  // Ensure blank signature spacer cells do not inject stray literal "-" runs
  assert.ok(!xml.includes('<w:t>-</w:t>'));
});

test('Standar Pelayanan KUA implements Kepdirjen Bimas Islam No. 888 Tahun 2026 completely', () => {
  assert.equal(DELAPAN_FUNGSI_KUA_DIKTUM_KESATU.length, 8);
  assert.equal(FUNGSI_KUA_LIST.length, 7);
  assert.equal(STANDAR_PELAYANAN_KUA.length, 28);
  assert.ok(REGULASI_SP_KUA.nomor.includes('888 Tahun 2026'));
  assert.equal('maklumatPelayanan' in REGULASI_SP_KUA, false);
  assert.equal('kompensasiPelayanan' in REGULASI_SP_KUA, false);
  assert.equal(SALURAN_PENGADUAN_KUA.whatsappCenter, '+62 811-8010-3146');

  // Verify the PDF file exists at the public asset path referenced by REGULASI_SP_KUA.pdfPath
  const relPdf = REGULASI_SP_KUA.pdfPath.replace(/^\//, '');
  assert.equal(fs.existsSync(path.resolve(process.cwd(), 'public', relPdf)), true);

  // Verify distribution across Fungsi A-G (11, 3, 4, 2, 2, 3, 3)
  assert.equal(filterStandarPelayanan('A', '').length, 11);
  assert.equal(filterStandarPelayanan('B', '').length, 3);
  assert.equal(filterStandarPelayanan('C', '').length, 4);
  assert.equal(filterStandarPelayanan('D', '').length, 2);
  assert.equal(filterStandarPelayanan('E', '').length, 2);
  assert.equal(filterStandarPelayanan('F', '').length, 3);
  assert.equal(filterStandarPelayanan('G', '').length, 3);

  // Verify every service has all required fields & deep links for Rekomendasi and Kehendak Nikah
  for (const item of STANDAR_PELAYANAN_KUA) {
    assert.ok(item.persyaratan.length > 0 && item.persyaratan.some((g) => g.items.length > 0));
    assert.ok(item.prosedur.length >= 3);
    assert.ok(item.jangkaWaktu.length > 0);
    assert.ok(item.biaya.length > 0);
    assert.ok(item.produk.length > 0);
    assert.ok(item.komponen.dasarHukum.length > 0);
    assert.ok(item.komponen.saranaPrasarana.length > 0);
    assert.ok(item.komponen.kompetensiPelaksana.length > 0);
  }

  const rekom = filterStandarPelayanan('A', 'Penerbitan Surat Rekomendasi Nikah');
  assert.ok(rekom.length >= 1);
  assert.equal(rekom[0].nomorUrut, 3);
  assert.equal(rekom[0].halamanTerkait?.to, '/rekomendasi-nikah');

  const wakaf = filterStandarPelayanan('SEMUA', 'wakaf');
  assert.ok(wakaf.length >= 3);
});

test('parseFungsiParam safely resolves ?fungsi= URL query parameters', () => {
  assert.equal(parseFungsiParam('a'), 'A');
  assert.equal(parseFungsiParam('C'), 'C');
  assert.equal(parseFungsiParam(' g '), 'G');
  assert.equal(parseFungsiParam('Z'), 'SEMUA');
  assert.equal(parseFungsiParam(''), 'SEMUA');
  assert.equal(parseFungsiParam(null), 'SEMUA');
});

test('filterStandarPelayanan supports tokenized Indonesian queries and ranks matching service titles first', () => {
  const rekom = filterStandarPelayanan('SEMUA', 'rekomendasi nikah');
  assert.ok(rekom.length >= 1);
  assert.equal(rekom[0].nomorUrut, 3);

  const duplikat = filterStandarPelayanan('SEMUA', 'duplikat buku nikah');
  assert.ok(duplikat.length >= 1);
  assert.equal(duplikat[0].nomorUrut, 5);

  const simas = filterStandarPelayanan('SEMUA', 'simas masjid');
  assert.ok(simas.length >= 1);
  assert.equal(simas[0].fungsi, 'C');

  const rujuk = filterStandarPelayanan('SEMUA', 'rujuk');
  assert.ok(rujuk.length >= 1);
  assert.equal(rujuk[0].nomorUrut, 11);
});




