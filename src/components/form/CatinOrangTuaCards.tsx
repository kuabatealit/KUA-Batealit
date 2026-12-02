import React from 'react';
import type { CatinData, OrangTuaPerson } from '../../types/kua';
import { calculateUsiaPadaTanggal } from '../../utils/calculators';
import { sanitizePhone, toTitleCase } from '../../utils/formatters';
import { NikInput } from './NikInput';
import { AlamatCascadingInput } from './AlamatCascadingInput';

export function CatinSectionCard({
  title,
  idPrefix,
  data,
  usiaInfo,
  onChange,
}: {
  title: string;
  idPrefix: string;
  data: CatinData;
  usiaInfo: ReturnType<typeof calculateUsiaPadaTanggal>;
  onChange: (next: CatinData) => void;
}) {
  const statusOptions =
    data.jenisKelamin === 'Laki-laki'
      ? ['Jejaka', 'Duda', 'Beristri']
      : ['Perawan', 'Janda'];

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        {usiaInfo.valid && (
          <span
            className={`text-xs font-semibold ${
              usiaInfo.kategori === 'dispensasi'
                ? 'text-red-700'
                : usiaInfo.kategori === 'izin_ortu'
                  ? 'text-amber-700'
                  : 'text-[#047857]'
            }`}
          >
            Usia saat akad: {usiaInfo.labelUsia} · {usiaInfo.statusJudul}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor={`${idPrefix}-nama`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Nama Lengkap<span className="text-red-600">*</span>
          </label>
          <input
            id={`${idPrefix}-nama`}
            type="text"
            value={data.nama}
            onChange={(e) => onChange({ ...data, nama: toTitleCase(e.target.value, true) })}
            placeholder="Sesuai KTP / Akta Lahir"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-alias`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Alias (Opsional)
          </label>
          <input
            id={`${idPrefix}-alias`}
            type="text"
            value={data.alias}
            onChange={(e) => onChange({ ...data, alias: toTitleCase(e.target.value, true) })}
            placeholder="Kosongkan jika tidak ada"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <NikInput
          id={`${idPrefix}-nik`}
          label="NIK"
          value={data.nik}
          onChange={(nik) => onChange({ ...data, nik })}
        />

        <div>
          <label
            htmlFor={`${idPrefix}-bin`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            {data.jenisKelamin === 'Laki-laki' ? 'Bin (Nama Ayah)' : 'Binti (Nama Ayah)'}
          </label>
          <input
            id={`${idPrefix}-bin`}
            type="text"
            value={data.binBinti}
            onChange={(e) =>
              onChange({ ...data, binBinti: toTitleCase(e.target.value, true) })
            }
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-tempat`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Tempat Lahir
          </label>
          <input
            id={`${idPrefix}-tempat`}
            type="text"
            value={data.tempatLahir}
            onChange={(e) =>
              onChange({ ...data, tempatLahir: toTitleCase(e.target.value, true) })
            }
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-tgl`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Tanggal Lahir
          </label>
          <input
            id={`${idPrefix}-tgl`}
            type="date"
            value={data.tanggalLahir}
            onChange={(e) => onChange({ ...data, tanggalLahir: e.target.value })}
            className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-wn`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Kewarganegaraan
          </label>
          <input
            id={`${idPrefix}-wn`}
            type="text"
            value={data.kewarganegaraan}
            onChange={(e) =>
              onChange({ ...data, kewarganegaraan: toTitleCase(e.target.value, true) })
            }
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-agama`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Agama
          </label>
          <input
            id={`${idPrefix}-agama`}
            type="text"
            value={data.agama}
            onChange={(e) => onChange({ ...data, agama: toTitleCase(e.target.value, true) })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-pekerjaan`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Pekerjaan
          </label>
          <input
            id={`${idPrefix}-pekerjaan`}
            type="text"
            value={data.pekerjaan}
            onChange={(e) =>
              onChange({ ...data, pekerjaan: toTitleCase(e.target.value, true) })
            }
            placeholder="Karyawan Swasta / Wiraswasta / Guru"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-status`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Status Perkawinan
          </label>
          <select
            id={`${idPrefix}-status`}
            value={data.statusPerkawinan}
            onChange={(e) => onChange({ ...data, statusPerkawinan: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          >
            {statusOptions.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-nohp`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            No. HP / WhatsApp (Form N2)
          </label>
          <input
            id={`${idPrefix}-nohp`}
            type="tel"
            value={data.noHp || ''}
            onChange={(e) => onChange({ ...data, noHp: sanitizePhone(e.target.value) })}
            placeholder="08xxxxxxxxxx"
            className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
          />
        </div>

        {data.statusPerkawinan === 'Beristri' && (
          <div>
            <label
              htmlFor={`${idPrefix}-istrike`}
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Beristri ke-
            </label>
            <input
              id={`${idPrefix}-istrike`}
              type="text"
              value={data.istriKe}
              onChange={(e) => onChange({ ...data, istriKe: e.target.value })}
              placeholder="2"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        )}
      </div>

      <AlamatCascadingInput
        idPrefix={`${idPrefix}-alamat`}
        value={data.alamat}
        onChange={(alamat) => onChange({ ...data, alamat })}
      />
    </section>
  );
}

export function OrangTuaCard({
  title,
  idPrefix,
  data,
  catinAlamat,
  binLabel,
  onChange,
}: {
  title: string;
  idPrefix: string;
  data: OrangTuaPerson;
  catinAlamat: CatinData['alamat'];
  binLabel: string;
  onChange: (next: OrangTuaPerson) => void;
}) {
  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={data.almarhum}
            onChange={(e) => onChange({ ...data, almarhum: e.target.checked })}
          />
          Sudah Meninggal Dunia (NIK Opsional)
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor={`${idPrefix}-nama`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Nama Lengkap dan Alias
          </label>
          <input
            id={`${idPrefix}-nama`}
            type="text"
            value={data.nama}
            onChange={(e) => onChange({ ...data, nama: toTitleCase(e.target.value, true) })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-bin`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            {binLabel}
          </label>
          <input
            id={`${idPrefix}-bin`}
            type="text"
            value={data.binBinti}
            onChange={(e) =>
              onChange({ ...data, binBinti: toTitleCase(e.target.value, true) })
            }
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <NikInput
          id={`${idPrefix}-nik`}
          label="NIK Orang Tua"
          required={!data.almarhum}
          value={data.nik}
          onChange={(nik) => onChange({ ...data, nik })}
        />

        <div>
          <label
            htmlFor={`${idPrefix}-tempat`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Tempat Lahir
          </label>
          <input
            id={`${idPrefix}-tempat`}
            type="text"
            value={data.tempatLahir}
            onChange={(e) =>
              onChange({ ...data, tempatLahir: toTitleCase(e.target.value, true) })
            }
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-tgl`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Tanggal Lahir
          </label>
          <input
            id={`${idPrefix}-tgl`}
            type="date"
            value={data.tanggalLahir}
            onChange={(e) => onChange({ ...data, tanggalLahir: e.target.value })}
            className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-pekerjaan`}
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Pekerjaan
          </label>
          <input
            id={`${idPrefix}-pekerjaan`}
            type="text"
            value={data.pekerjaan}
            onChange={(e) =>
              onChange({ ...data, pekerjaan: toTitleCase(e.target.value, true) })
            }
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={data.samakanAlamatCatin}
          onChange={(e) => {
            const checked = e.target.checked;
            onChange({
              ...data,
              samakanAlamatCatin: checked,
              alamat: checked ? { ...catinAlamat } : data.alamat,
            });
          }}
        />
        Samakan dengan Alamat Catin
      </label>

      <AlamatCascadingInput
        idPrefix={`${idPrefix}-alamat`}
        disabled={data.samakanAlamatCatin}
        value={data.alamat}
        onChange={(alamat) => onChange({ ...data, alamat })}
      />
    </section>
  );
}
