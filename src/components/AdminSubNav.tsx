import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CalendarPlus, FileCheck2, UserCog, Users } from 'lucide-react';

const ADMIN_TABS = [
  { to: '/admin/jadwal', label: 'Input Jadwal Manual', icon: CalendarPlus },
  { to: '/admin/pendaftaran', label: 'Verifikasi & Arsip KUA', icon: FileCheck2 },
  { to: '/admin/desa', label: 'Kelola Akun Admin Desa', icon: Users },
  { to: '/admin/profil', label: 'Profil KUA, Penghulu & Petinggi', icon: UserCog },
];

export function AdminSubNav() {
  const location = useLocation();

  return (
    <nav
      aria-label="Menu Admin KUA"
      className="flex flex-wrap gap-2 p-1.5 bg-slate-100 rounded-xl w-fit"
    >
      {ADMIN_TABS.map((tab) => {
        const Icon = tab.icon;
        const active = location.pathname === tab.to;
        return (
          <Link
            key={tab.to}
            to={tab.to}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              active
                ? 'bg-white text-[#047857] shadow-sm font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Icon className="w-4 h-4" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
