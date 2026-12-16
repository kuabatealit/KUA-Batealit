import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { AuthGuard, RoleRoute } from './components/AuthGuard';
import { DashboardPage } from './pages/DashboardPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { LoginPage } from './pages/LoginPage';
import { DaftarNikahPage } from './pages/DaftarNikahPage';
import { RekomendasiNikahPage } from './pages/RekomendasiNikahPage';
import { RiwayatPage } from './pages/RiwayatPage';
import { ProfilDesaPage } from './pages/ProfilDesaPage';
import { AdminJadwalPage } from './pages/AdminJadwalPage';
import { AdminPendaftaranPage } from './pages/AdminPendaftaranPage';
import { AdminDesaManagePage } from './pages/AdminDesaManagePage';
import { ProfilKuaPage } from './pages/ProfilKuaPage';
import { PanduanDeployPage } from './pages/PanduanDeployPage';
import { StandarPelayananPage } from './pages/StandarPelayananPage';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              {/* Public Access (No Login Required) */}
              <Route path="/" element={<DashboardPage />} />
              <Route path="/standar-pelayanan" element={<StandarPelayananPage />} />
              <Route path="/kalkulator" element={<CalculatorPage />} />
              <Route path="/masuk" element={<LoginPage />} />
              <Route path="/panduan-deploy" element={<PanduanDeployPage />} />

              {/* Authenticated Access (Umum, Admin Desa, Admin KUA) */}
              <Route
                path="/daftar-nikah"
                element={
                  <AuthGuard>
                    <DaftarNikahPage />
                  </AuthGuard>
                }
              />
              <Route
                path="/rekomendasi-nikah"
                element={
                  <AuthGuard>
                    <RekomendasiNikahPage />
                  </AuthGuard>
                }
              />
              <Route
                path="/riwayat"
                element={
                  <AuthGuard>
                    <RiwayatPage />
                  </AuthGuard>
                }
              />

              {/* Admin Desa Access */}
              <Route
                path="/profil-desa"
                element={
                  <RoleRoute role={['admin_desa', 'admin_kua']}>
                    <ProfilDesaPage />
                  </RoleRoute>
                }
              />

              {/* Admin KUA Only Routes */}
              <Route
                path="/admin/jadwal"
                element={
                  <RoleRoute role="admin_kua">
                    <AdminJadwalPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin/pendaftaran"
                element={
                  <RoleRoute role="admin_kua">
                    <AdminPendaftaranPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin/desa"
                element={
                  <RoleRoute role="admin_kua">
                    <AdminDesaManagePage />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin/profil"
                element={
                  <RoleRoute role="admin_kua">
                    <ProfilKuaPage />
                  </RoleRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
