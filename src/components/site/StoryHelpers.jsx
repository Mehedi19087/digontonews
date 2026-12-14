import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PenLine, Zap } from 'lucide-react';
import { useNews } from './NewsContext';
import { prefetchArticle } from '@/services/news';

export const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

export function useCatUrl() {
  const { dataset } = useNews();
  return (c) =>
    '/category/' +
    encodeURIComponent(dataset.categorySlugs?.[c] || String(c || '').replaceAll(' ', '-'));
}

export function getBanglaCalendarDate(dateObj = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(dateObj);
  const map = Object.fromEntries(parts.map((p) => [p.type, Number(p.value)]));
  const gYear = map.year;
  const gMonth = map.month;
  const gDay = map.day;

  const isLeap = (gYear % 4 === 0 && gYear % 100 !== 0) || gYear % 400 === 0;
  const bnYear = gMonth > 4 || (gMonth === 4 && gDay >= 14) ? gYear - 593 : gYear - 594;

  const months = [
    { name: 'বৈশাখ', startM: 4, startD: 14 },
    { name: 'জ্যৈষ্ঠ', startM: 5, startD: 15 },
    { name: 'আষাঢ়', startM: 6, startD: 15 },
    { name: 'শ্রাবণ', startM: 7, startD: 16 },
    { name: 'ভাদ্র', startM: 8, startD: 16 },
    { name: 'আশ্বিন', startM: 9, startD: 16 },
    { name: 'কার্তিক', startM: 10, startD: 17 },
    { name: 'অগ্রহায়ণ', startM: 11, startD: 16 },
    { name: 'পৌষ', startM: 12, startD: 16 },
    { name: 'মাঘ', startM: 1, startD: 15 },
    { name: 'ফাল্গুন', startM: 2, startD: 14 },
    { name: 'চৈত্র', startM: 3, startD: isLeap ? 15 : 15 },
  ];

  const todayUtc = Date.UTC(gYear, gMonth - 1, gDay);
  let chosen = months[months.length - 1];
  let startUtc = Date.UTC(gYear - 1, 2, 15);

  for (let i = 0; i < months.length; i++) {
    const m = months[i];
    const mYear = m.startM >= 4 ? (gMonth < 4 ? gYear - 1 : gYear) : gMonth < 4 ? gYear : gYear + 1;
    const candidateUtc = Date.UTC(mYear, m.startM - 1, m.startD);
    if (candidateUtc <= todayUtc) {
      chosen = m;
      startUtc = candidateUtc;
    }
  }

  const dayOfMonth = Math.max(1, Math.floor((todayUtc - startUtc) / 86400000) + 1);
  return `${bn(dayOfMonth)} ${chosen.name} ${bn(bnYear)} বঙ্গাব্দ`;
}

export function StoryLink({ story, children, className, onMouseEnter, onFocus, ...props }) {
  return (
    <Link
      to={`/article/${story.id}`}
      className={className}
      onMouseEnter={(e) => {
        prefetchArticle(story.id);
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        prefetchArticle(story.id);
        onFocus?.(e);
      }}
      {...props}
    >
      {children}
    </Link>
  );
}

export function Title({ story }) {
  return (
    <>
      {story.kicker && <span className="kicker">{story.kicker} </span>}
      {story.kicker && story.title?.startsWith(story.kicker)
        ? story.title.slice(story.kicker.length)
        : story.title}
    </>
  );
}

export function Photo({ story, ...props }) {
  return story?.image ? (
    <img src={story.image} alt={story.title} loading="lazy" width={1200} height={650} {...props} />
  ) : null;
}

export function Meta({ story }) {
  return (
    <p className="meta">
      {story?.category || 'অনলাইন'} | {story?.meta?.split('|')[1]?.trim() || ''}
    </p>
  );
}

