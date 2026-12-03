import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
  type ISectionOptions,
} from 'docx';
import { saveAs } from 'file-saver';
import type {
  CatinData,
  DocTemplateKey,
  KuaProfile,
  OrangTuaPair,
  PendaftaranFormData,
  RekomendasiNikahMeta,
} from '../types/kua';
import {
  formatHariTanggalIndonesia,
  formatTanggalIndonesia,
  formatTtl,
} from './formatters';
import { calculateUsiaPadaTanggal } from './calculators';

const JEPARA_LOGO_URL =
  '/assets/aistudio/GKL10_Logo_Kabupaten_Jepara_-_Koleksilogo.com_44836cd8.png';

async function fetchJeparaLogoBytes(): Promise<Uint8Array | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return null;
  try {
    const res = await fetch(JEPARA_LOGO_URL);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

// F4 exact dimensions in twips: 210mm = 11906 twips, 330mm = 18709 twips
const F4_PAGE_PROPERTIES = {
  page: {
    size: {
      width: 11906,
      height: 18709,
    },
    margin: {
      top: 907, // 1.6 cm
      bottom: 907, // 1.6 cm
      left: 1417, // 2.5 cm
      right: 1417, // 2.5 cm
    },
  },
};

const FONT = 'Times New Roman';
const SIZE_12PT = 24; // 12pt in half-points
const SIZE_10PT = 20;

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

function run(
  text: string,
  opts?: { bold?: boolean; italics?: boolean; underline?: boolean; size?: number },
): TextRun {
  return new TextRun({
    text: text || '-',
    font: FONT,
    size: opts?.size ?? SIZE_12PT,
    bold: opts?.bold,
    italics: opts?.italics,
    underline: opts?.underline ? {} : undefined,
  });
}

function p(
  text: string | TextRun[],
  opts?: {
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    bold?: boolean;
    italics?: boolean;
    underline?: boolean;
    size?: number;
    after?: number;
    before?: number;
  },
): Paragraph {
  const children =
    typeof text === 'string'
      ? [
          run(text, {
            bold: opts?.bold,
            italics: opts?.italics,
            underline: opts?.underline,
            size: opts?.size,
          }),
        ]
      : text;

  return new Paragraph({
    alignment: opts?.align ?? AlignmentType.LEFT,
    spacing: {
      after: opts?.after ?? 40,
      before: opts?.before ?? 0,
      line: 276,
    },
    children,
  });
}

function keyValueTable(rows: [string, string, string][]): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: rows.map(
      ([no, label, val]) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: 5, type: WidthType.PERCENTAGE },
              borders: NO_BORDERS,
              children: [p(no, { after: 20 })],
            }),
            new TableCell({
              width: { size: 35, type: WidthType.PERCENTAGE },
              borders: NO_BORDERS,
              children: [p(label, { after: 20 })],
            }),
            new TableCell({
              width: { size: 3, type: WidthType.PERCENTAGE },
              borders: NO_BORDERS,
              children: [p(':', { after: 20 })],
            }),
            new TableCell({
              width: { size: 57, type: WidthType.PERCENTAGE },
              borders: NO_BORDERS,
              children: [p(val || '................................................', { after: 20 })],
            }),
          ],
        }),
    ),
  });
}

function wideLabelKeyValueTable(
  rows: [string, string][],
  opts?: { boldValue?: boolean; labelWidthPct?: number },
): Table {
  const labelWidth = opts?.labelWidthPct ?? 44;
  const colonWidth = 3;
  const valueWidth = 100 - labelWidth - colonWidth;
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: rows.map(
      ([label, val]) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: labelWidth, type: WidthType.PERCENTAGE },
              borders: NO_BORDERS,
              children: [p(label, { after: 20 })],
            }),
            new TableCell({
              width: { size: colonWidth, type: WidthType.PERCENTAGE },
              borders: NO_BORDERS,
              children: [p(':', { after: 20 })],
            }),
            new TableCell({
              width: { size: valueWidth, type: WidthType.PERCENTAGE },
              borders: NO_BORDERS,
              children: [
                p(val || '................................................', {
                  bold: opts?.boldValue,
                  after: 20,
                }),
              ],
            }),
          ],
        }),
    ),
  });
}

function twoColSignatureTable(
  leftLines: string[],
  rightLines: string[],
): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            children: leftLines.map((line, i) =>
              p(line, {
                align: AlignmentType.CENTER,
                after: i === leftLines.length - 1 ? 0 : 30,
              }),
            ),
          }),
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            children: rightLines.map((line, i) =>
              p(line, {
                align: AlignmentType.CENTER,
                after: i === rightLines.length - 1 ? 0 : 30,
              }),
            ),
          }),
        ],
      }),
    ],
  });
}

function valOrDots(val: string | undefined): string {
  return val && val.trim() ? val.trim() : '........................................';
}

function statusPerkawinanN1Text(catin: CatinData): string {
  if (catin.jenisKelamin === 'Laki-laki') {
    if (catin.statusPerkawinan === 'Beristri') {
      return `Beristri ke ${catin.istriKe || '....'}`;
    }
    return catin.statusPerkawinan || 'Jejaka';
  }
  return catin.statusPerkawinan || 'Perawan';
}

