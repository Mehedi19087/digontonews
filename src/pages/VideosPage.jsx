import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { House, Play, X } from 'lucide-react';
import { useNews } from '@/components/site/NewsContext';
import { NewsLoading } from '@/components/site/NewsLoading';
import VideoPlayer from '@/components/site/VideoPlayer';
import { Story } from '@/components/site/StoryHelpers';

export default function VideosPage() {
  const { home, loading, error } = useNews();
  const [active, setActive] = useState(null);
  const [tab, setTab] = useState('সব ভিডিও');
  const closeRef = useRef(null);

  const videos = home.filter((s) => s.videoUrl);
  const tabs = ['সব ভিডিও', ...new Set(videos.map((v) => v.categoryLabel).filter(Boolean))];
  const filtered = videos.filter((v) => tab === 'সব ভিডিও' || v.categoryLabel === tab);
  const lead = filtered[0];

  useEffect(() => {
    document.title = 'ভিডিও সংবাদ | দিগন্ত নিউজ';
    return () => {
      document.title = 'দিগন্ত নিউজ | সর্বশেষ বাংলা সংবাদ';
    };
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') setActive(null);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [active]);

  return (
    <main className="wrap results-page">
      <div className="ak-breadcrumb-bar">
        <Link to="/" aria-label="প্রচ্ছদ">
          <House size={15} />
        </Link>
        <span>/</span>
        <span>ভিডিও সংবাদ</span>
      </div>

      <div className="ak-section-head">
        <h1>ভিডিও সংবাদ</h1>
        {tabs.length > 1 && (
          <nav className="dgn-media-tabs" aria-label="ভিডিও বিভাগ">
            {tabs.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={t === tab}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </nav>
        )}
      </div>

      {loading && <NewsLoading variant="listing" />}
      {error && !loading && <p role="alert">ভিডিও লোড করা যায়নি।</p>}
      {!loading && !error && videos.length === 0 && <p>এখনো কোনো ভিডিও প্রকাশিত হয়নি।</p>}

      {lead && (
        <div className="dgn-video-stage">
          <button
            type="button"
            className="dgn-video-feature"
            onClick={() => setActive(lead)}
            aria-label={`ভিডিও দেখুন: ${lead.title}`}
          >
            <div className="dgn-video-thumb">
              {lead.image && (
                <img src={lead.image} alt={lead.title} width={1200} height={650} fetchPriority="high" />
              )}
              <span className="dgn-play-circle">
                <Play size={22} fill="currentColor" />
              </span>
            </div>
            <h2>{lead.title}</h2>
            {lead.summary && <p className="summary">{lead.summary}</p>}
          </button>

          <aside className="latest">
            <h3 style={{ marginBottom: 10 }}>ভিডিওর সঙ্গে আরও সংবাদ</h3>
            {home
              .filter((n) => n.image && n.id !== lead.id)
              .slice(0, 4)
              .map((n) => (
                <Story key={n.id} story={n} mode="horizontal" />
              ))}
          </aside>
        </div>
      )}

      {filtered.length > 0 && (
        <section style={{ marginTop: 28 }}>
          <div className="ak-section-head">
            <h2>সব ভিডিও</h2>
          </div>
          <div className="card-grid">
            {filtered.map((v) => (
              <button
                key={v.id}
                type="button"
                className="dgn-video-card"
                onClick={() => setActive(v)}
              >
                <div className="dgn-video-thumb">
                  {v.image && <img src={v.image} alt={v.title} width={1200} height={650} />}
                  <span className="dgn-play-circle is-sm">
                    <Play size={18} fill="currentColor" />
                  </span>
                </div>
                <h3>{v.title}</h3>
              </button>
            ))}
          </div>
        </section>
      )}

      {active && (
        <div
          className="dgn-video-modal"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActive(null);
          }}
        >
          <div className="dgn-video-modal-inner">
            <div className="dgn-video-modal-top">
              <strong>{active.title}</strong>
              <button
                ref={closeRef}
                type="button"
                aria-label="ভিডিও বন্ধ করুন"
                onClick={() => setActive(null)}
              >
                <X size={20} />
              </button>
            </div>
            <VideoPlayer url={active.videoUrl} title={active.title} poster={active.image} autoPlay />
          </div>
        </div>
      )}
    </main>
  );
}
