import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const SCROLL_TOP_REVEAL_PX = 80;
const SCROLL_DELTA_THRESHOLD_PX = 8;

export function Header() {
  const { user, loading, logout } = useAuth();
  const { siteLang, setSiteLang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    setHidden(false);
    lastScrollY.current = typeof window !== 'undefined' ? window.scrollY : 0;
  }, [location.pathname]);

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    let frameId = 0;

    const updateOnScroll = () => {
      frameId = 0;
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastScrollY.current;

      if (currentY <= SCROLL_TOP_REVEAL_PX) {
        setHidden(false);
        lastScrollY.current = currentY;
        return;
      }

      if (Math.abs(delta) < SCROLL_DELTA_THRESHOLD_PX) {
        return;
      }

      setHidden(delta > 0);
      lastScrollY.current = currentY;
    };

    const handleScroll = () => {
      if (frameId === 0) {
        frameId = window.requestAnimationFrame(updateOnScroll);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className={`site-header${hidden ? ' site-header--hidden' : ''}`}>
      <div className="container site-header-inner">
        <Link to="/" className="brand">
          <span className="brand-mark brand-mark--logo">
            <img src="/logos/irinas-library-logo.png" alt="Irina's Library logo" />
          </span>
          <span className="brand-text">
            <strong className="brand-title">
              <span className="brand-title__irina">Irina's</span>{' '}
              <span className="visually-hidden">Library</span>
              <span className="brand-title__library" aria-hidden="true">
                {'Library'.split('').map((letter, i) => (
                  <span key={i} className="brand-letter">
                    {letter}
                  </span>
                ))}
              </span>
            </strong>
            <span className="brand-sub">
              <span className="brand-sub__school">DHOHSS</span>{' '}
              <span className="brand-sub__place">Pookkarathara</span>
            </span>
          </span>
          <span className="brand-mark brand-mark--logo">
            <img src="/logos/dhohss-crest.png" alt="DHOHSS (Darul Hidaya) crest" />
          </span>
        </Link>

        <nav className="header-nav" aria-label="Main navigation">
          <div className="lang" role="group" aria-label="Website language">
            <button
              type="button"
              aria-pressed={siteLang === 'both'}
              onClick={() => setSiteLang('both')}
            >
              En + മ
            </button>
            <button
              type="button"
              aria-pressed={siteLang === 'en'}
              onClick={() => setSiteLang('en')}
            >
              English
            </button>
            <button
              type="button"
              aria-pressed={siteLang === 'ml'}
              onClick={() => setSiteLang('ml')}
            >
              മലയാളം
            </button>
          </div>

          <Link
            to="/reviews"
            className={`btn btn-sm ${
              location.pathname === '/reviews' ? 'btn-primary' : 'btn-outline'
            }`}
          >
            {siteLang === 'ml' ? 'പുസ്തക നിരൂപണം' : 'Book Reviews'}
          </Link>
          <Link
            to="/"
            className={`btn btn-sm ${
              location.pathname === '/' ? 'btn-primary' : 'btn-outline'
            }`}
          >
            {siteLang === 'ml' ? 'പുസ്തകങ്ങൾ' : 'Browse Books'}
          </Link>

          {!loading && user ? (
            <>
              <Link
                to="/admin"
                className={`btn btn-sm ${
                  location.pathname === '/admin' ? 'btn-primary' : 'btn-outline'
                }`}
              >
                {siteLang === 'ml' ? 'അഡ്മിൻ' : 'Admin'}
              </Link>
              <Link
                to="/analytics"
                className={`btn btn-sm ${
                  location.pathname === '/analytics'
                    ? 'btn-primary'
                    : 'btn-outline'
                }`}
              >
                {siteLang === 'ml' ? 'അനലിറ്റിക്സ്' : 'Analytics'}
              </Link>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={handleLogout}
              >
                {siteLang === 'ml' ? 'ലോഗൗട്ട്' : 'Logout'}
              </button>
            </>
          ) : !loading ? (
            <Link to="/login" className="btn btn-sm btn-outline">
              {siteLang === 'ml' ? 'അഡ്മിൻ ലോഗിൻ' : 'Admin Login'}
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
