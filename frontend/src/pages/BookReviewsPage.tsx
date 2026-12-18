import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useLanguage } from '../context/LanguageContext';

export interface ReviewVideoItem {
  id: string;
  title: string;
  description: string | null;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  videoUrl: string;
}

/** Public page listing the book review videos uploaded by the admin. */
export function BookReviewsPage() {
  const { pick } = useLanguage();
  const [videos, setVideos] = useState<ReviewVideoItem[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<ReviewVideoItem[]>('/book-reviews')
      .then(setVideos)
      .catch((err) => setError((err as Error).message));
  }, []);

  return (
    <main className="container reviews-page">
      <header className="reviews-page__head">
        <p className="reviews-page__eyebrow">{pick('Watch & get inspired', 'കാണൂ, വായിക്കാൻ പ്രചോദനം നേടൂ')}</p>
        <h1>{pick('Book Reviews', 'പുസ്തക നിരൂപണങ്ങൾ')}</h1>
        <p className="field-hint">
          {pick(
            'Short video reviews of books from our library, by our students and readers.',
            'ഞങ്ങളുടെ ലൈബ്രറിയിലെ പുസ്തകങ്ങളെക്കുറിച്ച് വിദ്യാർത്ഥികളും വായനക്കാരും തയ്യാറാക്കിയ വീഡിയോ നിരൂപണങ്ങൾ.',
          )}
        </p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {videos === null && !error ? (
        <p className="field-hint">{pick('Loading...', 'ലോഡ് ചെയ്യുന്നു...')}</p>
      ) : videos && videos.length === 0 ? (
        <div className="panel-card reviews-empty">
          <span aria-hidden="true">🎬</span>
          <p>{pick('Book review videos are coming soon!', 'പുസ്തക നിരൂപണ വീഡിയോകൾ ഉടൻ വരുന്നു!')}</p>
        </div>
      ) : (
        <div className="reviews-grid">
          {videos?.map((v) => (
            <article className="review-card" key={v.id}>
              <video controls preload="metadata" playsInline>
                <source src={v.videoUrl} type={v.mimeType} />
              </video>
              <div className="review-card__body">
                <h2>{v.title}</h2>
                {v.description && <p>{v.description}</p>}
                <small className="field-hint">{new Date(v.createdAt).toLocaleDateString()}</small>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
