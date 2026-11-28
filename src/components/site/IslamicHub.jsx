import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, BookOpen, MoonStar, ChevronRight } from 'lucide-react';

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const toBn = (val) => String(val).replace(/\d/g, (d) => BN_DIGITS[d]);

// Approximate Dhaka, Bangladesh monthly prayer times (24h HH:MM)
const DHAKA_PRAYER_SCHEDULE = [
  { fajr: '05:22', sunrise: '06:42', dhuhr: '12:08', asr: '15:54', maghrib: '17:34', isha: '18:52' }, // Jan
  { fajr: '05:14', sunrise: '06:30', dhuhr: '12:14', asr: '16:15', maghrib: '17:55', isha: '19:10' }, // Feb
  { fajr: '04:50', sunrise: '06:06', dhuhr: '12:08', asr: '16:28', maghrib: '18:10', isha: '19:24' }, // Mar
  { fajr: '04:18', sunrise: '05:38', dhuhr: '11:59', asr: '16:33', maghrib: '18:22', isha: '19:40' }, // Apr
  { fajr: '03:54', sunrise: '05:18', dhuhr: '11:56', asr: '16:38', maghrib: '18:36', isha: '19:58' }, // May
  { fajr: '03:46', sunrise: '05:12', dhuhr: '12:00', asr: '16:46', maghrib: '18:48', isha: '20:12' }, // Jun
  { fajr: '03:56', sunrise: '05:20', dhuhr: '12:05', asr: '16:48', maghrib: '18:47', isha: '20:09' }, // Jul
  { fajr: '04:14', sunrise: '05:34', dhuhr: '12:04', asr: '16:39', maghrib: '18:30', isha: '19:48' }, // Aug
  { fajr: '04:29', sunrise: '05:45', dhuhr: '11:54', asr: '16:18', maghrib: '18:02', isha: '19:18' }, // Sep
  { fajr: '04:40', sunrise: '05:56', dhuhr: '11:45', asr: '15:54', maghrib: '17:34', isha: '18:49' }, // Oct
  { fajr: '04:55', sunrise: '06:14', dhuhr: '11:44', asr: '15:38', maghrib: '17:16', isha: '18:34' }, // Nov
  { fajr: '05:13', sunrise: '06:33', dhuhr: '11:54', asr: '15:40', maghrib: '17:16', isha: '18:36' }, // Dec
];

const DAILY_AYATS = [
  {
    text: 'নিশ্চয়ই কষ্টের সাথেই স্বস্তি রয়েছে।',
    ref: 'সূরা আল-ইনশিরাহ: ৬',
  },
  {
    text: 'তোমরা আমাকে স্মরণ করো, আমিও তোমাদের স্মরণ করব।',
    ref: 'সূরা আল-বাকারা: ১৫২',
  },
  {
    text: 'আল্লাহ ধৈর্যশীলদের সাথে আছেন।',
    ref: 'সূরা আল-বাকারা: ১৫৩',
  },
  {
    text: 'হে আমার রব, আমার জ্ঞান বৃদ্ধি করে দিন।',
    ref: 'সূরা ত্বহা: ১১৪',
  },
  {
    text: 'যে আল্লাহর ওপর ভরসা করে, আল্লাহ তার জন্য যথেষ্ট।',
    ref: 'সূরা আত-তালাক: ৩',
  },
];

const DAILY_HADITHS = [
  {
    text: 'তোমাদের মধ্যে সর্বোত্তম সেই ব্যক্তি, যে নিজে কুরআন শেখে এবং অন্যকে শেখায়।',
    ref: 'সহীহ বুখারী',
  },
  {
    text: 'সকল কাজের ফলাফল নিয়তের ওপর নির্ভরশীল।',
    ref: 'সহীহ বুখারী ও মুসলিম',
  },
  {
    text: 'উত্তম কথা বলাও একটি সদকা।',
    ref: 'সহীহ বুখারী',
  },
  {
    text: 'যে মানুষের প্রতি দয়া করে না, আল্লাহও তার প্রতি দয়া করেন না।',
    ref: 'সহীহ মুসলিম',
  },
  {
    text: 'পবিত্রতা ঈমানের অর্ধেক।',
    ref: 'সহীহ মুসলিম',
  },
];

