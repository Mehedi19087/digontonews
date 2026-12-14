import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useNews } from '@/components/site/NewsContext';
import { useCatUrl } from '@/components/site/StoryHelpers';

const FacebookGlyph = () => (
  <span className="social-glyph" aria-hidden="true">
    f
  </span>
);
const YoutubeGlyph = () => (
  <span className="social-glyph yt" aria-hidden="true">
    ▶
  </span>
);
const InstagramGlyph = () => (
  <span className="social-glyph ig" aria-hidden="true">
    ◎
  </span>
);

export default function Footer() {
  const { categories, editorialBoard } = useNews();
  const catUrl = useCatUrl();

  return (
    <footer className="ak-footer">
      {editorialBoard && editorialBoard.length > 0 && (
        <div className="dgn-footer-leadership">
          <div className="wrap">
            <div className="dgn-footer-leadership-head">
              <ShieldCheck size={19} />
              <span>সম্পাদনা পরিষদ — দিগন্ত নিউজ (Diganta News)</span>
            </div>
            <div className="dgn-editorial-grid">
              {editorialBoard.map((member) => (
                <div
                  key={member.id || `${member.role}-${member.name}`}
                  className={`dgn-editorial-card ${member.featured ? 'is-featured' : ''}`}
                >
                  <span className="dgn-editorial-role">{member.role}</span>
                  <h3>{member.name}</h3>
                  {member.title && <p>{member.title}</p>}
                  {member.extra && <p className="dgn-editorial-extra">{member.extra}</p>}
                  {member.org && <p className="dgn-editorial-org">{member.org}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="wrap">
        <div className="footer-top-brand">
          <Link to="/">
            <img src="/assets/diganta-logo-transparent.png" width="230" alt="Diganta News" />
          </Link>
          <p className="footer-tagline">
            দিগন্ত নিউজ — আপনার এলাকার খবর, দেশ ও বিশ্বের সর্বশেষ সত্যনিষ্ঠ বাংলা সংবাদ।
          </p>
        </div>

        <div className="footer-grid">
          <div>
            <h4>বিভাগসমূহ</h4>
            <div className="footer-cats">
              {categories.slice(0, 8).map((c) => (
                <Link key={c} to={catUrl(c)}>
                  {c}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4>গুরুত্বপূর্ণ লিংক ও নীতিমালা</h4>
            <ul className="footer-links dgn-footer-two-col">
              <li>
                <Link to="/print">ই-পেপার (E-Paper)</Link>
              </li>
              <li>
                <Link to="/photostory">ছবিতে সংবাদ</Link>
              </li>
              <li>
                <Link to="/tube">ভিডিও সংবাদ</Link>
              </li>
              <li>
                <Link to="/en">English Edition</Link>
              </li>
              <li>
                <Link to="/archive-calendar">খবরের ক্যালেন্ডার</Link>
              </li>
              <li>
                <Link to="/about">আমাদের সম্পর্কে</Link>
              </li>
              <li>
                <Link to="/editorial-policy">সম্পাদকীয় নীতিমালা</Link>
              </li>
              <li>
                <Link to="/correction-policy">সংশোধন নীতি</Link>
              </li>
              <li>
                <Link to="/privacy">গোপনীয়তা নীতি</Link>
              </li>
              <li>
                <Link to="/terms">ব্যবহারের শর্তাবলি</Link>
              </li>
              <li>
                <Link to="/copyright">কপিরাইট নীতি</Link>
              </li>
              <li>
                <Link to="/ad-disclosure">বিজ্ঞাপন নীতি</Link>
              </li>
              <li>
                <Link to="/advertise">বিজ্ঞাপন দিন</Link>
              </li>
              <li>
                <Link to="/contact">যোগাযোগ</Link>
              </li>
              <li>
                <a href="/admin/login">অ্যাডমিন লগ ইন</a>
              </li>
            </ul>
          </div>

          <div>
            <h4>সম্পাদকীয় ও যোগাযোগ</h4>
            <p className="footer-desc">
              <b>দিগন্ত নিউজ</b>
              <br />
              সর্বশেষ সংবাদ, বিশ্লেষণ ও জনপদের খবর।
            </p>
            <div className="footer-social">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <FacebookGlyph />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                <YoutubeGlyph />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <InstagramGlyph />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="wrap">
          <p>স্বত্ব © ২০২৬ দিগন্ত নিউজ (Diganta News)। সর্বস্বত্ব সংরক্ষিত।</p>
        </div>
      </div>
    </footer>
  );
}