function buildModelN1Section(
  form: PendaftaranFormData,
  catin: CatinData,
  ortu: OrangTuaPair,
  nomorSurat: string,
): ISectionOptions {
  const { profilDesa } = form;
  const namaLengkapAlias = catin.alias ? `${catin.nama} / ${catin.alias}` : catin.nama;
  const ayahAlias = ortu.ayah.alias ? `${ortu.ayah.nama} / ${ortu.ayah.alias}` : ortu.ayah.nama;
  const ibuAlias = ortu.ibu.alias ? `${ortu.ibu.nama} / ${ortu.ibu.alias}` : ortu.ibu.nama;

  return {
    properties: F4_PAGE_PROPERTIES,
    children: [
      p('Lampiran V', { align: AlignmentType.RIGHT, size: SIZE_10PT, after: 0 }),
      p('Keputusan Direktur Jenderal Bimbingan Masyarakat Islam', {
        align: AlignmentType.RIGHT,
        size: SIZE_10PT,
        after: 0,
      }),
      p('Nomor 473 Tahun 2020', { align: AlignmentType.RIGHT, size: SIZE_10PT, after: 20 }),
      p('Model N1', { align: AlignmentType.RIGHT, bold: true, after: 80 }),
      wideLabelKeyValueTable(
        [
          ['KANTOR DESA/KELURAHAN', profilDesa.namaDesa.toUpperCase()],
          ['KECAMATAN', profilDesa.kecamatan.toUpperCase()],
          ['KABUPATEN/KOTA', profilDesa.kabupaten.toUpperCase()],
        ],
        { boldValue: true, labelWidthPct: 44 },
      ),
      p('PENGANTAR NIKAH', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        before: 100,
        after: 20,
      }),
      p(`Nomor : ${valOrDots(nomorSurat)}`, { align: AlignmentType.CENTER, after: 100 }),
      p('Yang bertanda tangan di bawah ini menjelaskan dengan sesungguhnya bahwa:', { after: 60 }),
      keyValueTable([
        ['1.', 'Nama', valOrDots(namaLengkapAlias)],
        ['2.', 'NIK', valOrDots(catin.nik)],
        ['3.', 'Jenis Kelamin', catin.jenisKelamin],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(catin.tempatLahir, catin.tanggalLahir)],
        ['5.', 'Kewarganegaraan', valOrDots(catin.kewarganegaraan)],
        ['6.', 'Agama', valOrDots(catin.agama)],
        ['7.', 'Pekerjaan', valOrDots(catin.pekerjaan)],
        ['8.', 'Alamat', valOrDots(catin.alamat.alamatLengkap)],
        ['9.', 'Status perkawinan', statusPerkawinanN1Text(catin)],
      ]),
      p('Adalah benar anak dari perkawinan seorang pria:', { before: 80, after: 40 }),
      keyValueTable([
        ['', 'Nama lengkap dan alias', valOrDots(ayahAlias)],
        ['', 'NIK', valOrDots(ortu.ayah.nik)],
        ['', 'Tempat dan tanggal lahir', formatTtl(ortu.ayah.tempatLahir, ortu.ayah.tanggalLahir)],
        ['', 'Kewarganegaraan', valOrDots(ortu.ayah.kewarganegaraan)],
        ['', 'Agama', valOrDots(ortu.ayah.agama)],
        ['', 'Pekerjaan', valOrDots(ortu.ayah.pekerjaan)],
        ['', 'Alamat', valOrDots(ortu.ayah.alamat.alamatLengkap)],
      ]),
      p('dengan seorang wanita:', { before: 60, after: 40 }),
      keyValueTable([
        ['', 'Nama lengkap dan alias', valOrDots(ibuAlias)],
        ['', 'NIK', valOrDots(ortu.ibu.nik)],
        ['', 'Tempat dan tanggal lahir', formatTtl(ortu.ibu.tempatLahir, ortu.ibu.tanggalLahir)],
        ['', 'Kewarganegaraan', valOrDots(ortu.ibu.kewarganegaraan)],
        ['', 'Agama', valOrDots(ortu.ibu.agama)],
        ['', 'Pekerjaan', valOrDots(ortu.ibu.pekerjaan)],
        ['', 'Alamat', valOrDots(ortu.ibu.alamat.alamatLengkap)],
      ]),
      p(
        'Demikian, surat pengantar ini dibuat dengan mengingat sumpah jabatan dan untuk dipergunakan sebagaimana mestinya.',
        { before: 80, after: 120, align: AlignmentType.JUSTIFIED },
      ),
      twoColSignatureTable(
        ['', '', '', '', ''],
        [
          `${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`,
          `Petinggi ${profilDesa.namaDesa}`,
          '',
          '',
          '',
          `( ${valOrDots(profilDesa.namaPetinggi)} )`,
        ],
      ),
      p('*) Nama lengkap', { size: SIZE_10PT, italics: true, before: 80 }),
    ],
  };
}

function buildModelN2Section(
  form: PendaftaranFormData,
  kuaProfile?: KuaProfile,
  rekomendasi?: RekomendasiNikahMeta,
): ISectionOptions {
  const { calonSuami, calonIstri, akadNikah, profilDesa } = form;
  const isRekomendasi = rekomendasi?.mode === 'rekomendasi_nikah';
  const tujuanKuaManual = rekomendasi?.tujuanKua?.trim() || '';
  const tempatKuaManual = rekomendasi?.tempatKuaTujuan?.trim() || '';
  const pemohonNama =
    isRekomendasi && rekomendasi?.pemohonSide === 'istri'
      ? calonIstri.nama
      : calonSuami.nama;
  const namaKepalaKua = !isRekomendasi ? kuaProfile?.namaKepalaKua?.trim() || '' : '';
  const nipKepalaKua = !isRekomendasi ? kuaProfile?.nipKepalaKua?.trim() || '' : '';

  const leftSigLines = [
    'Diterima tanggal : .............................',
    'Yang menerima,',
    isRekomendasi
      ? `Kepala KUA / PPN LN ${tujuanKuaManual || '........................'}`
      : 'Kepala KUA Batealit',
    '',
    '',
    namaKepalaKua ? namaKepalaKua : '( .......................................... )',
    ...(namaKepalaKua && nipKepalaKua ? [`NIP. ${nipKepalaKua}`] : []),
  ];

  const tujuanHeaderLine = isRekomendasi
    ? `Kepala KUA / PPN LN ${tujuanKuaManual || '........................................................'}`
    : 'Kepala KUA Batealit / PPN LN';
  const tujuanPlaceLine = isRekomendasi
    ? `di ${tempatKuaManual || '........................................................'}`
    : 'di Batealit, Jepara';

  return {
    properties: F4_PAGE_PROPERTIES,
    children: [
      p('Lampiran VI', { align: AlignmentType.RIGHT, size: SIZE_10PT, after: 0 }),
      p('Keputusan Direktur Jenderal Bimbingan Masyarakat Islam Nomor 473 Tahun 2020', {
        align: AlignmentType.RIGHT,
        size: SIZE_10PT,
        after: 20,
      }),
      p('Model N2', { align: AlignmentType.RIGHT, bold: true, after: 60 }),
      p('FORMULIR PERMOHONAN KEHENDAK NIKAH', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        after: 100,
      }),
      p(
        `Perihal : Permohonan Kehendak Nikah\t\t\t${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`,
        { after: 80 },
      ),
      p('Kepada Yth.'),
      p(tujuanHeaderLine),
      p(tujuanPlaceLine, { after: 100 }),
      p(
        'Dengan hormat, kami mengajukan permohonan kehendak nikah untuk atas nama:',
        { after: 60 },
      ),
      keyValueTable([
        ['', 'Calon suami', valOrDots(calonSuami.nama)],
        ['', 'Calon istri', valOrDots(calonIstri.nama)],
        [
          '',
          'Hari/Tanggal/Jam',
          `${formatHariTanggalIndonesia(akadNikah.tanggalAkad)} / Pukul ${akadNikah.jamAkad} WIB`,
        ],
        ['', 'Tempat akad nikah', valOrDots(akadNikah.alamatAkad)],
        [
          '',
          'Mas Kawin',
          `${valOrDots(akadNikah.masKawin)} (${akadNikah.pembayaranMasKawin})`,
        ],
      ]),
      p('Bersama ini kami sampaikan surat-surat yang diperlukan untuk diperiksa sebagai berikut:', {
        before: 100,
        after: 60,
      }),
      p('1. Surat Pengantar nikah dari Desa/Kelurahan'),
      p('2. Persetujuan Calon Mempelai (Model N4)'),
      p('3. Fotokopi KTP'),
      p('4. Fotokopi Akta Kelahiran'),
      p('5. Fotokopi Kartu Keluarga'),
      p('6. Pasfoto 2x3 = 3 lembar berlatar belakang biru'),
      p(`7. ${akadNikah.lampiranTambahan7 || '........................................................................'}`),
      p(`8. ${akadNikah.lampiranTambahan8 || '........................................................................'}`, {
        after: 100,
      }),
      p(
        'Demikian permohonan ini kami sampaikan, kiranya dapat diperiksa, dihadiri dan dicatat sesuai dengan ketentuan peraturan perundang-undangan.',
        { align: AlignmentType.JUSTIFIED, after: 140 },
      ),
      twoColSignatureTable(leftSigLines, [
        'Wassalam,',
        'Pemohon',
        '',
        '',
        '',
        `( ${valOrDots(pemohonNama)} )`,
      ]),
      p('', { before: 160, after: 40 }),
      wideLabelKeyValueTable(
        [
          ['NO HP CATIN LAKI-LAKI', valOrDots(calonSuami.noHp)],
          ['NO HP CATIN PEREMPUAN', valOrDots(calonIstri.noHp)],
        ],
        { labelWidthPct: 42 },
      ),
    ],
  };
}

