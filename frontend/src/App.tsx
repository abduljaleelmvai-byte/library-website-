import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Header } from './components/Header';
import { PublicLibraryPage } from './pages/PublicLibraryPage';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="container" style={{ paddingBlock: '3rem' }}>
        Checking session...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function Footer() {
  const { pick } = useLanguage();
  return (
    <footer className="site-footer">
      {pick(
        'Our Mission · DHOHSS · NSS Unit 301 — Providing Malayalam & English Library Books for Our Neighbours',
        'ഞങ്ങളുടെ ലക്ഷ്യം · DHOHSS · NSS യൂണിറ്റ് 301 — അയൽക്കാർക്കായി മലയാളം & ഇംഗ്ലീഷ് ലൈബ്രറി പുസ്തകങ്ങൾ',
      )}
    </footer>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="grain" aria-hidden="true" />
          <Header />
          <Routes>
            <Route path="/" element={<PublicLibraryPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedAdminRoute>
                  <AdminDashboardPage initialTab="enquiries" />
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/analytics"
              element={
                <ProtectedAdminRoute>
                  <AdminDashboardPage initialTab="analytics" />
                </ProtectedAdminRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Footer />
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
