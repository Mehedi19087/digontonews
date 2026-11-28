import React, { useEffect, useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useParams,
  useSearchParams,
  useNavigate,
} from 'react-router-dom';
import {
  Menu,
  X,
  Search,
  Moon,
  Sun,
  House,
  ChevronRight,
  ChevronLeft,
  Printer,
  Share2,
  Copy,
  ArrowUp,
  Play,
  Pause,
  Headphones,
  ChevronDown,
  Sparkles,
  Check,
  ListChecks,
  PenLine,
  Zap,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { AdSlot } from './components/site/AdSlot';
import { NewsLoading } from './components/site/NewsLoading';
import { IslamicHub } from './components/site/IslamicHub';
import { articlesApi } from './lib/api-client';
import { loadNewsDataset, loadArticle, publicationDate } from './services/news';
import './style.css';

let data = { articles: {}, categories: {}, categorySlugs: {}, homeIds: [], papers: [] };
let categories = [];
let A = {};
let home = [];
const today = publicationDate(new Date());

const Facebook = () => (
  <span className="social-glyph" aria-hidden="true">
    f
  </span>
);
const Youtube = () => (
  <span className="social-glyph yt" aria-hidden="true">
    ▶
  </span>
);
const Instagram = () => (
  <span className="social-glyph ig" aria-hidden="true">
    ◎
  </span>
);

const catUrl = (c) =>
  '/category/' + encodeURIComponent(data.categorySlugs[c] || String(c || '').replaceAll(' ', '-'));
const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

function getBanglaCalendarDate(dateObj = new Date()) {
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

  // Revised Bangladesh Bangla Calendar month starts (April 14 = 1 Boishakh)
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

function Title({ story }) {
  return (
    <>
      {story.kicker && <span className="kicker">{story.kicker} </span>}
      {story.kicker && story.title.startsWith(story.kicker)
        ? story.title.slice(story.kicker.length)
        : story.title}
    </>
  );
}

function Photo({ story, ...props }) {
  return story?.image ? <img src={story.image} alt={story.title} loading="lazy" {...props} /> : null;
}

function Meta({ story }) {
  return (
    <p className="meta">
      {story?.category || 'অনলাইন'} | {story?.meta?.split('|')[1]?.trim() || ''}
    </p>
  );
}

function Story({ story, mode = 'normal', summary = false }) {
  if (!story) return null;
  return (
    <div className={'story ' + mode}>
      {mode === 'horizontal' ? (
        <>
          <Link className="story-thumb" to={'/article/' + story.id}>
            <Photo story={story} />
          </Link>
          <div className="story-copy">
            <Link to={'/article/' + story.id}>
              <h3>
                <Title story={story} />
              </h3>
            </Link>
            {summary && story.summary && <p className="summary">{story.summary}</p>}
            <Meta story={story} />
          </div>
        </>
      ) : (
        <>
          <Link to={'/article/' + story.id}>
            {mode !== 'text' && <Photo story={story} />}
            <h3>
              <Title story={story} />
            </h3>
          </Link>
          <Meta story={story} />
          {summary && story.summary && <p className="summary">{story.summary}</p>}
        </>
      )}
    </div>
  );
}

function Header() {
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [dark, setDark] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenu(false);
    setSearch(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const now = new Date();
  const dateStr = now.toLocaleDateString('bn-BD', {
    timeZone: 'Asia/Dhaka',
    dateStyle: 'full',
  });
  const bnDateStr = getBanglaCalendarDate(now);

  return (
    <>
      <div className="top-ad-band">
        <div className="wrap">
          <AdSlot slot="BANNER_TOP" />
        </div>
      </div>

      <header className="ak-header">
        <div className="ak-masthead wrap">
          <div className="ak-mast-date">
            <p className="mast-date-main">{dateStr}</p>
            <p className="mast-date-sub">{bnDateStr}</p>
          </div>

          <Link to="/" className="ak-logo-link" aria-label="দিগন্ত নিউজ প্রচ্ছদ">
            <img
              className="logo"
              src="/assets/diganta-logo-transparent.png"
              alt="Diganta News"
            />
          </Link>

          <div className="ak-mast-right">
            <div className="social">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <Facebook />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                <Youtube />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram />
              </a>
              <Link to="/archive-calendar" aria-label="খবরের ক্যালেন্ডার" title="খবরের ক্যালেন্ডার">
                <CalendarIcon size={15} />
              </Link>
            </div>
            <div className="mobile-header-actions">
              <button
                aria-label="খুঁজুন"
                onClick={() => setSearch(!search)}
                className="mobile-icon-btn"
              >
                <Search size={19} />
              </button>
              <button
                className="mobile-menu"
                onClick={() => setMenu(!menu)}
                aria-label="মেনু খুলুন"
              >
                {menu ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="nav-shell">
        <nav className="wrap nav" aria-label="প্রধান নেভিগেশন">
          <NavLink end to="/" aria-label="প্রচ্ছদ" className="nav-home">
            <House size={18} />
          </NavLink>
          {categories.map((c) => (
            <NavLink key={c} to={catUrl(c)}>
              {c}
            </NavLink>
          ))}
          <div className="nav-tools">
            <button
              aria-label="থিম পরিবর্তন"
              onClick={() => {
                document.documentElement.classList.toggle('dark');
                setDark(!dark);
              }}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button aria-label="খুঁজুন" onClick={() => setSearch(!search)}>
              <Search size={18} />
            </button>
            <button onClick={() => setMenu(!menu)} aria-label="সব বিভাগ">
              {menu ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {search && (
          <div className="search-drop">
            <form className="searchbar wrap" action="/search">
              <input autoFocus name="q" placeholder="কী খুঁজতে চান?" required />
              <button type="submit">
                <Search size={18} /> খুঁজুন
              </button>
            </form>
          </div>
        )}

        {menu && (
          <div className="menu-panel wrap">
            <div className="menu-panel-top">
              <Link to="/">
                <img src="/assets/diganta-logo-transparent.png" width="210" alt="Diganta News" />
              </Link>
              <button onClick={() => setMenu(false)} aria-label="মেনু বন্ধ করুন">
                <X size={22} />
              </button>
            </div>
            <form action="/search" className="searchbar">
              <input name="q" placeholder="সংবাদ খুঁজুন" required />
              <button type="submit">
                <Search size={18} />
              </button>
            </form>
            <div className="menu-grid">
              {categories.map((c) => (
                <NavLink key={c} to={catUrl(c)}>
                  {c}
                </NavLink>
              ))}
              <Link to="/archive-calendar">আর্কাইভ ক্যালেন্ডার</Link>
              <Link to="/videos">ভিডিও</Link>
              <Link to="/print">প্রিন্ট সংস্করণ</Link>
              <Link to="/about">আমাদের সম্পর্কে</Link>
              <Link to="/contact">যোগাযোগ</Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function BreakingTicker() {
  const breaking = home.filter((s) => s.isBreaking);
  const tickerStories = (breaking.length > 0 ? breaking : home).slice(0, 10);
  if (!tickerStories.length) return null;

  return (
    <section className="wrap ak-ticker-wrap" aria-label="সর্বশেষ সংবাদ শিরোনাম">
      <div className="ak-ticker">
        <span className="ak-ticker-label">
          <Zap size={14} fill="currentColor" />
          সর্বশেষ:
        </span>
        <div className="ak-ticker-viewport">
          <div className="ak-ticker-track">
            {[...tickerStories, ...tickerStories].map((s, idx) => (
              <Link key={`${s.id}-${idx}`} to={'/article/' + s.id} className="ak-ticker-item">
                <span className="ak-ticker-dot" aria-hidden="true" />
                {s.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TrendingStrip({ stories }) {
  if (!stories.length) return null;
  return (
    <section className="wrap ak-trending-section" aria-label="বিশেষ ও আলোচিত সংবাদ">
      <div className="ak-trending-banner">
        <div className="ak-trending-head">
          <h2>আলোচিত সংবাদ</h2>
          <span>দিগন্ত নিউজ বিশেষ বাছাই</span>
        </div>
        <div className="ak-trending-grid">
          {stories.slice(0, 5).map((s) => (
            <Link key={s.id} to={'/article/' + s.id} className="ak-trending-card">
              <div className="ak-trending-img">
                <Photo story={s} />
              </div>
              <h3>
                <Title story={s} />
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="ak-footer">
      <div className="wrap">
        <div className="footer-top-brand">
          <Link to="/">
            <img src="/assets/diganta-logo-transparent.png" width="230" alt="Diganta News" />
          </Link>
          <p className="footer-tagline">
            দিগন্ত নিউজ — আপনার এলাকার খবর, দেশ ও বিশ্বের সর্বশেষ সত্যনিষ্ঠ বাংলা সংবাদ।
          </p>
        </div>

        <div className="footer-grid">
          <div>
            <h4>বিভাগসমূহ</h4>
            <div className="footer-cats">
              {categories.slice(0, 8).map((c) => (
                <Link key={c} to={catUrl(c)}>
                  {c}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4>গুরুত্বপূর্ণ লিংক</h4>
            <ul className="footer-links">
              <li>
                <Link to="/about">আমাদের সম্পর্কে</Link>
              </li>
              <li>
                <Link to="/contact">যোগাযোগ</Link>
              </li>
              <li>
                <Link to="/privacy">গোপনীয়তা নীতি</Link>
              </li>
              <li>
                <Link to="/archive-calendar">খবরের ক্যালেন্ডার</Link>
              </li>
              <li>
                <a href="/admin/login">অ্যাডমিন লগ ইন</a>
              </li>
            </ul>
          </div>

          <div>
            <h4>সম্পাদকীয় ও যোগাযোগ</h4>
            <p className="footer-desc">
              <b>দিগন্ত নিউজ</b>
              <br />
              সর্বশেষ সংবাদ, বিশ্লেষণ ও জনপদের খবর।
            </p>
            <div className="footer-social">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <Facebook />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                <Youtube />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram />
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="wrap">
          <p>স্বত্ব © ২০২৬ দিগন্ত নিউজ (Diganta News)। সর্বস্বত্ব সংরক্ষিত।</p>
        </div>
      </div>
    </footer>
  );
}

function Latest({ categoryFilter = null }) {
  const [tab, setTab] = useState(false);
  const baseList =
    categoryFilter && data.categories[categoryFilter]?.length
      ? data.categories[categoryFilter].map((id) => A[id]).filter(Boolean)
      : home;
  const list = (tab ? [...baseList].reverse() : baseList).slice(0, 7);

  return (
    <aside className="latest">
      <AdSlot slot="SIDEBAR" />
      <div className="ak-tabs-box">
        <div className="latest-tabs">
          <button className={!tab ? 'selected' : ''} onClick={() => setTab(false)}>
            {categoryFilter ? `সর্বশেষ - ${categoryFilter}` : 'সর্বশেষ'}
          </button>
          <button className={tab ? 'selected' : ''} onClick={() => setTab(true)}>
            জনপ্রিয়
          </button>
        </div>
        <ol className="ak-numbered-list">
          {list.map((s, idx) => (
            <li key={s.id}>
              <Link to={'/article/' + s.id}>
                <span className="ak-num-badge">{bn(idx + 1)}</span>
                <span className="ak-num-title">
                  <Title story={s} />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}

function EditorialOpinion() {
  const opinionFromCategory =
    data.categories['মতামত']?.map((id) => A[id]).filter(Boolean) || [];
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
            <Link to={'/article/' + s.id}>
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
            </Link>
          </div>
        ))}
      </div>
      <Link to={catUrl('মতামত')} className="opinion-more">
        সব মতামত দেখুন →
      </Link>
    </div>
  );
}

function Section({ category }) {
  const stories = (data.categories[category] || []).slice(0, 5).map((id) => A[id]).filter(Boolean);
  if (!stories.length) return null;
  const [lead, ...rest] = stories;

  return (
    <section className="ak-cat-section">
      <div className="ak-section-head">
        <h2>
          <Link to={catUrl(category)}>{category}</Link>
        </h2>
        <Link className="ak-section-more" to={catUrl(category)}>
          আরও খবর <ChevronRight size={15} />
        </Link>
      </div>

      <div className="ak-cat-grid">
        <div className="ak-cat-lead">
          <Link to={'/article/' + lead.id}>
            <div className="ak-cat-lead-img">
              <Photo story={lead} />
            </div>
            <h3>
              <Title story={lead} />
            </h3>
          </Link>
          {lead.summary && <p className="summary">{lead.summary}</p>}
          <Meta story={lead} />
        </div>

        <div className="ak-cat-side-grid">
          {rest.map((s) => (
            <Link key={s.id} to={'/article/' + s.id} className="ak-cat-mini-card">
              <div className="ak-cat-mini-img">
                <Photo story={s} />
              </div>
              <div className="ak-cat-mini-copy">
                <h4>
                  <Title story={s} />
                </h4>
                <Meta story={s} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function FourColumnCategories({ list }) {
  const active = list.filter((c) => (data.categories[c] || []).length > 0);
  if (!active.length) return null;

  return (
    <section className="ak-four-col-section">
      <div className="ak-four-col-grid">
        {active.map((cat) => {
          const stories = (data.categories[cat] || [])
            .slice(0, 4)
            .map((id) => A[id])
            .filter(Boolean);
          const [top, ...others] = stories;
          return (
            <div key={cat} className="ak-col-box">
              <div className="ak-col-head">
                <h3>
                  <Link to={catUrl(cat)}>{cat}</Link>
                </h3>
                <Link to={catUrl(cat)} aria-label={cat + ' সব খবর'}>
                  <ChevronRight size={16} />
                </Link>
              </div>
              {top && (
                <Link to={'/article/' + top.id} className="ak-col-lead">
                  <div className="ak-col-lead-img">
                    <Photo story={top} />
                  </div>
                  <h4>
                    <Title story={top} />
                  </h4>
                </Link>
              )}
              <ul className="ak-col-list">
                {others.map((s) => (
                  <li key={s.id}>
                    <Link to={'/article/' + s.id}>
                      <Title story={s} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Home() {
  const lead = home[0];
  if (!lead) {
    return (
      <main className="wrap info-page">
        <h1>এখনো কোনো সংবাদ প্রকাশিত হয়নি।</h1>
      </main>
    );
  }

  const trendingStories = home.slice(0, 5);
  const secondLead = home[1];
  const subGridStories = home.slice(2, 8);

  const secondaryNames = ['প্রযুক্তি', 'জীবনযাপন', 'ধর্ম', 'অপরাধ'];
  const primaryCategories = categories.filter(
    (c) =>
      !secondaryNames.includes(c) &&
      !['মতামত', 'জাতীয়', 'জাতীয়'].includes(c) &&
      (data.categories[c] || []).length > 0,
  );
  const religionStories = (data.categories['ধর্ম'] || [])
    .map((id) => A[id])
    .filter(Boolean);

  return (
    <>
      <BreakingTicker />
      <TrendingStrip stories={trendingStories} />

      <main className="wrap home">
        <div className="ak-main-grid">
          <div className="ak-main-left">
            <div className="ak-top-pair">
              <div className="ak-lead-feature">
                <Link to={'/article/' + lead.id} className="ak-lead-link">
                  <div className="ak-lead-img">
                    <Photo story={lead} />
                  </div>
                  <div className="ak-lead-copy">
                    <h1>
                      <Title story={lead} />
                    </h1>
                    {lead.summary && <p className="summary">{lead.summary}</p>}
                    <Meta story={lead} />
                  </div>
                </Link>
              </div>

              {secondLead && (
                <div className="ak-second-feature">
                  <Link to={'/article/' + secondLead.id}>
                    <div className="ak-second-img">
                      <Photo story={secondLead} />
                    </div>
                    <h2>
                      <Title story={secondLead} />
                    </h2>
                    <Meta story={secondLead} />
                  </Link>
                </div>
              )}
            </div>

            <div className="ak-sub-grid">
              {subGridStories.map((s) => (
                <article key={s.id} className="ak-sub-card">
                  <Link to={'/article/' + s.id} className="ak-sub-top">
                    <h3>
                      <Title story={s} />
                    </h3>
                    {s.image && (
                      <div className="ak-sub-thumb">
                        <Photo story={s} />
                      </div>
                    )}
                  </Link>
                  {s.summary && <p className="ak-sub-summary">{s.summary}</p>}
                  <Meta story={s} />
                </article>
              ))}
            </div>
          </div>

          <div className="home-sidebar">
            <Latest />
            <EditorialOpinion />
          </div>
        </div>

        <IslamicHub stories={religionStories} categoryUrl={catUrl('ধর্ম')} />

        {primaryCategories.slice(0, 3).map((c) => (
          <Section key={c} category={c} />
        ))}

        <FourColumnCategories list={secondaryNames} />

        {primaryCategories.slice(3).map((c) => (
          <Section key={c} category={c} />
        ))}
      </main>
    </>
  );
}

function Card({ story }) {
  return (
    <div className="news-card">
      <Link to={'/article/' + story.id}>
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
      </Link>
    </div>
  );
}

function Category() {
  const { slug } = useParams();
  const category =
    categories.find((c) => data.categorySlugs[c] === slug || c.replaceAll(' ', '-') === slug) ||
    slug;
  const [count, setCount] = useState(19);
  useEffect(() => setCount(19), [slug]);
  const stories = (data.categories[category] || data.categories[slug] || [])
    .map((id) => A[id])
    .filter(Boolean);
  const [lead, ...rest] = stories;

  return (
    <main className="wrap ak-category-page">
      <div className="ak-breadcrumb-bar">
        <Link to="/" aria-label="প্রচ্ছদ">
          <House size={15} />
        </Link>
        <span>/</span>
        <h1>{category}</h1>
      </div>

      <div className="listing-layout">
        <div>
          {lead && (
            <div className="ak-cat-page-lead">
              <Link to={'/article/' + lead.id}>
                <div className="ak-cat-page-lead-img">
                  <Photo story={lead} />
                </div>
                <div className="ak-cat-page-lead-copy">
                  <h2>
                    <Title story={lead} />
                  </h2>
                  {lead.summary && <p className="summary">{lead.summary}</p>}
                  <Meta story={lead} />
                </div>
              </Link>
            </div>
          )}

          <div className="card-grid">
            {rest.slice(0, count - 1).map((s) => (
              <Card key={s.id} story={s} />
            ))}
          </div>

          {count < stories.length && (
            <button className="load-more" onClick={() => setCount(count + 18)}>
              আরও খবর দেখুন
            </button>
          )}
          {!stories.length && <p className="empty-state">এই বিভাগে এখন কোনো সংবাদ নেই।</p>}
        </div>

        <div className="home-sidebar">
          <Latest />
        </div>
      </div>
    </main>
  );
}

function formatTime(sec) {
  if (!sec || isNaN(sec)) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function AudioPlayer({ audioUrl }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const speeds = [1, 1.25, 1.5, 2];

  function togglePlay() {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
  }
  function handleSeek(e) {
    const time = Number(e.target.value);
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
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
        }}
      />
      <div className="audio-card-top">
        <button
          type="button"
          onClick={togglePlay}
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
          <p className="audio-sub">{playing ? 'প্লে হচ্ছে...' : 'প্লে করে সংবাদটি শুনুন'}</p>
        </div>
        <button
          type="button"
          onClick={cycleSpeed}
          className="audio-speed-btn"
          aria-label="প্লেব্যাক গতি পরিবর্তন"
        >
          <span>{speed}x</span>
          <ChevronDown size={14} />
        </button>
      </div>
      <div className="audio-card-progress">
        <span className="audio-time">{formatTime(currentTime)}</span>
        <input
          type="range"
          min={0}
          max={duration || 1}
          step="0.1"
          value={currentTime}
          onChange={handleSeek}
          className="audio-slider"
          aria-label="অডিও অগ্রগতি"
        />
        <span className="audio-time">{formatTime(duration)}</span>
      </div>
    </div>
  );
}

function AiSummary({ summary }) {
  if (!summary) return null;
  const points = summary
    .split(/(?<=[।\n])/)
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

function Article() {
  const { id } = useParams();
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState(null);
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
    if (s) void articlesApi.trackView(id, document.referrer);
  }, [s?.id]);

  useEffect(() => {
    const controller = new AbortController();
    setDetail(null);
    setError(null);
    loadArticle(id, controller.signal)
      .then(setDetail)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err);
      });
    return () => controller.abort();
  }, [id]);

  const [size, setSize] = useState(19);
  const [message, setMessage] = useState('');
  useEffect(() => {
    setMessage('');
    setSize(19);
  }, [id]);

  if (error?.status === 404) return <NotFound />;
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

  async function share() {
    try {
      await navigator.clipboard.writeText(location.href);
      setMessage('লিংক কপি হয়েছে');
    } catch {
      setMessage('এই পাতার ঠিকানা কপি করুন');
    }
  }

  const paragraphs = s.body?.length ? s.body : [s.summary || s.title];
  const sameCategoryRelated = (data.categories[s.category] || [])
    .map((aid) => A[aid])
    .filter((a) => a && a.id !== id);
  const relatedStories = (sameCategoryRelated.length >= 3 ? sameCategoryRelated : home.filter((a) => a.id !== id)).slice(0, 3);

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
                <p className="ak-publish-date">প্রকাশিত: {s.meta?.split('|')[1]?.trim() || ''}</p>
              </div>
            </div>

            <div className="ak-article-tools">
              <button
                type="button"
                className="ak-tool-btn"
                onClick={() => setSize(Math.max(16, size - 2))}
                aria-label="লেখা ছোট করুন"
              >
                অ−
              </button>
              <button
                type="button"
                className="ak-tool-btn"
                onClick={() => setSize(Math.min(28, size + 2))}
                aria-label="লেখা বড় করুন"
              >
                অ+
              </button>
              <button
                type="button"
                className="ak-tool-btn primary"
                onClick={share}
                aria-label="লিংক কপি করুন"
              >
                <Copy size={15} />
              </button>
              <button
                type="button"
                className="ak-tool-btn"
                onClick={() => window.print()}
                aria-label="প্রিন্ট"
              >
                <Printer size={15} />
              </button>
              <button
                type="button"
                className="ak-tool-btn"
                onClick={share}
                aria-label="শেয়ার করুন"
              >
                <Share2 size={15} />
              </button>
            </div>
          </div>

          {message && (
            <p className="ak-share-status" role="status">
              {message}
            </p>
          )}

          {s.image && (
            <figure className="ak-article-figure">
              <Photo story={s} className="article-photo" width={1200} height={650} />
            </figure>
          )}

          {s.audioUrl && <AudioPlayer audioUrl={s.audioUrl} />}

          <div className="article-body" style={{ fontSize: size }}>
            {paragraphs.length > 0 && <p>{paragraphs[0]}</p>}
            {s.aiSummary && <AiSummary summary={s.aiSummary} />}
            {paragraphs.slice(1).map((p, i) => (
              <p key={i + 1}>{p}</p>
            ))}
          </div>

          <div className="tags">
            <Link to={catUrl(s.category || 'অনলাইন')}>{s.category || 'অনলাইন'}</Link>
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
          <Latest categoryFilter={s.category} />
          <EditorialOpinion />
        </div>
      </div>
    </main>
  );
}

function PrintEdition() {
  const [date, setDate] = useState(today);
  const [selected, setSelected] = useState(-1);

  useEffect(() => {
    function key(e) {
      if (e.key === 'Escape') setSelected(-1);
      if (e.key === 'ArrowRight') setSelected((n) => Math.min(data.papers.length - 1, n + 1));
      if (e.key === 'ArrowLeft') setSelected((n) => Math.max(0, n - 1));
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  return (
    <main className="wrap print-page">
      <div className="ak-breadcrumb-bar">
        <Link to="/" aria-label="প্রচ্ছদ">
          <House size={15} />
        </Link>
        <span>/</span>
        <span>প্রিন্ট সংস্করণ</span>
      </div>
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1>দিগন্ত নিউজ প্রিন্ট সংস্করণ</h1>
          <p className="meta">আজকের প্রিন্ট পত্রিকা</p>
        </div>
        <label className="flex gap-3 items-center">
          তারিখ নির্বাচন:{' '}
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>
      <div className="page-title">
        <h2>{new Date(date + 'T00:00:00').toLocaleDateString('bn-BD', { dateStyle: 'full' })}</h2>
        <p className="meta">{bn(data.papers.length)} টি পাতা</p>
      </div>
      {!data.papers.length && <p>প্রিন্ট সংস্করণ এখনো পাওয়া যাচ্ছে না।</p>}
      <div className="paper-grid">
        {data.papers.map((p, i) => (
          <button key={p} onClick={() => setSelected(i)} aria-label={'পাতা ' + bn(i + 1)}>
            <img src={p} alt={'প্রিন্ট পত্রিকা পাতা ' + bn(i + 1)} />
            <span>পাতা {bn(i + 1)}</span>
          </button>
        ))}
      </div>
      {selected >= 0 && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="পত্রিকা দেখুন">
          <div className="lightbox-tools">
            <button onClick={() => setSelected(-1)} aria-label="বন্ধ করুন">
              <X />
            </button>
            <span>
              পাতা {bn(selected + 1)} / {bn(data.papers.length)}
            </span>
            <button
              disabled={!selected}
              onClick={() => setSelected(selected - 1)}
              aria-label="আগের পাতা"
            >
              <ChevronLeft />
            </button>
            <button
              disabled={selected === data.papers.length - 1}
              onClick={() => setSelected(selected + 1)}
              aria-label="পরের পাতা"
            >
              <ChevronRight />
            </button>
          </div>
          <img src={data.papers[selected]} alt={'পাতা ' + bn(selected + 1)} />
        </div>
      )}
    </main>
  );
}

function Calendar({ mini = false }) {
  const [month, setMonth] = useState(new Date(today + 'T00:00:00'));
  const navigate = useNavigate();
  const offset = month.getDay();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();

  return (
    <div className={'calendar ' + (mini ? 'mini' : '')}>
      <div className="calendar-controls">
        <button
          aria-label="আগের মাস"
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
        >
          ← {mini ? '' : 'পূর্বের মাস'}
        </button>
        <b>{month.toLocaleDateString('bn-BD', { month: 'long', year: 'numeric' })}</b>
        <button
          aria-label="পরের মাস"
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
        >
          {mini ? '' : 'পরের মাস'} →
        </button>
      </div>
      <div className="calendar-grid">
        {['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'].map((d) => (
          <span key={d}>{d}</span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={'blank' + i} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = new Date(month.getFullYear(), month.getMonth(), i + 1);
          const future = date > new Date(today + 'T00:00:00');
          return (
            <button
              disabled={future}
              className={+date === +new Date(today + 'T00:00:00') ? 'current' : ''}
              key={i}
              onClick={() =>
                navigate(
                  '/archive?date=' +
                    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`,
                )
              }
            >
              {bn(i + 1)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Archive() {
  return (
    <main className="wrap archive-page">
      <div className="ak-breadcrumb-bar">
        <Link to="/" aria-label="প্রচ্ছদ">
          <House size={15} />
        </Link>
        <span>/</span>
        <span>খবরের ক্যালেন্ডার</span>
      </div>
      <div className="page-title box">
        <h1>খবরের ক্যালেন্ডার</h1>
        <p className="meta">ক্যালেন্ডার থেকে তারিখ সিলেক্ট করে খবর দেখুন</p>
      </div>
      <div className="box">
        <div className="today-date">
          আজ: {new Date(today + 'T00:00:00').toLocaleDateString('bn-BD', { dateStyle: 'full' })}
        </div>
        <Calendar />
        <p className="calendar-note">বর্তমান এবং অতীতের তারিখ সিলেক্ট করা যাবে</p>
      </div>
      <div className="box">
        <h2 className="text-center">সাম্প্রতিক তারিখসমূহ</h2>
        <div className="recent-dates">
          {Array.from({ length: 6 }, (_, i) => (
            <Link
              key={i}
              to={
                '/archive?date=' +
                publicationDate(new Date(Date.parse(today + 'T12:00:00+06:00') - i * 86400000))
              }
            >
              {new Date(Date.parse(today + 'T12:00:00+06:00') - i * 86400000).toLocaleDateString(
                'bn-BD',
                { timeZone: 'Asia/Dhaka', dateStyle: 'long' },
              )}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

function SearchPage({ archive = false }) {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const date = params.get('date');
  const [count, setCount] = useState(18);
  const stories = archive
    ? home.filter((s) => publicationDate(s.publishedAt) === date)
    : Object.values(A).filter((s) => (s.title + ' ' + s.summary).includes(q));

  return (
    <main className="wrap results-page">
      <div className="ak-breadcrumb-bar">
        <Link to="/" aria-label="প্রচ্ছদ">
          <House size={15} />
        </Link>
        <span>/</span>
        <span>{archive ? 'আর্কাইভ' : 'অনুসন্ধান'}</span>
      </div>
      <h1>
        {archive && date
          ? 'আর্কাইভ: ' + new Date(date + 'T00:00:00').toLocaleDateString('bn-BD', { dateStyle: 'long' })
          : 'অনুসন্ধান'}
      </h1>
      {!archive && (
        <form className="searchbar" action="/search">
          <input name="q" defaultValue={q} required placeholder="সংবাদ খুঁজুন" />
          <button type="submit">
            <Search size={18} /> খুঁজুন
          </button>
        </form>
      )}
      <p className="result-count">
        {!archive && '“' + q + '” — '}
        {bn(stories.length)} টি সংবাদ
      </p>
      <div className="card-grid">
        {stories.slice(0, count).map((s) => (
          <Card key={s.id} story={s} />
        ))}
      </div>
      {stories.length === 0 && <p>কোনো সংবাদ পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।</p>}
      {count < stories.length && (
        <button className="load-more" onClick={() => setCount(count + 18)}>
          আরও দেখুন
        </button>
      )}
    </main>
  );
}

function Videos() {
  const videos = home.filter((s) => s.videoUrl);
  return (
    <main className="wrap results-page">
      <div className="ak-breadcrumb-bar">
        <Link to="/" aria-label="প্রচ্ছদ">
          <House size={15} />
        </Link>
        <span>/</span>
        <span>ভিডিও</span>
      </div>
      <h1>ভিডিও</h1>
      {!videos.length && <p>এখনো কোনো ভিডিও প্রকাশিত হয়নি।</p>}
      {videos.map((s) => (
        <section key={s.id}>
          <video
            className="video-player"
            controls
            preload="metadata"
            poster={s.image || undefined}
            src={s.videoUrl}
          />
          <h2>
            <Link to={'/article/' + s.id}>{s.title}</Link>
          </h2>
        </section>
      ))}
    </main>
  );
}

function Info() {
  const path = useLocation().pathname;
  const title =
    path === '/about' ? 'আমাদের সম্পর্কে' : path === '/privacy' ? 'গোপনীয়তা নীতি' : 'যোগাযোগ';
  const body =
    path === '/about'
      ? 'দিগন্ত নিউজ — দেশ ও বিশ্বের সর্বশেষ সংবাদ।'
      : path === '/privacy'
        ? 'এই ওয়েবসাইটে আপনার ব্যক্তিগত তথ্যের গোপনীয়তাকে গুরুত্ব দেওয়া হয়। বিস্তারিত নীতি প্রকাশ করা হবে।'
        : 'যোগাযোগের তথ্য শীঘ্রই প্রকাশ করা হবে।';

  return (
    <main className="wrap info-page">
      <div className="ak-breadcrumb-bar">
        <Link to="/" aria-label="প্রচ্ছদ">
          <House size={15} />
        </Link>
        <span>/</span>
        <span>{title}</span>
      </div>
      <div className="box">
        <h1>{title}</h1>
        <p>{body}</p>
      </div>
    </main>
  );
}

function NotFound() {
  return (
    <main className="wrap info-page">
      <div className="box text-center">
        <h1>পাতাটি পাওয়া যায়নি</h1>
        <Link to="/" className="load-more" style={{ display: 'inline-block' }}>
          প্রচ্ছদে ফিরে যান →
        </Link>
      </div>
    </main>
  );
}

function InitialNewsLoading() {
  const { pathname } = useLocation();
  return (
    <NewsLoading
      variant={
        pathname.startsWith('/article/')
          ? 'article'
          : pathname.startsWith('/category/') || pathname === '/search' || pathname === '/archive'
            ? 'listing'
            : 'home'
      }
    />
  );
}

function App({ loading = false }) {
  return (
    <BrowserRouter>
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        style={{ position: 'absolute', pointerEvents: 'none' }}
      >
        <defs>
          <filter id="logo-dark-ink" colorInterpolationFilters="sRGB">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 -3 -3 -3 0 1"
              result="inkMask"
            />
            <feComposite in="inkMask" in2="SourceAlpha" operator="in" result="letters" />
            <feFlood floodColor="#f5f5f6" result="lightInk" />
            <feComposite in="lightInk" in2="letters" operator="in" result="lightLetters" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="lightLetters" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      <Header />

      {loading ? (
        <InitialNewsLoading />
      ) : (
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/category/:slug" element={<Category />} />
          <Route path="/article/:id" element={<Article />} />
          <Route path="/print" element={<PrintEdition />} />
          <Route path="/archive-calendar" element={<Archive />} />
          <Route path="/archive" element={<SearchPage archive />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/videos" element={<Videos />} />
          {['about', 'privacy', 'contact'].map((p) => (
            <Route key={p} path={'/' + p} element={<Info />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      )}

      <Footer />

      <button
        className="back-top"
        aria-label="উপরে যান"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <ArrowUp size={18} />
      </button>
    </BrowserRouter>
  );
}

const root = createRoot(document.getElementById('root'));

async function start() {
  if (window.location.pathname.startsWith('/admin')) {
    const { default: AdminApp } = await import('./admin/AdminApp');
    root.render(
      <BrowserRouter>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </BrowserRouter>,
    );
    return;
  }

  root.render(<App loading />);
  try {
    data = await loadNewsDataset();
    categories = Object.keys(data.categories);
    A = data.articles;
    home = data.homeIds.map((id) => A[id]);
    root.render(<App />);
  } catch {
    root.render(
      <main className="wrap info-page">
        <h1>সংবাদ লোড করা যায়নি।</h1>
        <p role="alert">দয়া করে কিছুক্ষণ পরে আবার চেষ্টা করুন।</p>
        <button className="load-more" onClick={start}>
          আবার চেষ্টা করুন
        </button>
      </main>,
    );
  }
}

start();
