import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  editorialBoardCache,
  fullDatasetCache,
  homepageDatasetCache,
} from '@/services/news';

const EMPTY_DATASET = {
  articles: {},
  categories: {},
  categorySlugs: {},
  homeIds: [],
  papers: [],
};

const NewsContext = createContext({
  dataset: EMPTY_DATASET,
  categories: [],
  articlesMap: {},
  home: [],
  editorialBoard: [],
  loading: false,
  error: null,
  reload: () => {},
});

export function NewsProvider({ children }) {
  const initialCached = homepageDatasetCache.read();
  const initialBoard = editorialBoardCache.read();
  const [dataset, setDataset] = useState(initialCached || EMPTY_DATASET);
  const [editorialBoard, setEditorialBoard] = useState(
    Array.isArray(initialBoard) ? initialBoard : [],
  );
  const [loading, setLoading] = useState(!initialCached);
  const [error, setError] = useState(null);

  const loadAll = useCallback((force = false) => {
    let active = true;
    let idleHandle = null;
    if (!homepageDatasetCache.read()) setLoading(true);
    setError(null);

    const scheduleFullCatalog = () => {
      const fetchFull = () => {
        fullDatasetCache
          .load({ force })
          .then((fullData) => {
            if (!active || !fullData) return;
            setDataset((prev) => {
              if (!fullData.homeIds?.length && prev.homeIds?.length) return prev;
              return fullData;
            });
          })
          .catch(() => {
            // Keep fast homepage stories available if idle sync fails.
          });
      };

      if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
        idleHandle = window.requestIdleCallback(fetchFull, { timeout: 1500 });
      } else {
        idleHandle = setTimeout(fetchFull, 450);
      }
    };

    homepageDatasetCache
      .load({ force })
      .then((fastData) => {
        if (!active || !fastData) return;
        setDataset((prev) => {
          const prevCount = prev?.homeIds?.length || 0;
          const nextCount = fastData?.homeIds?.length || 0;
          if (prevCount > nextCount && nextCount > 0) {
            return {
              ...prev,
              articles: { ...prev.articles, ...fastData.articles },
              categorySlugs: { ...prev.categorySlugs, ...fastData.categorySlugs },
            };
          }
          return fastData;
        });
        setError(null);
        scheduleFullCatalog();
      })
      .catch((err) => {
        if (!active) return;
        if (!homepageDatasetCache.read()) {
          setError(err || new Error('সংবাদ লোড ব্যর্থ'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    editorialBoardCache
      .load({ force })
      .then((rows) => {
        if (active && Array.isArray(rows)) setEditorialBoard(rows);
      })
      .catch(() => {});

    return () => {
      active = false;
      if (idleHandle !== null) {
        if (typeof window !== 'undefined' && typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(idleHandle);
        } else {
          clearTimeout(idleHandle);
        }
      }
    };
  }, []);

  useEffect(() => loadAll(false), [loadAll]);

  const categories = Object.keys(dataset.categories || {});
  const articlesMap = dataset.articles || {};
  const home = (dataset.homeIds || []).map((id) => articlesMap[id]).filter(Boolean);

  return (
    <NewsContext.Provider
      value={{
        dataset,
        categories,
        articlesMap,
        home,
        editorialBoard,
        loading,
        error,
        reload: () => loadAll(true),
      }}
    >
      {children}
    </NewsContext.Provider>
  );
}

export function useNews() {
  return useContext(NewsContext);
}
