import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

export default function PhotoGallery({ photos = [], title = '' }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const total = photos.length;

  useEffect(() => {
    if (!playing || total < 2) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % total), 4000);
    return () => clearInterval(timer);
  }, [playing, total]);

  const photo = photos[index];
  if (!photo) return null;
  const src = typeof photo === 'string' ? photo : photo.url || photo.src || photo.image;
  const caption = (typeof photo === 'object' ? photo.caption : '') || title;

  return (
    <div className="dgn-photo-gallery">
      <div className="dgn-gallery-stage">
        <img src={src} alt={caption} width={1200} height={650} />
        <div className="dgn-gallery-controls">
          <span aria-live="polite">
            {(index + 1).toLocaleString('bn-BD')} / {total.toLocaleString('bn-BD')}
          </span>
          <div>
            <button
              type="button"
              aria-label="আগের ছবি"
              onClick={() => setIndex((index - 1 + total) % total)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label={playing ? 'স্লাইডশো থামান' : 'স্লাইডশো চালান'}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <Pause size={17} /> : <Play size={17} />}
            </button>
            <button
              type="button"
              aria-label="পরের ছবি"
              onClick={() => setIndex((index + 1) % total)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
      <p className="dgn-gallery-caption">{caption}</p>
      {photos.length > 1 && (
        <div className="dgn-gallery-thumbnails">
          {photos.map((p, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${i + 1} নম্বর ছবি`}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              <img src={typeof p === 'string' ? p : p.url || p.src || p.image} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
