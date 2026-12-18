/**
 * Hero character (background removed) greeting visitors with Namaste:
 * a gentle bow every few seconds, eyes closing during the bow, plus normal blinks.
 * The blink layer (closed eyelids) is positioned in percentages of the image,
 * so it stays aligned with the eyes at any size and while bowing.
 */
export function HeroCharacter() {
  return (
    <div className="hero__ello hero-character">
      <div className="hero-character__figure">
        <img
          className="hero-character__img"
          src="/characters/hero-character.webp"
          alt="Smiling boy with glasses greeting you with Namaste"
          width={438}
          height={1100}
        />
        <img
          className="hero-character__blink"
          src="/characters/hero-character-blink.png"
          alt=""
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
