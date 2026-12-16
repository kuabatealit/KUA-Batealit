import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  PageOrientation,
  Paragraph,
  SectionType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
  type ISectionOptions,
  type ISectionPropertiesOptions,
} from 'docx';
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

// F4 exact dimensions in twips:
// 210mm = 11906 twips, 330mm = 18709 twips
// Margins: top/bottom 16mm = 907 twips, left/right 25mm = 1417 twips
// Usable content width = 11906 - 1417 - 1417 = 9072 twips (160mm = ~453.6pt)
const F4_CONTENT_WIDTH = 9072;

function f4SectionProps(isFirst: boolean): ISectionPropertiesOptions {
  return {
    ...(isFirst ? {} : { type: SectionType.NEXT_PAGE }),
    page: {
      size: {
        width: 11906,
        height: 18709,
        orientation: PageOrientation.PORTRAIT,
      },
      margin: {
        top: 907,
        bottom: 907,
        left: 1417,
        right: 1417,
        header: 360,
        footer: 360,
        gutter: 0,
      },
    },
  };
}

const FONT = 'Times New Roman';
const SIZE_12PT = 24;
const SIZE_11_5PT = 23;
const SIZE_11PT = 22;
const SIZE_10_5PT = 21;
const SIZE_10PT = 20;
const SIZE_9_5PT = 19;
const SIZE_9PT = 18;
const SIZE_8_5PT = 17;

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

const NO_CELL_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

const BOX_BORDERS = {
  top: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
  bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
  left: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
  right: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

const CELL_MARGIN_TIGHT = { top: 10, bottom: 10, left: 0, right: 30 };
const CELL_MARGIN_COMPACT = { top: 6, bottom: 6, left: 0, right: 30 };

function run(
  text: string,
  opts?: {
    bold?: boolean;
    italics?: boolean;
    underline?: boolean;
    strike?: boolean;
    size?: number;
  },
): TextRun {
  return new TextRun({
    text: text ?? '',
    font: FONT,
    size: opts?.size ?? SIZE_12PT,
    bold: opts?.bold,
    italics: opts?.italics,
    underline: opts?.underline ? {} : undefined,
    strike: opts?.strike,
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
    line?: number;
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
      after: opts?.after ?? 30,
      before: opts?.before ?? 0,
      line: opts?.line ?? 264,
    },
    children,
  });
}

function valOrDots(val: string | undefined): string {
  return val && val.trim() ? val.trim() : '....................................................';
}

function keyValueTable(
  rows: [string, string, string | undefined][],
  opts?: { size?: number; line?: number; compact?: boolean },
): Table {
  const colNo = 400; // 20pt
  const colLabel = 3360; // 168pt
  const colColon = 240; // 12pt
  const colValue = F4_CONTENT_WIDTH - colNo - colLabel - colColon; // 5072 twips
  const size = opts?.size ?? SIZE_12PT;
  const line = opts?.line ?? (opts?.compact ? 240 : 260);
  const after = opts?.compact ? 10 : 20;
  const margins = opts?.compact ? CELL_MARGIN_COMPACT : CELL_MARGIN_TIGHT;

  return new Table({
    width: { size: F4_CONTENT_WIDTH, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [colNo, colLabel, colColon, colValue],
    borders: NO_BORDERS,
    rows: rows.map(
      ([no, label, val]) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: colNo, type: WidthType.DXA },
              margins,
              borders: NO_CELL_BORDERS,
              children: [p(no, { size, line, after })],
            }),
            new TableCell({
              width: { size: colLabel, type: WidthType.DXA },
              margins,
              borders: NO_CELL_BORDERS,
              children: [p(label, { size, line, after })],
            }),
            new TableCell({
              width: { size: colColon, type: WidthType.DXA },
              margins,
              borders: NO_CELL_BORDERS,
              children: [p(':', { size, line, after })],
            }),
            new TableCell({
              width: { size: colValue, type: WidthType.DXA },
              margins: { ...margins, right: 0 },
              borders: NO_CELL_BORDERS,
              children: [p(valOrDots(val), { size, line, after })],
            }),
          ],
        }),
    ),
  });
}

function wideLabelKeyValueTable(
  rows: [string, string | undefined][],
  opts?: { boldValue?: boolean; labelWidthTwips?: number; size?: number },
): Table {
  const colLabel = opts?.labelWidthTwips ?? 3960; // 198pt default
  const colColon = 240; // 12pt
  const colValue = F4_CONTENT_WIDTH - colLabel - colColon;
  const size = opts?.size ?? SIZE_12PT;

  return new Table({
    width: { size: F4_CONTENT_WIDTH, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [colLabel, colColon, colValue],
    borders: NO_BORDERS,
    rows: rows.map(
      ([label, val]) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: colLabel, type: WidthType.DXA },
              margins: CELL_MARGIN_TIGHT,
              borders: NO_CELL_BORDERS,
              children: [p(label, { size, line: 260, after: 20 })],
            }),
            new TableCell({
              width: { size: colColon, type: WidthType.DXA },
              margins: CELL_MARGIN_TIGHT,
              borders: NO_CELL_BORDERS,
              children: [p(':', { size, line: 260, after: 20 })],
            }),
            new TableCell({
              width: { size: colValue, type: WidthType.DXA },
              margins: { ...CELL_MARGIN_TIGHT, right: 0 },
              borders: NO_CELL_BORDERS,
              children: [
                p(valOrDots(val), {
                  size,
                  bold: opts?.boldValue,
                  line: 260,
                  after: 20,
                }),
              ],
            }),
          ],
        }),
    ),
  });
}