function buildModelN4Section(form: PendaftaranFormData): ISectionOptions {
  const { calonSuami, calonIstri, orangTuaSuami, orangTuaIstri, profilDesa } = form;
  return {
    properties: F4_PAGE_PROPERTIES,
    children: [
      p('Lampiran VIII', { align: AlignmentType.RIGHT, size: SIZE_10PT, after: 0 }),
      p('Keputusan Direktur Jenderal Bimbingan Masyarakat Islam Nomor 473 Tahun 2020', {
        align: AlignmentType.RIGHT,
        size: SIZE_10PT,
        after: 20,
      }),
      p('Model N4', { align: AlignmentType.RIGHT, bold: true, after: 40 }),
      p('PERSETUJUAN CALON PENGANTIN', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        after: 80,
      }),
      p('Yang bertanda tangan di bawah ini:', { after: 40 }),
      p('A. Calon Suami:', { bold: true, after: 20 }),
      keyValueTable([
        ['1.', 'Nama lengkap dan alias', valOrDots(calonSuami.alias ? `${calonSuami.nama} / ${calonSuami.alias}` : calonSuami.nama)],
        ['2.', 'Bin', valOrDots(calonSuami.binBinti || orangTuaSuami.ayah.nama)],
        ['3.', 'NIK', valOrDots(calonSuami.nik)],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(calonSuami.tempatLahir, calonSuami.tanggalLahir)],
        ['5.', 'Kewarganegaraan', valOrDots(calonSuami.kewarganegaraan)],
        ['6.', 'Agama', valOrDots(calonSuami.agama)],
        ['7.', 'Pekerjaan', valOrDots(calonSuami.pekerjaan)],
        ['8.', 'Alamat', valOrDots(calonSuami.alamat.alamatLengkap)],
      ]),
      p('B. Calon Istri:', { bold: true, before: 80, after: 20 }),
      keyValueTable([
        ['1.', 'Nama lengkap dan alias', valOrDots(calonIstri.alias ? `${calonIstri.nama} / ${calonIstri.alias}` : calonIstri.nama)],
        ['2.', 'Binti', valOrDots(calonIstri.binBinti || orangTuaIstri.ayah.nama)],
        ['3.', 'NIK', valOrDots(calonIstri.nik)],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
        ['5.', 'Kewarganegaraan', valOrDots(calonIstri.kewarganegaraan)],
        ['6.', 'Agama', valOrDots(calonIstri.agama)],
        ['7.', 'Pekerjaan', valOrDots(calonIstri.pekerjaan)],
        ['8.', 'Alamat', valOrDots(calonIstri.alamat.alamatLengkap)],
      ]),
      p(
        'Menyatakan dengan sesungguhnya bahwa atas dasar suka rela, dengan kesadaran sendiri, tanpa ada paksaan dari siapapun juga, setuju untuk melangsungkan pernikahan.',
        { before: 80, after: 40, align: AlignmentType.JUSTIFIED },
      ),
      p('Demikian surat persetujuan ini dibuat untuk digunakan seperlunya.', { after: 100 }),
      p(`${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`, {
        align: AlignmentType.CENTER,
        after: 80,
      }),
      twoColSignatureTable(
        ['Calon Suami', '', '', '', `( ${valOrDots(calonSuami.nama)} )`],
        ['Calon Istri', '', '', '', `( ${valOrDots(calonIstri.nama)} )`],
      ),
    ],
  };
}