function format12hBn(hhmm) {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const period = h < 12 ? 'ভোর' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকাল' : 'রাত';
  const h12 = h % 12 || 12;
  return `${toBn(h12)}:${toBn(mStr)} ${period}`;
}

function getDhakaNow() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(now);
  const map = Object.fromEntries(parts.map((p) => [p.type, Number(p.value)]));
  return {
    monthIndex: (map.month || 1) - 1,
    day: map.day || 1,
    minutes: (map.hour || 0) * 60 + (map.minute || 0),
  };
}

export function IslamicHub({ stories = [], categoryUrl = '/category/religion' }) {
  const dhaka = getDhakaNow();
  const times = DHAKA_PRAYER_SCHEDULE[dhaka.monthIndex] || DHAKA_PRAYER_SCHEDULE[0];

  const prayerRows = [
    { key: 'fajr', name: 'ফজর', time: times.fajr },
    { key: 'dhuhr', name: 'যোহর', time: times.dhuhr },
    { key: 'asr', name: 'আসর', time: times.asr },
    { key: 'maghrib', name: 'মাগরিব', time: times.maghrib },
    { key: 'isha', name: 'এশা', time: times.isha },
  ];

  const nextPrayer =
    prayerRows.find((row) => {
      const [h, m] = row.time.split(':').map(Number);
      return h * 60 + m > dhaka.minutes;
    }) || prayerRows[0];

  const dayIndex = (dhaka.monthIndex * 31 + dhaka.day) % DAILY_AYATS.length;
  const ayat = DAILY_AYATS[dayIndex];
  const hadith = DAILY_HADITHS[dayIndex % DAILY_HADITHS.length];

  return (
    <section className="ih-section" aria-label="ইসলামিক হাব">
      <div className="ih-header">
        <div className="ih-header-left">
          <MoonStar size={20} />
          <h2>ইসলামিক হাব</h2>
        </div>
        <Link to={categoryUrl} className="ih-more-link">
          ধর্ম ও জীবন <ChevronRight size={15} />
        </Link>
      </div>

      <div className="ih-grid">
        <div className="ih-card ih-prayer-card">
          <div className="ih-card-title">
            <Clock size={16} />
            <h3>নামাজের সময়সূচি (ঢাকা)</h3>
          </div>
          <ul className="ih-prayer-list">
            {prayerRows.map((row) => (
              <li
                key={row.key}
                className={row.key === nextPrayer.key ? 'ih-prayer-row active' : 'ih-prayer-row'}
              >
                <span>{row.name}</span>
                <strong>{format12hBn(row.time)}</strong>
              </li>
            ))}
          </ul>
          <p className="ih-prayer-note">
            পরবর্তী ওয়াক্ত: <b>{nextPrayer.name}</b> ({format12hBn(nextPrayer.time)})
          </p>
        </div>

        <div className="ih-card ih-quotes-card">
          <div className="ih-quote-block">
            <div className="ih-card-title">
              <BookOpen size={16} />
              <h3>আজকের আয়াত</h3>
            </div>
            <p className="ih-quote-text">“{ayat.text}”</p>
            <span className="ih-quote-ref">— {ayat.ref}</span>
          </div>
          <div className="ih-quote-divider" />
          <div className="ih-quote-block">
            <div className="ih-card-title">
              <BookOpen size={16} />
              <h3>আজকের হাদিস</h3>
            </div>
            <p className="ih-quote-text">“{hadith.text}”</p>
            <span className="ih-quote-ref">— {hadith.ref}</span>
          </div>
        </div>

        {stories.length > 0 && (
          <div className="ih-card ih-news-card">
            <div className="ih-card-title">
              <h3>ধর্ম ও জীবন সংবাদ</h3>
            </div>
            <div className="ih-news-list">
              {stories.slice(0, 3).map((story) => (
                <Link key={story.id} to={'/article/' + story.id} className="ih-news-item">
                  {story.image && (
                    <img src={story.image} alt={story.title} loading="lazy" />
                  )}
                  <div className="ih-news-copy">
                    <h4>{story.title}</h4>
                    <span>{story.meta?.split('|')[1]?.trim() || ''}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
