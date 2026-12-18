/**
 * Story characters (backgrounds removed) placed around the home page, each
 * with its own animation. Purely decorative: hidden from screen readers, with
 * a hover tooltip naming the character and book.
 *
 * Nesting: .cameo (placement) > .cameo__path (walking route) >
 * .cameo__turn (turning around) > img (bob / hop / sway / peek).
 */
interface CameoProps {
  id: string;
  name: string;
  book: string;
  /** Adds a shine that sweeps across Sherlock's magnifying glass */
  lens?: boolean;
}

function Cameo({ id, name, book, lens }: CameoProps) {
  return (
    <div className={`cameo cameo--${id}`} title={`${name} · ${book}`}>
      <div className="cameo__path">
        <div className="cameo__turn">
          <img className="cameo__img" src={`/characters/cast/${id}.webp`} alt="" />
          {lens && <span className="cameo__lens" />}
        </div>
      </div>
    </div>
  );
}

/** Bottom of the hero: Alice hops, Sherlock leans in with his magnifying glass, Oliver sways. */
export function HeroCast() {
  return (
    <div className="cast-strip cast-strip--hero" aria-hidden="true">
      <Cameo id="alice" name="Alice" book="Alice in Wonderland" />
      <Cameo id="sherlock" name="Sherlock Holmes" book="Arthur Conan Doyle" lens />
      <Cameo id="oliver" name="Oliver Twist" book="Charles Dickens" />
    </div>
  );
}

/** Bottom-left of the mission box: Elizabeth turns, Pathumma rocks her goat. */
export function MissionCast() {
  return (
    <div className="cast-mission" aria-hidden="true">
      <Cameo id="elizabeth" name="Elizabeth Bennet" book="Pride and Prejudice" />
      <Cameo id="pathumma" name="Pathumma" book="Pathummayude Aadu" />
    </div>
  );
}

/** Just above the footer: Indulekha and Ravi peek up, Thoma walks and laughs. */
export function FooterCast() {
  return (
    <div className="cast-strip cast-strip--footer" aria-hidden="true">
      <Cameo id="indulekha" name="Indulekha" book="O. Chandu Menon" />
      <Cameo id="thoma" name="Ponkurish Thoma" book="Ponkunnam Varkey" />
      <Cameo id="ravi" name="Ravi" book="Khasakkinte Itihasam" />
    </div>
  );
}
