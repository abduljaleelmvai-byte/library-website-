import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Book, BookLanguage, Category } from '../types';
import { ModalDialog } from './ModalDialog';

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
  const [description, setDescription] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');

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
            gridTemplateColumns: '1fr 1fr',
            gap: '0.85rem',
          }}
        >
          <div className="field">
            <label htmlFor="book-title">
              Title (English / Transliterated){' '}
              <span aria-hidden="true">*</span>
            </label>
            <input
              id="book-title"
              name="title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Kathabeejam / Malgudi Days"
            />
          </div>

          <div className="field">
            <label htmlFor="book-title-ml">Title in Malayalam (Optional)</label>
            <input
              id="book-title-ml"
              name="titleMalayalam"
              type="text"
              value={titleMalayalam}
              onChange={(e) => setTitleMalayalam(e.target.value)}
              placeholder="e.g. കഥാബീജം"
            />
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.85rem',
          }}
        >
          <div className="field">
            <label htmlFor="book-author">
              Author (English) <span aria-hidden="true">*</span>
            </label>
            <input
              id="book-author"
              name="author"
              type="text"
              required
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Author name"
            />
          </div>

          <div className="field">
            <label htmlFor="book-author-ml">
              Author in Malayalam (Optional)
            </label>
            <input
              id="book-author-ml"
              name="authorMalayalam"
              type="text"
              value={authorMalayalam}
              onChange={(e) => setAuthorMalayalam(e.target.value)}
              placeholder="e.g. വൈക്കം മുഹമ്മദ് ബഷീർ"
            />
          </div>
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
            <label htmlFor="book-code">Accession No.</label>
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
            <label htmlFor="book-callno">Call No.</label>
            <input
              id="book-callno"
              name="callNo"
              type="text"
              value={callNo}
              onChange={(e) => setCallNo(e.target.value)}
              placeholder="e.g. BAS/K 8M2.2"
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
                  No category matches #{categoryNumber || '?'}
                </option>
              )}
              {categories.map((cat) => (
                <option key={cat.id} value={String(cat.codeNumber)}>
                  #{cat.codeNumber} — {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '0.85rem',
          }}
        >
          <div className="field">
            <label htmlFor="book-shelf">Shelf</label>
            <input
              id="book-shelf"
              name="shelfLocation"
              type="text"
              value={shelfLocation}
              onChange={(e) => setShelfLocation(e.target.value)}
              placeholder="e.g. 13B"
            />
          </div>

          <div className="field">
            <label htmlFor="book-section">Section</label>
            <input
              id="book-section"
              name="section"
              type="text"
              value={section}
              onChange={(e) => setSection(e.target.value)}
              placeholder="e.g. Fiction"
            />
          </div>

          <div className="field">
            <label htmlFor="book-genre">Genre / Subject</label>
            <input
              id="book-genre"
              name="genre"
              type="text"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              placeholder="e.g. Short Stories"
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="book-description">Librarian&apos;s Note</label>
          <textarea
            id="book-description"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional librarian note or summary"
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