function materaiBoxTable(widthTwips = 1360, heightTwips = 700): Table {
  return new Table({
    alignment: AlignmentType.CENTER,
    width: { size: widthTwips, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [widthTwips],
    borders: BOX_BORDERS,
    rows: [
      new TableRow({
        height: { value: heightTwips, rule: 'atLeast' },
        children: [
          new TableCell({
            width: { size: widthTwips, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 40, bottom: 40, left: 40, right: 40 },
            children: [
              p('Materai', { align: AlignmentType.CENTER, size: SIZE_8_5PT, line: 200, after: 0 }),
              p('10.000', { align: AlignmentType.CENTER, size: SIZE_8_5PT, line: 200, after: 0 }),
            ],
          }),
        ],
      }),
    ],
  });
}

interface SignatureColumnSpec {
  headerLines: string[];
  signerName: string;
  signerUnderline?: boolean;
  signerBold?: boolean;
  extraBottomLine?: string;
  hasMaterai?: boolean;
  gapBeforeTwips?: number;
}

function twoColSignatureTable(
  left: SignatureColumnSpec,
  right: SignatureColumnSpec,
): Table {
  const half = F4_CONTENT_WIDTH / 2; // 4536 twips
  const spacerTwips = Math.max(
    left.gapBeforeTwips ?? (left.hasMaterai ? 1120 : 880),
    right.gapBeforeTwips ?? (right.hasMaterai ? 1120 : 880),
  );

  const buildHeaderParagraphs = (lines: string[]): Paragraph[] =>
    lines.length > 0
      ? lines.map((line) =>
          p(line || '\u00A0', {
            align: AlignmentType.CENTER,
            line: 245,
            after: 15,
          }),
        )
      : [p('', { after: 0 })];

  const buildSpaceCellChildren = (hasMaterai?: boolean): (Paragraph | Table)[] =>
    hasMaterai ? [materaiBoxTable()] : [p('', { after: 0, line: 120 })];

  const buildNameParagraphs = (spec: SignatureColumnSpec): Paragraph[] => {
    if (!spec.signerName) return [p('', { after: 0 })];
    const nodes: Paragraph[] = [
      p(spec.signerName, {
        align: AlignmentType.CENTER,
        bold: spec.signerBold ?? true,
        underline: spec.signerUnderline ?? true,
        line: 245,
        after: spec.extraBottomLine ? 15 : 0,
      }),
    ];
    if (spec.extraBottomLine) {
      nodes.push(
        p(spec.extraBottomLine, {
          align: AlignmentType.CENTER,
          size: SIZE_10_5PT,
          line: 230,
          after: 0,
        }),
      );
    }
    return nodes;
  };

  return new Table({
    width: { size: F4_CONTENT_WIDTH, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [half, half],
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: half, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 0, bottom: 0, left: 0, right: 60 },
            borders: NO_CELL_BORDERS,
            children: buildHeaderParagraphs(left.headerLines),
          }),
          new TableCell({
            width: { size: half, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 0, bottom: 0, left: 60, right: 0 },
            borders: NO_CELL_BORDERS,
            children: buildHeaderParagraphs(right.headerLines),
          }),
        ],
      }),
      new TableRow({
        height: { value: spacerTwips, rule: 'atLeast' },
        children: [
          new TableCell({
            width: { size: half, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 40, bottom: 40, left: 0, right: 60 },
            borders: NO_CELL_BORDERS,
            children: buildSpaceCellChildren(left.hasMaterai),
          }),
          new TableCell({
            width: { size: half, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 40, bottom: 40, left: 60, right: 0 },
            borders: NO_CELL_BORDERS,
            children: buildSpaceCellChildren(right.hasMaterai),
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: half, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 0, bottom: 0, left: 0, right: 60 },
            borders: NO_CELL_BORDERS,
            children: buildNameParagraphs(left),
          }),
          new TableCell({
            width: { size: half, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 0, bottom: 0, left: 60, right: 0 },
            borders: NO_CELL_BORDERS,
            children: buildNameParagraphs(right),
          }),
        ],
      }),
    ],
  });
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
  isFirst: boolean,
): ISectionOptions {
  const { profilDesa } = form;
  const namaLengkapAlias = catin.alias ? `${catin.nama} / ${catin.alias}` : catin.nama;
  const ayahAlias = ortu.ayah.alias ? `${ortu.ayah.nama} / ${ortu.ayah.alias}` : ortu.ayah.nama;
  const ibuAlias = ortu.ibu.alias ? `${ortu.ibu.nama} / ${ortu.ibu.alias}` : ortu.ibu.nama;

  return {
    properties: f4SectionProps(isFirst),
    children: [
      p('Lampiran V', { align: AlignmentType.RIGHT, size: SIZE_9_5PT, line: 220, after: 0 }),
      p('Keputusan Direktur Jenderal Bimbingan Masyarakat Islam', {
        align: AlignmentType.RIGHT,
        size: SIZE_9_5PT,
        line: 220,
        after: 0,
      }),
      p('Nomor 473 Tahun 2020', {
        align: AlignmentType.RIGHT,
        size: SIZE_9_5PT,
        line: 220,
        after: 20,
      }),
      p('Model N1', { align: AlignmentType.RIGHT, bold: true, size: SIZE_11PT, after: 70 }),
      wideLabelKeyValueTable(
        [
          ['KANTOR DESA/KELURAHAN', profilDesa.namaDesa.toUpperCase()],
          ['KECAMATAN', profilDesa.kecamatan.toUpperCase()],
          ['KABUPATEN/KOTA', profilDesa.kabupaten.toUpperCase()],
        ],
        { boldValue: true, labelWidthTwips: 3960 },
      ),
      p('PENGANTAR NIKAH', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        before: 80,
        after: 15,
      }),
      p(`Nomor : ${valOrDots(nomorSurat)}`, { align: AlignmentType.CENTER, after: 80 }),
      p('Yang bertanda tangan di bawah ini menjelaskan dengan sesungguhnya bahwa:', {
        after: 30,
        line: 250,
      }),
      keyValueTable(
        [
          ['1.', 'Nama', namaLengkapAlias],
          ['2.', 'NIK', catin.nik],
          ['3.', 'Jenis Kelamin', catin.jenisKelamin],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(catin.tempatLahir, catin.tanggalLahir)],
          ['5.', 'Kewarganegaraan', catin.kewarganegaraan],
          ['6.', 'Agama', catin.agama],
          ['7.', 'Pekerjaan', catin.pekerjaan],
          ['8.', 'Alamat', catin.alamat.alamatLengkap],
          ['9.', 'Status perkawinan', statusPerkawinanN1Text(catin)],
        ],
        { line: 250 },
      ),
      p('Adalah benar anak dari perkawinan seorang pria:', {
        before: 50,
        after: 25,
        line: 250,
      }),
      keyValueTable(
        [
          ['', 'Nama lengkap dan alias', ayahAlias],
          ['', 'NIK', ortu.ayah.nik],
          ['', 'Tempat dan tanggal lahir', formatTtl(ortu.ayah.tempatLahir, ortu.ayah.tanggalLahir)],
          ['', 'Kewarganegaraan', ortu.ayah.kewarganegaraan],
          ['', 'Agama', ortu.ayah.agama],
          ['', 'Pekerjaan', ortu.ayah.pekerjaan],
          ['', 'Alamat', ortu.ayah.alamat.alamatLengkap],
        ],
        { line: 250 },
      ),
      p('dengan seorang wanita:', { before: 45, after: 25, line: 250 }),
      keyValueTable(
        [
          ['', 'Nama lengkap dan alias', ibuAlias],
          ['', 'NIK', ortu.ibu.nik],
          ['', 'Tempat dan tanggal lahir', formatTtl(ortu.ibu.tempatLahir, ortu.ibu.tanggalLahir)],
          ['', 'Kewarganegaraan', ortu.ibu.kewarganegaraan],
          ['', 'Agama', ortu.ibu.agama],
          ['', 'Pekerjaan', ortu.ibu.pekerjaan],
          ['', 'Alamat', ortu.ibu.alamat.alamatLengkap],
        ],
        { line: 250 },
      ),
      p(
        'Demikian, surat pengantar ini dibuat dengan mengingat sumpah jabatan dan untuk dipergunakan sebagaimana mestinya.',
        { before: 65, after: 90, align: AlignmentType.JUSTIFIED, line: 255 },
      ),
      twoColSignatureTable(
        {
          headerLines: [],
          signerName: '',
          signerBold: false,
          signerUnderline: false,
          gapBeforeTwips: 0,
        },
        {
          headerLines: [
            `${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`,
            `Petinggi ${profilDesa.namaDesa}`,
          ],
          signerName: valOrDots(profilDesa.namaPetinggi),
          gapBeforeTwips: 760,
        },
      ),
      p('*) Nama lengkap', { size: SIZE_9_5PT, italics: true, before: 50, after: 0 }),
    ],
  };
}

