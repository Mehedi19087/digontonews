import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { House } from 'lucide-react';
import { useNews } from '@/components/site/NewsContext';
import { NewsLoading } from '@/components/site/NewsLoading';
import { Card } from '@/components/site/StoryHelpers';

export default function EnglishEdition() {
  const { home, loading } = useNews();
  const englishArticles = home.filter((a) => /[A-Za-z]{4,}/.test(a.title || ''));

  useEffect(() => {
    document.title = 'English Edition | দিগন্ত নিউজ';
    return () => {
      document.title = 'দিগন্ত নিউজ | সর্বশেষ বাংলা সংবাদ';
    };
  }, []);

  return (
    <main className="wrap results-page" lang="en">
      <div className="ak-breadcrumb-bar">
        <Link to="/" aria-label="প্রচ্ছদ">
          <House size={15} />
        </Link>
        <span>/</span>
        <span>English Edition</span>
      </div>

      <div className="ak-section-head">
        <h1>Diganta News — English Edition</h1>
        <Link to="/" className="ak-section-more">
          বাংলা সংস্করণ →
        </Link>
      </div>

      {loading ? (
        <NewsLoading variant="listing" />
      ) : englishArticles.length > 0 ? (
        <div className="card-grid">
          {englishArticles.slice(0, 12).map((s) => (
            <Card key={s.id} story={s} />
          ))}
        </div>
      ) : (
        <div className="box">
          <h2>English Newsroom Edition</h2>
          <p className="meta" style={{ marginTop: 8 }}>
            Independent News • Community Reporting • Regional Perspective. English articles
            published in the newsroom will automatically appear here.
          </p>
          <p style={{ marginTop: 14 }}>
            <Link to="/" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              Read the latest Bangla Edition →
            </Link>
          </p>
        </div>
      )}
    </main>
  );
}
