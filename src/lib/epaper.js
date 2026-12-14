const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBnDigits(value) {
  return String(value ?? '').replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

function getPublicationDay(value) {
  if (!value || Number.isNaN(new Date(value).getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(value));
}

export function formatCompactBanglaDate(isoDay) {
  if (!isoDay || isoDay === 'latest') return 'সর্বশেষ সংখ্যা';
  const match = String(isoDay).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return toBnDigits(isoDay);
  const [, year, month, day] = match;
  return `${toBnDigits(day)}-${toBnDigits(month)}-${toBnDigits(year)}`;
}

export function formatFullBanglaDate(isoDay) {
  if (!isoDay || isoDay === 'latest') return 'সর্বশেষ সংস্করণ';
  const parsed = new Date(`${isoDay}T06:00:00Z`);
  if (!Number.isFinite(parsed.getTime())) return isoDay;
  return new Intl.DateTimeFormat('bn-BD', {
    timeZone: 'Asia/Dhaka',
    dateStyle: 'full',
  }).format(parsed);
}

export function storyExcerpt(story, maxChars = 200) {
  const text =
    story?.excerpt ||
    story?.subtitle ||
    story?.summary ||
    (Array.isArray(story?.body) ? story.body.join(' ') : '') ||
    '';
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars).trim()}…`;
}

export function getEditionDays(articles = [], limit = 30) {
  const counts = new Map();
  for (const article of articles) {
    const day = article.publicationDate || getPublicationDay(article.publishedAt);
    if (day) counts.set(day, (counts.get(day) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, limit);
}

export function buildEditionPages(stories = []) {
  if (!Array.isArray(stories) || stories.length === 0) return [];
  const pages = [];

  const frontCount = Math.min(stories.length, 9);
  pages.push({
    number: 1,
    title: 'প্রথম পাতা',
    subtitle: 'প্রধান ও শীর্ষ সংবাদ',
    kind: 'front',
    stories: stories.slice(0, frontCount),
  });

  let cursor = frontCount;
  let pageNum = 2;
  while (cursor < stories.length) {
    const chunk = stories.slice(cursor, cursor + 6);
    const uniqueCats = [...new Set(chunk.map((s) => s.category || s.categoryLabel).filter(Boolean))];
    pages.push({
      number: pageNum,
      title: `পৃষ্ঠা ${toBnDigits(pageNum)}`,
      subtitle: uniqueCats.slice(0, 3).join(' • ') || 'জাতীয় ও আন্তর্জাতিক',
      kind: 'inside',
      stories: chunk,
    });
    cursor += 6;
    pageNum += 1;
  }

  return pages;
}