function buildModelN2Section(
  form: PendaftaranFormData,
  kuaProfile: KuaProfile | undefined,
  rekomendasi: RekomendasiNikahMeta | undefined,
  isFirst: boolean,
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

  const tujuanHeaderLine = isRekomendasi
    ? `Kepala KUA / PPN LN ${tujuanKuaManual || '........................................................'}`
    : 'Kepala KUA Batealit / PPN LN';
  const tujuanPlaceLine = isRekomendasi
    ? `di ${tempatKuaManual || '........................................................'}`
    : 'di Batealit, Jepara';

  const listItems = [
    'Surat Pengantar nikah dari Desa/Kelurahan',
    'Persetujuan Calon Mempelai',
    'Fotokopi KTP',
    'Fotokopi Akta Kelahiran',
    'Fotokopi Kartu Keluarga',
    'Pasfoto 2x3 = 3 lembar berlatar belakang biru',
    akadNikah.lampiranTambahan7 || '..................................................................................',
    akadNikah.lampiranTambahan8 || '..................................................................................',
  ];

  const colPerihal = 5260;
  const colTanggal = F4_CONTENT_WIDTH - colPerihal;

  const colListNo = 420;
  const colListText = F4_CONTENT_WIDTH - colListNo;

  return {
    properties: f4SectionProps(isFirst),
    children: [
      p('Lampiran VI', { align: AlignmentType.RIGHT, size: SIZE_9_5PT, line: 220, after: 0 }),
      p('Keputusan Direktur Jenderal Bimbingan Masyarakat Islam', {
        align: AlignmentType.RIGHT,
        size: SIZE_9_5PT,
        line: 220,
        after: 0,
      }),
      p('Nomor 473 Tahun 2020', {
        align: AlignmentType.RIGHT,
        size: SIZE_9_5PT,
        line: 220,
        after: 20,
      }),
      p('Model N2', { align: AlignmentType.RIGHT, bold: true, size: SIZE_11PT, after: 80 }),
      p('FORMULIR PERMOHONAN KEHENDAK NIKAH', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        after: 140,
      }),
      new Table({
        width: { size: F4_CONTENT_WIDTH, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: [colPerihal, colTanggal],
        borders: NO_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: colPerihal, type: WidthType.DXA },
                margins: CELL_MARGIN_TIGHT,
                borders: NO_CELL_BORDERS,
                children: [p('Perihal : Permohonan Kehendak Nikah', { after: 0 })],
              }),
              new TableCell({
                width: { size: colTanggal, type: WidthType.DXA },
                margins: { ...CELL_MARGIN_TIGHT, right: 0 },
                borders: NO_CELL_BORDERS,
                children: [
                  p(`${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`, {
                    align: AlignmentType.RIGHT,
                    after: 0,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      p('', { after: 60, line: 140 }),
      p('Kepada Yth.', { after: 0 }),
      p(tujuanHeaderLine, { after: 0 }),
      p(tujuanPlaceLine, { after: 120 }),
      p('Dengan hormat, kami mengajukan permohonan kehendak nikah untuk atas nama:', {
        align: AlignmentType.JUSTIFIED,
        after: 60,
      }),
      keyValueTable([
        ['', 'Calon suami', calonSuami.nama],
        ['', 'Calon istri', calonIstri.nama],
        [
          '',
          'Hari/Tanggal/Jam',
          `${formatHariTanggalIndonesia(akadNikah.tanggalAkad)} / Pukul ${akadNikah.jamAkad} WIB`,
        ],
        ['', 'Tempat akad nikah', akadNikah.alamatAkad],
        [
          '',
          'Mas Kawin',
          `${valOrDots(akadNikah.masKawin)} (${akadNikah.pembayaranMasKawin})`,
        ],
      ]),
      p('Bersama ini kami sampaikan surat-surat yang diperlukan untuk diperiksa sebagai berikut:', {
        before: 110,
        after: 50,
      }),
      new Table({
        width: { size: F4_CONTENT_WIDTH, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: [colListNo, colListText],
        borders: NO_BORDERS,
        rows: listItems.map(
          (item, idx) =>
            new TableRow({
              children: [
                new TableCell({
                  width: { size: colListNo, type: WidthType.DXA },
                  margins: { top: 8, bottom: 8, left: 160, right: 20 },
                  borders: NO_CELL_BORDERS,
                  children: [p(`${idx + 1}.`, { after: 15, line: 260 })],
                }),
                new TableCell({
                  width: { size: colListText, type: WidthType.DXA },
                  margins: { top: 8, bottom: 8, left: 0, right: 0 },
                  borders: NO_CELL_BORDERS,
                  children: [p(item, { after: 15, line: 260 })],
                }),
              ],
            }),
        ),
      }),
      p(
        'Demikian permohonan ini kami sampaikan, kiranya dapat diperiksa, dihadiri dan dicatat sesuai dengan ketentuan peraturan perundang-undangan.',
        { align: AlignmentType.JUSTIFIED, before: 120, after: 180 },
      ),
      twoColSignatureTable(
        {
          headerLines: [
            'Diterima tanggal : .............................',
            'Yang menerima,',
            isRekomendasi
              ? `Kepala KUA / PPN LN ${tujuanKuaManual || '........................'}`
              : 'Kepala KUA / PPN LN',
          ],
          signerName: namaKepalaKua || '( ................................................. )',
          signerBold: Boolean(namaKepalaKua),
          signerUnderline: Boolean(namaKepalaKua),
          extraBottomLine: namaKepalaKua && nipKepalaKua ? `NIP. ${nipKepalaKua}` : undefined,
          gapBeforeTwips: 820,
        },
        {
          headerLines: ['Wassalam,', 'Pemohon', '\u00A0'],
          signerName: valOrDots(pemohonNama),
          gapBeforeTwips: 820,
        },
      ),
      p('', { before: 200, after: 20, line: 120 }),
      wideLabelKeyValueTable(
        [
          ['NO HP CATIN LAKI-LAKI', calonSuami.noHp],
          ['NO HP CATIN PEREMPUAN', calonIstri.noHp],
        ],
        { labelWidthTwips: 3700 },
      ),
    ],
  };
}

function buildModelN4Section(form: PendaftaranFormData, isFirst: boolean): ISectionOptions {
  const { calonSuami, calonIstri, orangTuaSuami, orangTuaIstri, profilDesa } = form;
  return {
    properties: f4SectionProps(isFirst),
    children: [
      p('Lampiran VIII', { align: AlignmentType.RIGHT, size: SIZE_9_5PT, line: 220, after: 0 }),
      p('Keputusan Direktur Jenderal Bimbingan Masyarakat Islam', {
        align: AlignmentType.RIGHT,
        size: SIZE_9_5PT,
        line: 220,
        after: 0,
      }),
      p('Nomor 473 Tahun 2020', {
        align: AlignmentType.RIGHT,
        size: SIZE_9_5PT,
        line: 220,
        after: 20,
      }),
      p('Model N4', { align: AlignmentType.RIGHT, bold: true, size: SIZE_11PT, after: 60 }),
      p('PERSETUJUAN CALON PENGANTIN', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        after: 110,
      }),
      p('Yang bertanda tangan di bawah ini:', { after: 50 }),
      p('A. Calon Suami', { bold: true, after: 25 }),
      keyValueTable(
        [
          ['1.', 'Nama lengkap dan alias', calonSuami.alias ? `${calonSuami.nama} / ${calonSuami.alias}` : calonSuami.nama],
          ['2.', 'Bin', calonSuami.binBinti || orangTuaSuami.ayah.nama],
          ['3.', 'NIK', calonSuami.nik],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(calonSuami.tempatLahir, calonSuami.tanggalLahir)],
          ['5.', 'Kewarganegaraan', calonSuami.kewarganegaraan],
          ['6.', 'Agama', calonSuami.agama],
          ['7.', 'Pekerjaan', calonSuami.pekerjaan],
          ['8.', 'Alamat', calonSuami.alamat.alamatLengkap],
        ],
        { line: 255 },
      ),
      p('B. Calon Istri', { bold: true, before: 80, after: 25 }),
      keyValueTable(
        [
          ['1.', 'Nama lengkap dan alias', calonIstri.alias ? `${calonIstri.nama} / ${calonIstri.alias}` : calonIstri.nama],
          ['2.', 'Binti', calonIstri.binBinti || orangTuaIstri.ayah.nama],
          ['3.', 'NIK', calonIstri.nik],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
          ['5.', 'Kewarganegaraan', calonIstri.kewarganegaraan],
          ['6.', 'Agama', calonIstri.agama],
          ['7.', 'Pekerjaan', calonIstri.pekerjaan],
          ['8.', 'Alamat', calonIstri.alamat.alamatLengkap],
        ],
        { line: 255 },
      ),
      p(
        'Menyatakan dengan sesungguhnya bahwa atas dasar suka rela, dengan kesadaran sendiri, tanpa ada paksaan dari siapapun juga, setuju untuk melangsungkan pernikahan.',
        { before: 90, after: 45, align: AlignmentType.JUSTIFIED },
      ),
      p('Demikian surat persetujuan ini dibuat untuk digunakan seperlunya.', { after: 120 }),
      p(`${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`, {
        align: AlignmentType.CENTER,
        after: 80,
      }),
      twoColSignatureTable(
        {
          headerLines: ['Calon Suami'],
          signerName: valOrDots(calonSuami.nama),
          gapBeforeTwips: 820,
        },
        {
          headerLines: ['Calon Istri'],
          signerName: valOrDots(calonIstri.nama),
          gapBeforeTwips: 820,
        },
      ),
    ],
  };
}

function buildModelN5Section(form: PendaftaranFormData, isFirst: boolean): ISectionOptions {
  const { calonSuami, calonIstri, orangTuaIstri, orangTuaSuami, akadNikah, profilDesa } = form;
  const usiaIstri = calculateUsiaPadaTanggal(calonIstri.tanggalLahir, akadNikah.tanggalAkad);
  const izinUntukIstri = !usiaIstri.valid || usiaIstri.years < 21;
  const anak = izinUntukIstri ? calonIstri : calonSuami;
  const pasangan = izinUntukIstri ? calonSuami : calonIstri;
  const ortu = izinUntukIstri ? orangTuaIstri : orangTuaSuami;
  const pasanganOrtu = izinUntukIstri ? orangTuaSuami : orangTuaIstri;

  return {
    properties: f4SectionProps(isFirst),
    children: [
      p('Lampiran IX — Keputusan Dirjen Bimas Islam Nomor 473 Tahun 2020', {
        align: AlignmentType.RIGHT,
        size: SIZE_9PT,
        line: 210,
        after: 0,
      }),
      p('Model N5', { align: AlignmentType.RIGHT, bold: true, size: SIZE_10_5PT, after: 30 }),
      p('SURAT IZIN ORANG TUA', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        size: SIZE_11_5PT,
        after: 60,
      }),
      p('Yang bertanda tangan di bawah ini:', { size: SIZE_11_5PT, line: 240, after: 20 }),
      p('A. Ayah', { bold: true, size: SIZE_11_5PT, line: 240, after: 10 }),
      keyValueTable(
        [
          ['1.', 'Nama lengkap dan alias', ortu.ayah.nama],
          ['2.', 'Bin', ortu.ayah.binBinti],
          ['3.', 'NIK', ortu.ayah.nik],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(ortu.ayah.tempatLahir, ortu.ayah.tanggalLahir)],
          ['5.', 'Kewarganegaraan / Agama', `${valOrDots(ortu.ayah.kewarganegaraan)} / ${valOrDots(ortu.ayah.agama)}`],
          ['6.', 'Pekerjaan', ortu.ayah.pekerjaan],
          ['7.', 'Alamat', ortu.ayah.alamat.alamatLengkap],
        ],
        { size: SIZE_11_5PT, compact: true },
      ),
      p('B. Ibu', { bold: true, size: SIZE_11_5PT, line: 240, before: 35, after: 10 }),
      keyValueTable(
        [
          ['1.', 'Nama lengkap dan alias', ortu.ibu.nama],
          ['2.', 'Binti', ortu.ibu.binBinti],
          ['3.', 'NIK', ortu.ibu.nik],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(ortu.ibu.tempatLahir, ortu.ibu.tanggalLahir)],
          ['5.', 'Kewarganegaraan / Agama', `${valOrDots(ortu.ibu.kewarganegaraan)} / ${valOrDots(ortu.ibu.agama)}`],
          ['6.', 'Pekerjaan', ortu.ibu.pekerjaan],
          ['7.', 'Alamat', ortu.ibu.alamat.alamatLengkap],
        ],
        { size: SIZE_11_5PT, compact: true },
      ),
      p('Adalah ayah dan ibu kandung/wali/pengampu dari:', {
        size: SIZE_11_5PT,
        line: 240,
        before: 35,
        after: 15,
      }),
      keyValueTable(
        [
          ['1.', 'Nama lengkap dan alias', anak.nama],
          ['2.', 'Bin/Binti*)', anak.binBinti || ortu.ayah.nama],
          ['3.', 'NIK', anak.nik],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(anak.tempatLahir, anak.tanggalLahir)],
          ['5.', 'Kewarganegaraan / Agama', `${valOrDots(anak.kewarganegaraan)} / ${valOrDots(anak.agama)}`],
          ['6.', 'Pekerjaan', anak.pekerjaan],
          ['7.', 'Alamat', anak.alamat.alamatLengkap],
        ],
        { size: SIZE_11_5PT, compact: true },
      ),
      p('Memberikan izin kepada anak kami untuk melakukan pernikahan dengan:', {
        size: SIZE_11_5PT,
        line: 240,
        before: 35,
        after: 15,
      }),
      keyValueTable(
        [
          ['1.', 'Nama lengkap dan alias', pasangan.nama],
          ['2.', 'Bin/Binti*)', pasangan.binBinti || pasanganOrtu.ayah.nama],
          ['3.', 'NIK', pasangan.nik],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(pasangan.tempatLahir, pasangan.tanggalLahir)],
          ['5.', 'Kewarganegaraan / Agama', `${valOrDots(pasangan.kewarganegaraan)} / ${valOrDots(pasangan.agama)}`],
          ['6.', 'Pekerjaan', pasangan.pekerjaan],
          ['7.', 'Alamat', pasangan.alamat.alamatLengkap],
        ],
        { size: SIZE_11_5PT, compact: true },
      ),
      p(`${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`, {
        align: AlignmentType.CENTER,
        size: SIZE_11_5PT,
        before: 55,
        after: 35,
      }),
      twoColSignatureTable(
        {
          headerLines: ['Ayah/wali/pengampu'],
          signerName: valOrDots(ortu.ayah.nama),
          gapBeforeTwips: 640,
        },
        {
          headerLines: ['Ibu/wali/pengampu'],
          signerName: valOrDots(ortu.ibu.nama),
          gapBeforeTwips: 640,
        },
      ),
    ],
  };
}

