import {test, afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {
  API_BASE,
  TENANT_SLUG,
  loadNewsDataset,
  loadHomepageDataset,
  loadCategoryArticles,
  loadArticle,
  publicationDate,
  formatAuthor,
  articleFromApi,
} from '../src/services/news.js';
import {
  buildEditionPages,
  formatCompactBanglaDate,
  storyExcerpt,
} from '../src/lib/epaper.js';

const originalFetch = globalThis.fetch;
afterEach(() => {globalThis.fetch = originalFetch;});
const category = {name: 'খেলা', slug: 'sports'};
const article = {
  id: 42, slug: 'বাংলা-সংবাদ', title: 'আজকের খবর', category,
  featured_image_url: 'https://example.com/news.jpg',
  published_at: '2026-11-06T19:00:00Z',
};

test('loads Django lists with the portal header and maps categories and slugs', async () => {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({url, options});
    return {ok: true, json: async () => url.includes('/categories/') ? [category] : [article]};
  };
  const data = await loadNewsDataset();
  assert.equal(TENANT_SLUG, 'digontonews');
  assert.deepEqual(data.homeIds, [article.slug]);
  assert.deepEqual(data.categories['খেলা'], [article.slug]);
  assert.equal(data.categorySlugs['খেলা'], 'sports');
  assert.equal(data.articles[article.slug].image, article.featured_image_url);
  assert.deepEqual(data.papers, []);
  for (const call of calls) {
    assert.equal(call.options.headers['X-Tenant-Slug'], TENANT_SLUG);
    assert.ok(call.url.startsWith(API_BASE+'/api/news/'));
  }
});

test('empty portal returns empty collections without sample stories', async () => {
  globalThis.fetch = async () => ({ok: true, json: async () => []});
  assert.deepEqual(await loadNewsDataset(), {articles: {}, categories: {}, categorySlugs: {}, homeIds: [], papers: []});
});

test('article details use the encoded slug and supply the full body', async () => {
  const controller = new AbortController();
  globalThis.fetch = async (url, options) => {
    assert.equal(url, `${API_BASE}/api/news/articles/${encodeURIComponent(article.slug)}/`);
    assert.equal(options.signal, controller.signal);
    assert.equal(options.headers['X-Tenant-Slug'], TENANT_SLUG);
    return {ok: true, json: async () => ({...article, content: 'প্রথম অংশ\n\nদ্বিতীয় অংশ', ai_summary: 'সারাংশ'})};
  };
  const result = await loadArticle(article.slug, controller.signal);
  assert.deepEqual(result.body, ['প্রথম অংশ', 'দ্বিতীয় অংশ']);
  assert.equal(result.summary, 'সারাংশ');
});

test('API errors propagate without replacing real news with fixtures', async () => {
  globalThis.fetch = async () => ({ok: false, status: 503});
  await assert.rejects(loadNewsDataset(), {status: 503});
  globalThis.fetch = async () => ({ok: false, status: 404});
  await assert.rejects(loadArticle('missing'), {status: 404});
});

test('publication dates use Bangladesh time across midnight', () => {
  assert.equal(publicationDate(article.published_at), '2026-11-07');
  assert.equal(publicationDate(null), '');
  assert.equal(publicationDate('invalid'), '');
});

test('formats author label from role or selection without showing personal names', () => {
  assert.equal(formatAuthor({role: 'EDITOR'}), 'সম্পাদক');
  assert.equal(formatAuthor({role: 'EIC'}), 'সম্পাদক');
  assert.equal(formatAuthor(null, 'EDITOR'), 'সম্পাদক');
  assert.equal(formatAuthor('সম্পাদক'), 'সম্পাদক');
  assert.equal(formatAuthor({role: 'REPORTER'}), 'নিজস্ব প্রতিবেদক');
  assert.equal(formatAuthor(null, 'REPORTER'), 'নিজস্ব প্রতিবেদক');
  assert.equal(formatAuthor({first_name: 'মেহেদী', last_name: 'হাসান'}), 'নিজস্ব প্রতিবেদক');
  assert.equal(formatAuthor(null), 'নিজস্ব প্রতিবেদক');
  assert.equal(formatAuthor({}), 'নিজস্ব প্রতিবেদক');
});

test('loadHomepageDataset flattens sections, deduplicates slugs, and reads excerpt', async () => {
  globalThis.fetch = async (url) => {
    if (url.includes('/categories/')) {
      return {ok: true, json: async () => [category]};
    }
    assert.ok(url.endsWith('/api/news/articles/?homepage=1'));
    return {
      ok: true,
      json: async () => ({
        latest: [
          {...article, excerpt: 'সংক্ষিপ্ত সংবাদ অংশ'},
          {...article, id: 99, slug: 'draft-story', status: 'DRAFT'},
        ],
        opinion: [{...article}],
        sections: {sports: [{...article, id: 43, slug: 'sports-two', title: 'দ্বিতীয় খবর'}]},
      }),
    };
  };
  const data = await loadHomepageDataset();
  assert.deepEqual(data.homeIds.sort(), ['sports-two', 'বাংলা-সংবাদ']);
  assert.equal(data.articles['বাংলা-সংবাদ'].summary, 'সংক্ষিপ্ত সংবাদ অংশ');
});

test('articleFromApi sanitizes HTML, blocks XSS, and converts YouTube embeds', () => {
  const mapped = articleFromApi({
    ...article,
    content: '<p onclick="evil()"><strong>সত্য সংবাদ</strong></p><script>alert(1)</script>',
    video_url: 'https://youtu.be/dQw4w9WgXcQ',
  });
  assert.ok(mapped.contentHtml.includes('<strong>সত্য সংবাদ</strong>'));
  assert.ok(!mapped.contentHtml.includes('script'));
  assert.ok(!mapped.contentHtml.includes('onclick'));
  assert.equal(mapped.videoUrl, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
});

test('loadCategoryArticles passes district query parameter to backend', async () => {
  globalThis.fetch = async (url) => {
    assert.ok(url.includes('/api/news/articles/?category=country&district=bhaluka'));
    return {ok: true, json: async () => [article]};
  };
  const list = await loadCategoryArticles('country', 'bhaluka');
  assert.equal(list.length, 1);
});

test('epaper helpers paginate pages and format Bangla dates', () => {
  assert.equal(formatCompactBanglaDate('2026-12-14'), '১৪-১২-২০২৬');
  const stories = Array.from({length: 12}, (_, i) => ({
    id: `s-${i}`,
    title: `শিরোনাম ${i}`,
    subtitle: `সারাংশ ${i}`,
    categoryLabel: 'সারাদেশ',
  }));
  const pages = buildEditionPages(stories);
  assert.equal(pages.length, 2);
  assert.equal(pages[0].stories.length, 9);
  assert.equal(pages[1].stories.length, 3);
  assert.equal(storyExcerpt(stories[0], 20), 'সারাংশ 0');
});
