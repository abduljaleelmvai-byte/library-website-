import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Book, BookLanguage, Category } from '../types';
import { ModalDialog } from './ModalDialog';
import { catName, catNo } from '../categoryLabel';

interface NameSuggestion {
  en: string;
  ml: string | null;
}

type SuggestField = 'title' | 'author';

function SuggestList({
  items,
  onPick,
}: {
  items: NameSuggestion[];
  onPick: (item: NameSuggestion) => void;
}) {
  if (items.length === 0) return null;
  return (
    <ul className="name-suggest" role="listbox" aria-label="Existing names">
      {items.map((item) => (
        <li key={`${item.en}|${item.ml ?? ''}`} role="option" aria-selected="false">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onPick(item)}
          >
            {item.ml && (
              <span className="name-suggest__ml" lang="ml">
                {item.ml}
              </span>
            )}
            <span className="name-suggest__en">{item.en}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

interface BookFormModalProps {
  open: boolean;
  editingBook: Book | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}

export function BookFormModal({
  open,
  editingBook,
  categories,
  onClose,
  onSaved,
}: BookFormModalProps) {
  const [bookCode, setBookCode] = useState('');
  const [callNo, setCallNo] = useState('');
  const [title, setTitle] = useState('');
  const [titleMalayalam, setTitleMalayalam] = useState('');
  const [author, setAuthor] = useState('');
  const [authorMalayalam, setAuthorMalayalam] = useState('');
  const [language, setLanguage] = useState<BookLanguage>('MALAYALAM');
  const [categoryNumber, setCategoryNumber] = useState<string>('1');
  const [section, setSection] = useState('');
  const [genre, setGenre] = useState('');
  const [shelfLocation, setShelfLocation] = useState('');
  const [donorName, setDonorName] = useState('');
  const [description, setDescription] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [suggestField, setSuggestField] = useState<SuggestField | null>(null);
  const [suggestQuery, setSuggestQuery] = useState('');
  const [suggestSource, setSuggestSource] = useState('');
  const [suggestions, setSuggestions] = useState<NameSuggestion[]>([]);

  const isMalayalam = language === 'MALAYALAM';

  // Look up existing authors / titles (Malayalam or Manglish) while typing.
  useEffect(() => {
    if (!open || !suggestField || suggestQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      api
        .get<NameSuggestion[]>(
          `/books/suggest/${suggestField}?language=${language}&q=${encodeURIComponent(suggestQuery.trim())}`,
        )
        .then((items) => {
          if (!cancelled) setSuggestions(items);
        })
        .catch(() => {
          if (!cancelled) setSuggestions([]);
        });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, language, suggestField, suggestQuery]);

  const startSuggest = (
    field: SuggestField,
    value: string,
    source: string = field,
  ) => {
    setSuggestField(field);
    setSuggestSource(source);
    setSuggestQuery(value);
  };

  const stopSuggest = () => {
    setSuggestField(null);
    setSuggestions([]);
  };

  const pickSuggestion = (field: SuggestField, item: NameSuggestion) => {
    if (field === 'title') {
      setTitle(item.en);
      if (item.ml) setTitleMalayalam(item.ml);
    } else {
      setAuthor(item.en);
      if (item.ml) setAuthorMalayalam(item.ml);
    }
    stopSuggest();
  };

  const suggestFor = (field: SuggestField) =>
    suggestField === field ? (
      <SuggestList
        items={suggestions}
        onPick={(item) => pickSuggestion(field, item)}
      />
    ) : null;

  useEffect(() => {
    if (!open) return;
    setError('');
    setSuggestField(null);
    setSuggestions([]);

    if (editingBook) {
      setBookCode(editingBook.bookCode || '');
      setCallNo(editingBook.callNo || '');
      setTitle(editingBook.title);
      setTitleMalayalam(editingBook.titleMalayalam || '');
      setAuthor(editingBook.author);
      setAuthorMalayalam(editingBook.authorMalayalam || '');
      setLanguage(editingBook.language);
      setCategoryNumber(
        String(
          editingBook.category?.codeNumber ?? categories[0]?.codeNumber ?? 1,
        ),
      );
      setSection(editingBook.section || '');
      setGenre(editingBook.genre || '');
      setShelfLocation(editingBook.shelfLocation || '');
      setDonorName(editingBook.donorName || '');
      setDescription(editingBook.description || '');
      setIsAvailable(editingBook.isAvailable);
    } else {
      setBookCode('');
      setCallNo('');
      setTitle('');
      setTitleMalayalam('');
      setAuthor('');
      setAuthorMalayalam('');
      setLanguage('MALAYALAM');
      setCategoryNumber(String(categories[0]?.codeNumber ?? 1));
      setSection('');
      setGenre('');
      setShelfLocation('');
      setDonorName('');
      setDescription('');
      setIsAvailable(true);
    }
  }, [open, editingBook, categories]);

  const matchedCategory = categories.find(
    (c) => String(c.codeNumber) === categoryNumber.trim(),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedCatNum = Number(categoryNumber);
    if (!Number.isInteger(parsedCatNum) || parsedCatNum < 1) {
      setError('Please enter a valid Category Number.');
      return;
    }

    const required: Array<[string, string]> = isMalayalam
      ? [
          [bookCode, 'Book No. (Accession Number)'],
          [shelfLocation, 'Shelf'],
          [title, 'Title (English / Manglish)'],
          [titleMalayalam, 'Title in Malayalam'],
          [author, 'Author (English / Manglish)'],
          [authorMalayalam, 'Author in Malayalam'],
        ]
      : [
          [bookCode, 'Book No. (Accession Number)'],
          [shelfLocation, 'Shelf'],
          [author, 'Author Name'],
          [title, 'Book Name'],
        ];
    const missing = required
      .filter(([v]) => !v.trim())
      .map(([, label]) => label);
    if (missing.length > 0) {
      setError(`Please fill in: ${missing.join(', ')}.`);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        bookCode: bookCode.trim() || undefined,
        callNo: callNo.trim() || undefined,
        title: title.trim(),
        titleMalayalam: titleMalayalam.trim() || undefined,
        author: author.trim(),
        authorMalayalam: authorMalayalam.trim() || undefined,
        language,
        categoryNumber: parsedCatNum,
        section: section.trim() || undefined,
        genre: genre.trim() || undefined,
        shelfLocation: shelfLocation.trim() || undefined,
        donorName: donorName.trim() || undefined,
        description: description.trim() || undefined,
        isAvailable,
      };

      if (editingBook) {
        await api.patch(`/books/${editingBook.id}`, {
          ...payload,
          bookCode: bookCode.trim() || null,
          callNo: callNo.trim() || null,
          titleMalayalam: titleMalayalam.trim() || null,
          authorMalayalam: authorMalayalam.trim() || null,
          section: section.trim() || null,
          genre: genre.trim() || null,
          shelfLocation: shelfLocation.trim() || null,
          donorName: donorName.trim() || null,
          description: description.trim() || null,
        });
      } else {
        await api.post('/books', payload);
      }

      onSaved();
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      title={editingBook ? 'Edit Book Details' : 'Add Book Manually'}
      onClose={onClose}
    >
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMalayalam ? '1fr 1fr' : '1fr',
            gap: '0.85rem',
          }}
        >
          <div className="field">
            <label htmlFor="book-title">
              {isMalayalam ? 'Title (English / Manglish)' : 'Book Name'}{' '}
              <span aria-hidden="true">*</span>
            </label>
            <input
              id="book-title"
              name="title"
              type="text"
              required
              autoFocus
              autoComplete="off"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                startSuggest('title', e.target.value);
              }}
              onBlur={stopSuggest}
              placeholder={
                isMalayalam ? 'e.g. Kathabeejam' : 'e.g. Malgudi Days'
              }
            />
            {suggestSource === 'title' && suggestFor('title')}
          </div>

          {isMalayalam && (
          <div className="field">
            <label htmlFor="book-title-ml">
              പുസ്തകത്തിന്റെ പേര് (Malayalam){' '}
              <span aria-hidden="true">*</span>
            </label>
            <input
              id="book-title-ml"
              name="titleMalayalam"
              type="text"
              lang="ml"
              autoComplete="off"
              value={titleMalayalam}
              onChange={(e) => {
                setTitleMalayalam(e.target.value);
                startSuggest('title', e.target.value, 'titleMl');
              }}
              onBlur={stopSuggest}
              placeholder="e.g. കഥാബീജം"
            />
            {suggestSource === 'titleMl' && suggestFor('title')}
          </div>
          )}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMalayalam ? '1fr 1fr' : '1fr',
            gap: '0.85rem',
          }}
        >
          <div className="field">
            <label htmlFor="book-author">
              {isMalayalam ? 'Author (English / Manglish)' : 'Author Name'}{' '}
              <span aria-hidden="true">*</span>
            </label>
            <input
              id="book-author"
              name="author"
              type="text"
              required
              autoComplete="off"
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                startSuggest('author', e.target.value);
              }}
              onBlur={stopSuggest}
              placeholder={isMalayalam ? 'e.g. Vaikom Muhammed Basheer' : 'e.g. R.K. Narayan'}
            />
            {suggestSource === 'author' && suggestFor('author')}
          </div>

          {isMalayalam && (
          <div className="field">
            <label htmlFor="book-author-ml">
              ഗ്രന്ഥകർത്താവ് (Malayalam) <span aria-hidden="true">*</span>
            </label>
            <input
              id="book-author-ml"
              name="authorMalayalam"
              type="text"
              lang="ml"
              autoComplete="off"
              value={authorMalayalam}
              onChange={(e) => {
                setAuthorMalayalam(e.target.value);
                startSuggest('author', e.target.value, 'authorMl');
              }}
              onBlur={stopSuggest}
              placeholder="e.g. വൈക്കം മുഹമ്മദ് ബഷീർ"
            />
            {suggestSource === 'authorMl' && suggestFor('author')}
          </div>
          )}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '0.85rem',
          }}
        >
          <div className="field">
            <label htmlFor="book-language">
              Language <span aria-hidden="true">*</span>
            </label>
            <select
              id="book-language"
              name="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as BookLanguage)}
            >
              <option value="MALAYALAM">Malayalam</option>
              <option value="ENGLISH">English</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="book-code">
              Book No. (Accession) <span aria-hidden="true">*</span>
            </label>
            <input
              id="book-code"
              name="bookCode"
              type="text"
              value={bookCode}
              onChange={(e) => setBookCode(e.target.value)}
              placeholder="e.g. 449"
            />
          </div>

          <div className="field">
            <label htmlFor="book-shelf">
              Shelf <span aria-hidden="true">*</span>
            </label>
            <input
              id="book-shelf"
              name="shelfLocation"
              type="text"
              value={shelfLocation}
              onChange={(e) => setShelfLocation(e.target.value)}
              placeholder="e.g. 13B"
            />
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '140px 1fr',
            gap: '0.85rem',
          }}
        >
          <div className="field">
            <label htmlFor="book-cat-number">
              Category No. <span aria-hidden="true">*</span>
            </label>
            <input
              id="book-cat-number"
              name="categoryNumber"
              type="number"
              min={1}
              required
              value={categoryNumber}
              onChange={(e) => setCategoryNumber(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="book-cat-select">Category Name (by Number)</label>
            <select
              id="book-cat-select"
              value={matchedCategory ? String(matchedCategory.codeNumber) : ''}
              onChange={(e) => setCategoryNumber(e.target.value)}
            >
              {!matchedCategory && (
                <option value="">
                  No category matches {categoryNumber || '?'}
                </option>
              )}
              {categories.map((cat) => (
                <option key={cat.id} value={String(cat.codeNumber)}>
                  {catNo(cat.codeNumber)} — {catName(cat, 'both')}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="book-donor">
            {isMalayalam
              ? 'സംഭാവന ചെയ്തയാൾ (Donated By – optional)'
              : 'Donated By (optional)'}
          </label>
          <input
            id="book-donor"
            name="donorName"
            type="text"
            lang={isMalayalam ? 'ml' : undefined}
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            placeholder={isMalayalam ? 'ഉദാ: പി. രാമചന്ദ്രൻ' : 'e.g. Anitha Joseph'}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <input
            id="book-available"
            type="checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
            style={{ width: '20px', height: '20px' }}
          />
          <label htmlFor="book-available">Book is Available for Enquiry</label>
        </div>

        <div className="dialog-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting
              ? 'Saving...'
              : editingBook
                ? 'Save Changes'
                : 'Add Book'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
