import React from 'react';
import { MapPin } from 'lucide-react';
import type { AlamatDetail } from '../../types/kua';
import {
  DESA_BY_KECAMATAN,
  KABUPATEN_BY_PROVINSI,
  KECAMATAN_BY_KABUPATEN,
  PROVINSI_INDONESIA,
} from '../../data/wilayah';
import {
  composeAlamatLengkap,
  sanitizeRtRw,
  toTitleCase,
} from '../../utils/formatters';

interface AlamatCascadingInputProps {
  idPrefix: string;
  value: AlamatDetail;
  onChange: (next: AlamatDetail) => void;
  disabled?: boolean;
  label?: string;
}

export function AlamatCascadingInput({
  idPrefix,
  value,
  onChange,
  disabled = false,
  label = 'Alamat Lengkap (Berjenjang)',
}: AlamatCascadingInputProps) {
  const updateField = (partial: Partial<Omit<AlamatDetail, 'alamatLengkap'>>) => {
    const merged = {
      provinsi: value.provinsi,
      kabupaten: value.kabupaten,
      kecamatan: value.kecamatan,
      desa: value.desa,
      jalanDukuh: value.jalanDukuh,
      rt: value.rt,
      rw: value.rw,
      ...partial,
    };
    onChange({
      ...merged,
      alamatLengkap: composeAlamatLengkap(merged),
    });
  };

  const kabupatenList = KABUPATEN_BY_PROVINSI[value.provinsi] || [];
  const kecamatanList = KECAMATAN_BY_KABUPATEN[value.kabupaten] || [];
  const desaList = DESA_BY_KECAMATAN[value.kecamatan] || [];

  const isCustomKab = Boolean(value.kabupaten) && !kabupatenList.includes(value.kabupaten);
  const isCustomKec = Boolean(value.kecamatan) && !kecamatanList.includes(value.kecamatan);
  const isCustomDesa = Boolean(value.desa) && !desaList.includes(value.desa);

  const applyBatealitPreset = () => {
    updateField({
      provinsi: 'Jawa Tengah',
      kabupaten: 'Kabupaten Jepara',
      kecamatan: 'Batealit',
      desa: 'Batealit',
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-800">{label}</span>
        {!disabled && (
          <button
            type="button"
            onClick={applyBatealitPreset}
            className="text-xs font-medium text-[#047857] hover:text-emerald-800 underline underline-offset-2"
          >
            Preset Cepat: Kec. Batealit, Kab. Jepara
          </button>
        )}
      </div>

      {/* Cascading Regional Dropdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label
            htmlFor={`${idPrefix}-prov`}
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Provinsi
          </label>
          <select
            id={`${idPrefix}-prov`}
            disabled={disabled}
            value={value.provinsi}
            onChange={(e) => {
              const prov = e.target.value;
              const nextKabs = KABUPATEN_BY_PROVINSI[prov] || [];
              const nextKab = nextKabs[0] || '';
              const nextKecs = KECAMATAN_BY_KABUPATEN[nextKab] || [];
              const nextKec = nextKecs[0] || '';
              const nextDesas = DESA_BY_KECAMATAN[nextKec] || [];
              updateField({
                provinsi: prov,
                kabupaten: nextKab,
                kecamatan: nextKec,
                desa: nextDesas[0] || '',
              });
            }}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857] disabled:bg-slate-100 disabled:text-slate-500"
          >
            {PROVINSI_INDONESIA.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-kab`}
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Kabupaten / Kota
          </label>
          {kabupatenList.length > 0 && !isCustomKab ? (
            <select
              id={`${idPrefix}-kab`}
              disabled={disabled}
              value={value.kabupaten}
              onChange={(e) => {
                if (e.target.value === '__manual__') {
                  updateField({ kabupaten: 'Kabupaten ', kecamatan: '', desa: '' });
                  return;
                }
                const kab = e.target.value;
                const nextKecs = KECAMATAN_BY_KABUPATEN[kab] || [];
                const nextKec = nextKecs[0] || '';
                const nextDesas = DESA_BY_KECAMATAN[nextKec] || [];
                updateField({
                  kabupaten: kab,
                  kecamatan: nextKec,
                  desa: nextDesas[0] || '',
                });
              }}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857] disabled:bg-slate-100 disabled:text-slate-500"
            >
              {kabupatenList.map((kab) => (
                <option key={kab} value={kab}>
                  {kab}
                </option>
              ))}
              <option value="__manual__">+ Ketik Kabupaten/Kota Lain...</option>
            </select>
          ) : (
            <input
              id={`${idPrefix}-kab`}
              type="text"
              disabled={disabled}
              placeholder="Contoh: Kabupaten Kudus"
              value={value.kabupaten}
              onChange={(e) =>
                updateField({ kabupaten: toTitleCase(e.target.value, true) })
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857] disabled:bg-slate-100 disabled:text-slate-500"
            />
          )}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-kec`}
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Kecamatan
          </label>
          {kecamatanList.length > 0 && !isCustomKec ? (
            <select
              id={`${idPrefix}-kec`}
              disabled={disabled}
              value={value.kecamatan}
              onChange={(e) => {
                if (e.target.value === '__manual__') {
                  updateField({ kecamatan: ' ', desa: '' });
                  return;
                }
                const kec = e.target.value;
                const nextDesas = DESA_BY_KECAMATAN[kec] || [];
                updateField({ kecamatan: kec, desa: nextDesas[0] || '' });
              }}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857] disabled:bg-slate-100 disabled:text-slate-500"
            >
              {kecamatanList.map((kec) => (
                <option key={kec} value={kec}>
                  {kec}
                </option>
              ))}
              <option value="__manual__">+ Ketik Kecamatan Lain...</option>
            </select>
          ) : (
            <input
              id={`${idPrefix}-kec`}
              type="text"
              disabled={disabled}
              placeholder="Nama Kecamatan"
              value={value.kecamatan.trimStart()}
              onChange={(e) =>
                updateField({ kecamatan: toTitleCase(e.target.value, true) })
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857] disabled:bg-slate-100 disabled:text-slate-500"
            />
          )}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-desa`}
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Desa / Kelurahan
          </label>
          {desaList.length > 0 && !isCustomDesa ? (
            <select
              id={`${idPrefix}-desa`}
              disabled={disabled}
              value={value.desa}
              onChange={(e) => {
                if (e.target.value === '__manual__') {
                  updateField({ desa: ' ' });
                  return;
                }
                updateField({ desa: e.target.value });
              }}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857] disabled:bg-slate-100 disabled:text-slate-500"
            >
              {desaList.map((desa) => (
                <option key={desa} value={desa}>
                  {desa}
                </option>
              ))}
              <option value="__manual__">+ Ketik Desa/Kelurahan Lain...</option>
            </select>
          ) : (
            <input
              id={`${idPrefix}-desa`}
              type="text"
              disabled={disabled}
              placeholder="Nama Desa / Kelurahan"
              value={value.desa.trimStart()}
              onChange={(e) =>
                updateField({ desa: toTitleCase(e.target.value, true) })
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857] disabled:bg-slate-100 disabled:text-slate-500"
            />
          )}
        </div>
      </div>

      {/* Manual Street/Hamlet + RT + RW */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8">
          <label
            htmlFor={`${idPrefix}-jalan`}
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Nama Jalan / Gang / Dukuh
          </label>
          <input
            id={`${idPrefix}-jalan`}
            type="text"
            disabled={disabled}
            placeholder="Contoh: Dukuh Krajan"
            value={value.jalanDukuh}
            onChange={(e) =>
              updateField({ jalanDukuh: toTitleCase(e.target.value, true) })
            }
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857] disabled:bg-slate-100 disabled:text-slate-500"
          />
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor={`${idPrefix}-rt`}
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            RT
          </label>
          <input
            id={`${idPrefix}-rt`}
            type="text"
            inputMode="numeric"
            disabled={disabled}
            placeholder="02"
            value={value.rt}
            onChange={(e) => updateField({ rt: sanitizeRtRw(e.target.value) })}
            className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857] disabled:bg-slate-100 disabled:text-slate-500"
          />
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor={`${idPrefix}-rw`}
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            RW
          </label>
          <input
            id={`${idPrefix}-rw`}
            type="text"
            inputMode="numeric"
            disabled={disabled}
            placeholder="01"
            value={value.rw}
            onChange={(e) => updateField({ rw: sanitizeRtRw(e.target.value) })}
            className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#047857] disabled:bg-slate-100 disabled:text-slate-500"
          />
        </div>
      </div>

      {/* Auto-Composed Read-Only Address Preview */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 flex items-start gap-2.5">
        <MapPin className="w-4 h-4 text-[#047857] mt-0.5 shrink-0" />
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">
            Keterangan Alamat Lengkap (Otomatis untuk seluruh berkas)
          </p>
          <p className="text-sm text-slate-900 mt-0.5 break-words">
            {value.alamatLengkap || 'Lengkapi wilayah dan dukuh/RT/RW di atas.'}
          </p>
        </div>
      </div>
    </div>
  );
}
