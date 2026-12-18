import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client';

interface CheckedOutBook {
  id: string;
  bookCode: string | null;
  title: string;
  titleMalayalam: string | null;
  language: 'MALAYALAM' | 'ENGLISH';
}

interface UpdateResult {
  checkedOutCount: number;
  availableCount: number;
  notFound: string[];
}

/** Split what the admin typed into book numbers (comma, space or new line). */
const parseNumbers = (text: string) =>
  Array.from(
    new Set(
      text
        .split(/[\s,;]+/)
        .map((n) => n.trim())
        .filter(Boolean),
    ),
  );

/**
 * Admin tab: type the book numbers (accession numbers) of every book that is
 * checked out. Those become Not Available; every other book becomes Available.
 */
export function CheckedOutAdmin({
  notify,
  onCountChange,
}: {
  notify: (type: 'success' | 'error', text: string) => void;
  onCountChange?: (count: number) => void;
}) {
  const [books, setBooks] = useState<CheckedOutBook[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<UpdateResult | null>(null);
  // Parent callbacks change every render; keep the latest in refs so the
  // list loads once instead of on every render.
  const notifyRef = useRef(notify);
  const countRef = useRef(onCountChange);
  notifyRef.current = notify;
  countRef.current = onCountChange;

  const load = useCallback(async (fillBox: boolean) => {
    setLoading(true);
    try {
      const rows = await api.get<CheckedOutBook[]>('/books/checked-out');
      setBooks(rows);
      countRef.current?.(rows.length);
      if (fillBox) {
        setText(
          rows
            .map((b) => b.bookCode)
            .filter(Boolean)
            .join(', '),
        );
      }
    } catch (err) {
      notifyRef.current('error', (err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(true).catch(() => {});
  }, [load]);

  const numbers = parseNumbers(text);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      numbers.length === 0 &&
      !window.confirm(
        'No book numbers entered. This will mark EVERY book as Available. Continue?',
      )
    ) {
      return;
    }
    setSaving(true);
    setResult(null);
    try {
      const res = await api.post<UpdateResult>('/books/checked-out', {
        numbers,
      });
      setResult(res);
      notify(
        'success',
        `Updated: ${res.checkedOutCount} book(s) checked out, ${res.availableCount} available.`,
      );
      await load(false);
    } catch (err) {
      notify('error', (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-label="Checked-out books">
      <div className="panel-card">
        <h2>Checked-Out Books</h2>
        <p className="field-hint">
          Enter the Book No. (Accession Number) of every book that is checked
          out now, separated by commas, spaces or new lines. When you press
          Update, these books are shown as <strong>Not Available</strong> on
          the first page and <strong>all other books become Available</strong>.
        </p>
        <form onSubmit={handleSave}>
          <div className="field">
            <label htmlFor="checked-out-numbers">
              Checked-out book numbers ({numbers.length})
            </label>
            <textarea
              id="checked-out-numbers"
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g. 449, 1631, 1620"
              spellCheck={false}
            />
          </div>
          <div className="row-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving || loading}
            >
              {saving ? 'Updating...' : 'Update Availability'}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              disabled={saving || loading}
              onClick={() => {
                setResult(null);
                load(true).catch(() => {});
              }}
            >
              Reset to current list
            </button>
          </div>
        </form>

        {result && (
          <div
            className={`alert ${result.notFound.length ? 'alert-error' : 'alert-success'}`}
            role="status"
            style={{ marginTop: '1rem' }}
          >
            {result.checkedOutCount} book(s) marked Not Available,{' '}
            {result.availableCount} book(s) Available.
            {result.notFound.length > 0 && (
              <>
                {' '}
                These numbers were not found in the library:{' '}
                <strong>{result.notFound.join(', ')}</strong>
              </>
            )}
          </div>
        )}
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby="checked-out-caption"
        className="table-wrapper"
      >
        <table className="data-table">
          <caption id="checked-out-caption" className="visually-hidden">
            Books currently checked out
          </caption>
          <thead>
            <tr>
              <th>Book No.</th>
              <th>Book Name</th>
              <th>Language</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3}>Loading...</td>
              </tr>
            ) : books.length === 0 ? (
              <tr>
                <td colSpan={3}>No books are checked out. All books are available.</td>
              </tr>
            ) : (
              books.map((b) => (
                <tr key={b.id}>
                  <th>{b.bookCode || '—'}</th>
                  <td data-label="Book Name">
                    {b.titleMalayalam && (
                      <span lang="ml">{b.titleMalayalam} · </span>
                    )}
                    {b.title}
                  </td>
                  <td data-label="Language">
                    {b.language === 'MALAYALAM' ? 'മലയാളം' : 'English'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
