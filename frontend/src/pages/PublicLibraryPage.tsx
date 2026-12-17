import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { Book, Category, PaginatedBooksResponse } from '../types';
import { EnquiryModal } from '../components/EnquiryModal';
import { LibraryMascot } from '../components/LibraryMascot';
import { FloatingOwl } from '../components/FloatingOwl';
import { Pagination } from '../components/Pagination';

export function PublicLibraryPage() {
  const { siteLang, pick } = useLanguage();
  const [books, setBooks] = useState<Book[]>([]);
  const [totalBooks, setTotalBooks] = useState(0);
  const [availableCount, setAvailableCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(24);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState<string>('ALL');
  const [categoryNumber, setCategoryNumber] = useState<string>('ALL');
  const [availability, setAvailability] = useState<string>('AVAILABLE');

  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [owlTip, setOwlTip] = useState<string | undefined>(undefined);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', String(limit));
      if (search.trim()) params.set('search', search.trim());
      if (language !== 'ALL') params.set('language', language);
      if (categoryNumber !== 'ALL') params.set('categoryNumber', categoryNumber);
      if (availability === 'AVAILABLE') params.set('available', 'true');
      if (availability === 'UNAVAILABLE') params.set('available', 'false');

      const data = await api.get<PaginatedBooksResponse>(
        `/books?${params.toString()}`,
      );
      setBooks(data.items);
      setTotalBooks(data.total);
      setAvailableCount(data.availableCount);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [search, language, categoryNumber, availability, page, limit]);

  useEffect(() => {
    api
      .get<Category[]>('/categories')
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBooks();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadBooks]);

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    document.getElementById('catalogue-list')?.scrollIntoView({
      behavior: 'smooth',
    });
  };

  return (
    <main>
      <section className="hero" aria-label="Library overview">
        <div className="container">
          <p className="hero__eyebrow">
            <b>
              {siteLang === 'ml'
                ? 'ഞങ്ങളുടെ ലക്ഷ്യം · DHOHSS · യൂണിറ്റ് 301'
                : 'OUR MISSION · DHOHSS · UNIT 301'}
            </b>{' '}
            ·{' '}
            {pick(
              'BOOKS FOR OUR NEIGHBOURS',
              'അയൽക്കാർക്കായി പുസ്തകങ്ങൾ',
            )}
          </p>

          <div className="hero__grid">
            <div>
              <h1 className="hero__title-left">
                {siteLang === 'en' ? (
                  <>
                    Old library cards <em>no more.</em>
                  </>
                ) : siteLang === 'ml' ? (
                  <>
                    പഴയ ലൈബ്രറി കാർഡ് <em>ഇനി വേണ്ട.</em>
                  </>
                ) : (
                  <>
                    പഴയ ലൈബ്രറി കാർഡ് <em>ഇനി വേണ്ട.</em>
                  </>
                )}
              </h1>
              <p className="hero__sub">
                {siteLang === 'ml' ? (
                  <>
                    <strong>DHOHSS NSS യൂണിറ്റ് 301</strong> അയൽക്കാർക്കായി
                    സ്കൂൾ ലൈബ്രറിയിലെ പുസ്തകങ്ങൾ നൽകുന്നു. ലോഗിൻ ഇല്ലാതെ
                    മലയാളം, ഇംഗ്ലീഷ് പുസ്തകങ്ങൾ തിരഞ്ഞെടുത്ത്{' '}
                    <strong>Enquiry</strong> നൽകൂ —{' '}
                    <strong>NSS വൊളന്റിയർ</strong> പുസ്തകം വീട്ടിലെത്തിക്കും.
                  </>
                ) : siteLang === 'en' ? (
                  <>
                    <strong>DHOHSS NSS Unit 301</strong> is providing school
                    library books for our neighbours. Browse available Malayalam
                    &amp; English books with no login, tap{' '}
                    <strong>Enquiry</strong>, and an{' '}
                    <strong>NSS Volunteer</strong> will deliver the book to your
                    home.
                  </>
                ) : (
                  <>
                    <strong>DHOHSS NSS Unit 301</strong> is providing school
                    library books for our neighbours (അയൽക്കാർക്കായി
                    പുസ്തകങ്ങൾ). Browse with no login, tap{' '}
                    <strong>Enquiry</strong>, and an{' '}
                    <strong>NSS Volunteer</strong> will deliver it to your home.
                  </>
                )}
              </p>
              <div className="hero__cta-row">
                <a className="btn btn-primary" href="#catalogue">
                  {pick('Browse Books', 'പുസ്തകങ്ങൾ കാണുക')}{' '}
                  <span aria-hidden="true">→</span>
                </a>
                <a className="btn btn-outline" href="#mission">
                  {siteLang === 'ml'
                    ? `ഞങ്ങളുടെ ലക്ഷ്യം (${availableCount} ലഭ്യം)`
                    : `Our Mission (${availableCount} Ready)`}
                </a>
              </div>
            </div>

            <div className="hero__mascot-stage">
              <LibraryMascot />
            </div>

            <div className="hero__right-col">
              <h2 className="hero__title-right">
                {siteLang === 'ml' ? (
                  <>
                    <em>DHOHSS</em>
                    <em>യൂണിറ്റ് 301</em>
                    <em>അയൽക്കാർക്കായി.</em>
                  </>
                ) : (
                  <>
                    <em>DHOHSS</em>
                    <em>Unit 301</em>
                    <em>For Neighbours.</em>
                  </>
                )}
              </h2>

              <div className="hero__note" aria-hidden="true">
                <p>
                  {siteLang === 'ml' ? (
                    <>
                      <b>നമസ്തേ!</b> യൂണിറ്റ് 301 കൂട്ടുകാർ.
                      <br />
                      അയൽക്കാർക്കായി പുസ്തകങ്ങൾ!
                    </>
                  ) : (
                    <>
                      <b>Namaste!</b> Unit 301 buddies.
                      <br />
                      Books for our neighbours!
                    </>
                  )}
                </p>
                <svg className="note-arrow" viewBox="0 0 120 70">
                  <path d="M112 8 C 92 12, 64 18, 48 36 S 24 58, 10 60" />
                  <path d="M21 51 L 9 60 L 22 65" />
                </svg>
              </div>

              <div className="hero-stats">
                <div className="hero-stat">
                  <strong>{totalBooks}</strong>
                  <span>{pick('Total Matching', 'ആകെ പുസ്തകങ്ങൾ')}</span>
                </div>
                <div className="hero-stat">
                  <strong>{availableCount}</strong>
                  <span>{pick('Available', 'ലഭ്യം')}</span>
                </div>
                <div className="hero-stat">
                  <strong>{categories.length}</strong>
                  <span>{pick('Categories', 'വിഭാഗങ്ങൾ')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          <span>DHOHSS NSS UNIT 301</span>
          <b>✦</b>
          <span>
            {siteLang === 'ml'
              ? 'ഞങ്ങളുടെ ലക്ഷ്യം: അയൽക്കാർക്കായി പുസ്തകങ്ങൾ'
              : 'OUR MISSION: BOOKS FOR OUR NEIGHBOURS'}
          </span>
          <b>✦</b>
          <span>
            {siteLang === 'ml'
              ? 'NSS വൊളന്റിയർ വിതരണം'
              : 'DELIVERED BY NSS VOLUNTEERS'}
          </span>
          <b>✦</b>
          <span>മലയാളം പുസ്തകങ്ങൾ</span>
          <b>✦</b>
          <span>ENGLISH BOOKS</span>
          <b>✦</b>
          <span>DHOHSS NSS UNIT 301</span>
          <b>✦</b>
          <span>
            {siteLang === 'ml'
              ? 'ഞങ്ങളുടെ ലക്ഷ്യം: അയൽക്കാർക്കായി പുസ്തകങ്ങൾ'
              : 'OUR MISSION: BOOKS FOR OUR NEIGHBOURS'}
          </span>
          <b>✦</b>
          <span>
            {siteLang === 'ml'
              ? 'NSS വൊളന്റിയർ വിതരണം'
              : 'DELIVERED BY NSS VOLUNTEERS'}
          </span>
          <b>✦</b>
          <span>മലയാളം പുസ്തകങ്ങൾ</span>
          <b>✦</b>
          <span>ENGLISH BOOKS</span>
          <b>✦</b>
        </div>
      </div>

      <div className="container" id="catalogue">
        <section
          id="mission"
          className="mission-pad"
          aria-labelledby="mission-heading"
        >
          <div>
            <p className="mission-pad__eyebrow">
              {siteLang === 'ml'
                ? 'ഞങ്ങളുടെ ലക്ഷ്യം · DHOHSS · എൻ.എസ്.എസ് യൂണിറ്റ് 301'
                : 'OUR MISSION · DHOHSS · NSS UNIT 301'}
            </p>
            <h2 id="mission-heading">
              {siteLang === 'ml' ? (
                <>
                  സ്കൂൾ ലൈബ്രറി പുസ്തകങ്ങൾ <em>അയൽക്കാരിലേക്ക്.</em>
                </>
              ) : (
                <>
                  Bringing school library books to our <em>neighbours.</em>
                </>
              )}
            </h2>
            <p>
              {siteLang === 'ml' ? (
                <>
                  <strong>DHOHSS, NSS യൂണിറ്റ് 301</strong> സമീപപ്രദേശത്തെ
                  അയൽക്കാർക്കായി മലയാളം &amp; ഇംഗ്ലീഷ് പുസ്തകങ്ങൾ നൽകുന്നു.
                  ഇംഗ്ലീഷ്, മലയാളം, അല്ലെങ്കിൽ മംഗ്ലീഷിൽ തിരയൂ, ലഭ്യമായ
                  പുസ്തകത്തിൽ <strong>Enquiry</strong> അമർത്തൂ — അംഗീകരിച്ചാൽ
                  യൂണിറ്റ് 301 NSS വൊളന്റിയർ പുസ്തകം നിങ്ങളുടെ സ്ഥലത്ത്
                  എത്തിക്കും.
                </>
              ) : siteLang === 'en' ? (
                <>
                  <strong>DHOHSS, NSS Unit 301</strong> is providing Malayalam
                  &amp; English books for our neighbours in the surrounding
                  community. Search in English, മലയാളം, or Manglish, click{' '}
                  <strong>Enquiry</strong> on any available book, and once
                  approved, a Unit 301 NSS Volunteer will bring it straight to
                  your locality.
                </>
              ) : (
                <>
                  <strong>DHOHSS, NSS Unit 301</strong> is providing Malayalam
                  &amp; English books for our neighbours (അയൽക്കാർക്കായി
                  പുസ്തകങ്ങൾ). Search in English, മലയാളം, or Manglish, click{' '}
                  <strong>Enquiry</strong>, and once approved, a Unit 301 NSS
                  Volunteer will deliver it to your locality.
                </>
              )}
            </p>
          </div>
          <div className="mission-stamp" aria-hidden="true">
            DHOHSS
            <br />
            NSS UNIT
            <br />
            301
          </div>
        </section>

        <section
          className="nss-strip"
          aria-label="How NSS volunteer book delivery works"
        >
          <div className="nss-step">
            <div className="nss-step__head">
              <span className="nss-step__no">1</span>
              <h3>{pick('Pick an Available Book', 'പുസ്തകം തിരഞ്ഞെടുക്കുക')}</h3>
            </div>
            <p>
              {siteLang === 'ml'
                ? 'അക്കൗണ്ട് ഇല്ലാതെ തന്നെ മലയാളം & ഇംഗ്ലീഷ് പുസ്തകങ്ങൾ ഇവിടെ തിരയാം.'
                : 'Neighbours in the nearby locality can browse Malayalam & English books here without creating an account.'}
            </p>
          </div>
          <div className="nss-step">
            <div className="nss-step__head">
              <span className="nss-step__no">2</span>
              <h3>{pick('Send Your Enquiry', 'അപേക്ഷ അയക്കുക')}</h3>
            </div>
            <p>
              {siteLang === 'ml'
                ? 'സാധാരണ / പാലിയേറ്റീവ് വിഭാഗം തിരഞ്ഞെടുത്ത് പേര്, ഫോൺ, സ്ഥലം, അടയാളം നൽകുക.'
                : 'Click Enquiry, choose Normal or Palliative, and enter Name, Phone, Place, and optional Landmark.'}
            </p>
          </div>
          <div className="nss-step">
            <div className="nss-step__head">
              <span className="nss-step__no">3</span>
              <h3>{pick('NSS Volunteer Delivery', 'NSS വൊളന്റിയർ വിതരണം')}</h3>
            </div>
            <p>
              {siteLang === 'ml'
                ? 'അഡ്മിൻ അംഗീകരിച്ചാൽ Unit 301 NSS വൊളന്റിയർ പുസ്തകം നിങ്ങളുടെ അരികിൽ എത്തിക്കും.'
                : 'Once approved by the admin, the book is passed to a Unit 301 NSS Volunteer who delivers it to your location.'}
            </p>
          </div>
        </section>

        <section className="filter-panel" aria-label="Search and filter books">
          <search>
            <form
              className="filter-grid"
              onSubmit={(e) => {
                e.preventDefault();
                loadBooks();
              }}
            >
              <div className="field">
                <label htmlFor="book-search">
                  {pick(
                    'Search (English, മലയാളം, Manglish)',
                    'തിരയുക (മലയാളം, English, Manglish)',
                  )}
                </label>
                <input
                  id="book-search"
                  name="search"
                  type="search"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder={
                    siteLang === 'ml'
                      ? 'ഉദാ: കഥാബീജം, ബഷീർ, kadha, wings of fire...'
                      : "Try: 'wings of fire', 'ബഷീർ', 'baalyakaalasakhi', 'ente kadha'..."
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="filter-language">
                  {pick('Language', 'ഭാഷ')}
                </label>
                <select
                  id="filter-language"
                  name="language"
                  value={language}
                  onChange={(e) => {
                    setLanguage(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="ALL">
                    {pick('All Languages', 'എല്ലാ ഭാഷകളും')}
                  </option>
                  <option value="MALAYALAM">Malayalam (മലയാളം)</option>
                  <option value="ENGLISH">English</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="filter-category">
                  {pick('Category (by Number)', 'വിഭാഗം (നമ്പർ പ്രകാരം)')}
                </label>
                <select
                  id="filter-category"
                  name="categoryNumber"
                  value={categoryNumber}
                  onChange={(e) => {
                    setCategoryNumber(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="ALL">
                    {pick('All Categories', 'എല്ലാ വിഭാഗങ്ങളും')}
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={String(cat.codeNumber)}>
                      #{cat.codeNumber} — {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="filter-availability">
                  {pick('Availability', 'ലഭ്യത')}
                </label>
                <select
                  id="filter-availability"
                  name="availability"
                  value={availability}
                  onChange={(e) => {
                    setAvailability(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="AVAILABLE">
                    {pick('Available Only', 'ലഭ്യമായവ മാത്രം')}
                  </option>
                  <option value="ALL">
                    {pick('All Books', 'എല്ലാ പുസ്തകങ്ങളും')}
                  </option>
                  <option value="UNAVAILABLE">
                    {pick('Not Available', 'ലഭ്യമല്ലാത്തവ')}
                  </option>
                </select>
              </div>
            </form>
          </search>
        </section>

        <div className="section-head" id="catalogue-list">
          <h2>
            {siteLang === 'ml' ? (
              <>
                ലൈബ്രറി <em>പുസ്തകശേഖരം</em>
              </>
            ) : (
              <>
                Library <em>Catalogue</em>
              </>
            )}
          </h2>
          <span className="field-hint">
            {siteLang === 'ml'
              ? `ആകെ ${totalBooks} പുസ്തകങ്ങൾ (പേജ് ${page}/${totalPages})`
              : `${totalBooks} matching book(s) • Page ${page} of ${totalPages}`}
          </span>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="empty-state">
            {pick('Loading library catalogue...', 'പുസ്തക വിവരങ്ങൾ ലോഡ് ചെയ്യുന്നു...')}
          </div>
        ) : books.length === 0 ? (
          <div className="empty-state">
            <p>
              {pick(
                'No books match your current filters. Try switching Availability to All Books or clearing your search.',
                'ഈ തിരയലിൽ പുസ്തകങ്ങൾ കണ്ടെത്തിയില്ല. ലഭ്യത "എല്ലാ പുസ്തകങ്ങളും" എന്നാക്കി നോക്കൂ.',
              )}
            </p>
          </div>
        ) : (
          <div className="books-grid">
            {books.map((book) => (
              <article key={book.id} className="book-card">
                <div>
                  <div className="book-card-top">
                    <span
                      className={`badge ${
                        book.language === 'MALAYALAM'
                          ? 'badge-malayalam'
                          : 'badge-english'
                      }`}
                    >
                      {book.language === 'MALAYALAM'
                        ? 'മലയാളം · Malayalam'
                        : 'English'}
                    </span>
                    <span
                      className={`badge ${
                        book.isAvailable
                          ? 'badge-available'
                          : 'badge-unavailable'
                      }`}
                    >
                      {book.isAvailable
                        ? pick('Available', 'ലഭ്യം')
                        : pick('Not Available', 'ലഭ്യമല്ല')}
                    </span>
                  </div>

                  {book.titleMalayalam && (
                    <h3 className="book-title-ml" lang="ml">
                      {book.titleMalayalam}
                    </h3>
                  )}
                  <h3 className="book-title">{book.title}</h3>

                  <p className="book-author">
                    {siteLang === 'ml' ? 'രചന: ' : 'by '}
                    {book.authorMalayalam
                      ? `${book.authorMalayalam} (${book.author})`
                      : book.author}
                  </p>

                  <div className="book-meta">
                    <span className="badge badge-category">
                      #{book.category?.codeNumber}: {book.category?.name}
                    </span>
                    {book.bookCode && <span>Acc: {book.bookCode}</span>}
                    {book.callNo && <span>Call: {book.callNo}</span>}
                    {book.shelfLocation && (
                      <span>Shelf: {book.shelfLocation}</span>
                    )}
                    {book.section && <span>{book.section}</span>}
                    {book.genreMalayalam && (
                      <span lang="ml">{book.genreMalayalam}</span>
                    )}
                  </div>

                  {book.description && (
                    <p className="book-desc">{book.description}</p>
                  )}
                </div>

                <div>
                  {book.isAvailable ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                      onClick={() => {
                        setSelectedBook(book);
                        setOwlTip(
                          pick(
                            'Great pick! Enter your place & request type.',
                            'നല്ല തിരഞ്ഞെടുപ്പ്! നിങ്ങളുടെ സ്ഥലം നൽകൂ.',
                          ),
                        );
                      }}
                    >
                      {pick('Enquiry', 'അപേക്ഷിക്കുക')}{' '}
                      <span aria-hidden="true">→</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ width: '100%' }}
                      disabled
                    >
                      {pick('Currently Not Available', 'ഇപ്പോൾ ലഭ്യമല്ല')}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          total={totalBooks}
          limit={limit}
          onPageChange={handlePageChange}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </div>

      <EnquiryModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onSubmitted={() => {
          setOwlTip(
            pick(
              'Sent! An NSS Unit 301 volunteer will deliver after approval.',
              'അപേക്ഷ അയച്ചു! അംഗീകരിച്ചാൽ NSS വൊളന്റിയർ എത്തിക്കും.',
            ),
          );
          loadBooks();
        }}
      />

      <FloatingOwl customMessage={owlTip} />
    </main>
  );
}
