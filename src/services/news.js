import { cacheNewsRequest } from '../lib/news-cache.js';
import { plainParagraphs, safeArticleHtml, safeUrl, safeVideoUrl } from '../lib/safe-html.js';

const env = import.meta.env || {};
export const API_BASE = (env.VITE_API_BASE_URL?.trim() || 'https://newspaper.167.86.79.144.sslip.io').replace(/\/+$/, '');
export const TENANT_SLUG = env.VITE_TENANT_SLUG?.trim() || 'digontonews';

const ARTICLE_CACHE_TTL_MS = 60_000;
const ARTICLE_CACHE_MAX = 40;
const articleDetailCache = new Map();
const articleInflight = new Map();

function isBrowserProxyAvailable() {
  return (
    typeof window !== 'undefined' &&
    typeof window.location !== 'undefined' &&
    /^https?:$/.test(window.location.protocol || '')
  );
}

export async function newsRequest(path, options = {}) {
  const cleanPath = path.replace(/^\/+/, '');
  const fullPath = cleanPath.startsWith('api/news/') ? `/${cleanPath}` : `/api/news/${cleanPath}`;
  const useProxy = isBrowserProxyAvailable();
  const url = useProxy ? fullPath : `${API_BASE}${fullPath}`;
  const isPost = String(options.method || 'GET').toUpperCase() === 'POST';
  const headers = useProxy
    ? { ...(options.headers || {}) }
    : { 'X-Tenant-Slug': TENANT_SLUG, ...(options.headers || {}) };

  const signal =
    options.signal ||
    (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
      ? AbortSignal.timeout(12000)
      : undefined);

  const response = await fetch(url, {
    ...options,
    headers,
    cache: useProxy && !isPost ? 'default' : 'no-store',
    signal,
  });
  if (!response.ok) {
    const error = new Error(`News API returned ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.status === 204 ? null : response.json();
}

async function listPaginated(path, signal) {
  let payload = await newsRequest(path, { signal });
  if (Array.isArray(payload)) return payload;
  const rows = [...(payload?.results || [])];
  const visited = new Set();
  const baseOrigin = new URL(API_BASE).origin;
  while (payload?.next && !visited.has(payload.next)) {
    visited.add(payload.next);
    const next = new URL(payload.next, API_BASE);
    if (next.origin !== baseOrigin || !next.pathname.startsWith('/api/news/')) break;
    payload = await newsRequest(`${next.pathname.slice('/api/news/'.length)}${next.search}`, { signal });
    rows.push(...(Array.isArray(payload) ? payload : payload?.results || []));
  }
  return rows;
}

export function publicationDate(value) {
  if (!value || Number.isNaN(new Date(value).getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(value));
}

export function publicationTime(value) {
  if (!value || Number.isNaN(new Date(value).getTime())) return '';
  return new Intl.DateTimeFormat('bn-BD', {
    timeZone: 'Asia/Dhaka',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(value));
}

export function formatAuthor(author, authorLabel) {
  const raw = authorLabel || (typeof author === 'string' ? author : author?.author_label || author?.role);
  const normalized = String(raw || '').trim().toUpperCase();
  if (normalized === 'EDITOR' || normalized === 'EIC' || raw === 'সম্পাদক') {
    return 'সম্পাদক';
  }
  return 'নিজস্ব প্রতিবেদক';
}

export function articleFromApi(article) {
  const publishedAt = article.published_at || article.created_at;
  const body = plainParagraphs(article.content || '');
  const contentHtml = safeArticleHtml(article.content || '');
  const aiSummary = plainParagraphs(article.ai_summary || '').join(' ');
  const isJatiyo =
    article.category?.name === 'জাতীয়' ||
    article.category?.name === 'জাতীয়' ||
    article.category?.slug === 'national';
  const categoryName = isJatiyo ? 'সারাদেশ' : article.category?.name || 'অনলাইন';
  const categorySlug = isJatiyo ? 'country' : article.category?.slug;
  const pubDay = publicationDate(publishedAt);
  const date = pubDay
    ? new Date(publishedAt).toLocaleDateString('bn-BD', { timeZone: 'Asia/Dhaka', dateStyle: 'long' })
    : '';
  const timeLabel = pubDay ? publicationTime(publishedAt) : '';
  const author = formatAuthor(article.author, article.author_label);
  const excerptText = article.excerpt || aiSummary || body[0] || '';
  const photos = Array.isArray(article.photos)
    ? article.photos
        .map((p) => (typeof p === 'string' ? safeUrl(p, API_BASE) : safeUrl(p?.url || p?.image, API_BASE)))
        .filter(Boolean)
    : [];

  return {
    id: article.slug,
    apiId: article.id,
    title: article.title,
    author,
    image: safeUrl(article.featured_image_url, API_BASE) || '',
    excerpt: article.excerpt || '',
    subtitle: excerptText,
    summary: excerptText,
    aiSummary,
    audioUrl: safeUrl(article.audio_file_url, API_BASE) || '',
    audioStatus: article.audio_status || '',
    audioDelayed: Boolean(article.audio_is_delayed),
    category: categoryName,
    categoryLabel: categoryName,
    categorySlug,
    publishedAt,
    publishedTime: timeLabel,
    publicationDate: pubDay,
    meta: `${categoryName} | ${date}`,
    body,
    contentHtml,
    photos,
    videoUrl: safeVideoUrl(article.video_url) || article.video_url || '',
    districts: Array.isArray(article.districts) ? article.districts : [],
    views: article.views ?? article.view_count ?? null,
    caption: article.caption || '',
    photoCredit: article.photo_credit || '',
    isBreaking: Boolean(article.is_breaking),
  };
}

export function buildDataset(categoriesList = [], articlesList = []) {
  const dataset = { articles: {}, categories: {}, categorySlugs: {}, homeIds: [], papers: [] };
  const list = categoriesList.filter(
    (c) => c.name !== 'জাতীয়' && c.name !== 'জাতীয়' && c.slug !== 'national'
  );
  list.sort((a, b) => {
    const aSerial = typeof a.serial === 'number';
    const bSerial = typeof b.serial === 'number';
    if (aSerial && bSerial && a.serial !== b.serial) return a.serial - b.serial;
    if (aSerial !== bSerial) return aSerial ? -1 : 1;
    return 0;
  });

  const saradesh = list.find((c) => c.name === 'সারাদেশ' || c.slug === 'country');
  const ordered = saradesh ? [saradesh, ...list.filter((c) => c !== saradesh)] : list;
  for (const category of ordered) {
    dataset.categories[category.name] = [];
    dataset.categorySlugs[category.name] = category.slug;
  }
  for (const article of articlesList) {
    if (!article || (article.status && article.status !== 'PUBLISHED')) continue;
    const story = articleFromApi(article);
    if (!story.id) continue;
    dataset.articles[story.id] = story;
    dataset.homeIds.push(story.id);
    (dataset.categories[story.category] ||= []).push(story.id);
    dataset.categorySlugs[story.category] = story.categorySlug;
  }
  return dataset;
}

export async function loadNewsDataset(signal) {
  const [categories, articles] = await Promise.all([
    listPaginated('categories/', signal),
    listPaginated('articles/', signal),
  ]);
  return buildDataset(categories, articles);
}

export async function loadHomepageDataset(signal) {
  const [categories, payload] = await Promise.all([
    listPaginated('categories/', signal),
    newsRequest('articles/?homepage=1', { signal }),
  ]);

  let rawRows = [];
  if (Array.isArray(payload)) {
    rawRows = payload;
  } else if (payload && typeof payload === 'object') {
    const sectionRows =
      payload.sections && typeof payload.sections === 'object'
        ? Object.values(payload.sections).flatMap((v) => (Array.isArray(v) ? v : []))
        : [];
    rawRows = [
      ...(Array.isArray(payload.latest) ? payload.latest : []),
      ...(Array.isArray(payload.opinion) ? payload.opinion : []),
      ...sectionRows,
    ];
  }

  const seen = new Set();
  const deduped = [];
  for (const row of rawRows) {
    const key = row?.slug || String(row?.id || '');
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(row);
  }
  deduped.sort((a, b) => Date.parse(b.published_at || b.created_at || 0) - Date.parse(a.published_at || a.created_at || 0));
  return buildDataset(categories, deduped);
}

export async function loadCategoryArticles(slug, district = '', signal) {
  const params = new URLSearchParams();
  if (slug) params.set('category', slug);
  if (district) params.set('district', district);
  const rows = await listPaginated(`articles/?${params.toString()}`, signal);
  return rows.map(articleFromApi);
}

export async function loadEditorialBoard(signal) {
  try {
    const data = await newsRequest('editorial-board/', { signal });
    const rows = Array.isArray(data) ? data : data?.results || [];
    return [...rows].sort((a, b) => (a.serial ?? 99) - (b.serial ?? 99) || (a.id ?? 0) - (b.id ?? 0));
  } catch {
    return [];
  }
}

export async function loadArticle(slug, signal) {
  const key = String(slug || '').trim();
  const cached = articleDetailCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.story;
  }

  if (articleInflight.has(key)) {
    return articleInflight.get(key);
  }

  const task = newsRequest(`articles/${encodeURIComponent(key)}/`, { signal })
    .then((raw) => {
      const story = articleFromApi(raw);
      if (articleDetailCache.size >= ARTICLE_CACHE_MAX) {
        const oldestKey = articleDetailCache.keys().next().value;
        if (oldestKey) articleDetailCache.delete(oldestKey);
      }
      articleDetailCache.set(key, { story, expiresAt: Date.now() + ARTICLE_CACHE_TTL_MS });
      return story;
    })
    .finally(() => {
      articleInflight.delete(key);
    });

  articleInflight.set(key, task);
  return task;
}

export function prefetchArticle(slug) {
  if (!slug || typeof window === 'undefined') return;
  loadArticle(slug).catch(() => {});
}

function compactDataset(dataset) {
  if (!dataset || typeof dataset !== 'object') return dataset;
  const compactArticles = {};
  for (const [id, item] of Object.entries(dataset.articles || {})) {
    compactArticles[id] = {
      ...item,
      body: Array.isArray(item.body) ? item.body.slice(0, 2) : [],
      contentHtml: '',
    };
  }
  return {
    ...dataset,
    articles: compactArticles,
  };
}

export const homepageDatasetCache = cacheNewsRequest(() => loadHomepageDataset(), {
  storageKey: 'dgn_cache_v1_dataset',
  ttlMs: 30_000,
  serialize: compactDataset,
});

export const fullDatasetCache = cacheNewsRequest(() => loadNewsDataset(), {
  storageKey: 'dgn_cache_v1_dataset',
  ttlMs: 45_000,
  serialize: compactDataset,
});

export const editorialBoardCache = cacheNewsRequest(() => loadEditorialBoard(), {
  storageKey: 'dgn_cache_v1_board',
  ttlMs: 120_000,
});
