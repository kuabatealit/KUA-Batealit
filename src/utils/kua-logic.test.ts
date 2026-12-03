import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMasterPenghuluDocId,
  composeAlamatLengkap,
  decodeKuaAlamatAndNip,
  emailToRegistryId,
  encodeKuaAlamatAndNip,
  formatPenghuluLabel,
  jadwalIdToPenghuluDocId,
  MASTER_PENGHULU_DOC_PREFIX,
  mergePenghuluOptions,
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
import { DOC_TEMPLATES } from '../types/kua';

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


