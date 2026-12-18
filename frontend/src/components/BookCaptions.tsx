import { useEffect, useState } from 'react';

/**
 * Hero caption box: six sayings about books and libraries, each shown in
 * Malayalam, English, Arabic and Hindi, one saying at a time.
 */
interface Caption {
  ml: string;
  en: string;
  ar: string;
  hi: string;
}

const CAPTIONS: Caption[] = [
  {
    ml: 'വായിച്ചു വളരുക.',
    en: 'Read and grow.',
    ar: 'اقرأ وانمُ.',
    hi: 'पढ़ो और आगे बढ़ो।',
  },
  {
    ml: 'പുസ്തകങ്ങൾ ലോകത്തിലേക്കുള്ള ജാലകങ്ങളാണ്.',
    en: 'Books are windows to the world.',
    ar: 'الكتب نوافذ على العالم.',
    hi: 'किताबें दुनिया की खिड़कियाँ हैं।',
  },
  {
    ml: 'ലൈബ്രറി അറിവിന്റെ നിധിപ്പുരയാണ്.',
    en: 'A library is a treasure house of knowledge.',
    ar: 'المكتبة كنزٌ من المعرفة.',
    hi: 'पुस्तकालय ज्ञान का खज़ाना है।',
  },
  {
    ml: 'എക്കാലത്തെയും മികച്ച കൂട്ടുകാരൻ പുസ്തകമാണ്.',
    en: 'The best companion in every age is a book.',
    ar: 'خيرُ جليسٍ في الزمانِ كتابُ.',
    hi: 'हर युग में सबसे अच्छा साथी किताब है।',
  },
  {
    ml: 'ഓരോ താളും പുതിയൊരു യാത്രയുടെ തുടക്കമാണ്.',
    en: 'Every page is the start of a new journey.',
    ar: 'كل صفحة بداية رحلة جديدة.',
    hi: 'हर पन्ना एक नई यात्रा की शुरुआत है।',
  },
  {
    ml: 'ഒരുമിച്ച് വായിക്കാം, ഒരുമിച്ച് വളരാം.',
    en: "Let's read together, grow together.",
    ar: 'لنقرأ معًا، ولننمُ معًا.',
    hi: 'आओ साथ पढ़ें, साथ बढ़ें।',
  },
];

const INTERVAL_MS = 5000;

export function BookCaptions() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % CAPTIONS.length),
      INTERVAL_MS,
    );
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <section
      className="book-captions"
      aria-label="Sayings about books and libraries"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <p className="book-captions__eyebrow">
        Books &amp; Library · പുസ്തകം · <span lang="ar">كتاب</span> ·{' '}
        <span lang="hi">पुस्तक</span>
      </p>

      {/* All slides share one grid cell, so the box keeps the tallest height */}
      <div className="book-captions__stage" aria-live="polite">
        {CAPTIONS.map((c, i) => (
          <div
            key={i}
            className={`book-captions__slide${i === index ? ' is-active' : ''}`}
            aria-hidden={i !== index}
          >
            <p lang="ml" className="book-captions__line book-captions__line--ml">
              {c.ml}
            </p>
            <p lang="en" className="book-captions__line book-captions__line--en">
              {c.en}
            </p>
            <p lang="ar" dir="rtl" className="book-captions__line book-captions__line--ar">
              {c.ar}
            </p>
            <p lang="hi" className="book-captions__line book-captions__line--hi">
              {c.hi}
            </p>
          </div>
        ))}
      </div>

      <div className="book-captions__dots" role="group" aria-label="Choose a saying">
        {CAPTIONS.map((_, i) => (
          <button
            key={i}
            type="button"
            className={`book-captions__dot${i === index ? ' is-active' : ''}`}
            aria-label={`Saying ${i + 1} of ${CAPTIONS.length}`}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  );
}