export function Story({ story, mode = 'normal', summary = false }) {
  if (!story) return null;
  return (
    <div className={'story ' + mode}>
      {mode === 'horizontal' ? (
        <>
          <StoryLink className="story-thumb" story={story}>
            <Photo story={story} />
          </StoryLink>
          <div className="story-copy">
            <StoryLink story={story}>
              <h3>
                <Title story={story} />
              </h3>
            </StoryLink>
            {summary && story.summary && <p className="summary">{story.summary}</p>}
            <Meta story={story} />
          </div>
        </>
      ) : (
        <StoryLink story={story}>
          {mode !== 'bullet' && <Photo story={story} />}
          <div>
            <h3>
              <Title story={story} />
            </h3>
            {summary && story.summary && <p className="summary">{story.summary}</p>}
            <Meta story={story} />
          </div>
        </StoryLink>
      )}
    </div>
  );
}

export function Card({ story }) {
  if (!story) return null;
  return (
    <div className="news-card">
      <StoryLink story={story}>
        <div className="card-image">
          <Photo story={story} />
        </div>
        <div className="card-copy">
          <h3>
            <Title story={story} />
          </h3>
          <Meta story={story} />
          {!story.image && story.summary && <p className="summary">{story.summary}</p>}
        </div>
      </StoryLink>
    </div>
  );
}

export function LatestSidebar({ categoryFilter = null }) {
  const { dataset, home } = useNews();
  const [tab, setTab] = useState(false);
  const categoryIds = categoryFilter ? dataset.categories?.[categoryFilter] || [] : [];
  const baseStories =
    categoryFilter && categoryIds.length > 0
      ? categoryIds.map((id) => dataset.articles?.[id]).filter(Boolean)
      : home;
  const list = tab ? [...baseStories].reverse().slice(0, 7) : baseStories.slice(0, 7);

  return (
    <aside className="latest">
      <div className="tabs">
        <button className={!tab ? 'on' : ''} onClick={() => setTab(false)}>
          সর্বশেষ
        </button>
        <button className={tab ? 'on' : ''} onClick={() => setTab(true)}>
          সর্বাধিক পঠিত
        </button>
      </div>
      {list.map((s) => (
        <Story key={s.id} story={s} mode="horizontal" />
      ))}
    </aside>
  );
}

export function EditorialOpinionBox() {
  const { dataset, home } = useNews();
  const catUrl = useCatUrl();
  const opinionFromCategory =
    dataset.categories?.['মতামত']?.map((id) => dataset.articles?.[id]).filter(Boolean) || [];
  const editorialStories =
    opinionFromCategory.length > 0
      ? opinionFromCategory.slice(0, 4)
      : home.filter((s) => s.category === 'রাজনীতি' || s.category === 'সারাদেশ').slice(7, 11);
  if (!editorialStories.length) return null;

  return (
    <div className="opinion-box">
      <div className="opinion-header">
        <PenLine size={17} />
        <h3>মতামত ও সম্পাদকীয়</h3>
      </div>
      <div className="opinion-list">
        {editorialStories.map((s) => (
          <div key={s.id} className="opinion-item">
            <StoryLink story={s}>
              <div className="opinion-author-wrap">
                <span className="opinion-avatar">
                  <PenLine size={12} />
                </span>
                <span className="opinion-author-name">
                  {s.category === 'মতামত' ? 'সম্পাদকীয়' : 'মতামত ও কলাম'}
                </span>
              </div>
              <h4>
                <Title story={s} />
              </h4>
            </StoryLink>
          </div>
        ))}
      </div>
      <Link to={catUrl('মতামত')} className="opinion-more">
        সব মতামত দেখুন →
      </Link>
    </div>
  );
}

export function BreakingTicker() {
  const { home } = useNews();
  const breaking = home.filter((s) => s.isBreaking);
  const tickerStories = (breaking.length > 0 ? breaking : home).slice(0, 10);
  if (!tickerStories.length) return null;

  return (
    <div className="ak-ticker-wrap wrap">
      <div className="ak-ticker">
        <span className="ak-ticker-label">
          <Zap size={13} /> শিরোনাম
        </span>
        <div className="ak-ticker-track">
          <div className="ak-ticker-list">
            {[...tickerStories, ...tickerStories].map((s, idx) => (
              <StoryLink key={`${s.id}-${idx}`} story={s}>
                <span className="ticker-dot" />
                {s.title}
              </StoryLink>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
