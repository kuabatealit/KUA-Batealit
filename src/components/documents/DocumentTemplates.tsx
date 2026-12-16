import React from 'react';
import type {
  CatinData,
  DocTemplateKey,
  KuaProfile,
  OrangTuaPair,
  PendaftaranFormData,
  ProfilDesaSurat,
  RekomendasiNikahMeta,
} from '../../types/kua';
import {
  formatHariTanggalIndonesia,
  formatTanggalIndonesia,
  formatTtl,
} from '../../utils/formatters';
import { calculateUsiaPadaTanggal } from '../../utils/calculators';

export const JEPARA_EMBLEM_SRC =
  '/assets/aistudio/GKL10_Logo_Kabupaten_Jepara_-_Koleksilogo.com_44836cd8.png';

function val(input: string | undefined): string {
  return input && input.trim()
    ? input.trim()
    : '....................................................';
}

function statusPerkawinanText(catin: CatinData): string {
  if (catin.jenisKelamin === 'Laki-laki') {
    if (catin.statusPerkawinan === 'Beristri') {
      return `Beristri ke ${catin.istriKe || '....'}`;
    }
    return catin.statusPerkawinan || 'Jejaka';
  }
  return catin.statusPerkawinan || 'Perawan';
}

function FieldRows({ rows }: { rows: [string, string, string][] }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '4pt' }}>
      <tbody>
        {rows.map(([no, label, value], idx) => (
          <tr key={`${label}-${idx}`}>
            <td style={{ width: '20pt', padding: '1pt 0' }}>{no}</td>
            <td style={{ width: '168pt', padding: '1pt 4pt 1pt 0' }}>{label}</td>
            <td style={{ width: '12pt', padding: '1pt 0' }}>:</td>
            <td style={{ padding: '1pt 0', wordBreak: 'break-word' }}>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ModelN1View({
  form,
  catin,
  ortu,
  nomorSurat,
}: {
  form: PendaftaranFormData;
  catin: CatinData;
  ortu: OrangTuaPair;
  nomorSurat: string;
}) {
  const { profilDesa } = form;
  const namaAlias = catin.alias ? `${catin.nama} / ${catin.alias}` : catin.nama;
  const ayahAlias = ortu.ayah.alias ? `${ortu.ayah.nama} / ${ortu.ayah.alias}` : ortu.ayah.nama;
  const ibuAlias = ortu.ibu.alias ? `${ortu.ibu.nama} / ${ortu.ibu.alias}` : ortu.ibu.nama;

  return (
    <div className="f4-paper f4-print-page">
      <div className="header-meta" style={{ fontSize: '9.5pt', lineHeight: 1.25, textAlign: 'right' }}>
        <div>Lampiran V</div>
        <div>Keputusan Direktur Jenderal Bimbingan Masyarakat Islam</div>
        <div>Nomor 473 Tahun 2020</div>
        <div style={{ fontWeight: 700, fontSize: '11pt', marginTop: '2pt' }}>Model N1</div>
      </div>

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          marginTop: '6pt',
          marginBottom: '6pt',
        }}
      >
        <tbody>
          <tr>
            <td style={{ width: '198pt', whiteSpace: 'nowrap', paddingRight: '4pt' }}>
              KANTOR DESA/KELURAHAN
            </td>
            <td style={{ width: '12pt' }}>:</td>
            <td style={{ fontWeight: 700, textTransform: 'uppercase' }}>{profilDesa.namaDesa}</td>
          </tr>
          <tr>
            <td style={{ whiteSpace: 'nowrap', paddingRight: '4pt' }}>KECAMATAN</td>
            <td>:</td>
            <td style={{ fontWeight: 700, textTransform: 'uppercase' }}>{profilDesa.kecamatan}</td>
          </tr>
          <tr>
            <td style={{ whiteSpace: 'nowrap', paddingRight: '4pt' }}>KABUPATEN/KOTA</td>
            <td>:</td>
            <td style={{ fontWeight: 700, textTransform: 'uppercase' }}>{profilDesa.kabupaten}</td>
          </tr>
        </tbody>
      </table>

      <div style={{ textAlign: 'center', marginTop: '8pt', marginBottom: '8pt' }}>
        <div style={{ fontWeight: 700, textDecoration: 'underline', letterSpacing: '0.5pt' }}>
          PENGANTAR NIKAH
        </div>
        <div>Nomor : {val(nomorSurat)}</div>
      </div>

      <p style={{ margin: '0 0 4pt 0' }}>
        Yang bertanda tangan di bawah ini menjelaskan dengan sesungguhnya bahwa:
      </p>

      <FieldRows
        rows={[
          ['1.', 'Nama', val(namaAlias)],
          ['2.', 'NIK', val(catin.nik)],
          ['3.', 'Jenis Kelamin', catin.jenisKelamin],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(catin.tempatLahir, catin.tanggalLahir)],
          ['5.', 'Kewarganegaraan', val(catin.kewarganegaraan)],
          ['6.', 'Agama', val(catin.agama)],
          ['7.', 'Pekerjaan', val(catin.pekerjaan)],
          ['8.', 'Alamat', val(catin.alamat.alamatLengkap)],
          ['9.', 'Status perkawinan', statusPerkawinanText(catin)],
        ]}
      />

      <p style={{ margin: '6pt 0 3pt 0' }}>Adalah benar anak dari perkawinan seorang pria:</p>
      <FieldRows
        rows={[
          ['', 'Nama lengkap dan alias', val(ayahAlias)],
          ['', 'NIK', val(ortu.ayah.nik)],
          ['', 'Tempat dan tanggal lahir', formatTtl(ortu.ayah.tempatLahir, ortu.ayah.tanggalLahir)],
          ['', 'Kewarganegaraan', val(ortu.ayah.kewarganegaraan)],
          ['', 'Agama', val(ortu.ayah.agama)],
          ['', 'Pekerjaan', val(ortu.ayah.pekerjaan)],
          ['', 'Alamat', val(ortu.ayah.alamat.alamatLengkap)],
        ]}
      />

      <p style={{ margin: '5pt 0 3pt 0' }}>dengan seorang wanita:</p>
      <FieldRows
        rows={[
          ['', 'Nama lengkap dan alias', val(ibuAlias)],
          ['', 'NIK', val(ortu.ibu.nik)],
          ['', 'Tempat dan tanggal lahir', formatTtl(ortu.ibu.tempatLahir, ortu.ibu.tanggalLahir)],
          ['', 'Kewarganegaraan', val(ortu.ibu.kewarganegaraan)],
          ['', 'Agama', val(ortu.ibu.agama)],
          ['', 'Pekerjaan', val(ortu.ibu.pekerjaan)],
          ['', 'Alamat', val(ortu.ibu.alamat.alamatLengkap)],
        ]}
      />

      <p style={{ margin: '8pt 0 12pt 0', textAlign: 'justify' }}>
        Demikian, surat pengantar ini dibuat dengan mengingat sumpah jabatan dan untuk
        dipergunakan sebagaimana mestinya.
      </p>

      <table style={{ width: '100%', marginTop: '6pt' }}>
        <tbody>
          <tr>
            <td style={{ width: '50%' }} />
            <td style={{ width: '50%', textAlign: 'center' }}>
              <div>
                {profilDesa.namaDesa}, {formatTanggalIndonesia(profilDesa.tanggalSurat)}
              </div>
              <div>Petinggi {profilDesa.namaDesa}</div>
              <div style={{ height: '58pt' }} />
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(profilDesa.namaPetinggi)}
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div className="footnote" style={{ fontSize: '9.5pt', fontStyle: 'italic', marginTop: '8pt' }}>
        *) Nama lengkap
      </div>
    </div>
  );
}

