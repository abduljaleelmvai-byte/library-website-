import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export function Header() {
  const { user, loading, logout } = useAuth();
  const { siteLang, setSiteLang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            ഗ
          </span>
          <span className="brand-text">
            <strong>
              {siteLang === 'ml'
                ? 'DHOHSS · യൂണിറ്റ് 301'
                : 'DHOHSS · NSS Unit 301'}
            </strong>
            <span>
              {siteLang === 'ml'
                ? 'അയൽക്കാർക്കായി പുസ്തകങ്ങൾ'
                : 'Books for Our Neighbours'}
            </span>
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
