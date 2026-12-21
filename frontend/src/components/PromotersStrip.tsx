import { useLanguage } from '../context/LanguageContext';

interface PromoterItem {
  id: string;
  src: string;
  alt: string;
  href: string;
  label: string;
  width: number;
  height: number;
  isLogo?: boolean;
}

const PROMOTERS: PromoterItem[] = [
  {
    id: 'rf-combine',
    src: '/promoters/rf-combine-logo.png',
    alt: 'RF Combine — Official Promoter',
    href: 'https://rfcombine.com/',
    label: 'Visit RF Combine website (rfcombine.com)',
    width: 805,
    height: 170,
    isLogo: true,
  },
  {
    id: 'nellara-morning',
    src: '/promoters/nellara-morning.jpg',
    alt: 'Nellara — Morning classics, made easy (A member of RF Combine)',
    href: 'https://nellara.com/',
    label: 'Visit Nellara website (nellara.com)',
    width: 1200,
    height: 257,
  },
  {
    id: 'nellara-spices',
    src: '/promoters/nellara-spices.jpg',
    alt: 'Nellara — Turn everyday cooking into tradition (A member of RF Combine)',
    href: 'https://nellara.com/',
    label: 'Visit Nellara website (nellara.com)',
    width: 1200,
    height: 257,
  },
];

function PromoterItems({ interactive }: { interactive: boolean }) {
  return (
    <>
      {PROMOTERS.map((item) => (
        <a
          key={`${interactive ? 'main' : 'dup'}-${item.id}`}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`promoter-card${item.isLogo ? ' promoter-card--logo' : ''}`}
          aria-label={interactive ? item.label : undefined}
          aria-hidden={!interactive || undefined}
          tabIndex={interactive ? undefined : -1}
        >
          <img
            src={item.src}
            alt={interactive ? item.alt : ''}
            width={item.width}
            height={item.height}
            loading="lazy"
            decoding="async"
          />
        </a>
      ))}
    </>
  );
}

function PromoterGroup({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div className="promoters-marquee__group" aria-hidden={duplicate || undefined}>
      <PromoterItems interactive={!duplicate} />
      <div className="promoters-marquee__repeat" aria-hidden="true">
        <PromoterItems interactive={false} />
        <PromoterItems interactive={false} />
        <PromoterItems interactive={false} />
      </div>
    </div>
  );
}

/**
 * Continuous horizontal promoter marquee displayed at the bottom of the website
 * with links to RF Combine and Nellara.
 */
export function PromotersStrip() {
  const { pick } = useLanguage();

  return (
    <section
      className="footer-promoters"
      aria-label={pick('Our Promoters', 'ഞങ്ങളുടെ പ്രമോട്ടർമാർ')}
    >
      <div className="footer-promoters__head">
        <p className="footer-promoters__eyebrow">
          {pick('Supported & Promoted By', 'പിന്തുണയും പ്രമോഷനും')}
        </p>
        <div className="footer-promoters__links">
          <a href="https://rfcombine.com/" target="_blank" rel="noopener noreferrer">
            RF Combine
          </a>
          <span aria-hidden="true">·</span>
          <a href="https://nellara.com/" target="_blank" rel="noopener noreferrer">
            Nellara
          </a>
        </div>
      </div>

      <div className="promoters-marquee">
        <div className="promoters-marquee__track">
          <PromoterGroup />
          <PromoterGroup duplicate />
        </div>
      </div>
    </section>
  );
}