function ModelN2View({
  form,
  kuaProfile,
  rekomendasi,
}: {
  form: PendaftaranFormData;
  kuaProfile?: KuaProfile;
  rekomendasi?: RekomendasiNikahMeta;
}) {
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

  return (
    <div className="f4-paper f4-print-page">
      <div className="header-meta" style={{ fontSize: '9.5pt', lineHeight: 1.25, textAlign: 'right' }}>
        <div>Lampiran VI</div>
        <div>Keputusan Direktur Jenderal Bimbingan Masyarakat Islam</div>
        <div>Nomor 473 Tahun 2020</div>
        <div style={{ fontWeight: 700, fontSize: '11pt', marginTop: '2pt' }}>Model N2</div>
      </div>

      <div style={{ textAlign: 'center', margin: '10pt 0 14pt 0' }}>
        <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
          FORMULIR PERMOHONAN KEHENDAK NIKAH
        </div>
      </div>

      <table style={{ width: '100%', marginBottom: '12pt' }}>
        <tbody>
          <tr>
            <td style={{ width: '58%' }}>Perihal : Permohonan Kehendak Nikah</td>
            <td style={{ width: '42%', textAlign: 'right' }}>
              {profilDesa.namaDesa}, {formatTanggalIndonesia(profilDesa.tanggalSurat)}
            </td>
          </tr>
        </tbody>
      </table>

      <div style={{ marginBottom: '12pt' }}>
        <div>Kepada Yth.</div>
        {isRekomendasi ? (
          <>
            <div>
              Kepala KUA / PPN LN{' '}
              {tujuanKuaManual || '........................................................'}
            </div>
            <div>
              di {tempatKuaManual || '........................................................'}
            </div>
          </>
        ) : (
          <>
            <div>Kepala KUA Batealit / PPN LN</div>
            <div>di Batealit, Jepara</div>
          </>
        )}
      </div>

      <p style={{ margin: '0 0 8pt 0', textAlign: 'justify' }}>
        Dengan hormat, kami mengajukan permohonan kehendak nikah untuk atas nama:
      </p>

      <FieldRows
        rows={[
          ['', 'Calon suami', val(calonSuami.nama)],
          ['', 'Calon istri', val(calonIstri.nama)],
          [
            '',
            'Hari/Tanggal/Jam',
            `${formatHariTanggalIndonesia(akadNikah.tanggalAkad)} / Pukul ${akadNikah.jamAkad} WIB`,
          ],
          ['', 'Tempat akad nikah', val(akadNikah.alamatAkad)],
          [
            '',
            'Mas Kawin',
            `${val(akadNikah.masKawin)} (${akadNikah.pembayaranMasKawin})`,
          ],
        ]}
      />

      <p style={{ margin: '12pt 0 6pt 0' }}>
        Bersama ini kami sampaikan surat-surat yang diperlukan untuk diperiksa sebagai berikut:
      </p>

      <ol style={{ margin: '0 0 14pt 20pt', padding: 0, lineHeight: 1.55, listStyleType: 'decimal' }}>
        <li>Surat Pengantar nikah dari Desa/Kelurahan</li>
        <li>Persetujuan Calon Mempelai</li>
        <li>Fotokopi KTP</li>
        <li>Fotokopi Akta Kelahiran</li>
        <li>Fotokopi Kartu Keluarga</li>
        <li>Pasfoto 2x3 = 3 lembar berlatar belakang biru</li>
        <li>{akadNikah.lampiranTambahan7 || '..................................................................................'}</li>
        <li>{akadNikah.lampiranTambahan8 || '..................................................................................'}</li>
      </ol>

      <p style={{ margin: '0 0 22pt 0', textAlign: 'justify' }}>
        Demikian permohonan ini kami sampaikan, kiranya dapat diperiksa, dihadiri dan dicatat
        sesuai dengan ketentuan peraturan perundang-undangan.
      </p>

      <table style={{ width: '100%' }}>
        <tbody>
          <tr>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div>Diterima tanggal : .............................</div>
              <div>Yang menerima,</div>
              <div>
                {isRekomendasi
                  ? `Kepala KUA / PPN LN ${tujuanKuaManual || '........................'}`
                  : 'Kepala KUA / PPN LN'}
              </div>
            </td>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div>Wassalam,</div>
              <div>Pemohon</div>
            </td>
          </tr>
          <tr>
            <td colSpan={2} style={{ height: '52pt', padding: 0 }} />
          </tr>
          <tr>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              {namaKepalaKua ? (
                <>
                  <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                    {namaKepalaKua}
                  </div>
                  {nipKepalaKua && (
                    <div style={{ fontSize: '10.5pt', marginTop: '1pt' }}>
                      NIP. {nipKepalaKua}
                    </div>
                  )}
                </>
              ) : (
                <div>( ................................................. )</div>
              )}
            </td>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(pemohonNama)}
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '24pt' }}>
        <tbody>
          <tr>
            <td style={{ width: '185pt', whiteSpace: 'nowrap', padding: '2pt 4pt 2pt 0' }}>
              NO HP CATIN LAKI-LAKI
            </td>
            <td style={{ width: '12pt', padding: '2pt 0' }}>:</td>
            <td style={{ padding: '2pt 0' }}>
              {calonSuami.noHp?.trim() || '....................................................'}
            </td>
          </tr>
          <tr>
            <td style={{ whiteSpace: 'nowrap', padding: '2pt 4pt 2pt 0' }}>
              NO HP CATIN PEREMPUAN
            </td>
            <td style={{ padding: '2pt 0' }}>:</td>
            <td style={{ padding: '2pt 0' }}>
              {calonIstri.noHp?.trim() || '....................................................'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function ModelN4View({ form }: { form: PendaftaranFormData }) {
  const { calonSuami, calonIstri, orangTuaSuami, orangTuaIstri, profilDesa } = form;
  return (
    <div className="f4-paper f4-print-page">
      <div className="header-meta" style={{ fontSize: '9.5pt', lineHeight: 1.25, textAlign: 'right' }}>
        <div>Lampiran VIII</div>
        <div>Keputusan Direktur Jenderal Bimbingan Masyarakat Islam</div>
        <div>Nomor 473 Tahun 2020</div>
        <div style={{ fontWeight: 700, fontSize: '11pt', marginTop: '2pt' }}>Model N4</div>
      </div>

      <div style={{ textAlign: 'center', margin: '8pt 0 12pt 0' }}>
        <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
          PERSETUJUAN CALON PENGANTIN
        </div>
      </div>

      <p style={{ margin: '0 0 6pt 0' }}>Yang bertanda tangan di bawah ini:</p>

      <div style={{ fontWeight: 700, marginBottom: '3pt' }}>A. Calon Suami</div>
      <FieldRows
        rows={[
          [
            '1.',
            'Nama lengkap dan alias',
            val(calonSuami.alias ? `${calonSuami.nama} / ${calonSuami.alias}` : calonSuami.nama),
          ],
          ['2.', 'Bin', val(calonSuami.binBinti || orangTuaSuami.ayah.nama)],
          ['3.', 'NIK', val(calonSuami.nik)],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(calonSuami.tempatLahir, calonSuami.tanggalLahir)],
          ['5.', 'Kewarganegaraan', val(calonSuami.kewarganegaraan)],
          ['6.', 'Agama', val(calonSuami.agama)],
          ['7.', 'Pekerjaan', val(calonSuami.pekerjaan)],
          ['8.', 'Alamat', val(calonSuami.alamat.alamatLengkap)],
        ]}
      />

      <div style={{ fontWeight: 700, marginTop: '8pt', marginBottom: '3pt' }}>B. Calon Istri</div>
      <FieldRows
        rows={[
          [
            '1.',
            'Nama lengkap dan alias',
            val(calonIstri.alias ? `${calonIstri.nama} / ${calonIstri.alias}` : calonIstri.nama),
          ],
          ['2.', 'Binti', val(calonIstri.binBinti || orangTuaIstri.ayah.nama)],
          ['3.', 'NIK', val(calonIstri.nik)],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
          ['5.', 'Kewarganegaraan', val(calonIstri.kewarganegaraan)],
          ['6.', 'Agama', val(calonIstri.agama)],
          ['7.', 'Pekerjaan', val(calonIstri.pekerjaan)],
          ['8.', 'Alamat', val(calonIstri.alamat.alamatLengkap)],
        ]}
      />

      <p style={{ margin: '10pt 0 6pt 0', textAlign: 'justify' }}>
        Menyatakan dengan sesungguhnya bahwa atas dasar suka rela, dengan kesadaran sendiri,
        tanpa ada paksaan dari siapapun juga, setuju untuk melangsungkan pernikahan.
      </p>
      <p style={{ margin: '0 0 14pt 0' }}>
        Demikian surat persetujuan ini dibuat untuk digunakan seperlunya.
      </p>

      <div style={{ textAlign: 'center', marginBottom: '10pt' }}>
        {profilDesa.namaDesa}, {formatTanggalIndonesia(profilDesa.tanggalSurat)}
      </div>

      <table style={{ width: '100%' }}>
        <tbody>
          <tr>
            <td style={{ width: '50%', textAlign: 'center' }}>
              <div>Calon Suami</div>
              <div style={{ height: '56pt' }} />
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(calonSuami.nama)}
              </div>
            </td>
            <td style={{ width: '50%', textAlign: 'center' }}>
              <div>Calon Istri</div>
              <div style={{ height: '56pt' }} />
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(calonIstri.nama)}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function ModelN5View({ form }: { form: PendaftaranFormData }) {
  const { calonSuami, calonIstri, orangTuaIstri, orangTuaSuami, akadNikah, profilDesa } = form;
  const usiaIstri = calculateUsiaPadaTanggal(calonIstri.tanggalLahir, akadNikah.tanggalAkad);
  const untukIstri = !usiaIstri.valid || usiaIstri.years < 21;
  const anak = untukIstri ? calonIstri : calonSuami;
  const pasangan = untukIstri ? calonSuami : calonIstri;
  const ortu = untukIstri ? orangTuaIstri : orangTuaSuami;
  const pasanganOrtu = untukIstri ? orangTuaSuami : orangTuaIstri;

  return (
    <div className="f4-paper f4-print-page" style={{ lineHeight: 1.24, fontSize: '11.5pt' }}>
      <div className="header-meta" style={{ fontSize: '9pt', lineHeight: 1.2, textAlign: 'right' }}>
        <div>Lampiran IX — Keputusan Dirjen Bimas Islam Nomor 473 Tahun 2020</div>
        <div style={{ fontWeight: 700, fontSize: '10.5pt' }}>Model N5</div>
      </div>

      <div style={{ textAlign: 'center', margin: '4pt 0 8pt 0' }}>
        <div style={{ fontWeight: 700, textDecoration: 'underline' }}>SURAT IZIN ORANG TUA</div>
      </div>

      <p style={{ margin: '0 0 3pt 0' }}>Yang bertanda tangan di bawah ini:</p>
      <div style={{ fontWeight: 700 }}>A. Ayah</div>
      <FieldRows
        rows={[
          ['1.', 'Nama lengkap dan alias', val(ortu.ayah.nama)],
          ['2.', 'Bin', val(ortu.ayah.binBinti)],
          ['3.', 'NIK', val(ortu.ayah.nik)],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(ortu.ayah.tempatLahir, ortu.ayah.tanggalLahir)],
          ['5.', 'Kewarganegaraan / Agama', `${val(ortu.ayah.kewarganegaraan)} / ${val(ortu.ayah.agama)}`],
          ['6.', 'Pekerjaan', val(ortu.ayah.pekerjaan)],
          ['7.', 'Alamat', val(ortu.ayah.alamat.alamatLengkap)],
        ]}
      />

      <div style={{ fontWeight: 700, marginTop: '4pt' }}>B. Ibu</div>
      <FieldRows
        rows={[
          ['1.', 'Nama lengkap dan alias', val(ortu.ibu.nama)],
          ['2.', 'Binti', val(ortu.ibu.binBinti)],
          ['3.', 'NIK', val(ortu.ibu.nik)],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(ortu.ibu.tempatLahir, ortu.ibu.tanggalLahir)],
          ['5.', 'Kewarganegaraan / Agama', `${val(ortu.ibu.kewarganegaraan)} / ${val(ortu.ibu.agama)}`],
          ['6.', 'Pekerjaan', val(ortu.ibu.pekerjaan)],
          ['7.', 'Alamat', val(ortu.ibu.alamat.alamatLengkap)],
        ]}
      />

      <p style={{ margin: '4pt 0 2pt 0' }}>Adalah ayah dan ibu kandung/wali/pengampu dari:</p>
      <FieldRows
        rows={[
          ['1.', 'Nama lengkap dan alias', val(anak.nama)],
          ['2.', 'Bin/Binti*)', val(anak.binBinti || ortu.ayah.nama)],
          ['3.', 'NIK', val(anak.nik)],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(anak.tempatLahir, anak.tanggalLahir)],
          ['5.', 'Kewarganegaraan / Agama', `${val(anak.kewarganegaraan)} / ${val(anak.agama)}`],
          ['6.', 'Pekerjaan', val(anak.pekerjaan)],
          ['7.', 'Alamat', val(anak.alamat.alamatLengkap)],
        ]}
      />

      <p style={{ margin: '4pt 0 2pt 0' }}>Memberikan izin kepada anak kami untuk melakukan pernikahan dengan:</p>
      <FieldRows
        rows={[
          ['1.', 'Nama lengkap dan alias', val(pasangan.nama)],
          ['2.', 'Bin/Binti*)', val(pasangan.binBinti || pasanganOrtu.ayah.nama)],
          ['3.', 'NIK', val(pasangan.nik)],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(pasangan.tempatLahir, pasangan.tanggalLahir)],
          ['5.', 'Kewarganegaraan / Agama', `${val(pasangan.kewarganegaraan)} / ${val(pasangan.agama)}`],
          ['6.', 'Pekerjaan', val(pasangan.pekerjaan)],
          ['7.', 'Alamat', val(pasangan.alamat.alamatLengkap)],
        ]}
      />

      <div style={{ textAlign: 'center', margin: '6pt 0' }}>
        {profilDesa.namaDesa}, {formatTanggalIndonesia(profilDesa.tanggalSurat)}
      </div>

      <table style={{ width: '100%' }}>
        <tbody>
          <tr>
            <td style={{ width: '50%', textAlign: 'center' }}>
              <div>Ayah/wali/pengampu</div>
              <div style={{ height: '42pt' }} />
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(ortu.ayah.nama)}
              </div>
            </td>
            <td style={{ width: '50%', textAlign: 'center' }}>
              <div>Ibu/wali/pengampu</div>
              <div style={{ height: '42pt' }} />
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(ortu.ibu.nama)}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function SuratPernyataanStatusView({
  form,
  rekomendasi,
}: {
  form: PendaftaranFormData;
  rekomendasi?: RekomendasiNikahMeta;
}) {
  const { calonSuami, calonIstri, orangTuaSuami, orangTuaIstri, akadNikah, profilDesa } = form;
  const isIstri = rekomendasi?.pemohonSide === 'istri';
  const catin = isIstri ? calonIstri : calonSuami;
  const ortu = isIstri ? orangTuaIstri : orangTuaSuami;
  const usia = calculateUsiaPadaTanggal(catin.tanggalLahir, akadNikah.tanggalAkad);
  const usiaTahun = usia.valid ? `${usia.years} TAHUN` : '...... TAHUN';
  const defaultStatus = isIstri ? 'Perawan' : 'Jejaka';

  return (
    <div className="f4-paper f4-print-page">
      <div style={{ textAlign: 'center', margin: '10pt 0 16pt 0' }}>
        <div style={{ fontWeight: 700, textDecoration: 'underline', fontSize: '13pt' }}>
          SURAT PERNYATAAN STATUS
        </div>
      </div>

      <p style={{ margin: '0 0 8pt 0' }}>Yang bertanda tangan di bawah ini:</p>

      <FieldRows
        rows={[
          ['1.', 'Nama', val(catin.nama)],
          [
            '2.',
            'Tempat/Tgl. Lahir / Umur',
            `${formatTtl(catin.tempatLahir, catin.tanggalLahir)} / ${usiaTahun}`,
          ],
          ['3.', 'Jenis Kelamin', catin.jenisKelamin],
          ['4.', 'Alamat', val(catin.alamat.alamatLengkap)],
          ['5.', 'Agama', val(catin.agama)],
          ['6.', 'Warga Negara', val(catin.kewarganegaraan)],
          ['7.', 'Pekerjaan', val(catin.pekerjaan)],
          ['8.', 'Nama Orang Tua : 1. Bapak', val(ortu.ayah.nama)],
          ['', 'Nama Orang Tua : 2. Ibu', val(ortu.ibu.nama)],
        ]}
      />

      <p style={{ margin: '14pt 0 10pt 0', textAlign: 'justify', lineHeight: 1.55 }}>
        Dengan ini menyatakan dengan sesungguhnya bahwa saya tidak dalam ikatan perkawinan /
        belum pernah menikah secara adat, hukum agama, maupun hukum negara, dan benar-benar
        masih berstatus <strong>{catin.statusPerkawinan || defaultStatus}</strong>.
      </p>

      <p style={{ margin: '0 0 22pt 0', textAlign: 'justify', lineHeight: 1.55 }}>
        Demikian surat pernyataan ini saya buat dengan sebenar-benarnya dan apabila di kemudian
        hari pernyataan ini tidak benar, saya bersedia menerima sanksi sesuai hukum yang berlaku.
      </p>

      <table style={{ width: '100%' }}>
        <tbody>
          <tr>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div>&nbsp;</div>
              <div>Mengetahui:</div>
              <div>Petinggi / Kepala Desa / Lurah {profilDesa.namaDesa}</div>
            </td>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div>
                {profilDesa.namaDesa}, {formatTanggalIndonesia(profilDesa.tanggalSurat)}
              </div>
              <div>Yang menyatakan,</div>
            </td>
          </tr>
          <tr>
            <td style={{ width: '50%', height: '62pt', padding: 0 }} />
            <td
              style={{
                width: '50%',
                height: '62pt',
                textAlign: 'center',
                verticalAlign: 'middle',
                padding: '6pt 0',
              }}
            >
              <div
                className="materai-box"
                style={{
                  border: '0.75pt solid #000',
                  width: '68pt',
                  height: '36pt',
                  margin: '0 auto',
                  display: 'inline-flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '8.5pt',
                }}
              >
                <span>Materai</span>
                <span>10.000</span>
              </div>
            </td>
          </tr>
          <tr>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(profilDesa.namaPetinggi)}
              </div>
            </td>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(catin.nama)}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function KopSuratDesaJepara({ profilDesa }: { profilDesa: ProfilDesaSurat }) {
  return (
    <>
      {/* Kop Surat Resmi Pemerintah Kabupaten Jepara dengan Logo di Kiri */}
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
        <tbody>
          <tr>
            <td
              style={{
                width: '66pt',
                verticalAlign: 'middle',
                textAlign: 'center',
                padding: '0 4pt 2pt 0',
              }}
            >
              <img
                src={JEPARA_EMBLEM_SRC}
                alt="Lambang Kabupaten Jepara"
                referrerPolicy="no-referrer"
                style={{
                  width: '50pt',
                  height: '62pt',
                  objectFit: 'contain',
                  display: 'block',
                  margin: '0 auto',
                }}
              />
            </td>
            <td
              style={{
                textAlign: 'center',
                verticalAlign: 'middle',
                padding: '0 2pt 2pt 2pt',
                lineHeight: 1.24,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '13pt', letterSpacing: '0.4pt' }}>
                PEMERINTAH KABUPATEN JEPARA
              </div>
              <div style={{ fontWeight: 700, fontSize: '12.5pt', letterSpacing: '0.3pt' }}>
                KECAMATAN {profilDesa.kecamatan.toUpperCase()}
              </div>
              <div style={{ fontWeight: 700, fontSize: '14pt', letterSpacing: '0.5pt' }}>
                DESA {profilDesa.namaDesa.toUpperCase()}
              </div>
              <div style={{ fontSize: '9.5pt', fontStyle: 'italic', marginTop: '2pt' }}>
                {profilDesa.alamatKantorDesa}
              </div>
            </td>
            <td style={{ width: '48pt', padding: 0 }} aria-hidden="true" />
          </tr>
        </tbody>
      </table>
      <div
        className="kop-divider"
        style={{
          borderTop: '2.5pt solid #000',
          borderBottom: '0.75pt solid #000',
          height: '4pt',
          marginTop: '5pt',
          marginBottom: '12pt',
        }}
      />
    </>
  );
}

