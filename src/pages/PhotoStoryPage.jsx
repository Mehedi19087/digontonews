import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { House } from 'lucide-react';
import { useNews } from '@/components/site/NewsContext';
import { AdSlot } from '@/components/site/AdSlot';
import { NewsLoading } from '@/components/site/NewsLoading';
import PhotoGallery from '@/components/site/PhotoGallery';
import { Card, StoryLink } from '@/components/site/StoryHelpers';

export default function PhotoStoryPage() {
  const { home, loading, error } = useNews();
  const stories = home.filter(
    (n) => (n.categorySlug === 'photostory' && n.image) || (n.photos && n.photos.length > 0),
  );
  const lead = stories[0] || home.find((n) => n.image);
  const galleryPhotos = lead?.photos?.length ? lead.photos : lead?.image ? [lead.image] : [];

  useEffect(() => {
    document.title = 'ছবিতে সংবাদ | দিগন্ত নিউজ';
    return () => {
      document.title = 'দিগন্ত নিউজ | সর্বশেষ বাংলা সংবাদ';
    };
  }, []);

  return (
    <main className="wrap results-page">
      <div className="ak-breadcrumb-bar">
        <Link to="/" aria-label="প্রচ্ছদ">
          <House size={15} />
        </Link>
        <span>/</span>
        <span>ছবিতে সংবাদ</span>
      </div>

      <h1>ছবিতে সংবাদ</h1>

      {loading && <NewsLoading variant="listing" />}
      {error && !loading && <p role="alert">সংবাদ লোড করা যায়নি।</p>}
      {!loading && !error && !lead && <p>ছবির গল্প এখনো প্রকাশিত হয়নি।</p>}

      {lead && (
        <div className="dgn-gallery-layout">
          <div>
            {galleryPhotos.length > 0 && <PhotoGallery photos={galleryPhotos} title={lead.title} />}
            <div className="box" style={{ marginTop: 16 }}>
              <StoryLink story={lead}>
                <h2>{lead.title}</h2>
              </StoryLink>
              {lead.summary && <p className="summary" style={{ marginTop: 8 }}>{lead.summary}</p>}
              <p className="meta" style={{ marginTop: 8 }}>{lead.meta}</p>
            </div>
          </div>

          <aside className="home-sidebar">
            <AdSlot slot="SIDEBAR" />
            <div className="ak-section-head">
              <h2>আরও ছবির গল্প</h2>
            </div>
            {(stories.length > 0 ? stories : home.filter((n) => n.image)).slice(0, 4).map((n) => (
              <Card key={n.id} story={n} />
            ))}
          </aside>
        </div>
      )}

      {home.filter((n) => n.image).length > 3 && (
        <section style={{ marginTop: 32 }}>
          <div className="ak-section-head">
            <h2>চিত্রে সংবাদ</h2>
            <Link className="ak-section-more" to="/archive-calendar">
              আর্কাইভ →
            </Link>
          </div>
          <div className="card-grid">
            {home
              .filter((n) => n.image)
              .slice(3, 7)
              .map((n) => (
                <Card key={n.id} story={n} />
              ))}
          </div>
        </section>
      )}
    </main>
  );
}
