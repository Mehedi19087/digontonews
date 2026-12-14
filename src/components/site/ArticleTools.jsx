import { useState, useSyncExternalStore } from 'react';
import { Bookmark, Copy, Printer, Share2 } from 'lucide-react';

function subscribe(callback) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

export default function ArticleTools({ id, title, size, setSize, onMessage }) {
  const saved = useSyncExternalStore(
    subscribe,
    () => (typeof localStorage !== 'undefined' ? localStorage.getItem(`dgn-saved-${id}`) === 'true' : false),
    () => false,
  );
  const url = useSyncExternalStore(
    subscribe,
    () => (typeof window !== 'undefined' ? window.location.href : ''),
    () => '',
  );
  const [copyNote, setCopyNote] = useState('');

  function flash(msg) {
    setCopyNote(msg);
    onMessage?.(msg);
    setTimeout(() => setCopyNote(''), 2500);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      flash('লিংক কপি হয়েছে');
    } catch {
      flash('এই পাতার ঠিকানা কপি করুন');
    }
  }

  async function nativeShare() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url: window.location.href });
      } else {
        await copyLink();
      }
    } catch {
      // User cancelled share dialog.
    }
  }

  function toggleSave() {
    localStorage.setItem(`dgn-saved-${id}`, String(!saved));
    window.dispatchEvent(new Event('storage'));
    flash(!saved ? 'সংরক্ষিত হয়েছে' : 'সংরক্ষণ সরানো হয়েছে');
  }

  return (
    <div className="ak-article-tools">
      <a
        className="ak-tool-btn dgn-share-fb"
        aria-label="Facebook-এ শেয়ার"
        target="_blank"
        rel="noreferrer"
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        title="Facebook-এ শেয়ার"
      >
        f
      </a>
      <a
        className="ak-tool-btn dgn-share-x"
        aria-label="X-এ শেয়ার"
        target="_blank"
        rel="noreferrer"
        href={`https://x.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`}
        title="X-এ শেয়ার"
      >
        𝕏
      </a>
      <a
        className="ak-tool-btn dgn-share-wa"
        aria-label="WhatsApp-এ শেয়ার"
        target="_blank"
        rel="noreferrer"
        href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`${title} ${url}`)}`}
        title="WhatsApp-এ শেয়ার"
      >
        WA
      </a>
      <button
        type="button"
        className="ak-tool-btn"
        onClick={() => setSize(Math.max(16, size - 2))}
        aria-label="লেখা ছোট করুন"
        title="লেখা ছোট করুন"
      >
        অ−
      </button>
      <button
        type="button"
        className="ak-tool-btn"
        onClick={() => setSize(Math.min(28, size + 2))}
        aria-label="লেখা বড় করুন"
        title="লেখা বড় করুন"
      >
        অ+
      </button>
      <button
        type="button"
        className="ak-tool-btn"
        aria-pressed={saved}
        onClick={toggleSave}
        aria-label="সংরক্ষণ করুন"
        title="সংরক্ষণ করুন"
      >
        <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
      </button>
      <button
        type="button"
        className="ak-tool-btn primary"
        onClick={copyLink}
        aria-label="লিংক কপি করুন"
        title="লিংক কপি করুন"
      >
        <Copy size={15} />
      </button>
      <button
        type="button"
        className="ak-tool-btn"
        onClick={() => window.print()}
        aria-label="প্রিন্ট"
        title="প্রিন্ট"
      >
        <Printer size={15} />
      </button>
      <button
        type="button"
        className="ak-tool-btn"
        onClick={nativeShare}
        aria-label="শেয়ার করুন"
        title="শেয়ার করুন"
      >
        <Share2 size={15} />
      </button>
      {copyNote && <span className="sr-only" role="status">{copyNote}</span>}
    </div>
  );
}