function buildModelN5Section(form: PendaftaranFormData): ISectionOptions {
  const { calonSuami, calonIstri, orangTuaIstri, orangTuaSuami, akadNikah, profilDesa } = form;
  const usiaIstri = calculateUsiaPadaTanggal(calonIstri.tanggalLahir, akadNikah.tanggalAkad);
  const izinUntukIstri = !usiaIstri.valid || usiaIstri.years < 21;
  const anak = izinUntukIstri ? calonIstri : calonSuami;
  const pasangan = izinUntukIstri ? calonSuami : calonIstri;
  const ortu = izinUntukIstri ? orangTuaIstri : orangTuaSuami;
  const pasanganOrtu = izinUntukIstri ? orangTuaSuami : orangTuaIstri;

  return {
    properties: F4_PAGE_PROPERTIES,
    children: [
      p('Lampiran IX', { align: AlignmentType.RIGHT, size: SIZE_10PT, after: 0 }),
      p('Keputusan Direktur Jenderal Bimbingan Masyarakat Islam Nomor 473 Tahun 2020', {
        align: AlignmentType.RIGHT,
        size: SIZE_10PT,
        after: 20,
      }),
      p('Model N5', { align: AlignmentType.RIGHT, bold: true, after: 30 }),
      p('SURAT IZIN ORANG TUA', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        after: 60,
      }),
      p('Yang bertanda tangan di bawah ini:', { after: 20 }),
      p('A. Ayah:', { bold: true, after: 10 }),
      keyValueTable([
        ['1.', 'Nama lengkap dan alias', valOrDots(ortu.ayah.nama)],
        ['2.', 'Bin', valOrDots(ortu.ayah.binBinti)],
        ['3.', 'NIK', valOrDots(ortu.ayah.nik)],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(ortu.ayah.tempatLahir, ortu.ayah.tanggalLahir)],
        ['5.', 'Kewarganegaraan', valOrDots(ortu.ayah.kewarganegaraan)],
        ['6.', 'Agama', valOrDots(ortu.ayah.agama)],
        ['7.', 'Pekerjaan', valOrDots(ortu.ayah.pekerjaan)],
        ['8.', 'Alamat', valOrDots(ortu.ayah.alamat.alamatLengkap)],
      ]),
      p('B. Ibu:', { bold: true, before: 40, after: 10 }),
      keyValueTable([
        ['1.', 'Nama lengkap dan alias', valOrDots(ortu.ibu.nama)],
        ['2.', 'Binti', valOrDots(ortu.ibu.binBinti)],
        ['3.', 'NIK', valOrDots(ortu.ibu.nik)],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(ortu.ibu.tempatLahir, ortu.ibu.tanggalLahir)],
        ['5.', 'Kewarganegaraan', valOrDots(ortu.ibu.kewarganegaraan)],
        ['6.', 'Agama', valOrDots(ortu.ibu.agama)],
        ['7.', 'Pekerjaan', valOrDots(ortu.ibu.pekerjaan)],
        ['8.', 'Alamat', valOrDots(ortu.ibu.alamat.alamatLengkap)],
      ]),
      p('Adalah ayah dan ibu kandung/wali/pengampu dari:', { before: 40, after: 10 }),
      keyValueTable([
        ['1.', 'Nama lengkap dan alias', valOrDots(anak.nama)],
        ['2.', 'Bin/Binti*)', valOrDots(anak.binBinti || ortu.ayah.nama)],
        ['3.', 'NIK', valOrDots(anak.nik)],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(anak.tempatLahir, anak.tanggalLahir)],
        ['5.', 'Kewarganegaraan / Agama', `${valOrDots(anak.kewarganegaraan)} / ${valOrDots(anak.agama)}`],
        ['6.', 'Pekerjaan', valOrDots(anak.pekerjaan)],
        ['7.', 'Alamat', valOrDots(anak.alamat.alamatLengkap)],
      ]),
      p('Memberikan izin kepada anak kami untuk melakukan pernikahan dengan:', {
        before: 40,
        after: 10,
      }),
      keyValueTable([
        ['1.', 'Nama lengkap dan alias', valOrDots(pasangan.nama)],
        ['2.', 'Bin/Binti*)', valOrDots(pasangan.binBinti || pasanganOrtu.ayah.nama)],
        ['3.', 'NIK', valOrDots(pasangan.nik)],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(pasangan.tempatLahir, pasangan.tanggalLahir)],
        ['5.', 'Kewarganegaraan / Agama', `${valOrDots(pasangan.kewarganegaraan)} / ${valOrDots(pasangan.agama)}`],
        ['6.', 'Pekerjaan', valOrDots(pasangan.pekerjaan)],
        ['7.', 'Alamat', valOrDots(pasangan.alamat.alamatLengkap)],
      ]),
      p(`${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`, {
        align: AlignmentType.CENTER,
        before: 60,
        after: 40,
      }),
      twoColSignatureTable(
        ['Ayah/wali/pengampu', '', '', `( ${valOrDots(ortu.ayah.nama)} )`],
        ['Ibu/wali/pengampu', '', '', `( ${valOrDots(ortu.ibu.nama)} )`],
      ),
    ],
  };
}

function buildSuratPernyataanStatusSection(
  form: PendaftaranFormData,
  rekomendasi?: RekomendasiNikahMeta,
): ISectionOptions {
  const { calonSuami, calonIstri, orangTuaSuami, orangTuaIstri, akadNikah, profilDesa } = form;
  const isIstri = rekomendasi?.pemohonSide === 'istri';
  const catin = isIstri ? calonIstri : calonSuami;
  const ortu = isIstri ? orangTuaIstri : orangTuaSuami;
  const defaultStatus = isIstri ? 'Perawan' : 'Jejaka';
  const usia = calculateUsiaPadaTanggal(catin.tanggalLahir, akadNikah.tanggalAkad);
  const usiaTahun = usia.valid ? `${usia.years} TAHUN` : '...... TAHUN';

  return {
    properties: F4_PAGE_PROPERTIES,
    children: [
      p('SURAT PERNYATAAN STATUS', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        after: 120,
      }),
      p('Yang bertanda tangan di bawah ini:', { after: 60 }),
      keyValueTable([
        ['1.', 'Nama', valOrDots(catin.nama)],
        [
          '2.',
          'Tempat / Tgl. Lahir / Umur',
          `${formatTtl(catin.tempatLahir, catin.tanggalLahir)} / ${usiaTahun}`,
        ],
        ['3.', 'Jenis Kelamin', catin.jenisKelamin],
        ['4.', 'Alamat', valOrDots(catin.alamat.alamatLengkap)],
        ['5.', 'Agama', valOrDots(catin.agama)],
        ['6.', 'Warga Negara', valOrDots(catin.kewarganegaraan)],
        ['7.', 'Pekerjaan', valOrDots(catin.pekerjaan)],
        ['8.', 'Nama Orang Tua — 1. Bapak', valOrDots(ortu.ayah.nama)],
        ['', 'Nama Orang Tua — 2. Ibu', valOrDots(ortu.ibu.nama)],
      ]),
      p(
        `Dengan ini menyatakan dengan sesungguhnya bahwa saya tidak dalam ikatan perkawinan/belum pernah menikah baik secara adat, hukum agama, maupun hukum negara, dan sampai saat ini benar-benar masih berstatus ${catin.statusPerkawinan || defaultStatus}.`,
        { before: 120, after: 80, align: AlignmentType.JUSTIFIED },
      ),
      p(
        'Apabila di kemudian hari pernyataan ini tidak benar, saya bersedia dituntut sesuai dengan peraturan perundang-undangan yang berlaku tanpa melibatkan pihak lain.',
        { after: 140, align: AlignmentType.JUSTIFIED },
      ),
      twoColSignatureTable(
        [
          '',
          'Mengetahui:',
          `Petinggi / Kepala Desa ${profilDesa.namaDesa}`,
          '',
          '',
          '',
          `( ${valOrDots(profilDesa.namaPetinggi)} )`,
        ],
        [
          `${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`,
          'Yang menyatakan,',
          '',
          '[ Materai 10.000 ]',
          '',
          '',
          `( ${valOrDots(catin.nama)} )`,
        ],
      ),
    ],
  };
}

