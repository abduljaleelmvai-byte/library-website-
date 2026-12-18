import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useLanguage } from '../context/LanguageContext';

export interface NewArrivalItem {
  id: string;
  title: string | null;
  createdAt: string;
  imageUrl: string;
}

const SLIDE_MS = 3800;

/**
 * "New Arrivals" box: the cover pages uploaded in the admin dashboard,
 * shown one by one as a stacked deck of books.
 */
export function NewArrivals() {
  const { pick, siteLang } = useLanguage();
  const [items, setItems] = useState<NewArrivalItem[] | null>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    api
      .get<NewArrivalItem[]>('/new-arrivals')
      .then(setItems)
      .catch(() => setItems([]));
  }, []);

  const count = items?.length ?? 0;

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = window.setInterval(
      () => setActive((i) => (i + 1) % count),
      SLIDE_MS,
    );
    return () => window.clearInterval(timer);
  }, [paused, count]);

  useEffect(() => {
    if (active >= count && count > 0) setActive(0);
  }, [active, count]);

  const go = (step: number) => setActive((i) => (i + step + count) % count);
  const current = items?.[active];

  return (
    <div
      className="new-arrivals"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className="new-arrivals__tag" aria-hidden="true">
        {pick('New', 'പുതിയത്', ' / ')}
      </span>

      <div className="new-arrivals__deck" aria-hidden={count === 0}>
        {count === 0 ? (
          <div className="new-arrivals__empty-cover">
            <span>📚</span>
          </div>
        ) : (
          items!.map((item, i) => {
            const pos = (i - active + count) % count;
            const slot =
              pos === 0
                ? 'front'
                : pos === 1
                  ? 'next'
                  : pos === 2
                    ? 'later'
                    : pos === count - 1
                      ? 'gone'
                      : 'hidden';
            return (
              <figure
                key={item.id}
                className="na-book"
                data-slot={slot}
                onClick={() => pos !== 0 && setActive(i)}
              >
                <img
                  src={item.imageUrl}
                  alt={item.title ? `Cover of ${item.title}` : 'New arrival cover'}
                  loading={i < 3 ? 'eager' : 'lazy'}
                  draggable={false}
                />
              </figure>
            );
          })
        )}
      </div>

      <div className="new-arrivals__info">
        <h2 id="mission-heading" className="new-arrivals__heading">
          {siteLang === 'both' ? (
            <>
              New Arrivals
              <span className="new-arrivals__heading-ml" lang="ml">
                <span className="new-arrivals__vibrant">പുതിയ പുസ്തകങ്ങൾ</span>
              </span>
            </>
          ) : siteLang === 'ml' ? (
            <span className="new-arrivals__vibrant">പുതിയ പുസ്തകങ്ങൾ</span>
          ) : (
            pick('New Arrivals', 'പുതിയ പുസ്തകങ്ങൾ')
          )}
        </h2>

        {count === 0 ? (
          <p className="new-arrivals__title">
            {pick(
              'New books are on their way — check back soon!',
              'പുതിയ പുസ്തകങ്ങൾ ഉടൻ എത്തും!',
            )}
          </p>
        ) : (
          <>
            <p className="new-arrivals__title" key={current?.id} aria-live="polite">
              {current?.title || pick('A new book for you', 'നിങ്ങൾക്കായി പുതിയൊരു പുസ്തകം')}
            </p>
            <div className="new-arrivals__controls">
              <button
                type="button"
                className="new-arrivals__arrow"
                onClick={() => go(-1)}
                aria-label="Previous cover"
                disabled={count < 2}
              >
                ‹
              </button>
              <span className="new-arrivals__count">
                {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="new-arrivals__arrow"
                onClick={() => go(1)}
                aria-label="Next cover"
                disabled={count < 2}
              >
                ›
              </button>
            </div>
            <div className="new-arrivals__bar" aria-hidden="true">
              <span
                key={`${active}-${paused}`}
                className="new-arrivals__bar-fill"
                data-paused={paused || count < 2}
                style={{ animationDuration: `${SLIDE_MS}ms` }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
