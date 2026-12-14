export function plainParagraphs(value = '') {
  return String(value)
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/(?:p|div|h[1-6]|li)>|<br\s*\/?\s*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#(?:0*39|x27);/gi, "'")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

const ALLOWED_ARTICLE_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'span',
  'ul',
  'ol',
  'li',
  'h2',
  'h3',
  'blockquote',
]);

const ALIGNABLE_TAGS = new Set(['p', 'h2', 'h3', 'blockquote', 'li']);
const SAFE_COLOR_RE = /^(?:#[0-9a-f]{3,6}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\))$/i;
const SAFE_ALIGN_RE = /^(?:left|center|right|justify)$/i;

function extractSafeStyle(tag, rawAttrs = '') {
  const styleMatch = rawAttrs.match(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  if (!styleMatch) return '';
  const rawStyle = styleMatch[1] ?? styleMatch[2] ?? '';
  const safeParts = [];

  for (const decl of rawStyle.split(';')) {
    const colon = decl.indexOf(':');
    if (colon < 0) continue;
    const prop = decl.slice(0, colon).trim().toLowerCase();
    const val = decl.slice(colon + 1).trim();
    if (prop === 'color' && SAFE_COLOR_RE.test(val)) {
      safeParts.push(`color:${val}`);
    } else if (prop === 'text-align' && ALIGNABLE_TAGS.has(tag) && SAFE_ALIGN_RE.test(val)) {
      safeParts.push(`text-align:${val.toLowerCase()}`);
    }
  }
  return safeParts.length > 0 ? ` style="${safeParts.join(';')}"` : '';
}

export function safeArticleHtml(value = '') {
  const cleaned = String(value || '')
    .replace(/<(script|style|iframe|object|embed|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|noscript)\b[^>]*\/?>/gi, '')
    .trim();
  if (!cleaned) return '';

  const hasBlockTags = /<(?:p|div|h[1-6]|ul|ol|li|blockquote)\b/i.test(cleaned);
  let normalized = cleaned;
  if (!hasBlockTags) {
    normalized = cleaned
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => `<p>${line}</p>`)
      .join('');
  }

  return normalized.replace(/<\/?([a-z0-9]+)(\s[^>]*)?\/?>/gi, (match, rawTag, rawAttrs = '') => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_ARTICLE_TAGS.has(tag)) return '';
    if (tag === 'br') return '<br />';
    if (match.startsWith('</')) return `</${tag}>`;
    const safeStyle = extractSafeStyle(tag, rawAttrs);
    return `<${tag}${safeStyle}>`;
  });
}

export function safeUrl(value, base) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value, base);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export function safeVideoUrl(value) {
  const url = safeUrl(value);
  if (!url) return '';
  const parsed = new URL(url);
  if (parsed.hostname === 'youtu.be') {
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(parsed.pathname.slice(1))}`;
  }
  if (['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com'].includes(parsed.hostname)) {
    const id = parsed.searchParams.get('v') || parsed.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
    return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : '';
  }
  if (/\.(mp4|webm|ogv|ogg)$/i.test(parsed.pathname)) return url;
  return '';
}

export function isEmbeddedVideo(url) {
  if (!url) return false;
  try {
    return new URL(url).hostname === 'www.youtube-nocookie.com';
  } catch {
    return false;
  }
}

export function decodeSegment(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
