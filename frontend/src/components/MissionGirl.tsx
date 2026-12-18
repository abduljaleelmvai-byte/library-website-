/**
 * Mission section character (background removed): a girl who stretches her
 * books out toward the viewer every few seconds.
 * The books-and-hands layer is the same size as the base image and sits exactly
 * on top of it, so enlarging it covers the original without showing gaps.
 */
export function MissionGirl() {
  return (
    <figure className="mission-girl">
      <img
        className="mission-girl__img"
        src="/characters/mission-girl.webp"
        alt="Smiling girl with glasses holding out a stack of books"
        width={412}
        height={1000}
      />
      <img
        className="mission-girl__books"
        src="/characters/mission-girl-books.webp"
        alt=""
        aria-hidden="true"
        width={412}
        height={1000}
      />
    </figure>
  );
}
