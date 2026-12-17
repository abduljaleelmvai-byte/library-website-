import { useLanguage } from '../context/LanguageContext';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (nextPage: number) => void;
  onLimitChange?: (nextLimit: number) => void;
}

function getVisiblePages(current: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  if (current > 3) pages.push('ellipsis');

  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (current < totalPages - 2) pages.push('ellipsis');
  pages.push(totalPages);
  return pages;
}

export function Pagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  onLimitChange,
}: PaginationProps) {
  const { siteLang } = useLanguage();

  if (total === 0) return null;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);
  const pages = getVisiblePages(page, totalPages);

  return (
    <nav
      className="pagination"
      aria-label={siteLang === 'ml' ? 'പേജ് നാവിഗേഷൻ' : 'Pagination'}
    >
      <span className="pagination__info">
        {siteLang === 'ml'
          ? `${startItem}–${endItem} / ${total} പുസ്തകങ്ങൾ`
          : `Showing ${startItem}–${endItem} of ${total}`}
      </span>

      <div className="pagination__controls">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          ← {siteLang === 'ml' ? 'മുമ്പത്തെത്' : 'Previous'}
        </button>

        <div className="pagination__pages">
          {pages.map((p, idx) =>
            p === 'ellipsis' ? (
              <span key={`e-${idx}`} className="pagination__dots" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                className={`page-num ${p === page ? 'is-active' : ''}`}
                aria-current={p === page ? 'page' : undefined}
                onClick={() => onPageChange(p)}
              >
                {p}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          {siteLang === 'ml' ? 'അടുത്തത്' : 'Next'} →
        </button>
      </div>

      {onLimitChange && (
        <div className="pagination__limit">
          <label htmlFor="per-page-select">
            {siteLang === 'ml' ? 'ഒരു പേജിൽ' : 'Per page'}
          </label>
          <select
            id="per-page-select"
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
          >
            <option value={12}>12</option>
            <option value={24}>24</option>
            <option value={48}>48</option>
            <option value={96}>96</option>
          </select>
        </div>
      )}
    </nav>
  );
}
