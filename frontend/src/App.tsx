import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Header } from './components/Header';
import { PromotersStrip } from './components/PromotersStrip';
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

      <PromotersStrip />

      <address className="footer-address" aria-label="Library address and contact">
        <span className="footer-address__item">
          <span aria-hidden="true">📍</span>
          DHOHSS Pookkarathara, Edappal, Malappuram Dist, Kerala, India
        </span>
        <span className="footer-address__item">
          <span aria-hidden="true">📞</span>
          Ph:{' '}
          <a href="tel:+919447676321">9447676321</a>
        </span>
        <span className="footer-address__item">
          <span aria-hidden="true">✉️</span>
          Email:{' '}
          <a href="mailto:irinaslibrary@gmail.com">irinaslibrary@gmail.com</a>
        </span>
      </address>
    </footer>
  );
}

const SITE_ORIGIN = 'https://dhohsslibrary.com';

const ROUTE_SEO: Record<
  string,
  { title: string; description: string; robots: string }
> = {
  '/': {
    title: "Irina's Library DHOHSS Pookkarathara",
    description:
      "Irina's Library by DHOHSS Pookkarathara (NSS Unit 301). Browse Malayalam and English school library books, request community delivery through NSS volunteers, watch student book reviews, or donate books.",
    robots: 'index, follow',
  },
  '/reviews': {
    title: "Book Reviews | Irina's Library DHOHSS Pookkarathara",
    description:
      "Watch short video book reviews by students and readers from Irina's Library at DHOHSS Pookkarathara (NSS Unit 301).",
    robots: 'index, follow',
  },
  '/login': {
    title: "Admin Login | Irina's Library DHOHSS Pookkarathara",
    description: "Staff login for Irina's Library DHOHSS Pookkarathara.",
    robots: 'noindex, nofollow',
  },
  '/admin': {
    title: "Admin Dashboard | Irina's Library DHOHSS Pookkarathara",
    description: "Library administration dashboard.",
    robots: 'noindex, nofollow',
  },
  '/analytics': {
    title: "Analytics | Irina's Library DHOHSS Pookkarathara",
    description: "Library analytics dashboard.",
    robots: 'noindex, nofollow',
  },
};

function RouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = ROUTE_SEO[pathname] ?? ROUTE_SEO['/'];
    document.title = meta.title;

    const setMeta = (name: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('name', name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('description', meta.description);
    setMeta('robots', meta.robots);

    const canonicalHref = `${SITE_ORIGIN}${pathname === '/reviews' ? '/reviews' : '/'}`;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);
  }, [pathname]);

  return null;
}

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <RouteSeo />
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
