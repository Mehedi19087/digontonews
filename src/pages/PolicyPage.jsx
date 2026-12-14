import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { House } from 'lucide-react';
import { useNews } from '@/components/site/NewsContext';

const POLICY_PAGES = {
  about: {
    title: 'আমাদের সম্পর্কে',
    paragraphs: [
      'দিগন্ত নিউজ (Diganta News) — আপনার এলাকার খবর, দেশ ও বিশ্বের সর্বশেষ সত্যনিষ্ঠ বাংলা সংবাদ।',
      'আঞ্চলিক সংবাদ, জনপদ ও জাতীয় খবরের দ্রুত, নির্ভুল ও তথ্যভিত্তিক পরিবেশনাই আমাদের লক্ষ্য।',
    ],
  },
  contact: {
    title: 'যোগাযোগ',
    paragraphs: [
      'সম্পাদকীয় ও বার্তা বিভাগ: দিগন্ত নিউজ (Diganta News), বাংলাদেশ।',
      'সংবাদ সংশোধন, পাঠকের মতামত বা বিজ্ঞাপন সংক্রান্ত যোগাযোগের জন্য আমাদের বার্তা বিভাগে যোগাযোগ করুন।',
    ],
  },
  'editorial-policy': {
    title: 'সম্পাদকীয় নীতিমালা',
    paragraphs: [
      'দিগন্ত নিউজ স্বাধীন, নিরপেক্ষ ও তথ্যনিষ্ঠ সাংবাদিকতায় বিশ্বাসী। প্রতিটি সংবাদ প্রকাশের আগে মূল সূত্র যাচাই ও সম্পাদকীয় অনুমোদন নেওয়া হয়।',
      'AI-সহায়তায় প্রস্তুতকৃত কোনো খসড়া বা অনুবাদ কখনোই সম্পাদকের মানবিক যাচাই ছাড়া প্রকাশ করা হয় না।',
    ],
  },
  'correction-policy': {
    title: 'সংশোধন ও প্রত্যাহার নীতিমালা',
    paragraphs: [
      'প্রকাশিত কোনো সংবাদে তথ্যগত ত্রুটি ধরা পড়লে দিগন্ত নিউজ দ্রুত তা সংশোধন করে এবং পাঠকদের স্পষ্টভাবে অবহিত করে।',
    ],
  },
  advertise: {
    title: 'বিজ্ঞাপন দিন',
    paragraphs: [
      'দিগন্ত নিউজ পোর্টালে হেডার ব্যানার, সাইডবার এবং আর্টিকেল অভ্যন্তরীণ বিজ্ঞাপন প্রকাশের সুযোগ রয়েছে।',
    ],
  },
  'ad-disclosure': {
    title: 'বিজ্ঞাপন ও স্পনসরড কনটেন্ট নীতিমালা',
    paragraphs: [
      'দিগন্ত নিউজে সম্পাদকীয় সংবাদ এবং বাণিজ্যিক বিজ্ঞাপনের মধ্যে সর্বদা স্পষ্ট পার্থক্য বজায় রাখা হয়।',
      'যেকোনো বাণিজ্যিক প্রচারণা স্পষ্ট "বিজ্ঞাপন" লেবেলসহ প্রদর্শিত হয়।',
    ],
  },
  privacy: {
    title: 'গোপনীয়তা নীতি',
    paragraphs: [
      'এই ওয়েবসাইটে আপনার ব্যক্তিগত তথ্যের গোপনীয়তাকে গুরুত্ব দেওয়া হয়। সংবাদ সংরক্ষণ ও ডার্ক মোড পছন্দ কেবল আপনার ব্রাউজারে সংরক্ষিত থাকে।',
    ],
  },
  terms: {
    title: 'ব্যবহারের শর্তাবলি',
    paragraphs: [
      'দিগন্ত নিউজের ওয়েবসাইট ও ডিজিটাল সেবা ব্যবহারের মাধ্যমে আপনি আমাদের সম্পাদকীয় ও কপিরাইট নীতিমালা মেনে নিচ্ছেন।',
      'প্রকাশিত কোনো প্রতিবেদন বা ছবি পুনঃপ্রকাশের ক্ষেত্রে যথাযথ সূত্র উল্লেখ করা বাধ্যতামূলক।',
    ],
  },
  copyright: {
    title: 'কপিরাইট নীতিমালা',
    paragraphs: [
      '© ২০২৬ দিগন্ত নিউজ (Diganta News)। এই ওয়েবসাইটে প্রকাশিত সকল লেখা, ছবি ও ভিডিওর স্বত্ব দিগন্ত নিউজ কর্তৃক সংরক্ষিত।',
    ],
  },
};

export default function PolicyPage() {
  const { section } = useParams();
  const { pathname } = useLocation();
  const { editorialBoard } = useNews();
  const key = section || pathname.replace(/^\/+|\/+$/g, '');
  const p = Object.hasOwn(POLICY_PAGES, key) ? POLICY_PAGES[key] : null;

  useEffect(() => {
    document.title = p ? `${p.title} | দিগন্ত নিউজ` : 'পাতাটি পাওয়া যায়নি | দিগন্ত নিউজ';
    return () => {
      document.title = 'দিগন্ত নিউজ | সর্বশেষ বাংলা সংবাদ';
    };
  }, [p]);

  if (!p) {
    return (
      <main className="wrap info-page">
        <div className="box text-center">
          <h1>পাতাটি পাওয়া যায়নি</h1>
          <Link to="/" className="load-more" style={{ display: 'inline-block' }}>
            প্রচ্ছদে ফিরে যান →
          </Link>
        </div>
      </main>
    );
  }

  let paragraphs = p.paragraphs;
  if (key === 'about' && editorialBoard.length > 0) {
    paragraphs = [
      ...p.paragraphs,
      ...editorialBoard.map((m) => {
        const details = [m.title, m.extra, m.org].filter(Boolean).join(', ');
        return `${m.role}: ${m.name}${details ? ` — ${details}` : ''}।`;
      }),
    ];
  }

  return (
    <main className="wrap info-page">
      <div className="ak-breadcrumb-bar">
        <Link to="/" aria-label="প্রচ্ছদ">
          <House size={15} />
        </Link>
        <span>/</span>
        <span>{p.title}</span>
      </div>
      <div className="box">
        <h1>{p.title}</h1>
        <div className="space-y-3" style={{ marginTop: 12, lineHeight: 1.75 }}>
          {paragraphs.map((t, idx) => (
            <p key={idx}>{t}</p>
          ))}
        </div>
      </div>
    </main>
  );
}