function buildJeparaKopTable(
  profilDesa: PendaftaranFormData['profilDesa'],
  logoBytes?: Uint8Array | null,
): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      ...NO_BORDERS,
      bottom: { style: BorderStyle.DOUBLE, size: 18, color: '000000' },
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 16, type: WidthType.PERCENTAGE },
            verticalAlign: VerticalAlign.CENTER,
            borders: NO_BORDERS,
            children: logoBytes
              ? [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 60 },
                    children: [
                      new ImageRun({
                        type: 'png',
                        data: logoBytes,
                        transformation: {
                          width: 60,
                          height: 74,
                        },
                      }),
                    ],
                  }),
                ]
              : [p('', { after: 0 })],
          }),
          new TableCell({
            width: { size: 74, type: WidthType.PERCENTAGE },
            verticalAlign: VerticalAlign.CENTER,
            borders: NO_BORDERS,
            children: [
              p('PEMERINTAH KABUPATEN JEPARA', {
                align: AlignmentType.CENTER,
                bold: true,
                size: 26,
                after: 0,
              }),
              p(`KECAMATAN ${profilDesa.kecamatan.toUpperCase()}`, {
                align: AlignmentType.CENTER,
                bold: true,
                size: 25,
                after: 0,
              }),
              p(`DESA ${profilDesa.namaDesa.toUpperCase()}`, {
                align: AlignmentType.CENTER,
                bold: true,
                size: 28,
                after: 0,
              }),
              p(profilDesa.alamatKantorDesa, {
                align: AlignmentType.CENTER,
                italics: true,
                size: SIZE_10PT,
                after: 80,
              }),
            ],
          }),
          new TableCell({
            width: { size: 10, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            children: [p('', { after: 0 })],
          }),
        ],
      }),
    ],
  });
}

function buildSuratKeteranganWaliSection(
  form: PendaftaranFormData,
  logoBytes?: Uint8Array | null,
): ISectionOptions {
  const { waliNikah, calonIstri, profilDesa } = form;
  const kopTable = buildJeparaKopTable(profilDesa, logoBytes);

  return {
    properties: F4_PAGE_PROPERTIES,
    children: [
      kopTable,
      p('SURAT KETERANGAN WALI', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        before: 140,
        after: 20,
      }),
      p(`Nomor : ${valOrDots(profilDesa.nomorSuratWali)}`, {
        align: AlignmentType.CENTER,
        after: 100,
      }),
      p(
        'Yang bertanda tangan di bawah ini menerangkan bahwa berdasarkan keterangan dan bukti yang ada, orang tersebut di bawah ini:',
        { after: 40 },
      ),
      keyValueTable([
        ['1.', 'Nama lengkap', valOrDots(waliNikah.nama)],
        ['2.', 'Bin', valOrDots(waliNikah.bin)],
        ['3.', 'NIK', valOrDots(waliNikah.nik)],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(waliNikah.tempatLahir, waliNikah.tanggalLahir)],
        ['5.', 'Kewarganegaraan', valOrDots(waliNikah.kewarganegaraan)],
        ['6.', 'Agama', valOrDots(waliNikah.agama)],
        ['7.', 'Pekerjaan', valOrDots(waliNikah.pekerjaan)],
        ['8.', 'Alamat', valOrDots(waliNikah.alamat.alamatLengkap)],
      ]),
      p('Adalah benar-benar menjadi Wali Nikah yang sah dari calon mempelai wanita:', {
        before: 80,
        after: 40,
      }),
      keyValueTable([
        ['1.', 'Nama lengkap', valOrDots(calonIstri.nama)],
        ['2.', 'Binti', valOrDots(calonIstri.binBinti)],
        ['3.', 'NIK', valOrDots(calonIstri.nik)],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
        ['5.', 'Kewarganegaraan', valOrDots(calonIstri.kewarganegaraan)],
        ['6.', 'Agama', valOrDots(calonIstri.agama)],
        ['7.', 'Pekerjaan', valOrDots(calonIstri.pekerjaan)],
        ['8.', 'Alamat', valOrDots(calonIstri.alamat.alamatLengkap)],
        ['9.', 'Status Wali', valOrDots(waliNikah.statusWali)],
      ]),
      p('Demikian surat keterangan wali ini dibuat agar dapat dipergunakan sebagaimana mestinya.', {
        before: 80,
        after: 120,
      }),
      twoColSignatureTable(
        [
          '',
          'Yang Menjadi Wali,',
          '',
          '',
          '',
          `( ${valOrDots(waliNikah.nama)} )`,
        ],
        [
          `${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`,
          `Mengetahui / Petinggi ${profilDesa.namaDesa}`,
          '',
          '',
          '',
          `( ${valOrDots(profilDesa.namaPetinggi)} )`,
        ],
      ),
    ],
  };
}

