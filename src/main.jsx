import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { NewsProvider } from './components/site/NewsContext';
import Header from './components/site/Header';
import Footer from './components/site/Footer';
import { NewsLoading } from './components/site/NewsLoading';
import HomePage from './pages/HomePage';
import './style.css';

const AdminApp = lazy(() => import('./admin/AdminApp'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const ArticlePage = lazy(() => import('./pages/ArticlePage'));
const PrintEdition = lazy(() => import('./pages/PrintEdition'));
const EnglishEdition = lazy(() => import('./pages/EnglishEdition'));
const PhotoStoryPage = lazy(() => import('./pages/PhotoStoryPage'));
const VideosPage = lazy(() => import('./pages/VideosPage'));
const PolicyPage = lazy(() => import('./pages/PolicyPage'));
const ArchiveCalendarPage = lazy(() =>
  import('./pages/ArchivePages').then((m) => ({ default: m.ArchiveCalendarPage })),
);
const SearchResultsPage = lazy(() =>
  import('./pages/ArchivePages').then((m) => ({ default: m.SearchResultsPage })),
);
const NewsTodayPage = lazy(() =>
  import('./pages/ArchivePages').then((m) => ({ default: m.NewsTodayPage })),
);

function PublicShell() {
  return (
    <NewsProvider>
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

      <Suspense fallback={<NewsLoading variant="listing" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/article/:id" element={<ArticlePage />} />
          <Route path="/news/:id" element={<ArticlePage />} />
          <Route path="/print" element={<PrintEdition />} />
          <Route path="/archive-calendar" element={<ArchiveCalendarPage />} />
          <Route path="/archive" element={<SearchResultsPage archive />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="/newstoday" element={<NewsTodayPage />} />
          <Route path="/photostory" element={<PhotoStoryPage />} />
          <Route path="/tube" element={<VideosPage />} />
          <Route path="/videos" element={<VideosPage />} />
          <Route path="/en" element={<EnglishEdition />} />
          <Route path="/:section" element={<PolicyPage />} />
          <Route path="*" element={<PolicyPage />} />
        </Routes>
      </Suspense>

      <Footer />

      <button
        type="button"
        className="back-top"
        aria-label="উপরে যান"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <ArrowUp size={18} />
      </button>
    </NewsProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={<p className="p-8" role="status">লোড হচ্ছে…</p>}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route path="*" element={<PublicShell />} />
    </Routes>
  </BrowserRouter>,
);