function buildSuratPernyataanStatusSection(
  form: PendaftaranFormData,
  rekomendasi: RekomendasiNikahMeta | undefined,
  isFirst: boolean,
): ISectionOptions {
  const { calonSuami, calonIstri, orangTuaSuami, orangTuaIstri, akadNikah, profilDesa } = form;
  const isIstri = rekomendasi?.pemohonSide === 'istri';
  const catin = isIstri ? calonIstri : calonSuami;
  const ortu = isIstri ? orangTuaIstri : orangTuaSuami;
  const defaultStatus = isIstri ? 'Perawan' : 'Jejaka';
  const statusStr = catin.statusPerkawinan || defaultStatus;
  const usia = calculateUsiaPadaTanggal(catin.tanggalLahir, akadNikah.tanggalAkad);
  const usiaTahun = usia.valid ? `${usia.years} TAHUN` : '...... TAHUN';

  return {
    properties: f4SectionProps(isFirst),
    children: [
      p('SURAT PERNYATAAN STATUS', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        size: 26,
        before: 80,
        after: 140,
      }),
      p('Yang bertanda tangan di bawah ini:', { after: 60 }),
      keyValueTable([
        ['1.', 'Nama', catin.nama],
        [
          '2.',
          'Tempat/Tgl. Lahir / Umur',
          `${formatTtl(catin.tempatLahir, catin.tanggalLahir)} / ${usiaTahun}`,
        ],
        ['3.', 'Jenis Kelamin', catin.jenisKelamin],
        ['4.', 'Alamat', catin.alamat.alamatLengkap],
        ['5.', 'Agama', catin.agama],
        ['6.', 'Warga Negara', catin.kewarganegaraan],
        ['7.', 'Pekerjaan', catin.pekerjaan],
        ['8.', 'Nama Orang Tua : 1. Bapak', ortu.ayah.nama],
        ['', 'Nama Orang Tua : 2. Ibu', ortu.ibu.nama],
      ]),
      p(
        [
          run(
            'Dengan ini menyatakan dengan sesungguhnya bahwa saya tidak dalam ikatan perkawinan / belum pernah menikah secara adat, hukum agama, maupun hukum negara, dan benar-benar masih berstatus ',
          ),
          run(statusStr, { bold: true }),
          run('.'),
        ],
        { before: 120, after: 80, align: AlignmentType.JUSTIFIED, line: 290 },
      ),
      p(
        'Demikian surat pernyataan ini saya buat dengan sebenar-benarnya dan apabila di kemudian hari pernyataan ini tidak benar, saya bersedia menerima sanksi sesuai hukum yang berlaku.',
        { after: 180, align: AlignmentType.JUSTIFIED, line: 290 },
      ),
      twoColSignatureTable(
        {
          headerLines: [
            '\u00A0',
            'Mengetahui:',
            `Petinggi / Kepala Desa / Lurah ${profilDesa.namaDesa}`,
          ],
          signerName: valOrDots(profilDesa.namaPetinggi),
          gapBeforeTwips: 960,
        },
        {
          headerLines: [
            `${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`,
            'Yang menyatakan,',
          ],
          hasMaterai: true,
          signerName: valOrDots(catin.nama),
        },
      ),
    ],
  };
}

