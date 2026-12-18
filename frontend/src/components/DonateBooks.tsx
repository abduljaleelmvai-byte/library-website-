import { FormEvent, useState } from 'react';
import { api } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { ModalDialog } from './ModalDialog';

/** Home-page section inviting people to donate books, with its form. */
export function DonateBooks() {
  const { pick } = useLanguage();
  const [open, setOpen] = useState(false);
  const [donorName, setDonorName] = useState('');
  const [location, setLocation] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const close = () => {
    setOpen(false);
    if (done) {
      setDonorName('');
      setLocation('');
      setPhoneNumber('');
      setDescription('');
      setDone(false);
    }
    setError('');
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post('/donations', {
        donorName: donorName.trim(),
        location: location.trim(),
        phoneNumber: phoneNumber.trim(),
        description: description.trim() || undefined,
      });
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container donate" id="donate" aria-labelledby="donate-heading">
      <div className="donate__card">
        <div className="donate__icon" aria-hidden="true">
          📚<span>♥</span>
        </div>
        <div className="donate__text">
          <p className="donate__eyebrow">{pick('Share a book', 'ഒരു പുസ്തകം പങ്കുവെക്കൂ')}</p>
          <h2 id="donate-heading">{pick('Donate Books to Our Library', 'ലൈബ്രറിയിലേക്ക് പുസ്തകങ്ങൾ സംഭാവന ചെയ്യൂ')}</h2>
          <p>
            {pick(
              'Have books you have finished reading? Give them a new reader. Leave your details and an NSS volunteer will contact you to collect them.',
              'വായിച്ചു കഴിഞ്ഞ പുസ്തകങ്ങൾ ഉണ്ടോ? അവ പുതിയൊരു വായനക്കാരനിലേക്ക് എത്തട്ടെ. നിങ്ങളുടെ വിവരങ്ങൾ നൽകൂ, NSS വൊളന്റിയർ നിങ്ങളെ ബന്ധപ്പെട്ട് പുസ്തകങ്ങൾ ശേഖരിക്കും.',
            )}
          </p>
        </div>
        <button type="button" className="btn btn-primary donate__btn" onClick={() => setOpen(true)}>
          {pick('Donate a Book', 'പുസ്തകം സംഭാവന ചെയ്യാം')} <span aria-hidden="true">→</span>
        </button>
      </div>

      <ModalDialog open={open} title={pick('Donate Books', 'പുസ്തക സംഭാവന')} onClose={close}>
        {done ? (
          <div role="status" aria-live="polite">
            <div className="alert alert-success">
              {pick(
                'Thank you! Your donation offer has reached the library. An NSS volunteer will call you soon.',
                'നന്ദി! നിങ്ങളുടെ സംഭാവന വിവരം ലൈബ്രറിയിൽ ലഭിച്ചു. NSS വൊളന്റിയർ ഉടൻ നിങ്ങളെ വിളിക്കും.',
              )}
            </div>
            <div className="dialog-actions">
              <button type="button" className="btn btn-primary" onClick={close}>
                {pick('Done', 'ശരി')}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit}>
            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}
            <div className="field">
              <label htmlFor="donor-name">
                {pick('Your Name', 'നിങ്ങളുടെ പേര്')} <span aria-hidden="true">*</span>
              </label>
              <input
                id="donor-name"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                maxLength={150}
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder={pick('Enter your full name', 'നിങ്ങളുടെ മുഴുവൻ പേര് നൽകുക')}
              />
            </div>
            <div className="field">
              <label htmlFor="donor-location">
                {pick('Location', 'സ്ഥലം')} <span aria-hidden="true">*</span>
              </label>
              <input
                id="donor-location"
                type="text"
                required
                minLength={2}
                maxLength={200}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={pick('Your place / area', 'നിങ്ങളുടെ സ്ഥലം')}
              />
            </div>
            <div className="field">
              <label htmlFor="donor-phone">
                {pick('Phone Number', 'ഫോൺ നമ്പർ')} <span aria-hidden="true">*</span>
              </label>
              <input
                id="donor-phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                required
                pattern="[+()\d\s\-]{6,20}"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="e.g. 9876543210"
              />
            </div>
            <div className="field">
              <label htmlFor="donor-desc">
                {pick('Description (optional)', 'വിവരണം (ഐച്ഛികം)')}
              </label>
              <textarea
                id="donor-desc"
                rows={3}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={pick(
                  'e.g. 15 Malayalam novels and some children’s books',
                  'ഉദാ: 15 മലയാളം നോവലുകൾ, കുട്ടികളുടെ ചില പുസ്തകങ്ങൾ',
                )}
              />
            </div>
            <div className="dialog-actions">
              <button type="button" className="btn btn-outline" onClick={close}>
                {pick('Cancel', 'റദ്ദാക്കുക')}
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? pick('Sending...', 'അയക്കുന്നു...') : pick('Send', 'അയക്കുക')}
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </section>
  );
}
