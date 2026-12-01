import React from 'react';
import { sanitizeNik, validateNik } from '../../utils/formatters';

interface NikInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextNik: string) => void;
  required?: boolean;
  disabled?: boolean;
}

export function NikInput({
  id,
  label,
  value,
  onChange,
  required = true,
  disabled = false,
}: NikInputProps) {
  const validation = validateNik(value);
  const showError = !disabled && (validation.status === 'incomplete' || (required && validation.status === 'empty' && value.length > 0));

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1">
        <label htmlFor={id} className="block text-xs font-medium text-slate-700">
          {label}
          {required && <span className="text-red-600 ml-0.5">*</span>}
        </label>
        <span
          className={`text-xs font-mono-tabular font-medium ${
            validation.isValid
              ? 'text-[#047857]'
              : validation.length > 0
                ? 'text-red-600'
                : 'text-slate-400'
          }`}
        >
          {validation.isValid
            ? '16/16 digit ✓'
            : `${validation.length}/16 digit${validation.length > 0 ? ' — NIK harus tepat 16 digit' : ''}`}
        </span>
      </div>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        maxLength={16}
        disabled={disabled}
        placeholder="332008XXXXXXXXXX (16 digit angka)"
        value={value}
        onChange={(e) => onChange(sanitizeNik(e.target.value))}
        aria-invalid={showError}
        className={`w-full px-3 py-2 text-sm font-mono-tabular bg-white border rounded-lg focus:outline-none focus:ring-2 transition-colors disabled:bg-slate-100 disabled:text-slate-500 ${
          validation.isValid
            ? 'border-emerald-500 focus:ring-emerald-600/20 focus:border-[#047857]'
            : showError
              ? 'border-red-400 focus:ring-red-500/20 focus:border-red-600'
              : 'border-slate-300 focus:ring-emerald-600/20 focus:border-[#047857]'
        }`}
      />
    </div>
  );
}