function buildJeparaKopElements(
  profilDesa: PendaftaranFormData['profilDesa'],
  logoBytes?: Uint8Array | null,
): (Table | Paragraph)[] {
  const colLogo = 1320; // 66pt
  const colSpacer = 960; // 48pt
  const colText = F4_CONTENT_WIDTH - colLogo - colSpacer; // 6792 twips

  const table = new Table({
    width: { size: F4_CONTENT_WIDTH, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [colLogo, colText, colSpacer],
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: colLogo, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 0, bottom: 20, left: 0, right: 60 },
            borders: NO_CELL_BORDERS,
            children: logoBytes
              ? [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 0, before: 0 },
                    children: [
                      new ImageRun({
                        type: 'png',
                        data: logoBytes,
                        transformation: {
                          width: 67, // 50pt at 96dpi
                          height: 83, // 62pt at 96dpi
                        },
                      }),
                    ],
                  }),
                ]
              : [p('', { after: 0 })],
          }),
          new TableCell({
            width: { size: colText, type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 0, bottom: 20, left: 20, right: 20 },
            borders: NO_CELL_BORDERS,
            children: [
              p('PEMERINTAH KABUPATEN JEPARA', {
                align: AlignmentType.CENTER,
                bold: true,
                size: 26,
                line: 240,
                after: 0,
              }),
              p(`KECAMATAN ${profilDesa.kecamatan.toUpperCase()}`, {
                align: AlignmentType.CENTER,
                bold: true,
                size: 25,
                line: 240,
                after: 0,
              }),
              p(`DESA ${profilDesa.namaDesa.toUpperCase()}`, {
                align: AlignmentType.CENTER,
                bold: true,
                size: 28,
                line: 250,
                after: 0,
              }),
              p(profilDesa.alamatKantorDesa, {
                align: AlignmentType.CENTER,
                italics: true,
                size: SIZE_9_5PT,
                line: 220,
                after: 20,
              }),
            ],
          }),
          new TableCell({
            width: { size: colSpacer, type: WidthType.DXA },
            margins: { top: 0, bottom: 0, left: 0, right: 0 },
            borders: NO_CELL_BORDERS,
            children: [p('', { after: 0 })],
          }),
        ],
      }),
    ],
  });

  const divider = new Paragraph({
    spacing: { before: 40, after: 140, line: 80 },
    border: {
      top: { style: BorderStyle.SINGLE, size: 20, space: 1, color: '000000' },
      bottom: { style: BorderStyle.SINGLE, size: 6, space: 1, color: '000000' },
    },
    children: [run('', { size: 4 })],
  });

  return [table, divider];
}

function buildSuratKeteranganWaliSection(
  form: PendaftaranFormData,
  logoBytes: Uint8Array | null,
  isFirst: boolean,
): ISectionOptions {
  const { waliNikah, calonIstri, orangTuaIstri, profilDesa } = form;
  const kopElements = buildJeparaKopElements(profilDesa, logoBytes);

  return {
    properties: f4SectionProps(isFirst),
    children: [
      ...kopElements,
      p('SURAT KETERANGAN WALI', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        after: 15,
      }),
      p(`Nomor : ${valOrDots(profilDesa.nomorSuratWali)}`, {
        align: AlignmentType.CENTER,
        after: 100,
      }),
      p('Yang bertanda tangan di bawah ini menerangkan bahwa:', { after: 50 }),
      keyValueTable([
        ['1.', 'Nama lengkap', waliNikah.nama],
        ['2.', 'Bin', waliNikah.bin],
        ['3.', 'NIK', waliNikah.nik],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(waliNikah.tempatLahir, waliNikah.tanggalLahir)],
        ['5.', 'Kewarganegaraan', waliNikah.kewarganegaraan],
        ['6.', 'Agama', waliNikah.agama],
        ['7.', 'Pekerjaan', waliNikah.pekerjaan],
        ['8.', 'Alamat', waliNikah.alamat.alamatLengkap],
      ]),
      p('Adalah benar-benar menjadi Wali Nikah yang sah dari calon mempelai wanita:', {
        before: 80,
        after: 50,
      }),
      keyValueTable([
        ['1.', 'Nama lengkap', calonIstri.nama],
        ['2.', 'Binti', calonIstri.binBinti || orangTuaIstri.ayah.nama],
        ['3.', 'NIK', calonIstri.nik],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
        ['5.', 'Kewarganegaraan', calonIstri.kewarganegaraan],
        ['6.', 'Agama', calonIstri.agama],
        ['7.', 'Pekerjaan', calonIstri.pekerjaan],
        ['8.', 'Alamat', calonIstri.alamat.alamatLengkap],
        ['9.', 'Status Wali', waliNikah.statusWali],
      ]),
      p(
        'Demikian Surat Keterangan Wali ini dibuat dengan sebenar-benarnya agar dapat dipergunakan sebagaimana mestinya.',
        { before: 90, after: 140, align: AlignmentType.JUSTIFIED },
      ),
      twoColSignatureTable(
        {
          headerLines: ['\u00A0', 'Yang Menjadi Wali,'],
          signerName: valOrDots(waliNikah.nama),
          gapBeforeTwips: 860,
        },
        {
          headerLines: [
            `${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`,
            `Mengetahui / Petinggi ${profilDesa.namaDesa}`,
          ],
          signerName: valOrDots(profilDesa.namaPetinggi),
          gapBeforeTwips: 860,
        },
      ),
    ],
  };
}

