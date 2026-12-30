import type { Artwork } from '../game/types';
/** Who, what, when and where. The museum's name is the link to its page. */
export function Caption({ art, link }: { art: Artwork; link?: boolean }) {
  return (
    <div className="caption">
      <p className="who">{art.artist}</p>
      <p><cite>{art.title}</cite>, {art.date}</p>
      <p className="dim">{link ? <a href={art.objectUrl} target="_blank" rel="noreferrer">{art.institution}</a> : art.institution}</p>
    </div>
  );
}
