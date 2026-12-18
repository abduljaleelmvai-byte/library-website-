import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Header } from './components/Header';
import { PublicLibraryPage } from './pages/PublicLibraryPage';
import { BookReviewsPage } from './pages/BookReviewsPage';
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

const QUOTE_EN = {
  text: 'A reader lives a thousand lives before he dies. The man who never reads lives only one.',
  by: 'George R. R. Martin',
};
const QUOTE_ML = {
  text: 'വായിച്ചാലും വളരും, വായിച്ചില്ലെങ്കിലും വളരും. വായിച്ചാൽ വിളയും, വായിച്ചില്ലെങ്കിൽ വളയും.',
  by: 'കുഞ്ഞുണ്ണി മാഷ്',
};

function FooterQuote({ quote, lang }: { quote: typeof QUOTE_EN; lang: string }) {
  return (
    <figure className="footer-quote" lang={lang}>
      <blockquote>“{quote.text}”</blockquote>
      <figcaption>— {quote.by}</figcaption>
    </figure>
  );
}

function Footer() {
  const { siteLang } = useLanguage();
  return (
    <footer className="site-footer">
      {siteLang !== 'en' && <FooterQuote quote={QUOTE_ML} lang="ml" />}
      {siteLang !== 'ml' && <FooterQuote quote={QUOTE_EN} lang="en" />}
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
            <Route path="/reviews" element={<BookReviewsPage />} />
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
