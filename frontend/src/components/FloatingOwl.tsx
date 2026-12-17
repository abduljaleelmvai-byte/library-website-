import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

const MESSAGES_EN = [
  'Namaste! Pick a book from our shelves.',
  'DHOHSS NSS Unit 301 — books for our neighbours!',
  'No login needed — just click Enquiry!',
  'Palliative care requests get priority listing!',
  'Approved books are brought by an NSS volunteer!',
];

const MESSAGES_ML = [
  'നമസ്തേ! ഇഷ്ടമുള്ള പുസ്തകം തിരഞ്ഞെടുക്കൂ.',
  'DHOHSS NSS Unit 301 — അയൽക്കാർക്കായി പുസ്തകങ്ങൾ!',
  'ലോഗിൻ വേണ്ട — Enquiry അമർത്തൂ!',
  'പാലിയേറ്റീവ് അപേക്ഷകൾക്ക് പ്രത്യേക പരിഗണന!',
  'NSS വൊളന്റിയർ പുസ്തകം വീട്ടിലെത്തിക്കും!',
];

interface FloatingOwlProps {
  customMessage?: string;
}

export function FloatingOwl({ customMessage }: FloatingOwlProps) {
  const { siteLang } = useLanguage();
  const [idx, setIdx] = useState(0);
  const [bubbleOpen, setBubbleOpen] = useState(true);
  const [swapping, setSwapping] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setBubbleOpen(false), 5500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!customMessage) return;
    setBubbleOpen(true);
    setSwapping(true);
    const swapT = setTimeout(() => setSwapping(false), 360);
    const hideT = setTimeout(() => setBubbleOpen(false), 4500);
    return () => {
      clearTimeout(swapT);
      clearTimeout(hideT);
    };
  }, [customMessage]);

  const handlePoke = () => {
    setIdx((prev) => (prev + 1) % MESSAGES_EN.length);
    setBubbleOpen(true);
    setSwapping(true);
    setTimeout(() => setSwapping(false), 360);
  };

  const defaultMsg =
    siteLang === 'ml'
      ? MESSAGES_ML[idx]
      : siteLang === 'en'
        ? MESSAGES_EN[idx]
        : idx % 2 === 0
          ? MESSAGES_ML[idx]
          : MESSAGES_EN[idx];

  const bubbleText = customMessage || defaultMsg;

  return (
    <aside
      className={`owl ${swapping ? 'is-swapping' : ''}`}
      aria-label="Library Book Buddy Avatar"
    >
      <p
        className={`owl__bubble ${bubbleOpen ? 'is-on' : ''}`}
        role="status"
        aria-live="polite"
      >
        {bubbleText}
      </p>
      <button
        type="button"
        className="owl__body"
        aria-label="Tap the Library Book Buddy for a tip"
        onClick={handlePoke}
      >
        {/* Library-themed smiling stacked book buddy avatar with reading glasses & bookmark */}
        <svg
          className="owl__svg"
          viewBox="0 0 124 128"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Base shadow */}
          <ellipse cx="62" cy="118" rx="42" ry="7" fill="#EAD7B1" />

          {/* Bottom horizontal book */}
          <rect
            x="16"
            y="92"
            width="92"
            height="22"
            rx="6"
            fill="#276B6F"
            stroke="#2A1D18"
            strokeWidth="3.5"
          />
          <line
            x1="28"
            y1="103"
            x2="94"
            y2="103"
            stroke="#FBF3E1"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Standing Smiling Red Book Character */}
          <rect
            x="28"
            y="24"
            width="68"
            height="72"
            rx="10"
            fill="#B3302C"
            stroke="#2A1D18"
            strokeWidth="3.8"
          />
          {/* Book spine / pages edge */}
          <rect
            x="28"
            y="24"
            width="12"
            height="72"
            rx="4"
            fill="#8A231E"
            stroke="#2A1D18"
            strokeWidth="3.5"
          />
          {/* Cream page top strip */}
          <path
            d="M36 24 L88 24 Q94 24 94 30 L36 30 Z"
            fill="#FBF3E1"
            stroke="#2A1D18"
            strokeWidth="3"
          />

          {/* Red bookmark ribbon popping out the top */}
          <path
            d="M72 8 L84 8 L84 28 L78 23 L72 28 Z"
            fill="#F4E7CB"
            stroke="#2A1D18"
            strokeWidth="3"
            strokeLinejoin="round"
          />

          {/* Cream label face patch on book cover */}
          <rect
            x="45"
            y="38"
            width="44"
            height="46"
            rx="8"
            fill="#FBF3E1"
            stroke="#2A1D18"
            strokeWidth="3"
          />

          {/* Tiny round reading glasses & smiling eyes */}
          <circle
            cx="57"
            cy="55"
            r="8.5"
            fill="#F4E7CB"
            stroke="#2A1D18"
            strokeWidth="2.8"
          />
          <circle
            cx="77"
            cy="55"
            r="8.5"
            fill="#F4E7CB"
            stroke="#2A1D18"
            strokeWidth="2.8"
          />
          <line
            x1="65.5"
            y1="55"
            x2="68.5"
            y2="55"
            stroke="#2A1D18"
            strokeWidth="2.8"
          />
          <circle cx="57" cy="55" r="2.8" fill="#2A1D18" />
          <circle cx="77" cy="55" r="2.8" fill="#2A1D18" />

          {/* Happy smile */}
          <path
            d="M59 71 Q67 79 75 71"
            stroke="#2A1D18"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </button>
    </aside>
  );
}
