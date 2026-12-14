import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { House } from 'lucide-react';
import { useNews } from '@/components/site/NewsContext';
import { NewsLoading } from '@/components/site/NewsLoading';
import {
  Card,
  LatestSidebar,
  Meta,
  Photo,
  StoryLink,
  Title,
  bn,
} from '@/components/site/StoryHelpers';
import { loadCategoryArticles } from '@/services/news';

export default function CategoryPage() {
  const { slug = '' } = useParams();
  const [searchParams] = useSearchParams();
  const district = searchParams.get('district') || '';
  const { dataset, categories, home, loading, error } = useNews();

  const category =
    categories.find((c) => dataset.categorySlugs?.[c] === slug || c.replaceAll(' ', '-') === slug) ||
    slug;
  const resolvedSlug = dataset.categorySlugs?.[category] || slug;

  const [remoteStories, setRemoteStories] = useState(null);
  const [remoteLoading, setRemoteLoading] = useState(false);

  useEffect(() => {
    document.title = `${category} | দিগন্ত নিউজ`;
    return () => {
      document.title = 'দিগন্ত নিউজ | সর্বশেষ বাংলা সংবাদ';
    };
  }, [category]);

  useEffect(() => {
    if (!district && resolvedSlug !== 'country') {
      setRemoteStories(null);
      setRemoteLoading(false);
      return undefined;
    }
    const controller = new AbortController();
    setRemoteLoading(true);
    loadCategoryArticles(resolvedSlug, district, controller.signal)
      .then((list) => setRemoteStories(list))
      .catch((err) => {
        if (err.name !== 'AbortError') setRemoteStories(null);
      })
      .finally(() => setRemoteLoading(false));
    return () => controller.abort();
  }, [resolvedSlug, district]);

  const fallbackAll = (
    dataset.categories?.[category] ||
    dataset.categories?.[slug] ||
    home.filter((s) => s.categorySlug === slug).map((s) => s.id)
  )
    .map((id) => dataset.articles?.[id])
    .filter(Boolean);

  const districtPool = [
    ...new Map(
      (remoteStories || fallbackAll)
        .flatMap((a) => a.districts || [])
        .map((d) => [d.slug, d]),
    ).values(),
  ];

  const items = remoteStories !== null ? remoteStories : fallbackAll;
  const perPage = 12;
  const pageCount = Math.max(1, Math.ceil(items.length / perPage));
  const rawPage = Number(searchParams.get('page')) || 1;
  const page = Math.min(Math.max(1, rawPage), pageCount);
  const pagedItems = items.slice((page - 1) * perPage, page * perPage);
  const [lead, ...rest] = pagedItems;

  if (loading && items.length === 0) return <NewsLoading variant="listing" />;
  if (error && items.length === 0) {
    return (
      <main className="wrap info-page">
        <p role="alert">বিভাগের সংবাদ লোড করা যায়নি।</p>
      </main>
    );
  }

  return (
    <main className="wrap ak-category-page">
      <div className="ak-breadcrumb-bar">
        <Link to="/" aria-label="প্রচ্ছদ">
          <House size={15} />
        </Link>
        <span>/</span>
        <h1>{category}</h1>
        <span className="dgn-count-pill">{bn(items.length)}টি সংবাদ</span>
      </div>

      {districtPool.length > 0 && (
        <nav className="dgn-district-filters" aria-label="জেলার সংবাদ">
          <Link
            to={`/category/${encodeURIComponent(slug)}`}
            aria-current={!district ? 'page' : undefined}
          >
            সব জেলা
          </Link>
          {districtPool.map((d) => (
            <Link
              key={d.slug}
              to={`/category/${encodeURIComponent(slug)}?district=${encodeURIComponent(d.slug)}`}
              aria-current={district === d.slug ? 'page' : undefined}
            >
              {d.name}
            </Link>
          ))}
        </nav>
      )}

      {remoteLoading && items.length === 0 ? (
        <NewsLoading variant="listing" />
      ) : (
        <div className="listing-layout">
          <div>
            {page === 1 && lead && (
              <div className="ak-cat-page-lead">
                <StoryLink story={lead}>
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
                </StoryLink>
              </div>
            )}

            <div className="card-grid">
              {(page === 1 ? rest : pagedItems).map((s) => (
                <Card key={s.id} story={s} />
              ))}
            </div>

            {pageCount > 1 && (
              <nav className="dgn-pagination" aria-label="সংবাদ পৃষ্ঠা">
                {Array.from({ length: pageCount }, (_, i) => {
                  const pNum = i + 1;
                  const params = new URLSearchParams();
                  if (district) params.set('district', district);
                  params.set('page', String(pNum));
                  return (
                    <Link
                      key={pNum}
                      to={`/category/${encodeURIComponent(slug)}?${params.toString()}`}
                      aria-current={page === pNum ? 'page' : undefined}
                    >
                      {bn(pNum)}
                    </Link>
                  );
                })}
              </nav>
            )}

            {!items.length && !remoteLoading && (
              <p className="empty-state">এই বিভাগে এখন কোনো সংবাদ নেই।</p>
            )}
          </div>

          <div className="home-sidebar">
            <LatestSidebar />
          </div>
        </div>
      )}
    </main>
  );
}