function SuratKeteranganWaliView({ form }: { form: PendaftaranFormData }) {
  const { waliNikah, calonIstri, orangTuaIstri, profilDesa } = form;
  return (
    <div className="f4-paper f4-print-page">
      <KopSuratDesaJepara profilDesa={profilDesa} />

      <div style={{ textAlign: 'center', marginBottom: '10pt' }}>
        <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
          SURAT KETERANGAN WALI
        </div>
        <div>Nomor : {val(profilDesa.nomorSuratWali)}</div>
      </div>

      <p style={{ margin: '0 0 6pt 0' }}>
        Yang bertanda tangan di bawah ini menerangkan bahwa:
      </p>

      <FieldRows
        rows={[
          ['1.', 'Nama lengkap', val(waliNikah.nama)],
          ['2.', 'Bin', val(waliNikah.bin)],
          ['3.', 'NIK', val(waliNikah.nik)],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(waliNikah.tempatLahir, waliNikah.tanggalLahir)],
          ['5.', 'Kewarganegaraan', val(waliNikah.kewarganegaraan)],
          ['6.', 'Agama', val(waliNikah.agama)],
          ['7.', 'Pekerjaan', val(waliNikah.pekerjaan)],
          ['8.', 'Alamat', val(waliNikah.alamat.alamatLengkap)],
        ]}
      />

      <p style={{ margin: '8pt 0 6pt 0' }}>
        Adalah benar-benar menjadi Wali Nikah yang sah dari calon mempelai wanita:
      </p>

      <FieldRows
        rows={[
          ['1.', 'Nama lengkap', val(calonIstri.nama)],
          ['2.', 'Binti', val(calonIstri.binBinti || orangTuaIstri.ayah.nama)],
          ['3.', 'NIK', val(calonIstri.nik)],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
          ['5.', 'Kewarganegaraan', val(calonIstri.kewarganegaraan)],
          ['6.', 'Agama', val(calonIstri.agama)],
          ['7.', 'Pekerjaan', val(calonIstri.pekerjaan)],
          ['8.', 'Alamat', val(calonIstri.alamat.alamatLengkap)],
          ['9.', 'Status Wali', val(waliNikah.statusWali)],
        ]}
      />

      <p style={{ margin: '10pt 0 16pt 0', textAlign: 'justify' }}>
        Demikian Surat Keterangan Wali ini dibuat dengan sebenar-benarnya agar dapat dipergunakan
        sebagaimana mestinya.
      </p>

      <table style={{ width: '100%' }}>
        <tbody>
          <tr>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div>&nbsp;</div>
              <div>Yang Menjadi Wali,</div>
            </td>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div>
                {profilDesa.namaDesa}, {formatTanggalIndonesia(profilDesa.tanggalSurat)}
              </div>
              <div>Mengetahui / Petinggi {profilDesa.namaDesa}</div>
            </td>
          </tr>
          <tr>
            <td colSpan={2} style={{ height: '56pt', padding: 0 }} />
          </tr>
          <tr>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(waliNikah.nama)}
              </div>
            </td>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(profilDesa.namaPetinggi)}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function SptjmView({ form }: { form: PendaftaranFormData }) {
  const { calonSuami, calonIstri, waliNikah, akadNikah, profilDesa } = form;
  return (
    <div className="f4-paper f4-print-page">
      <div style={{ textAlign: 'center', margin: '6pt 0 12pt 0' }}>
        <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
          SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK (SPTJM)
        </div>
      </div>

      <p style={{ margin: '0 0 6pt 0' }}>Yang bertanda tangan di bawah ini:</p>

      <div style={{ fontWeight: 700, marginBottom: '2pt' }}>1. Calon Suami</div>
      <FieldRows
        rows={[
          ['', 'Nama', val(calonSuami.nama)],
          ['', 'NIK', val(calonSuami.nik)],
          ['', 'Tempat, Tanggal Lahir', formatTtl(calonSuami.tempatLahir, calonSuami.tanggalLahir)],
          ['', 'Status', val(calonSuami.statusPerkawinan)],
          ['', 'Alamat', val(calonSuami.alamat.alamatLengkap)],
        ]}
      />

      <div style={{ fontWeight: 700, marginTop: '6pt', marginBottom: '2pt' }}>2. Calon Istri</div>
      <FieldRows
        rows={[
          ['', 'Nama', val(calonIstri.nama)],
          ['', 'NIK', val(calonIstri.nik)],
          ['', 'Tempat, Tanggal Lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
          ['', 'Status', val(calonIstri.statusPerkawinan)],
          ['', 'Alamat', val(calonIstri.alamat.alamatLengkap)],
        ]}
      />

      <div style={{ fontWeight: 700, marginTop: '6pt', marginBottom: '2pt' }}>3. Wali Nikah</div>
      <FieldRows
        rows={[
          ['', 'Nama', val(waliNikah.nama)],
          ['', 'NIK', val(waliNikah.nik)],
          ['', 'Tempat, Tanggal Lahir', formatTtl(waliNikah.tempatLahir, waliNikah.tanggalLahir)],
          ['', 'Alamat', val(waliNikah.alamat.alamatLengkap)],
        ]}
      />

      <p style={{ margin: '10pt 0 6pt 0', textAlign: 'justify', lineHeight: 1.48 }}>
        Dengan ini mengajukan permohonan pencatatan perkawinan pada Hari/Tanggal/Jam:{' '}
        <strong>
          {formatHariTanggalIndonesia(akadNikah.tanggalAkad)} pukul {akadNikah.jamAkad} WIB
        </strong>
        , dan menyatakan dengan penuh tanggung jawab bahwa seluruh berkas persyaratan nikah yang
        kami serahkan kepada <strong>KUA Batealit</strong> adalah{' '}
        <strong>SUDAH BENAR DAN AKURAT</strong>.
      </p>

      <p style={{ margin: '0 0 14pt 0', textAlign: 'justify', lineHeight: 1.48 }}>
        Apabila di kemudian hari pernyataan ini terbukti tidak benar, kami bertanggung jawab
        secara penuh atas segala konsekuensi hukum yang berlaku.
      </p>

      <div style={{ textAlign: 'right', marginBottom: '10pt' }}>
        Jepara, {formatTanggalIndonesia(profilDesa.tanggalSurat)}
      </div>

      <table style={{ width: '100%' }}>
        <tbody>
          <tr>
            <td style={{ width: '33%', textAlign: 'center', verticalAlign: 'top' }}>
              <div>Calon Suami</div>
            </td>
            <td style={{ width: '33%', textAlign: 'center', verticalAlign: 'top' }}>
              <div>Calon Istri</div>
            </td>
            <td style={{ width: '34%', textAlign: 'center', verticalAlign: 'top' }}>
              <div>Wali Nikah</div>
            </td>
          </tr>
          <tr>
            <td
              style={{
                width: '33%',
                height: '58pt',
                textAlign: 'center',
                verticalAlign: 'middle',
                padding: '6pt 0',
              }}
            >
              <div
                className="materai-box"
                style={{
                  border: '0.75pt solid #000',
                  width: '64pt',
                  height: '32pt',
                  margin: '0 auto',
                  display: 'inline-flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '8pt',
                }}
              >
                <span>Materai</span>
                <span>10.000</span>
              </div>
            </td>
            <td style={{ width: '33%', height: '58pt', padding: 0 }} />
            <td style={{ width: '34%', height: '58pt', padding: 0 }} />
          </tr>
          <tr>
            <td style={{ width: '33%', textAlign: 'center', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(calonSuami.nama)}
              </div>
            </td>
            <td style={{ width: '33%', textAlign: 'center', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(calonIstri.nama)}
              </div>
            </td>
            <td style={{ width: '34%', textAlign: 'center', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(waliNikah.nama)}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function SuratKuasaView({ form }: { form: PendaftaranFormData }) {
  const { suratKuasa, calonSuami, akadNikah, profilDesa } = form;
  const pemberiNama = suratKuasa.pemberiNama || calonSuami.nama;
  const pemberiNik = suratKuasa.pemberiNik || calonSuami.nik;
  const pemberiAlamat = suratKuasa.pemberiAlamat || calonSuami.alamat.alamatLengkap;

  return (
    <div className="f4-paper f4-print-page">
      <div style={{ textAlign: 'center', margin: '12pt 0 18pt 0' }}>
        <div style={{ fontWeight: 700, textDecoration: 'underline', fontSize: '13pt' }}>
          SURAT KUASA
        </div>
      </div>

      <p style={{ margin: '0 0 8pt 0' }}>
        Yang bertanda tangan di bawah ini (Pihak Pertama / Pemberi Kuasa):
      </p>
      <FieldRows
        rows={[
          ['1.', 'Nama', val(pemberiNama)],
          ['2.', 'NIK', val(pemberiNik)],
          ['3.', 'Alamat', val(pemberiAlamat)],
        ]}
      />

      <p style={{ margin: '14pt 0 8pt 0' }}>
        Dengan ini memberi kuasa kepada (Pihak Kedua / Penerima Kuasa):
      </p>
      <FieldRows
        rows={[
          ['1.', 'Nama', val(suratKuasa.penerimaNama)],
          ['2.', 'NIK', val(suratKuasa.penerimaNik)],
          ['3.', 'Alamat', val(suratKuasa.penerimaAlamat)],
        ]}
      />

      <p style={{ margin: '16pt 0 12pt 0', textAlign: 'justify', lineHeight: 1.6 }}>
        Untuk mewakili saya mengurus surat-surat persyaratan Nikah dan mendaftarkan nikah ke{' '}
        <strong>Kantor Urusan Agama Batealit Jepara</strong> untuk rencana akad nikah pada
        tanggal <strong>{formatTanggalIndonesia(akadNikah.tanggalAkad)}</strong>.
      </p>

      <p style={{ margin: '0 0 24pt 0', textAlign: 'justify', lineHeight: 1.6 }}>
        Demikian Surat Kuasa ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan
        sebagaimana mestinya.
      </p>

      <div style={{ textAlign: 'right', marginBottom: '12pt' }}>
        Jepara, {formatTanggalIndonesia(profilDesa.tanggalSurat)}
      </div>

      <table style={{ width: '100%' }}>
        <tbody>
          <tr>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div>Pihak Kedua / Penerima Kuasa,</div>
            </td>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div>Pihak Pertama / Pemberi Kuasa,</div>
            </td>
          </tr>
          <tr>
            <td style={{ width: '50%', height: '62pt', padding: 0 }} />
            <td
              style={{
                width: '50%',
                height: '62pt',
                textAlign: 'center',
                verticalAlign: 'middle',
                padding: '6pt 0',
              }}
            >
              <div
                className="materai-box"
                style={{
                  border: '0.75pt solid #000',
                  width: '68pt',
                  height: '36pt',
                  margin: '0 auto',
                  display: 'inline-flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '8.5pt',
                }}
              >
                <span>Materai</span>
                <span>10.000</span>
              </div>
            </td>
          </tr>
          <tr>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(suratKuasa.penerimaNama)}
              </div>
            </td>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(pemberiNama)}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function PernyataanBedaDataView({ form }: { form: PendaftaranFormData }) {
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

  return (
    <div className="f4-paper f4-print-page">
      <div style={{ textAlign: 'center', margin: '14pt 0 20pt 0' }}>
        <div style={{ fontWeight: 700, textDecoration: 'underline', fontSize: '13pt' }}>
          SURAT PERNYATAAN
        </div>
      </div>

      <p style={{ margin: '0 0 10pt 0' }}>Yang bertanda tangan di bawah ini:</p>

      <FieldRows
        rows={[
          ['1.', 'Nama', val(nama)],
          ['2.', 'NIK', val(nik)],
          ['3.', 'Tempat Tanggal Lahir', ttl],
          ['4.', 'Alamat', val(alamat)],
        ]}
      />

      <p style={{ margin: '16pt 0 12pt 0', textAlign: 'justify', lineHeight: 1.65 }}>
        Dengan ini menyatakan bahwa terkait adanya perbedaan penulisan data, saya memilih{' '}
        {fieldOptions.map((opt, idx) => (
          <React.Fragment key={opt}>
            {idx > 0 && ' / '}
            <span
              style={{
                textDecoration:
                  pernyataanBedaData.pilihanField === opt ? 'none' : 'line-through',
                fontWeight: pernyataanBedaData.pilihanField === opt ? 700 : 400,
              }}
            >
              {opt}
            </span>
          </React.Fragment>
        ))}{' '}
        * yaitu <strong>{val(pernyataanBedaData.nilaiYangDipilih)}</strong> sesuai yang terdapat
        pada{' '}
        {docOptions.map((docOpt, idx) => (
          <React.Fragment key={docOpt}>
            {idx > 0 && ' / '}
            <span
              style={{
                textDecoration:
                  pernyataanBedaData.dokumenAcuan === docOpt ? 'none' : 'line-through',
                fontWeight: pernyataanBedaData.dokumenAcuan === docOpt ? 700 : 400,
              }}
            >
              {docOpt}
            </span>
          </React.Fragment>
        ))}{' '}
        * untuk digunakan pada pencatatan dan penerbitan Buku Nikah di KUA Batealit.
      </p>

      <p style={{ margin: '0 0 26pt 0', textAlign: 'justify', lineHeight: 1.6 }}>
        Demikian surat pernyataan ini saya buat dengan sebenarnya tanpa paksaan dari pihak
        manapun, dan apabila di kemudian hari terdapat kekeliruan saya siap bertanggung jawab.
      </p>

      <table style={{ width: '100%' }}>
        <tbody>
          <tr>
            <td style={{ width: '50%' }} />
            <td style={{ width: '50%', textAlign: 'center' }}>
              <div>
                Batealit, {formatTanggalIndonesia(profilDesa.tanggalSurat)}
              </div>
              <div>Yang Membuat Pernyataan,</div>
              <div style={{ margin: '10pt auto', display: 'flex', justifyContent: 'center' }}>
                <div
                  className="materai-box"
                  style={{
                    border: '0.75pt solid #000',
                    width: '68pt',
                    height: '36pt',
                    display: 'inline-flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '8.5pt',
                  }}
                >
                  <span>Materai</span>
                  <span>10.000</span>
                </div>
              </div>
              <div style={{ height: '14pt' }} />
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>{val(nama)}</div>
            </td>
          </tr>
        </tbody>
      </table>

      <div style={{ marginTop: '36pt', fontSize: '10pt', lineHeight: 1.4 }}>
        <div style={{ fontStyle: 'italic' }}>*Coret yang tidak perlu</div>
        <div style={{ fontWeight: 700, marginTop: '4pt' }}>
          NB : PERNYATAAN HARUS BERMATERAI
        </div>
      </div>
    </div>
  );
}

function SuratKeteranganWaliHakimView({ form }: { form: PendaftaranFormData }) {
  const { waliNikah, calonSuami, calonIstri, orangTuaIstri, profilDesa } = form;
  const sebab =
    waliNikah.sebabWaliHakim?.trim() ||
    'tidak mempunyai wali nasab yang memenuhi syarat sebagai wali nikah';
  const keteranganTambahan = waliNikah.keteranganWaliHakim?.trim();

  return (
    <div className="f4-paper f4-print-page">
      <KopSuratDesaJepara profilDesa={profilDesa} />

      <div style={{ textAlign: 'center', marginBottom: '12pt' }}>
        <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
          SURAT KETERANGAN WALI HAKIM
        </div>
        <div>Nomor : {val(waliNikah.nomorSuratWaliHakim || profilDesa.nomorSuratWali)}</div>
      </div>

      <p style={{ margin: '0 0 8pt 0', textAlign: 'justify', lineHeight: 1.5 }}>
        Yang bertanda tangan di bawah ini Petinggi / Kepala Desa {profilDesa.namaDesa},
        Kecamatan {profilDesa.kecamatan}, Kabupaten {profilDesa.kabupaten}, menerangkan
        dengan sebenarnya bahwa:
      </p>

      <FieldRows
        rows={[
          ['1.', 'Nama lengkap', val(calonIstri.nama)],
          ['2.', 'Binti', val(calonIstri.binBinti || orangTuaIstri.ayah.nama)],
          ['3.', 'NIK', val(calonIstri.nik)],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
          ['5.', 'Kewarganegaraan', val(calonIstri.kewarganegaraan)],
          ['6.', 'Agama', val(calonIstri.agama)],
          ['7.', 'Pekerjaan', val(calonIstri.pekerjaan)],
          ['8.', 'Alamat', val(calonIstri.alamat.alamatLengkap)],
        ]}
      />

      <p style={{ margin: '8pt 0 8pt 0', textAlign: 'justify', lineHeight: 1.5 }}>
        Adalah benar warga kami yang bermaksud melangsungkan pernikahan dengan seorang laki-laki
        bernama <strong>{val(calonSuami.nama)}</strong> bin <strong>{val(calonSuami.binBinti)}</strong>{' '}
        (NIK: {val(calonSuami.nik)}), alamat {val(calonSuami.alamat.alamatLengkap)}.
      </p>

      <p style={{ margin: '0 0 8pt 0', textAlign: 'justify', lineHeight: 1.5 }}>
        Berdasarkan keterangan pihak keluarga dan penelitian data kependudukan desa, wali nikah
        bagi calon mempelai wanita tersebut adalah <strong>Wali Hakim (Kepala KUA Batealit)</strong>{' '}
        dikarenakan <strong>{sebab}</strong>
        {keteranganTambahan ? ` (${keteranganTambahan})` : ''}, sesuai ketentuan Peraturan
        Menteri Agama tentang Pencatatan Pernikahan.
      </p>

      <p style={{ margin: '0 0 18pt 0', textAlign: 'justify', lineHeight: 1.5 }}>
        Demikian Surat Keterangan Wali Hakim ini dibuat dengan sebenar-benarnya agar dapat
        dipergunakan sebagai kelengkapan administrasi nikah di KUA Batealit.
      </p>

      <table style={{ width: '100%' }}>
        <tbody>
          <tr>
            <td style={{ width: '50%' }} />
            <td style={{ width: '50%', textAlign: 'center' }}>
              <div>
                {profilDesa.namaDesa}, {formatTanggalIndonesia(profilDesa.tanggalSurat)}
              </div>
              <div>Petinggi / Kepala Desa {profilDesa.namaDesa}</div>
              <div style={{ height: '56pt' }} />
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(profilDesa.namaPetinggi)}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function SuratPermohonanWaliHakimView({
  form,
  kuaProfile,
}: {
  form: PendaftaranFormData;
  kuaProfile?: KuaProfile;
}) {
  const { waliNikah, calonSuami, calonIstri, orangTuaIstri, akadNikah, profilDesa } = form;
  const sebab =
    waliNikah.sebabWaliHakim?.trim() ||
    'tidak terdapat wali nasab yang memenuhi syarat sebagai wali nikah';
  const keteranganTambahan = waliNikah.keteranganWaliHakim?.trim();
  const namaKepalaKua = kuaProfile?.namaKepalaKua?.trim();

  return (
    <div className="f4-paper f4-print-page">
      <div style={{ textAlign: 'center', margin: '4pt 0 12pt 0' }}>
        <div style={{ fontWeight: 700, textDecoration: 'underline', fontSize: '12.5pt' }}>
          SURAT PERMOHONAN MENJADI WALI HAKIM
        </div>
      </div>

      <div style={{ textAlign: 'right', marginBottom: '8pt' }}>
        {profilDesa.namaDesa}, {formatTanggalIndonesia(profilDesa.tanggalSurat)}
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10pt' }}>
        <tbody>
          <tr>
            <td style={{ width: '64pt', verticalAlign: 'top' }}>Perihal</td>
            <td style={{ width: '12pt', verticalAlign: 'top' }}>:</td>
            <td style={{ fontWeight: 700 }}>Permohonan Menjadi Wali Hakim</td>
          </tr>
          <tr>
            <td colSpan={3} style={{ paddingTop: '6pt' }}>
              <div>Kepada Yth.</div>
              <div style={{ fontWeight: 700 }}>
                Kepala KUA Batealit{namaKepalaKua ? ` (${namaKepalaKua})` : ''}
              </div>
              <div>di Batealit, Jepara</div>
            </td>
          </tr>
        </tbody>
      </table>

      <p style={{ margin: '0 0 6pt 0', fontStyle: 'italic' }}>Assalamu&apos;alaikum Wr. Wb.</p>

      <p style={{ margin: '0 0 6pt 0', textAlign: 'justify', lineHeight: 1.45 }}>
        Dengan hormat, saya yang bertanda tangan di bawah ini (Calon Mempelai Wanita):
      </p>

      <FieldRows
        rows={[
          ['1.', 'Nama lengkap', val(calonIstri.nama)],
          ['2.', 'Binti', val(calonIstri.binBinti || orangTuaIstri.ayah.nama)],
          ['3.', 'NIK', val(calonIstri.nik)],
          ['4.', 'Tempat dan tanggal lahir', formatTtl(calonIstri.tempatLahir, calonIstri.tanggalLahir)],
          ['5.', 'Kewarganegaraan', val(calonIstri.kewarganegaraan)],
          ['6.', 'Agama', val(calonIstri.agama)],
          ['7.', 'Pekerjaan', val(calonIstri.pekerjaan)],
          ['8.', 'Alamat', val(calonIstri.alamat.alamatLengkap)],
        ]}
      />

      <p style={{ margin: '8pt 0 6pt 0', textAlign: 'justify', lineHeight: 1.45 }}>
        Dengan ini memohon dengan hormat kepada Bapak Kepala KUA Batealit agar berkenan
        bertindak menjadi <strong>Wali Hakim</strong> dalam akad nikah saya dengan calon
        mempelai pria:
      </p>

      <FieldRows
        rows={[
          ['1.', 'Nama lengkap', val(calonSuami.nama)],
          ['2.', 'Bin', val(calonSuami.binBinti)],
          ['3.', 'NIK', val(calonSuami.nik)],
          ['4.', 'Alamat', val(calonSuami.alamat.alamatLengkap)],
        ]}
      />

      <p style={{ margin: '8pt 0 8pt 0', textAlign: 'justify', lineHeight: 1.48 }}>
        Akad nikah direncanakan pada hari{' '}
        <strong>
          {formatHariTanggalIndonesia(akadNikah.tanggalAkad)} pukul {akadNikah.jamAkad} WIB
        </strong>{' '}
        bertempat di {val(akadNikah.alamatAkad)}. Permohonan ini saya ajukan karena{' '}
        <strong>{sebab}</strong>
        {keteranganTambahan ? ` (${keteranganTambahan})` : ''}.
      </p>

      <p style={{ margin: '0 0 6pt 0', textAlign: 'justify', lineHeight: 1.48 }}>
        Demikian surat permohonan ini saya buat dengan sebenar-benarnya. Atas perkenan Bapak
        Kepala KUA Batealit, saya haturkan terima kasih.
      </p>

      <p style={{ margin: '0 0 12pt 0', fontStyle: 'italic' }}>Wassalamu&apos;alaikum Wr. Wb.</p>

      <table style={{ width: '100%' }}>
        <tbody>
          <tr>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div>Mengetahui,</div>
              <div>Petinggi / Kepala Desa {profilDesa.namaDesa}</div>
            </td>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div>Hormat saya / Pemohon,</div>
            </td>
          </tr>
          <tr>
            <td style={{ width: '50%', height: '60pt', padding: 0 }} />
            <td
              style={{
                width: '50%',
                height: '60pt',
                textAlign: 'center',
                verticalAlign: 'middle',
                padding: '6pt 0',
              }}
            >
              <div
                className="materai-box"
                style={{
                  border: '0.75pt solid #000',
                  width: '66pt',
                  height: '34pt',
                  margin: '0 auto',
                  display: 'inline-flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '8.5pt',
                }}
              >
                <span>Materai</span>
                <span>10.000</span>
              </div>
            </td>
          </tr>
          <tr>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(profilDesa.namaPetinggi)}
              </div>
            </td>
            <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top' }}>
              <div style={{ fontWeight: 700, textDecoration: 'underline' }}>
                {val(calonIstri.nama)}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export function DocumentTemplateRenderer({
  templateKey,
  form,
  kuaProfile,
  rekomendasi,
}: {
  templateKey: DocTemplateKey;
  form: PendaftaranFormData;
  kuaProfile?: KuaProfile;
  rekomendasi?: RekomendasiNikahMeta;
}) {
  switch (templateKey) {
    case 'n1_suami':
      return (
        <ModelN1View
          form={form}
          catin={form.calonSuami}
          ortu={form.orangTuaSuami}
          nomorSurat={form.profilDesa.nomorSuratN1Suami}
        />
      );
    case 'n1_istri':
      return (
        <ModelN1View
          form={form}
          catin={form.calonIstri}
          ortu={form.orangTuaIstri}
          nomorSurat={form.profilDesa.nomorSuratN1Istri}
        />
      );
    case 'n2':
      return <ModelN2View form={form} kuaProfile={kuaProfile} rekomendasi={rekomendasi} />;
    case 'n4':
      return <ModelN4View form={form} />;
    case 'n5':
      return <ModelN5View form={form} />;
    case 'pernyataan_status':
      return <SuratPernyataanStatusView form={form} rekomendasi={rekomendasi} />;
    case 'keterangan_wali':
      return <SuratKeteranganWaliView form={form} />;
    case 'sptjm':
      return <SptjmView form={form} />;
    case 'surat_kuasa':
      return <SuratKuasaView form={form} />;
    case 'beda_data':
      return <PernyataanBedaDataView form={form} />;
    case 'keterangan_wali_hakim':
      return <SuratKeteranganWaliHakimView form={form} />;
    case 'permohonan_wali_hakim':
      return <SuratPermohonanWaliHakimView form={form} kuaProfile={kuaProfile} />;
  }
}
