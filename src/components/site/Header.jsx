import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  ChevronDown,
  House,
  Menu,
  Moon,
  Newspaper,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { AdSlot } from '@/components/site/AdSlot';
import { useNews } from '@/components/site/NewsContext';
import { getBanglaCalendarDate, useCatUrl } from '@/components/site/StoryHelpers';

const FacebookGlyph = () => (
  <span className="social-glyph" aria-hidden="true">
    f
  </span>
);
const YoutubeGlyph = () => (
  <span className="social-glyph yt" aria-hidden="true">
    ▶
  </span>
);
const InstagramGlyph = () => (
  <span className="social-glyph ig" aria-hidden="true">
    ◎
  </span>
);

export default function Header() {
  const { categories } = useNews();
  const catUrl = useCatUrl();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(categories.length || 9);
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('dgn_theme') === 'dark';
  });

  const location = useLocation();
  const navRef = useRef(null);
  const measureRef = useRef(null);
  const moreRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('dgn_theme', dark ? 'dark' : 'light');
    } catch {
      /* noop */
    }
  }, [dark]);

  useEffect(() => {
    setMenu(false);
    setSearch(false);
    setMoreOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (!moreOpen) return undefined;
    const onOutside = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [moreOpen]);

  useEffect(() => {
    const computeVisible = () => {
      const container = navRef.current;
      const measure = measureRef.current;
      if (!container || !measure || categories.length === 0) return;

      const totalWidth = container.clientWidth;
      if (totalWidth <= 0) return;

      const reservedWidth = 310;
      const budget = Math.max(120, totalWidth - reservedWidth);
      const widths = Array.from(measure.children).map((el) =>
        Math.ceil(el.getBoundingClientRect().width),
      );
      let used = 0;
      let count = 0;
      for (const w of widths) {
        if (used + w + 4 > budget) break;
        used += w + 4;
        count += 1;
      }
      if (used > 0 && count === categories.length) {
        setVisibleCount(categories.length);
      } else {
        setVisibleCount(Math.max(1, count));
      }
    };

    computeVisible();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(computeVisible) : null;
    if (observer && navRef.current) observer.observe(navRef.current);
    window.addEventListener('resize', computeVisible);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', computeVisible);
    };
  }, [categories]);

  const now = new Date();
  const dateStr = now.toLocaleDateString('bn-BD', {
    timeZone: 'Asia/Dhaka',
    dateStyle: 'full',
  });
  const bnDateStr = getBanglaCalendarDate(now);

  const visibleCats = categories.slice(0, visibleCount);
  const extraCats = categories.slice(visibleCount);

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
                <FacebookGlyph />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                <YoutubeGlyph />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <InstagramGlyph />
              </a>
              <Link to="/archive-calendar" aria-label="খবরের ক্যালেন্ডার" title="খবরের ক্যালেন্ডার">
                <CalendarIcon size={15} />
              </Link>
              <Link to="/en" className="dgn-edition-pill" title="English Edition">
                EN
              </Link>
            </div>
            <div className="mobile-header-actions">
              <Link to="/print" className="dgn-epaper-nav is-mobile" aria-label="ই-পেপার">
                <Newspaper size={15} />
              </Link>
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
        <div className="wrap nav-bar-wrap" ref={navRef}>
          <nav className="nav" aria-label="প্রধান নেভিগেশন">
            <NavLink end to="/" aria-label="প্রচ্ছদ" className="nav-home">
              <House size={18} />
            </NavLink>
            <NavLink to="/print" className="dgn-epaper-nav">
              <Newspaper size={15} />
              <span>ই-পেপার</span>
            </NavLink>
            {visibleCats.map((c) => (
              <NavLink key={c} to={catUrl(c)}>
                {c}
              </NavLink>
            ))}

            {extraCats.length > 0 && (
              <div className="dgn-more-wrap" ref={moreRef}>
                <button
                  type="button"
                  className="dgn-more-btn"
                  aria-expanded={moreOpen}
                  onClick={() => setMoreOpen((v) => !v)}
                >
                  <span>আরও</span>
                  <ChevronDown size={15} />
                </button>
                {moreOpen && (
                  <div className="dgn-more-dropdown">
                    {extraCats.map((c) => (
                      <Link key={c} to={catUrl(c)} onClick={() => setMoreOpen(false)}>
                        {c}
                      </Link>
                    ))}
                    <Link to="/photostory" onClick={() => setMoreOpen(false)}>
                      ছবিতে সংবাদ
                    </Link>
                    <Link to="/tube" onClick={() => setMoreOpen(false)}>
                      ভিডিও সংবাদ
                    </Link>
                    <Link to="/newstoday" onClick={() => setMoreOpen(false)}>
                      আজকের সংবাদ
                    </Link>
                    <Link to="/en" onClick={() => setMoreOpen(false)}>
                      English Edition
                    </Link>
                  </div>
                )}
              </div>
            )}

            <div className="nav-tools">
              <button
                aria-label="থিম পরিবর্তন"
                onClick={() => setDark((d) => !d)}
                title={dark ? 'লাইট মোড' : 'ডার্ক মোড'}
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

          {/* Off-screen measurement row for adaptive ResizeObserver fit */}
          <div className="dgn-nav-measure" aria-hidden="true" ref={measureRef}>
            {categories.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
        </div>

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
              <Link to="/print">ই-পেপার (E-Paper)</Link>
              <Link to="/newstoday">আজকের সংবাদ</Link>
              <Link to="/photostory">ছবিতে সংবাদ</Link>
              <Link to="/tube">ভিডিও সংবাদ</Link>
              <Link to="/archive-calendar">আর্কাইভ ক্যালেন্ডার</Link>
              <Link to="/en">English Edition</Link>
              <Link to="/about">আমাদের সম্পর্কে</Link>
              <Link to="/editorial-policy">সম্পাদকীয় নীতিমালা</Link>
              <Link to="/contact">যোগাযোগ</Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
