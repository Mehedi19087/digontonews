import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { IslamicHub } from '@/components/site/IslamicHub';
import { NewsLoading } from '@/components/site/NewsLoading';
import { useNews } from '@/components/site/NewsContext';
import {
  BreakingTicker,
  EditorialOpinionBox,
  LatestSidebar,
  Meta,
  Photo,
  StoryLink,
  Title,
  useCatUrl,
} from '@/components/site/StoryHelpers';

const INITIAL_SECTIONS = 2;
const SECTION_BATCH = 2;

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
            <StoryLink key={s.id} story={s} className="ak-trending-card">
              <div className="ak-trending-img">
                <Photo story={s} />
              </div>
              <h3>
                <Title story={s} />
              </h3>
            </StoryLink>
          ))}
        </div>
      </div>
    </section>
  );
}

function Section({ category }) {
  const { dataset } = useNews();
  const catUrl = useCatUrl();
  const stories = (dataset.categories?.[category] || [])
    .slice(0, 5)
    .map((id) => dataset.articles?.[id])
    .filter(Boolean);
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
          <StoryLink story={lead}>
            <div className="ak-cat-lead-img">
              <Photo story={lead} />
            </div>
            <h3>
              <Title story={lead} />
            </h3>
          </StoryLink>
          {lead.summary && <p className="summary">{lead.summary}</p>}
          <Meta story={lead} />
        </div>

        <div className="ak-cat-side-grid">
          {rest.map((s) => (
            <StoryLink key={s.id} story={s} className="ak-cat-mini-card">
              <div className="ak-cat-mini-img">
                <Photo story={s} />
              </div>
              <div className="ak-cat-mini-copy">
                <h4>
                  <Title story={s} />
                </h4>
                <Meta story={s} />
              </div>
            </StoryLink>
          ))}
        </div>
      </div>
    </section>
  );
}

function FourColumnCategories({ list }) {
  const { dataset } = useNews();
  const catUrl = useCatUrl();
  const active = list.filter((c) => (dataset.categories?.[c] || []).length > 0);
  if (!active.length) return null;

  return (
    <section className="ak-four-col-section">
      <div className="ak-four-col-grid">
        {active.map((cat) => {
          const stories = (dataset.categories?.[cat] || [])
            .slice(0, 4)
            .map((id) => dataset.articles?.[id])
            .filter(Boolean);
          const [top, ...others] = stories;
          return (
            <div key={cat} className="ak-col-box">
              <div className="ak-col-head">
                <h3>
                  <Link to={catUrl(cat)}>{cat}</Link>
                </h3>
                <Link to={catUrl(cat)} aria-label={`${cat} সব খবর`}>
                  <ChevronRight size={16} />
                </Link>
              </div>
              {top && (
                <StoryLink story={top} className="ak-col-lead">
                  <div className="ak-col-lead-img">
                    <Photo story={top} />
                  </div>
                  <h4>
                    <Title story={top} />
                  </h4>
                </StoryLink>
              )}
              <ul className="ak-col-list">
                {others.map((s) => (
                  <li key={s.id}>
                    <StoryLink story={s}>
                      <Title story={s} />
                    </StoryLink>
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

export default function HomePage() {
  const { dataset, categories, home, loading, error, reload } = useNews();
  const catUrl = useCatUrl();
  const [visibleSections, setVisibleSections] = useState(INITIAL_SECTIONS);
  const sentinelRef = useRef(null);

  const secondaryNames = ['প্রযুক্তি', 'জীবনযাপন', 'ধর্ম', 'অপরাধ'];
  const primaryCategories = categories.filter(
    (c) =>
      !secondaryNames.includes(c) &&
      !['মতামত', 'জাতীয়', 'জাতীয়'].includes(c) &&
      (dataset.categories?.[c] || []).length > 0,
  );

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || visibleSections >= primaryCategories.length) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setVisibleSections(primaryCategories.length);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleSections((count) => Math.min(primaryCategories.length, count + SECTION_BATCH));
        }
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visibleSections, primaryCategories.length]);

  if (loading && home.length === 0) {
    return <NewsLoading variant="home" />;
  }

  if (error && home.length === 0) {
    return (
      <main className="wrap info-page">
        <h1>সংবাদ লোড করা যায়নি।</h1>
        <p role="alert">দয়া করে কিছুক্ষণ পরে আবার চেষ্টা করুন।</p>
        <button type="button" className="load-more" onClick={reload}>
          আবার চেষ্টা করুন
        </button>
      </main>
    );
  }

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
  const religionStories = (dataset.categories?.['ধর্ম'] || [])
    .map((id) => dataset.articles?.[id])
    .filter(Boolean);

  const topCategories = primaryCategories.slice(0, Math.min(3, visibleSections));
  const extraCategories = visibleSections > 3 ? primaryCategories.slice(3, visibleSections) : [];

  return (
    <>
      <BreakingTicker />
      <TrendingStrip stories={trendingStories} />

      <main className="wrap home">
        <div className="ak-main-grid">
          <div className="ak-main-left">
            <div className="ak-top-pair">
              <div className="ak-lead-feature">
                <StoryLink story={lead} className="ak-lead-link">
                  <div className="ak-lead-img">
                    <Photo story={lead} loading="eager" fetchPriority="high" />
                  </div>
                  <div className="ak-lead-copy">
                    <h1>
                      <Title story={lead} />
                    </h1>
                    {lead.summary && <p className="summary">{lead.summary}</p>}
                    <Meta story={lead} />
                  </div>
                </StoryLink>
              </div>

              {secondLead && (
                <div className="ak-second-feature">
                  <StoryLink story={secondLead}>
                    <div className="ak-second-img">
                      <Photo story={secondLead} loading="eager" />
                    </div>
                    <h2>
                      <Title story={secondLead} />
                    </h2>
                    <Meta story={secondLead} />
                  </StoryLink>
                </div>
              )}
            </div>

            <div className="ak-sub-grid">
              {subGridStories.map((s) => (
                <article key={s.id} className="ak-sub-card">
                  <StoryLink story={s} className="ak-sub-top">
                    <h3>
                      <Title story={s} />
                    </h3>
                    {s.image && (
                      <div className="ak-sub-thumb">
                        <Photo story={s} />
                      </div>
                    )}
                  </StoryLink>
                  {s.summary && <p className="ak-sub-summary">{s.summary}</p>}
                  <Meta story={s} />
                </article>
              ))}
            </div>
          </div>

          <div className="home-sidebar">
            <LatestSidebar />
            <EditorialOpinionBox />
          </div>
        </div>

        <IslamicHub stories={religionStories} categoryUrl={catUrl('ধর্ম')} />

        {topCategories.map((c) => (
          <Section key={c} category={c} />
        ))}

        {visibleSections >= 3 && <FourColumnCategories list={secondaryNames} />}

        {extraCategories.map((c) => (
          <Section key={c} category={c} />
        ))}

        {visibleSections < primaryCategories.length && (
          <div ref={sentinelRef} style={{ height: 1, width: '100%' }} aria-hidden="true" />
        )}
      </main>
    </>
  );
}