function buildSptjmSection(form: PendaftaranFormData): ISectionOptions {
  const { calonSuami, calonIstri, waliNikah, akadNikah, profilDesa } = form;
  return {
    properties: F4_PAGE_PROPERTIES,
    children: [
      p('SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK (SPTJM)', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        after: 100,
      }),
      p('Yang bertanda tangan di bawah ini:', { after: 40 }),
      p('1. Calon Suami:', { bold: true, after: 20 }),
      keyValueTable([
        ['', 'Nama', valOrDots(calonSuami.nama)],
        ['', 'NIK', valOrDots(calonSuami.nik)],
        ['', 'Tempat, Tanggal Lahir', formatTtl(calonSuami.tempatLahir, calonSuami.tanggalLahir)],
        ['', 'Status', valOrDots(calonSuami.statusPerkawinan)],
        ['', 'Alamat', valOrDots(calonSuami.alamat.alamatLengkap)],
      ]),
      p('2. Calon Istri:', { bold: true, before: 60, after: 20 }),
      keyValueTable([
        ['', 'Nama', valOrDots(calonIstri.nama)],
        ['', 'NIK', valOrDots(calonIstri.nik)],
        ['', 'Tempat, Tanggal Lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
        ['', 'Status', valOrDots(calonIstri.statusPerkawinan)],
        ['', 'Alamat', valOrDots(calonIstri.alamat.alamatLengkap)],
      ]),
      p('3. Wali Nikah:', { bold: true, before: 60, after: 20 }),
      keyValueTable([
        ['', 'Nama', valOrDots(waliNikah.nama)],
        ['', 'NIK', valOrDots(waliNikah.nik)],
        ['', 'Tempat, Tanggal Lahir', formatTtl(waliNikah.tempatLahir, waliNikah.tanggalLahir)],
        ['', 'Alamat', valOrDots(waliNikah.alamat.alamatLengkap)],
      ]),
      p(
        `Dengan ini menyatakan bahwa pengajuan perkawinan pada Hari/Tanggal/Jam: ${formatHariTanggalIndonesia(akadNikah.tanggalAkad)} pukul ${akadNikah.jamAkad} WIB beserta seluruh berkas persyaratan yang disampaikan kepada KUA Batealit adalah SUDAH BENAR DAN AKURAT sesuai keadaan sebenarnya.`,
        { before: 80, after: 60, align: AlignmentType.JUSTIFIED },
      ),
      p(
        'Apabila di kemudian hari ditemukan ketidaksesuaian data atau keterangan palsu, kami bersedia menanggung segala akibat hukum yang ditimbulkan secara mutlak.',
        { after: 100, align: AlignmentType.JUSTIFIED },
      ),
      p(`Jepara, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`, {
        align: AlignmentType.RIGHT,
        after: 60,
      }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: NO_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 33, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                children: [
                  p('Calon Suami', { align: AlignmentType.CENTER }),
                  p('[ Materai 10.000 ]', { align: AlignmentType.CENTER, size: SIZE_10PT }),
                  p('', { after: 60 }),
                  p(`( ${valOrDots(calonSuami.nama)} )`, { align: AlignmentType.CENTER }),
                ],
              }),
              new TableCell({
                width: { size: 33, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                children: [
                  p('Calon Istri', { align: AlignmentType.CENTER }),
                  p('', { after: 100 }),
                  p(`( ${valOrDots(calonIstri.nama)} )`, { align: AlignmentType.CENTER }),
                ],
              }),
              new TableCell({
                width: { size: 34, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                children: [
                  p('Wali Nikah', { align: AlignmentType.CENTER }),
                  p('', { after: 100 }),
                  p(`( ${valOrDots(waliNikah.nama)} )`, { align: AlignmentType.CENTER }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  };
}

function buildSuratKuasaSection(form: PendaftaranFormData): ISectionOptions {
  const { suratKuasa, calonSuami, akadNikah, profilDesa } = form;
  const pemberiNama = suratKuasa.pemberiNama || calonSuami.nama;
  const pemberiNik = suratKuasa.pemberiNik || calonSuami.nik;
  const pemberiAlamat = suratKuasa.pemberiAlamat || calonSuami.alamat.alamatLengkap;

  return {
    properties: F4_PAGE_PROPERTIES,
    children: [
      p('SURAT KUASA', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        after: 120,
      }),
      p('Yang bertanda tangan di bawah ini (Pihak Pertama / Pemberi Kuasa):', { after: 40 }),
      keyValueTable([
        ['1.', 'Nama', valOrDots(pemberiNama)],
        ['2.', 'NIK', valOrDots(pemberiNik)],
        ['3.', 'Alamat', valOrDots(pemberiAlamat)],
      ]),
      p('Dengan ini memberikan kuasa kepada (Pihak Kedua / Penerima Kuasa):', {
        before: 100,
        after: 40,
      }),
      keyValueTable([
        ['1.', 'Nama', valOrDots(suratKuasa.penerimaNama)],
        ['2.', 'NIK', valOrDots(suratKuasa.penerimaNik)],
        ['3.', 'Alamat', valOrDots(suratKuasa.penerimaAlamat)],
      ]),
      p(
        `Untuk mewakili saya mengurus surat-surat persyaratan Nikah dan mendaftarkan nikah ke Kantor Urusan Agama Batealit, Kabupaten Jepara untuk pelaksanaan akad nikah pada tanggal ${formatTanggalIndonesia(akadNikah.tanggalAkad)}.`,
        { before: 120, after: 80, align: AlignmentType.JUSTIFIED },
      ),
      p('Demikian Surat Kuasa ini dibuat dengan sebenar-benarnya agar dapat dipergunakan sebagaimana mestinya.', {
        after: 140,
      }),
      p(`Jepara, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`, {
        align: AlignmentType.RIGHT,
        after: 80,
      }),
      twoColSignatureTable(
        [
          'Pihak Kedua / Penerima Kuasa,',
          '',
          '',
          '',
          `( ${valOrDots(suratKuasa.penerimaNama)} )`,
        ],
        [
          'Pihak Pertama / Pemberi Kuasa,',
          '',
          '[ Materai 10.000 ]',
          '',
          `( ${valOrDots(pemberiNama)} )`,
        ],
      ),
    ],
  };
}

function buildPernyataanBedaDataSection(form: PendaftaranFormData): ISectionOptions {
  const { pernyataanBedaData, calonSuami, profilDesa } = form;
  const nama = pernyataanBedaData.pembuatNama || calonSuami.nama;
  const nik = pernyataanBedaData.pembuatNik || calonSuami.nik;
  const ttl = pernyataanBedaData.pembuatTanggalLahir
    ? formatTtl(pernyataanBedaData.pembuatTempatLahir, pernyataanBedaData.pembuatTanggalLahir)
    : formatTtl(calonSuami.tempatLahir, calonSuami.tanggalLahir);
  const alamat = pernyataanBedaData.pembuatAlamat || calonSuami.alamat.alamatLengkap;

  return {
    properties: F4_PAGE_PROPERTIES,
    children: [
      p('SURAT PERNYATAAN', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        after: 120,
      }),
      p('Yang bertanda tangan di bawah ini:', { after: 60 }),
      keyValueTable([
        ['1.', 'Nama', valOrDots(nama)],
        ['2.', 'NIK', valOrDots(nik)],
        ['3.', 'Tempat, Tanggal Lahir', ttl],
        ['4.', 'Alamat', valOrDots(alamat)],
      ]),
      p(
        `Dengan ini menyatakan dengan sesungguhnya bahwa terkait perbedaan data pada dokumen kependudukan/pendidikan, saya memilih ${pernyataanBedaData.pilihanField} yaitu "${valOrDots(pernyataanBedaData.nilaiYangDipilih)}" sesuai yang terdapat pada ${pernyataanBedaData.dokumenAcuan}* sebagai data yang benar dan resmi untuk pencatatan pernikahan di KUA Batealit.`,
        { before: 120, after: 80, align: AlignmentType.JUSTIFIED },
      ),
      p(
        'Demikian surat pernyataan ini saya buat dengan penuh kesadaran dan tanggung jawab hukum agar dapat dipergunakan sebagaimana mestinya.',
        { after: 140, align: AlignmentType.JUSTIFIED },
      ),
      twoColSignatureTable(
        ['', '', '', '', ''],
        [
          `Batealit, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`,
          'Yang Membuat Pernyataan,',
          '[ Materai 10.000 ]',
          '',
          `( ${valOrDots(nama)} )`,
        ],
      ),
      p('*Coret yang tidak perlu (Nama Catin / Nama Ayah / Tanggal Lahir; KTP / Kartu Keluarga / Akta Kelahiran / Ijazah)', {
        size: SIZE_10PT,
        italics: true,
        before: 160,
        after: 20,
      }),
      p('NB : PERNYATAAN HARUS BERMATERAI 10.000', {
        size: SIZE_10PT,
        bold: true,
      }),
    ],
  };
}

function buildSuratKeteranganWaliHakimSection(
  form: PendaftaranFormData,
  logoBytes?: Uint8Array | null,
): ISectionOptions {
  const { waliNikah, calonSuami, calonIstri, orangTuaIstri, profilDesa } = form;
  const kopTable = buildJeparaKopTable(profilDesa, logoBytes);
  const sebab =
    waliNikah.sebabWaliHakim?.trim() ||
    'tidak mempunyai wali nasab yang memenuhi syarat sebagai wali nikah';
  const keteranganTambahan = waliNikah.keteranganWaliHakim?.trim();

  return {
    properties: F4_PAGE_PROPERTIES,
    children: [
      kopTable,
      p('SURAT KETERANGAN WALI HAKIM', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        before: 140,
        after: 20,
      }),
      p(`Nomor : ${valOrDots(waliNikah.nomorSuratWaliHakim || profilDesa.nomorSuratWali)}`, {
        align: AlignmentType.CENTER,
        after: 100,
      }),
      p(
        `Yang bertanda tangan di bawah ini Petinggi / Kepala Desa ${profilDesa.namaDesa}, Kecamatan ${profilDesa.kecamatan}, Kabupaten ${profilDesa.kabupaten}, menerangkan dengan sebenarnya bahwa:`,
        { after: 60, align: AlignmentType.JUSTIFIED },
      ),
      keyValueTable([
        ['1.', 'Nama lengkap', valOrDots(calonIstri.nama)],
        ['2.', 'Binti', valOrDots(calonIstri.binBinti || orangTuaIstri.ayah.nama)],
        ['3.', 'NIK', valOrDots(calonIstri.nik)],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
        ['5.', 'Kewarganegaraan', valOrDots(calonIstri.kewarganegaraan)],
        ['6.', 'Agama', valOrDots(calonIstri.agama)],
        ['7.', 'Pekerjaan', valOrDots(calonIstri.pekerjaan)],
        ['8.', 'Alamat', valOrDots(calonIstri.alamat.alamatLengkap)],
      ]),
      p(
        `Adalah benar warga kami yang bermaksud melangsungkan pernikahan dengan seorang laki-laki bernama ${valOrDots(calonSuami.nama)} bin ${valOrDots(calonSuami.binBinti)} (NIK: ${valOrDots(calonSuami.nik)}), alamat ${valOrDots(calonSuami.alamat.alamatLengkap)}.`,
        { before: 80, after: 60, align: AlignmentType.JUSTIFIED },
      ),
      p(
        `Berdasarkan keterangan pihak keluarga dan penelitian data kependudukan desa, wali nikah bagi calon mempelai wanita tersebut adalah Wali Hakim (Kepala KUA Batealit) dikarenakan ${sebab}${keteranganTambahan ? ` (${keteranganTambahan})` : ''}, sesuai ketentuan Peraturan Menteri Agama tentang Pencatatan Pernikahan.`,
        { after: 60, align: AlignmentType.JUSTIFIED },
      ),
      p(
        'Demikian Surat Keterangan Wali Hakim ini dibuat dengan sebenar-benarnya agar dapat dipergunakan sebagai kelengkapan administrasi nikah di KUA Batealit.',
        { after: 120, align: AlignmentType.JUSTIFIED },
      ),
      twoColSignatureTable(
        ['', '', '', '', ''],
        [
          `${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`,
          `Petinggi / Kepala Desa ${profilDesa.namaDesa}`,
          '',
          '',
          `( ${valOrDots(profilDesa.namaPetinggi)} )`,
        ],
      ),
    ],
  };
}

function buildSuratPermohonanWaliHakimSection(
  form: PendaftaranFormData,
  kuaProfile?: KuaProfile,
): ISectionOptions {
  const { waliNikah, calonSuami, calonIstri, orangTuaIstri, akadNikah, profilDesa } = form;
  const sebab =
    waliNikah.sebabWaliHakim?.trim() ||
    'tidak terdapat wali nasab yang memenuhi syarat sebagai wali nikah';
  const keteranganTambahan = waliNikah.keteranganWaliHakim?.trim();
  const namaKepalaKua = kuaProfile?.namaKepalaKua?.trim();

  return {
    properties: F4_PAGE_PROPERTIES,
    children: [
      p('SURAT PERMOHONAN MENJADI WALI HAKIM', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        after: 100,
      }),
      p(`${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`, {
        align: AlignmentType.RIGHT,
        after: 60,
      }),
      p('Perihal : Permohonan Menjadi Wali Hakim', { bold: true, after: 40 }),
      p('Kepada Yth.', { after: 0 }),
      p(`Kepala KUA Batealit${namaKepalaKua ? ` (${namaKepalaKua})` : ''}`, {
        bold: true,
        after: 0,
      }),
      p('di Batealit, Jepara', { after: 100 }),
      p("Assalamu'alaikum Wr. Wb.", { italics: true, after: 40 }),
      p('Dengan hormat, saya yang bertanda tangan di bawah ini (Calon Mempelai Wanita):', {
        after: 40,
      }),
      keyValueTable([
        ['1.', 'Nama lengkap', valOrDots(calonIstri.nama)],
        ['2.', 'Binti', valOrDots(calonIstri.binBinti || orangTuaIstri.ayah.nama)],
        ['3.', 'NIK', valOrDots(calonIstri.nik)],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
        ['5.', 'Kewarganegaraan', valOrDots(calonIstri.kewarganegaraan)],
        ['6.', 'Agama', valOrDots(calonIstri.agama)],
        ['7.', 'Pekerjaan', valOrDots(calonIstri.pekerjaan)],
        ['8.', 'Alamat', valOrDots(calonIstri.alamat.alamatLengkap)],
      ]),
      p(
        'Dengan ini memohon dengan hormat kepada Bapak Kepala KUA Batealit agar berkenan bertindak menjadi Wali Hakim dalam akad nikah saya dengan calon mempelai pria:',
        { before: 80, after: 40, align: AlignmentType.JUSTIFIED },
      ),
      keyValueTable([
        ['1.', 'Nama lengkap', valOrDots(calonSuami.nama)],
        ['2.', 'Bin', valOrDots(calonSuami.binBinti)],
        ['3.', 'NIK', valOrDots(calonSuami.nik)],
        ['4.', 'Alamat', valOrDots(calonSuami.alamat.alamatLengkap)],
      ]),
      p(
        `Akad nikah direncanakan pada hari ${formatHariTanggalIndonesia(akadNikah.tanggalAkad)} pukul ${akadNikah.jamAkad} WIB bertempat di ${valOrDots(akadNikah.alamatAkad)}. Permohonan ini saya ajukan karena ${sebab}${keteranganTambahan ? ` (${keteranganTambahan})` : ''}.`,
        { before: 80, after: 60, align: AlignmentType.JUSTIFIED },
      ),
      p(
        'Demikian surat permohonan ini saya buat dengan sebenar-benarnya. Atas perkenan Bapak Kepala KUA Batealit, saya haturkan terima kasih.',
        { after: 40, align: AlignmentType.JUSTIFIED },
      ),
      p("Wassalamu'alaikum Wr. Wb.", { italics: true, after: 100 }),
      twoColSignatureTable(
        [
          'Mengetahui,',
          `Petinggi / Kepala Desa ${profilDesa.namaDesa}`,
          '',
          '',
          `( ${valOrDots(profilDesa.namaPetinggi)} )`,
        ],
        [
          'Hormat saya / Pemohon,',
          '',
          '[ Materai 10.000 ]',
          '',
          `( ${valOrDots(calonIstri.nama)} )`,
        ],
      ),
    ],
  };
}

export async function exportSelectedDocumentsToWord(
  form: PendaftaranFormData,
  selectedKeys: DocTemplateKey[],
  kuaProfile?: KuaProfile,
  rekomendasi?: RekomendasiNikahMeta,
): Promise<void> {
  if (selectedKeys.length === 0) return;

  const needsJeparaLogo =
    selectedKeys.includes('keterangan_wali') ||
    selectedKeys.includes('keterangan_wali_hakim');
  const jeparaLogoBytes = needsJeparaLogo ? await fetchJeparaLogoBytes() : null;

  const sections: ISectionOptions[] = [];

  for (const key of selectedKeys) {
    switch (key) {
      case 'n1_suami':
        sections.push(
          buildModelN1Section(
            form,
            form.calonSuami,
            form.orangTuaSuami,
            form.profilDesa.nomorSuratN1Suami,
          ),
        );
        break;
      case 'n1_istri':
        sections.push(
          buildModelN1Section(
            form,
            form.calonIstri,
            form.orangTuaIstri,
            form.profilDesa.nomorSuratN1Istri,
          ),
        );
        break;
      case 'n2':
        sections.push(buildModelN2Section(form, kuaProfile, rekomendasi));
        break;
      case 'n4':
        sections.push(buildModelN4Section(form));
        break;
      case 'n5':
        sections.push(buildModelN5Section(form));
        break;
      case 'pernyataan_status':
        sections.push(buildSuratPernyataanStatusSection(form, rekomendasi));
        break;
      case 'keterangan_wali':
        sections.push(buildSuratKeteranganWaliSection(form, jeparaLogoBytes));
        break;
      case 'sptjm':
        sections.push(buildSptjmSection(form));
        break;
      case 'surat_kuasa':
        sections.push(buildSuratKuasaSection(form));
        break;
      case 'beda_data':
        sections.push(buildPernyataanBedaDataSection(form));
        break;
      case 'keterangan_wali_hakim':
        sections.push(buildSuratKeteranganWaliHakimSection(form, jeparaLogoBytes));
        break;
      case 'permohonan_wali_hakim':
        sections.push(buildSuratPermohonanWaliHakimSection(form, kuaProfile));
        break;
    }
  }

  const isRekomendasi = rekomendasi?.mode === 'rekomendasi_nikah';
  const doc = new Document({
    creator: 'KUA Batealit',
    title: `${isRekomendasi ? 'Berkas Rekomendasi Nikah' : 'Berkas Nikah'} ${form.calonSuami.nama || 'Catin'} & ${form.calonIstri.nama || 'Catin'}`,
    sections,
  });

  const blob = await Packer.toBlob(doc);
  const safeName = `${form.calonSuami.nama || 'Suami'}_${form.calonIstri.nama || 'Istri'}`
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  const prefix = isRekomendasi
    ? 'Berkas_Rekomendasi_Nikah_KUA_Batealit'
    : 'Berkas_Nikah_KUA_Batealit';
  saveAs(blob, `${prefix}_${safeName}.docx`);
}