function buildSptjmSection(form: PendaftaranFormData, isFirst: boolean): ISectionOptions {
  const { calonSuami, calonIstri, waliNikah, akadNikah, profilDesa } = form;
  const third = F4_CONTENT_WIDTH / 3; // 3024 twips

  return {
    properties: f4SectionProps(isFirst),
    children: [
      p('SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK (SPTJM)', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        before: 40,
        after: 100,
      }),
      p('Yang bertanda tangan di bawah ini:', { after: 50 }),
      p('1. Calon Suami', { bold: true, after: 20 }),
      keyValueTable([
        ['', 'Nama', calonSuami.nama],
        ['', 'NIK', calonSuami.nik],
        ['', 'Tempat, Tanggal Lahir', formatTtl(calonSuami.tempatLahir, calonSuami.tanggalLahir)],
        ['', 'Status', calonSuami.statusPerkawinan],
        ['', 'Alamat', calonSuami.alamat.alamatLengkap],
      ]),
      p('2. Calon Istri', { bold: true, before: 60, after: 20 }),
      keyValueTable([
        ['', 'Nama', calonIstri.nama],
        ['', 'NIK', calonIstri.nik],
        ['', 'Tempat, Tanggal Lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
        ['', 'Status', calonIstri.statusPerkawinan],
        ['', 'Alamat', calonIstri.alamat.alamatLengkap],
      ]),
      p('3. Wali Nikah', { bold: true, before: 60, after: 20 }),
      keyValueTable([
        ['', 'Nama', waliNikah.nama],
        ['', 'NIK', waliNikah.nik],
        ['', 'Tempat, Tanggal Lahir', formatTtl(waliNikah.tempatLahir, waliNikah.tanggalLahir)],
        ['', 'Alamat', waliNikah.alamat.alamatLengkap],
      ]),
      p(
        [
          run('Dengan ini mengajukan permohonan pencatatan perkawinan pada Hari/Tanggal/Jam: '),
          run(
            `${formatHariTanggalIndonesia(akadNikah.tanggalAkad)} pukul ${akadNikah.jamAkad} WIB`,
            { bold: true },
          ),
          run(
            ', dan menyatakan dengan penuh tanggung jawab bahwa seluruh berkas persyaratan nikah yang kami serahkan kepada ',
          ),
          run('KUA Batealit', { bold: true }),
          run(' adalah '),
          run('SUDAH BENAR DAN AKURAT', { bold: true }),
          run('.'),
        ],
        { before: 90, after: 60, align: AlignmentType.JUSTIFIED, line: 275 },
      ),
      p(
        'Apabila di kemudian hari pernyataan ini terbukti tidak benar, kami bertanggung jawab secara penuh atas segala konsekuensi hukum yang berlaku.',
        { after: 120, align: AlignmentType.JUSTIFIED, line: 275 },
      ),
      p(`Jepara, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`, {
        align: AlignmentType.RIGHT,
        after: 80,
      }),
      new Table({
        width: { size: F4_CONTENT_WIDTH, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: [third, third, third],
        borders: NO_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: third, type: WidthType.DXA },
                verticalAlign: VerticalAlign.TOP,
                margins: { top: 0, bottom: 0, left: 0, right: 30 },
                borders: NO_CELL_BORDERS,
                children: [p('Calon Suami', { align: AlignmentType.CENTER, after: 20 })],
              }),
              new TableCell({
                width: { size: third, type: WidthType.DXA },
                verticalAlign: VerticalAlign.TOP,
                margins: { top: 0, bottom: 0, left: 20, right: 20 },
                borders: NO_CELL_BORDERS,
                children: [p('Calon Istri', { align: AlignmentType.CENTER, after: 20 })],
              }),
              new TableCell({
                width: { size: third, type: WidthType.DXA },
                verticalAlign: VerticalAlign.TOP,
                margins: { top: 0, bottom: 0, left: 30, right: 0 },
                borders: NO_CELL_BORDERS,
                children: [p('Wali Nikah', { align: AlignmentType.CENTER, after: 20 })],
              }),
            ],
          }),
          new TableRow({
            height: { value: 1040, rule: 'atLeast' },
            children: [
              new TableCell({
                width: { size: third, type: WidthType.DXA },
                verticalAlign: VerticalAlign.CENTER,
                margins: { top: 40, bottom: 40, left: 0, right: 30 },
                borders: NO_CELL_BORDERS,
                children: [materaiBoxTable(1280, 640)],
              }),
              new TableCell({
                width: { size: third, type: WidthType.DXA },
                margins: { top: 0, bottom: 0, left: 20, right: 20 },
                borders: NO_CELL_BORDERS,
                children: [p('', { after: 0, line: 120 })],
              }),
              new TableCell({
                width: { size: third, type: WidthType.DXA },
                margins: { top: 0, bottom: 0, left: 30, right: 0 },
                borders: NO_CELL_BORDERS,
                children: [p('', { after: 0, line: 120 })],
              }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({
                width: { size: third, type: WidthType.DXA },
                verticalAlign: VerticalAlign.TOP,
                margins: { top: 0, bottom: 0, left: 0, right: 30 },
                borders: NO_CELL_BORDERS,
                children: [
                  p(valOrDots(calonSuami.nama), {
                    align: AlignmentType.CENTER,
                    bold: true,
                    underline: true,
                  }),
                ],
              }),
              new TableCell({
                width: { size: third, type: WidthType.DXA },
                verticalAlign: VerticalAlign.TOP,
                margins: { top: 0, bottom: 0, left: 20, right: 20 },
                borders: NO_CELL_BORDERS,
                children: [
                  p(valOrDots(calonIstri.nama), {
                    align: AlignmentType.CENTER,
                    bold: true,
                    underline: true,
                  }),
                ],
              }),
              new TableCell({
                width: { size: third, type: WidthType.DXA },
                verticalAlign: VerticalAlign.TOP,
                margins: { top: 0, bottom: 0, left: 30, right: 0 },
                borders: NO_CELL_BORDERS,
                children: [
                  p(valOrDots(waliNikah.nama), {
                    align: AlignmentType.CENTER,
                    bold: true,
                    underline: true,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  };
}

function buildSuratKuasaSection(form: PendaftaranFormData, isFirst: boolean): ISectionOptions {
  const { suratKuasa, calonSuami, akadNikah, profilDesa } = form;
  const pemberiNama = suratKuasa.pemberiNama || calonSuami.nama;
  const pemberiNik = suratKuasa.pemberiNik || calonSuami.nik;
  const pemberiAlamat = suratKuasa.pemberiAlamat || calonSuami.alamat.alamatLengkap;

  return {
    properties: f4SectionProps(isFirst),
    children: [
      p('SURAT KUASA', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        size: 26,
        before: 100,
        after: 160,
      }),
      p('Yang bertanda tangan di bawah ini (Pihak Pertama / Pemberi Kuasa):', { after: 60 }),
      keyValueTable([
        ['1.', 'Nama', pemberiNama],
        ['2.', 'NIK', pemberiNik],
        ['3.', 'Alamat', pemberiAlamat],
      ]),
      p('Dengan ini memberi kuasa kepada (Pihak Kedua / Penerima Kuasa):', {
        before: 120,
        after: 60,
      }),
      keyValueTable([
        ['1.', 'Nama', suratKuasa.penerimaNama],
        ['2.', 'NIK', suratKuasa.penerimaNik],
        ['3.', 'Alamat', suratKuasa.penerimaAlamat],
      ]),
      p(
        [
          run('Untuk mewakili saya mengurus surat-surat persyaratan Nikah dan mendaftarkan nikah ke '),
          run('Kantor Urusan Agama Batealit Jepara', { bold: true }),
          run(' untuk rencana akad nikah pada tanggal '),
          run(formatTanggalIndonesia(akadNikah.tanggalAkad), { bold: true }),
          run('.'),
        ],
        { before: 140, after: 100, align: AlignmentType.JUSTIFIED, line: 290 },
      ),
      p(
        'Demikian Surat Kuasa ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan sebagaimana mestinya.',
        { after: 200, align: AlignmentType.JUSTIFIED, line: 290 },
      ),
      p(`Jepara, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`, {
        align: AlignmentType.RIGHT,
        after: 100,
      }),
      twoColSignatureTable(
        {
          headerLines: ['Pihak Kedua / Penerima Kuasa,'],
          signerName: valOrDots(suratKuasa.penerimaNama),
          gapBeforeTwips: 980,
        },
        {
          headerLines: ['Pihak Pertama / Pemberi Kuasa,'],
          hasMaterai: true,
          signerName: valOrDots(pemberiNama),
        },
      ),
    ],
  };
}

function buildPernyataanBedaDataSection(
  form: PendaftaranFormData,
  isFirst: boolean,
): ISectionOptions {
  const { pernyataanBedaData, calonSuami, profilDesa } = form;
  const nama = pernyataanBedaData.pembuatNama || calonSuami.nama;
  const nik = pernyataanBedaData.pembuatNik || calonSuami.nik;
  const ttl = pernyataanBedaData.pembuatTanggalLahir
    ? formatTtl(pernyataanBedaData.pembuatTempatLahir, pernyataanBedaData.pembuatTanggalLahir)
    : formatTtl(calonSuami.tempatLahir, calonSuami.tanggalLahir);
  const alamat = pernyataanBedaData.pembuatAlamat || calonSuami.alamat.alamatLengkap;

  const fieldOptions: ('Nama Catin' | 'Nama Ayah' | 'Tanggal Lahir')[] = [
    'Nama Catin',
    'Nama Ayah',
    'Tanggal Lahir',
  ];
  const docOptions: ('KTP' | 'Kartu Keluarga' | 'Akta Kelahiran' | 'Ijazah')[] = [
    'KTP',
    'Kartu Keluarga',
    'Akta Kelahiran',
    'Ijazah',
  ];

  const statementRuns: TextRun[] = [
    run('Dengan ini menyatakan bahwa terkait adanya perbedaan penulisan data, saya memilih '),
  ];
  fieldOptions.forEach((opt, idx) => {
    if (idx > 0) statementRuns.push(run(' / '));
    const selected = pernyataanBedaData.pilihanField === opt;
    statementRuns.push(run(opt, { bold: selected, strike: !selected }));
  });
  statementRuns.push(run(' * yaitu '));
  statementRuns.push(run(valOrDots(pernyataanBedaData.nilaiYangDipilih), { bold: true }));
  statementRuns.push(run(' sesuai yang terdapat pada '));
  docOptions.forEach((docOpt, idx) => {
    if (idx > 0) statementRuns.push(run(' / '));
    const selected = pernyataanBedaData.dokumenAcuan === docOpt;
    statementRuns.push(run(docOpt, { bold: selected, strike: !selected }));
  });
  statementRuns.push(
    run(' * untuk digunakan pada pencatatan dan penerbitan Buku Nikah di KUA Batealit.'),
  );

  return {
    properties: f4SectionProps(isFirst),
    children: [
      p('SURAT PERNYATAAN', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        size: 26,
        before: 120,
        after: 180,
      }),
      p('Yang bertanda tangan di bawah ini:', { after: 80 }),
      keyValueTable([
        ['1.', 'Nama', nama],
        ['2.', 'NIK', nik],
        ['3.', 'Tempat Tanggal Lahir', ttl],
        ['4.', 'Alamat', alamat],
      ]),
      p(statementRuns, {
        before: 140,
        after: 100,
        align: AlignmentType.JUSTIFIED,
        line: 300,
      }),
      p(
        'Demikian surat pernyataan ini saya buat dengan sebenarnya tanpa paksaan dari pihak manapun, dan apabila di kemudian hari terdapat kekeliruan saya siap bertanggung jawab.',
        { after: 220, align: AlignmentType.JUSTIFIED, line: 295 },
      ),
      twoColSignatureTable(
        {
          headerLines: [],
          signerName: '',
          signerBold: false,
          signerUnderline: false,
          gapBeforeTwips: 0,
        },
        {
          headerLines: [
            `Batealit, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`,
            'Yang Membuat Pernyataan,',
          ],
          hasMaterai: true,
          signerName: valOrDots(nama),
        },
      ),
      p('*Coret yang tidak perlu', {
        size: SIZE_10PT,
        italics: true,
        before: 280,
        after: 20,
      }),
      p('NB : PERNYATAAN HARUS BERMATERAI', {
        size: SIZE_10PT,
        bold: true,
      }),
    ],
  };
}

function buildSuratKeteranganWaliHakimSection(
  form: PendaftaranFormData,
  logoBytes: Uint8Array | null,
  isFirst: boolean,
): ISectionOptions {
  const { waliNikah, calonSuami, calonIstri, orangTuaIstri, profilDesa } = form;
  const kopElements = buildJeparaKopElements(profilDesa, logoBytes);
  const sebab =
    waliNikah.sebabWaliHakim?.trim() ||
    'tidak mempunyai wali nasab yang memenuhi syarat sebagai wali nikah';
  const keteranganTambahan = waliNikah.keteranganWaliHakim?.trim();

  return {
    properties: f4SectionProps(isFirst),
    children: [
      ...kopElements,
      p('SURAT KETERANGAN WALI HAKIM', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        after: 15,
      }),
      p(`Nomor : ${valOrDots(waliNikah.nomorSuratWaliHakim || profilDesa.nomorSuratWali)}`, {
        align: AlignmentType.CENTER,
        after: 100,
      }),
      p(
        `Yang bertanda tangan di bawah ini Petinggi / Kepala Desa ${profilDesa.namaDesa}, Kecamatan ${profilDesa.kecamatan}, Kabupaten ${profilDesa.kabupaten}, menerangkan dengan sebenarnya bahwa:`,
        { after: 60, align: AlignmentType.JUSTIFIED, line: 275 },
      ),
      keyValueTable([
        ['1.', 'Nama lengkap', calonIstri.nama],
        ['2.', 'Binti', calonIstri.binBinti || orangTuaIstri.ayah.nama],
        ['3.', 'NIK', calonIstri.nik],
        ['4.', 'Tempat dan tanggal lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
        ['5.', 'Kewarganegaraan', calonIstri.kewarganegaraan],
        ['6.', 'Agama', calonIstri.agama],
        ['7.', 'Pekerjaan', calonIstri.pekerjaan],
        ['8.', 'Alamat', calonIstri.alamat.alamatLengkap],
      ]),
      p(
        [
          run('Adalah benar warga kami yang bermaksud melangsungkan pernikahan dengan seorang laki-laki bernama '),
          run(valOrDots(calonSuami.nama), { bold: true }),
          run(' bin '),
          run(valOrDots(calonSuami.binBinti), { bold: true }),
          run(` (NIK: ${valOrDots(calonSuami.nik)}), alamat ${valOrDots(calonSuami.alamat.alamatLengkap)}.`),
        ],
        { before: 80, after: 60, align: AlignmentType.JUSTIFIED, line: 275 },
      ),
      p(
        [
          run('Berdasarkan keterangan pihak keluarga dan penelitian data kependudukan desa, wali nikah bagi calon mempelai wanita tersebut adalah '),
          run('Wali Hakim (Kepala KUA Batealit)', { bold: true }),
          run(' dikarenakan '),
          run(sebab, { bold: true }),
          run(
            `${keteranganTambahan ? ` (${keteranganTambahan})` : ''}, sesuai ketentuan Peraturan Menteri Agama tentang Pencatatan Pernikahan.`,
          ),
        ],
        { after: 60, align: AlignmentType.JUSTIFIED, line: 275 },
      ),
      p(
        'Demikian Surat Keterangan Wali Hakim ini dibuat dengan sebenar-benarnya agar dapat dipergunakan sebagai kelengkapan administrasi nikah di KUA Batealit.',
        { after: 140, align: AlignmentType.JUSTIFIED, line: 275 },
      ),
      twoColSignatureTable(
        {
          headerLines: [],
          signerName: '',
          signerBold: false,
          signerUnderline: false,
          gapBeforeTwips: 0,
        },
        {
          headerLines: [
            `${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`,
            `Petinggi / Kepala Desa ${profilDesa.namaDesa}`,
          ],
          signerName: valOrDots(profilDesa.namaPetinggi),
          gapBeforeTwips: 820,
        },
      ),
    ],
  };
}

function buildSuratPermohonanWaliHakimSection(
  form: PendaftaranFormData,
  kuaProfile: KuaProfile | undefined,
  isFirst: boolean,
): ISectionOptions {
  const { waliNikah, calonSuami, calonIstri, orangTuaIstri, akadNikah, profilDesa } = form;
  const sebab =
    waliNikah.sebabWaliHakim?.trim() ||
    'tidak terdapat wali nasab yang memenuhi syarat sebagai wali nikah';
  const keteranganTambahan = waliNikah.keteranganWaliHakim?.trim();
  const namaKepalaKua = kuaProfile?.namaKepalaKua?.trim();

  const colPerihal = 1280; // 64pt
  const colColon = 240; // 12pt
  const colRest = F4_CONTENT_WIDTH - colPerihal - colColon;

  return {
    properties: f4SectionProps(isFirst),
    children: [
      p('SURAT PERMOHONAN MENJADI WALI HAKIM', {
        align: AlignmentType.CENTER,
        bold: true,
        underline: true,
        size: 25,
        before: 30,
        after: 100,
      }),
      p(`${profilDesa.namaDesa}, ${formatTanggalIndonesia(profilDesa.tanggalSurat)}`, {
        align: AlignmentType.RIGHT,
        after: 60,
      }),
      new Table({
        width: { size: F4_CONTENT_WIDTH, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: [colPerihal, colColon, colRest],
        borders: NO_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: colPerihal, type: WidthType.DXA },
                margins: CELL_MARGIN_TIGHT,
                borders: NO_CELL_BORDERS,
                children: [p('Perihal', { after: 0 })],
              }),
              new TableCell({
                width: { size: colColon, type: WidthType.DXA },
                margins: CELL_MARGIN_TIGHT,
                borders: NO_CELL_BORDERS,
                children: [p(':', { after: 0 })],
              }),
              new TableCell({
                width: { size: colRest, type: WidthType.DXA },
                margins: { ...CELL_MARGIN_TIGHT, right: 0 },
                borders: NO_CELL_BORDERS,
                children: [p('Permohonan Menjadi Wali Hakim', { bold: true, after: 0 })],
              }),
            ],
          }),
        ],
      }),
      p('Kepada Yth.', { before: 60, after: 0 }),
      p(`Kepala KUA Batealit${namaKepalaKua ? ` (${namaKepalaKua})` : ''}`, {
        bold: true,
        after: 0,
      }),
      p('di Batealit, Jepara', { after: 80 }),
      p("Assalamu'alaikum Wr. Wb.", { italics: true, after: 50 }),
      p('Dengan hormat, saya yang bertanda tangan di bawah ini (Calon Mempelai Wanita):', {
        align: AlignmentType.JUSTIFIED,
        after: 40,
      }),
      keyValueTable(
        [
          ['1.', 'Nama lengkap', calonIstri.nama],
          ['2.', 'Binti', calonIstri.binBinti || orangTuaIstri.ayah.nama],
          ['3.', 'NIK', calonIstri.nik],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
          ['5.', 'Kewarganegaraan', calonIstri.kewarganegaraan],
          ['6.', 'Agama', calonIstri.agama],
          ['7.', 'Pekerjaan', calonIstri.pekerjaan],
          ['8.', 'Alamat', calonIstri.alamat.alamatLengkap],
        ],
        { line: 250 },
      ),
      p(
        [
          run('Dengan ini memohon dengan hormat kepada Bapak Kepala KUA Batealit agar berkenan bertindak menjadi '),
          run('Wali Hakim', { bold: true }),
          run(' dalam akad nikah saya dengan calon mempelai pria:'),
        ],
        { before: 70, after: 40, align: AlignmentType.JUSTIFIED, line: 265 },
      ),
      keyValueTable(
        [
          ['1.', 'Nama lengkap', calonSuami.nama],
          ['2.', 'Bin', calonSuami.binBinti],
          ['3.', 'NIK', calonSuami.nik],
          ['4.', 'Alamat', calonSuami.alamat.alamatLengkap],
        ],
        { line: 250 },
      ),
      p(
        [
          run('Akad nikah direncanakan pada hari '),
          run(
            `${formatHariTanggalIndonesia(akadNikah.tanggalAkad)} pukul ${akadNikah.jamAkad} WIB`,
            { bold: true },
          ),
          run(` bertempat di ${valOrDots(akadNikah.alamatAkad)}. Permohonan ini saya ajukan karena `),
          run(sebab, { bold: true }),
          run(`${keteranganTambahan ? ` (${keteranganTambahan})` : ''}.`),
        ],
        { before: 70, after: 60, align: AlignmentType.JUSTIFIED, line: 265 },
      ),
      p(
        'Demikian surat permohonan ini saya buat dengan sebenar-benarnya. Atas perkenan Bapak Kepala KUA Batealit, saya haturkan terima kasih.',
        { after: 50, align: AlignmentType.JUSTIFIED, line: 265 },
      ),
      p("Wassalamu'alaikum Wr. Wb.", { italics: true, after: 90 }),
      twoColSignatureTable(
        {
          headerLines: [
            'Mengetahui,',
            `Petinggi / Kepala Desa ${profilDesa.namaDesa}`,
          ],
          signerName: valOrDots(profilDesa.namaPetinggi),
          gapBeforeTwips: 960,
        },
        {
          headerLines: ['Hormat saya / Pemohon,'],
          hasMaterai: true,
          signerName: valOrDots(calonIstri.nama),
        },
      ),
    ],
  };
}

