import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, House, Search } from 'lucide-react';
import { useNews } from '@/components/site/NewsContext';
import { Card, bn } from '@/components/site/StoryHelpers';
import { publicationDate } from '@/services/news';

function CalendarWidget({ today }) {
  const [month, setMonth] = useState(() => new Date(today + 'T00:00:00'));
  const navigate = useNavigate();
  const offset = month.getDay();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();

  return (
    <div className="calendar">
      <div className="calendar-controls">
        <button
          type="button"
          aria-label="আগের মাস"
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
        >
          <ChevronLeft />
        </button>
        <strong>
          {month.toLocaleDateString('bn-BD', { month: 'long', year: 'numeric' })}
        </strong>
        <button
          type="button"
          aria-label="পরের মাস"
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="calendar-grid">
        {['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি'].map((d) => (
          <strong key={d}>{d}</strong>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={'e' + i} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const iso = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
          return (
            <button
              key={iso}
              type="button"
              disabled={iso > today}
              className={iso === today ? 'current' : ''}
              onClick={() => navigate('/archive?date=' + iso)}
            >
              {bn(i + 1)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ArchiveCalendarPage() {
  const today = publicationDate(new Date());

  useEffect(() => {
    document.title = 'খবরের ক্যালেন্ডার | দিগন্ত নিউজ';
    return () => {
      document.title = 'দিগন্ত নিউজ | সর্বশেষ বাংলা সংবাদ';
    };
  }, []);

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
        <CalendarWidget today={today} />
        <p className="calendar-note">বর্তমান এবং অতীতের তারিখ সিলেক্ট করা যাবে</p>
      </div>
      <div className="box">
        <h2 className="text-center">সাম্প্রতিক তারিখসমূহ</h2>
        <div className="recent-dates">
          {Array.from({ length: 6 }, (_, i) => {
            const targetIso = publicationDate(
              new Date(Date.parse(today + 'T12:00:00+06:00') - i * 86400000),
            );
            return (
              <Link key={i} to={'/archive?date=' + targetIso}>
                {new Date(
                  Date.parse(today + 'T12:00:00+06:00') - i * 86400000,
                ).toLocaleDateString('bn-BD', { timeZone: 'Asia/Dhaka', dateStyle: 'long' })}
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}

export function SearchResultsPage({ archive = false, todayOnly = false }) {
  const { articlesMap, home } = useNews();
  const [params] = useSearchParams();
  const q = (params.get('q') || '').trim();
  const today = publicationDate(new Date());
  const date = todayOnly ? today : params.get('date');
  const [count, setCount] = useState(18);

  const stories =
    archive || todayOnly
      ? home.filter((s) => !date || publicationDate(s.publishedAt) === date)
      : Object.values(articlesMap).filter((s) => {
          const hay = [s.title, s.summary, ...(s.body || [])].join(' ').toLowerCase();
          return hay.includes(q.toLowerCase());
        });

  const heading = todayOnly
    ? 'আজকের সংবাদ'
    : archive && date
      ? 'আর্কাইভ: ' + new Date(date + 'T00:00:00').toLocaleDateString('bn-BD', { dateStyle: 'long' })
      : archive
        ? 'আর্কাইভ'
        : 'অনুসন্ধান';

  useEffect(() => {
    document.title = `${heading} | দিগন্ত নিউজ`;
    return () => {
      document.title = 'দিগন্ত নিউজ | সর্বশেষ বাংলা সংবাদ';
    };
  }, [heading]);

  return (
    <main className="wrap results-page">
      <div className="ak-breadcrumb-bar">
        <Link to="/" aria-label="প্রচ্ছদ">
          <House size={15} />
        </Link>
        <span>/</span>
        <span>{heading}</span>
      </div>
      <h1>{heading}</h1>
      {!archive && !todayOnly && (
        <form className="searchbar" action="/search">
          <input name="q" defaultValue={q} required placeholder="সংবাদ খুঁজুন" />
          <button type="submit">
            <Search size={18} /> খুঁজুন
          </button>
        </form>
      )}
      <p className="result-count">
        {!archive && !todayOnly && '“' + q + '” — '}
        {bn(stories.length)} টি সংবাদ
      </p>
      <div className="card-grid">
        {stories.slice(0, count).map((s) => (
          <Card key={s.id} story={s} />
        ))}
      </div>
      {stories.length === 0 && <p>কোনো সংবাদ পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।</p>}
      {count < stories.length && (
        <button type="button" className="load-more" onClick={() => setCount(count + 18)}>
          আরও দেখুন
        </button>
      )}
    </main>
  );
}

export function NewsTodayPage() {
  return <SearchResultsPage archive todayOnly />;
}
