import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Eye,
  Globe,
  Headphones,
  House,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useNews } from '@/components/site/NewsContext';
import { AdSlot } from '@/components/site/AdSlot';
import { NewsLoading } from '@/components/site/NewsLoading';
import ArticleTools from '@/components/site/ArticleTools';
import VideoPlayer from '@/components/site/VideoPlayer';
import {
  Card,
  EditorialOpinionBox,
  LatestSidebar,
  Photo,
  bn,
  useCatUrl,
} from '@/components/site/StoryHelpers';
import { articlesApi } from '@/lib/api-client';
import { decodeSegment } from '@/lib/safe-html';
import { loadArticle } from '@/services/news';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function AudioPlayer({ slug, initialUrl, initialStatus, initialDelayed, onAiSummary }) {
  const audioRef = useRef(null);
  const [media, setMedia] = useState({
    url: initialUrl,
    status: initialStatus,
    delayed: initialDelayed,
  });
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [audioError, setAudioError] = useState('');
  const speeds = [1, 1.25, 1.5, 2];

  const pending = ['PENDING', 'RUNNING'].includes(media.status) && !media.url;

  useEffect(() => {
    setMedia({ url: initialUrl, status: initialStatus, delayed: initialDelayed });
  }, [initialUrl, initialStatus, initialDelayed]);

  useEffect(() => {
    if (!pending || !slug) return undefined;
    let attempts = 0;
    const controller = new AbortController();
    const timer = setInterval(async () => {
      if (++attempts >= 12) clearInterval(timer);
      try {
        const refreshed = await loadArticle(slug, controller.signal);
        if (refreshed.audioUrl || refreshed.audioStatus !== media.status) {
          setMedia({
            url: refreshed.audioUrl,
            status: refreshed.audioStatus,
            delayed: refreshed.audioDelayed,
          });
        }
        if (refreshed.aiSummary) onAiSummary?.(refreshed.aiSummary);
      } catch {
        // Keep article readable while waiting for TTS audio.
      }
    }, 15000);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [pending, slug, media.status, onAiSummary]);

  if (!media.url && !pending && media.status !== 'FAILED') return null;

  function togglePlay() {
    if (!audioRef.current || !media.url) return;
    if (playing) {
      audioRef.current.pause();
    } else {
      setAudioError('');
      audioRef.current.play().catch(() => setAudioError('অডিও চালু করা যায়নি।'));
    }
  }

  function seekTo(val) {
    const time = Math.min(duration || 0, Math.max(0, Number(val)));
    setCurrentTime(time);
    if (audioRef.current) audioRef.current.currentTime = time;
  }

  function cycleSpeed() {
    const nextSpeed = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    setSpeed(nextSpeed);
    if (audioRef.current) audioRef.current.playbackRate = nextSpeed;
  }

  return (
    <div className="audio-card">
      {media.url && (
        <audio
          ref={audioRef}
          src={media.url}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
          onLoadedMetadata={() =>
            setDuration(Number.isFinite(audioRef.current?.duration) ? audioRef.current.duration : 0)
          }
          onEnded={() => {
            setPlaying(false);
            setCurrentTime(0);
          }}
          onError={() => {
            setPlaying(false);
            setAudioError('অডিও লোড করা যায়নি। পরে আবার চেষ্টা করুন।');
          }}
        />
      )}
      <div className="audio-card-top">
        <button
          type="button"
          onClick={togglePlay}
          disabled={!media.url}
          className="audio-play-btn"
          aria-label={playing ? 'অডিও থামান' : 'অডিও শুনুন'}
        >
          {playing ? (
            <Pause size={20} fill="currentColor" />
          ) : (
            <Play size={20} fill="currentColor" style={{ marginLeft: 2 }} />
          )}
        </button>
        <div className="audio-card-text">
          <span className="audio-badge">
            <Headphones size={13} /> শুনুন
          </span>
          <h4 className="audio-title">এই সংবাদটির অডিও সংস্করণ</h4>
          <p className="audio-sub">
            {audioError ||
              (playing
                ? 'প্লে হচ্ছে...'
                : media.url
                  ? 'প্লে করে সংবাদটি শুনুন'
                  : pending
                    ? media.delayed
                      ? 'অডিও তৈরি হতে কিছুটা সময় লাগছে...'
                      : 'অডিও তৈরি হচ্ছে...'
                    : 'অডিও এখন পাওয়া যাচ্ছে না।')}
          </p>
        </div>
        <button
          type="button"
          onClick={cycleSpeed}
          disabled={!media.url}
          className="audio-speed-btn"
          aria-label="প্লেব্যাক গতি পরিবর্তন"
        >
          <span>{speed}x</span>
          <ChevronDown size={14} />
        </button>
      </div>
      {media.url && (
        <div className="audio-card-progress">
          <button
            type="button"
            aria-label="১০ সেকেন্ড পেছনে"
            onClick={() => seekTo(currentTime - 10)}
            disabled={!duration}
            style={{ color: 'var(--muted)' }}
          >
            <RotateCcw size={15} />
          </button>
          <span className="audio-time">{formatTime(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step="0.1"
            value={Math.min(currentTime, duration || 1)}
            disabled={!duration}
            onChange={(e) => seekTo(e.target.value)}
            className="audio-slider"
            aria-label="অডিও অগ্রগতি"
          />
          <span className="audio-time">{formatTime(duration)}</span>
          <Volume2 size={14} aria-hidden="true" style={{ color: 'var(--muted)' }} />
        </div>
      )}
    </div>
  );
}

function AiSummary({ summary }) {
  if (!summary) return null;
  const points = summary
    .split(/(?<=[।\n!?])\s*/)
    .map((p) => p.replace(/^[•\-\s]+/, '').trim())
    .filter((p) => p.length > 5);
  if (!points.length) return null;

  return (
    <div className="ai-summary-card">
      <div className="ai-summary-header">
        <div className="ai-summary-left">
          <div className="ai-summary-icon">
            <ListChecks size={20} />
          </div>
          <div>
            <span className="ai-summary-kicker">দ্রুত জানুন</span>
            <h3 className="ai-summary-title">সংবাদটি এক নজরে</h3>
          </div>
        </div>
        <div className="ai-summary-badge">
          <Sparkles size={14} />
          <span>AI সহায়তায় তৈরি</span>
        </div>
      </div>
      <ul className="ai-summary-list">
        {points.map((p, i) => (
          <li key={i} className="ai-summary-item">
            <span className="ai-summary-check">
              <Check size={12} strokeWidth={3.5} />
            </span>
            <span className="ai-summary-text">{p}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ArticlePage() {
  const { id: rawId = '' } = useParams();
  const id = decodeSegment(rawId);
  const { dataset, home } = useNews();
  const catUrl = useCatUrl();

  const [detail, setDetail] = useState(null);
  const [aiOverride, setAiOverride] = useState('');
  const [error, setError] = useState(null);
  const [size, setSize] = useState(19);
  const [message, setMessage] = useState('');

  const s = detail?.id === id ? detail : null;

  useEffect(() => {
    if (s?.title) {
      document.title = `${s.title} | দিগন্ত নিউজ`;
    }
    return () => {
      document.title = 'দিগন্ত নিউজ | সর্বশেষ বাংলা সংবাদ';
    };
  }, [s?.title]);

  useEffect(() => {
    if (s?.id) void articlesApi.trackView(id, document.referrer);
  }, [s?.id, id]);

  useEffect(() => {
    const controller = new AbortController();
    setDetail(null);
    setAiOverride('');
    setError(null);
    setMessage('');
    setSize(19);

    loadArticle(id, controller.signal)
      .then(setDetail)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err);
      });
    return () => controller.abort();
  }, [id]);

  if (error?.status === 404) {
    return (
      <main className="wrap info-page">
        <div className="box text-center">
          <h1>সংবাদটি পাওয়া যায়নি</h1>
          <Link to="/" className="load-more" style={{ display: 'inline-block' }}>
            প্রচ্ছদে ফিরে যান →
          </Link>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="wrap info-page">
        <p role="alert">সংবাদটি লোড করা যায়নি।</p>
        <button className="load-more" onClick={() => window.location.reload()}>
          আবার চেষ্টা করুন
        </button>
      </main>
    );
  }

  if (!s) return <NewsLoading variant="article" />;

  const paragraphs = s.body?.length ? s.body : [s.summary || s.title];
  const minutes = Math.max(1, Math.ceil(paragraphs.join(' ').split(/\s+/).length / 180));
  const aiSummary = aiOverride || s.aiSummary;

  const sameCategoryRelated = (dataset.categories?.[s.category] || [])
    .map((aid) => dataset.articles?.[aid])
    .filter((a) => a && a.id !== id);
  const relatedStories = (
    sameCategoryRelated.length >= 3 ? sameCategoryRelated : home.filter((a) => a.id !== id)
  ).slice(0, 3);

  return (
    <main className="wrap article-page">
      <div className="ak-breadcrumb-bar">
        <Link to="/" aria-label="প্রচ্ছদ">
          <House size={15} />
        </Link>
        <span>/</span>
        <Link to={catUrl(s.category || 'অনলাইন')}>{s.category || 'অনলাইন'}</Link>
      </div>

      <div className="ak-article-layout">
        <article className="ak-article-main">
          <h1 className="ak-article-title">{s.title}</h1>

          <div className="ak-article-byline-bar">
            <div className="ak-byline-left">
              <span className="ak-author-avatar" aria-hidden="true">
                দি
              </span>
              <div>
                <p className="ak-author-name">{s.author || 'নিজস্ব প্রতিবেদক'}</p>
                <p className="ak-publish-date dgn-meta-inline">
                  <span>প্রকাশিত: {s.meta?.split('|')[1]?.trim() || ''}</span>
                  {s.publishedTime && (
                    <span>
                      <Clock size={12} /> {s.publishedTime}
                    </span>
                  )}
                  <span>
                    <BookOpen size={12} /> {bn(minutes)} মিনিট পাঠ
                  </span>
                  {typeof s.views === 'number' && (
                    <span>
                      <Eye size={12} /> {bn(s.views)} বার পঠিত
                    </span>
                  )}
                </p>
              </div>
            </div>

            <ArticleTools id={id} title={s.title} size={size} setSize={setSize} onMessage={setMessage} />
          </div>

          {message && (
            <p className="ak-share-status" role="status">
              {message}
            </p>
          )}

          {s.image && (
            <figure className="ak-article-figure">
              <Photo story={s} className="article-photo" />
              {(s.caption || s.photoCredit) && (
                <figcaption className="meta" style={{ marginTop: 6 }}>
                  {s.caption}
                  {s.photoCredit && ` · ছবি: ${s.photoCredit}`}
                </figcaption>
              )}
            </figure>
          )}

          {s.videoUrl && <VideoPlayer url={s.videoUrl} title={s.title} poster={s.image} />}

          <AudioPlayer
            slug={id}
            initialUrl={s.audioUrl}
            initialStatus={s.audioStatus}
            initialDelayed={s.audioDelayed}
            onAiSummary={setAiOverride}
          />

          <AiSummary summary={aiSummary} />

          {s.contentHtml ? (
            <div
              className="article-body dgn-rich-body"
              style={{ fontSize: size }}
              dangerouslySetInnerHTML={{ __html: s.contentHtml }}
            />
          ) : (
            <div className="article-body" style={{ fontSize: size }}>
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}

          <aside className="dgn-source-box" aria-label="সূত্র ও সম্পাদকীয় তথ্য">
            <div>
              <strong>প্রতিবেদক ও সূত্র:</strong> {s.author} • দিগন্ত নিউজ নিউজরুম
            </div>
            <div className="dgn-source-links">
              <Link to="/correction-policy">সংশোধন ও আপডেট নীতিমালা দেখুন →</Link>
              <Link to="/en">
                <Globe size={13} /> English Edition
              </Link>
            </div>
          </aside>

          <div className="tags">
            <Link to={catUrl(s.category || 'অনলাইন')}>{s.category || 'অনলাইন'}</Link>
            {Array.isArray(s.districts) &&
              s.districts.map((d) => (
                <Link
                  key={d.slug}
                  to={`${catUrl(s.category || 'সারাদেশ')}?district=${encodeURIComponent(d.slug)}`}
                >
                  {d.name}
                </Link>
              ))}
          </div>

          <div className="ak-in-article-ad">
            <AdSlot slot="IN_ARTICLE" />
          </div>

          <section className="ak-related-section">
            <div className="ak-section-head">
              <h2>আরও পড়ুন</h2>
            </div>
            <div className="related">
              {relatedStories.map((a) => (
                <Card key={a.id} story={a} />
              ))}
            </div>
          </section>
        </article>

        <div className="home-sidebar">
          <LatestSidebar categoryFilter={s.category} />
          <EditorialOpinionBox />
        </div>
      </div>
    </main>
  );
}