export function buildWordDocument(
  form: PendaftaranFormData,
  selectedKeys: DocTemplateKey[],
  kuaProfile?: KuaProfile,
  rekomendasi?: RekomendasiNikahMeta,
  jeparaLogoBytes: Uint8Array | null = null,
): Document {
  const sections: ISectionOptions[] = [];

  selectedKeys.forEach((key, idx) => {
    const isFirst = idx === 0;
    switch (key) {
      case 'n1_suami':
        sections.push(
          buildModelN1Section(
            form,
            form.calonSuami,
            form.orangTuaSuami,
            form.profilDesa.nomorSuratN1Suami,
            isFirst,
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
            isFirst,
          ),
        );
        break;
      case 'n2':
        sections.push(buildModelN2Section(form, kuaProfile, rekomendasi, isFirst));
        break;
      case 'n4':
        sections.push(buildModelN4Section(form, isFirst));
        break;
      case 'n5':
        sections.push(buildModelN5Section(form, isFirst));
        break;
      case 'pernyataan_status':
        sections.push(buildSuratPernyataanStatusSection(form, rekomendasi, isFirst));
        break;
      case 'keterangan_wali':
        sections.push(buildSuratKeteranganWaliSection(form, jeparaLogoBytes, isFirst));
        break;
      case 'sptjm':
        sections.push(buildSptjmSection(form, isFirst));
        break;
      case 'surat_kuasa':
        sections.push(buildSuratKuasaSection(form, isFirst));
        break;
      case 'beda_data':
        sections.push(buildPernyataanBedaDataSection(form, isFirst));
        break;
      case 'keterangan_wali_hakim':
        sections.push(buildSuratKeteranganWaliHakimSection(form, jeparaLogoBytes, isFirst));
        break;
      case 'permohonan_wali_hakim':
        sections.push(buildSuratPermohonanWaliHakimSection(form, kuaProfile, isFirst));
        break;
    }
  });

  const isRekomendasi = rekomendasi?.mode === 'rekomendasi_nikah';
  return new Document({
    creator: 'KUA Batealit',
    title: `${isRekomendasi ? 'Berkas Rekomendasi Nikah' : 'Berkas Nikah'} ${form.calonSuami.nama || 'Catin'} & ${form.calonIstri.nama || 'Catin'}`,
    sections,
  });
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

  const doc = buildWordDocument(form, selectedKeys, kuaProfile, rekomendasi, jeparaLogoBytes);
  const blob = await Packer.toBlob(doc);
  const safeName = `${form.calonSuami.nama || 'Suami'}_${form.calonIstri.nama || 'Istri'}`
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  const isRekomendasi = rekomendasi?.mode === 'rekomendasi_nikah';
  const prefix = isRekomendasi
    ? 'Berkas_Rekomendasi_Nikah_KUA_Batealit'
    : 'Berkas_Nikah_KUA_Batealit';
  const filename = `${prefix}_${safeName}.docx`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
  }, 1500);
}
