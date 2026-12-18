import React, { useState } from 'react';
import { api } from '../api/client';
import { Book } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { catName, catNo } from '../categoryLabel';
import { ModalDialog } from './ModalDialog';

interface EnquiryModalProps {
  book: Book | null;
  onClose: () => void;
  onSubmitted: () => void;
}

export function EnquiryModal({
  book,
  onClose,
  onSubmitted,
}: EnquiryModalProps) {
  const { pick, siteLang } = useLanguage();
  const [requesterName, setRequesterName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [place, setPlace] = useState('');
  const [landmark, setLandmark] = useState('');
  const [isPalliative, setIsPalliative] = useState(false);
  const [palliativeName, setPalliativeName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const resetAndClose = () => {
    setRequesterName('');
    setPhoneNumber('');
    setPlace('');
    setLandmark('');
    setIsPalliative(false);
    setPalliativeName('');
    setError('');
    setSuccessMsg('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book) return;

    if (isPalliative && palliativeName.trim().length < 2) {
      setError(
        pick(
          'Please enter the Name of the Palliative.',
          'ദയവായി പാലിയേറ്റീവ് കേന്ദ്രത്തിന്റെ പേര് നൽകുക.',
        ),
      );
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await api.post('/enquiries', {
        bookId: book.id,
        requesterName,
        phoneNumber,
        place,
        landmark: landmark.trim() || undefined,
        isPalliative,
        palliativeName: isPalliative ? palliativeName.trim() : undefined,
      });
      setSuccessMsg(
        pick(
          'Your book enquiry has been sent to the DHOHSS NSS Admin! Once approved, an NSS Volunteer will deliver the book to your location.',
          'നിങ്ങളുടെ പുസ്തക അപേക്ഷ DHOHSS NSS അഡ്മിന് അയച്ചിട്ടുണ്ട്! അംഗീകരിച്ചാൽ ഉടൻ ഒരു NSS വൊളന്റിയർ പുസ്തകം നിങ്ങളുടെ സ്ഥലത്ത് എത്തിക്കും.',
        ),
      );
      onSubmitted();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={Boolean(book)}
      title={pick('Book Enquiry Request', 'പുസ്തക അപേക്ഷ')}
      onClose={resetAndClose}
    >
      {book && (
        <>
          <div className="alert alert-info">
            <strong>
              {book.titleMalayalam
                ? `${book.titleMalayalam} (${book.title})`
                : book.title}
            </strong>
            <br />
            <span>
              {book.authorMalayalam
                ? `${book.authorMalayalam} (${book.author})`
                : book.author}{' '}
              • {book.language === 'MALAYALAM' ? 'Malayalam' : 'English'} •
              Category {catNo(book.category?.codeNumber)} (
              {catName(book.category, siteLang)})
            </span>
            <br />
            <small>
              {pick(
                'DHOHSS NSS Mission: Enter your locality details so an NSS Volunteer can deliver this book to you once approved.',
                'DHOHSS NSS: അംഗീകരിച്ചാൽ NSS വൊളന്റിയർ പുസ്തകം എത്തിക്കുന്നതിനായി നിങ്ങളുടെ വിവരങ്ങൾ നൽകുക.',
              )}
            </small>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {successMsg ? (
            <div role="status" aria-live="polite">
              <div className="alert alert-success">{successMsg}</div>
              <div className="dialog-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={resetAndClose}
                >
                  {pick('Done', 'ശരി')}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <fieldset className="enquiry-fieldset">
                <legend>
                  {pick('Request Type', 'അപേക്ഷാ വിഭാഗം')}{' '}
                  <span aria-hidden="true">*</span>
                </legend>
                <div className="radio-row">
                  <label
                    className={`radio-pill ${!isPalliative ? 'is-selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="enquiryType"
                      checked={!isPalliative}
                      onChange={() => {
                        setIsPalliative(false);
                        setPalliativeName('');
                      }}
                    />
                    <span>{pick('Normal (Non-Palliative)', 'സാധാരണ (നോൺ-പാലിയേറ്റീവ്)')}</span>
                  </label>
                  <label
                    className={`radio-pill ${isPalliative ? 'is-selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="enquiryType"
                      checked={isPalliative}
                      onChange={() => setIsPalliative(true)}
                    />
                    <span>{pick('Palliative', 'പാലിയേറ്റീവ്')}</span>
                  </label>
                </div>
              </fieldset>

              {isPalliative && (
                <div className="field">
                  <label htmlFor="enquiry-palliative-name">
                    {pick('Name of the Palliative', 'പാലിയേറ്റീവ് പേര്')}{' '}
                    <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="enquiry-palliative-name"
                    name="palliativeName"
                    type="text"
                    required
                    minLength={2}
                    enterKeyHint="next"
                    value={palliativeName}
                    onChange={(e) => setPalliativeName(e.target.value)}
                    placeholder={pick(
                      'Enter Palliative Unit / Care Centre name',
                      'പാലിയേറ്റീവ് യൂണിറ്റ് / സെന്ററിന്റെ പേര് നൽകുക',
                    )}
                  />
                </div>
              )}

              <div className="field">
                <label htmlFor="enquiry-name">
                  {pick('Your Name', 'നിങ്ങളുടെ പേര്')}{' '}
                  <span aria-hidden="true">*</span>
                </label>
                <input
                  id="enquiry-name"
                  name="requesterName"
                  type="text"
                  autoComplete="name"
                  autoFocus
                  required
                  minLength={2}
                  enterKeyHint="next"
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder={pick(
                    'Enter your full name',
                    'നിങ്ങളുടെ മുഴുവൻ പേര് നൽകുക',
                  )}
                />
              </div>

              <div className="field">
                <label htmlFor="enquiry-phone">
                  {pick('Phone Number', 'ഫോൺ നമ്പർ')}{' '}
                  <span aria-hidden="true">*</span>
                </label>
                <input
                  id="enquiry-phone"
                  name="phoneNumber"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  required
                  minLength={6}
                  enterKeyHint="next"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. 9876543210"
                />
              </div>

              <div className="field">
                <label htmlFor="enquiry-place">
                  {pick('Place', 'സ്ഥലം')} <span aria-hidden="true">*</span>
                </label>
                <input
                  id="enquiry-place"
                  name="place"
                  type="text"
                  autoComplete="address-level2"
                  required
                  minLength={2}
                  enterKeyHint="next"
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  placeholder={pick(
                    'Your town, ward, or locality',
                    'നിങ്ങളുടെ സ്ഥലം / വാർഡ് നൽകുക',
                  )}
                />
              </div>

              <div className="field">
                <label htmlFor="enquiry-landmark">
                  {pick('Landmark (Optional)', 'അടയാളം (ഓപ്ഷണൽ)')}
                </label>
                <input
                  id="enquiry-landmark"
                  name="landmark"
                  type="text"
                  enterKeyHint="done"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder={pick(
                    'Near school gate, temple, bus stop, etc.',
                    'സ്കൂൾ ഗേറ്റ്, ബസ് സ്റ്റോപ്പ് മുതലായവ',
                  )}
                />
              </div>

              <div className="dialog-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={resetAndClose}
                >
                  {pick('Cancel', 'റദ്ദാക്കുക')}
                </button>
                <button
                  type="submit"
                  className="btn btn-amber"
                  disabled={submitting}
                >
                  {submitting
                    ? pick('Sending Request...', 'അയക്കുന്നു...')
                    : pick('Send Enquiry', 'അപേക്ഷ അയക്കുക')}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </ModalDialog>
  );
}
