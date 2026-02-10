import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getSectionContent } from "../../lib/api/content";
import "./footer.css";

/* ลิงก์ด่วนชี้ไปที่ section ต่างๆ ในหน้าแรก */
const DEFAULT_QUICK_LINKS = [
  { label: 'หน้าแรก', path: '/' },
  { label: 'ผลิตภัณฑ์', path: '/#products' },
  { label: 'ร่วมธุรกิจกับเรา', path: '/#join-business' },
  { label: 'โปรโมชั่น', path: '/#promotions' },
  { label: 'ข่าวสารและบทความ', path: '/#all-news' },
  { label: 'คลังความรู้', path: '/#knowledge-base' },
  { label: 'บริการและเครื่องมือ', path: '/#business-tools' },
  { label: 'ติดต่อเรา', path: '/#contact-us' },
];

const DEFAULT_PRODUCT_LINKS = [
  { label: 'ผลิตภัณฑ์', path: '/#products' },
  { label: 'โปรโมชั่น', path: '/all-promotions' },
  { label: 'ปฏิทินกิจกรรม', path: '/calendar-of-events' },
  { label: 'วิสัยทัศน์และพันธกิจ', path: '/vision' },
  { label: 'ทีมผู้บริหาร', path: '/executive' },
];

function parseLinksJson(value) {
  if (!value) return null;
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value;
    if (parsed?.quickLinks?.length || parsed?.productLinks?.length) return parsed;
  } catch (_) {}
  return null;
}

export default function Footer({ language = 'th' }) {
  const [quickLinks, setQuickLinks] = useState(DEFAULT_QUICK_LINKS);
  const [productLinks, setProductLinks] = useState(DEFAULT_PRODUCT_LINKS);

  useEffect(() => {
    let cancelled = false;
    getSectionContent('footer')
      .then((content) => {
        if (cancelled || !content?.links) return;
        const lang = language === 'en' ? 'en' : 'th';
        const raw = content.links[lang] ?? content.links.th ?? content.links.en;
        const data = parseLinksJson(raw);
        if (data) {
          if (data.quickLinks?.length) setQuickLinks(data.quickLinks);
          if (data.productLinks?.length) setProductLinks(data.productLinks);
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [language]);

  return (
    <footer className="footer-full">
      <div className="footer-full__inner">
        <div className="footer-full__grid">
          {/* Company */}
          <div className="footer-full__section footer-full__company">
            <Link to="/" className="footer-full__logo">HAPPY MPM</Link>
            <div className="footer-full__company-name">Happy MPM Head Office</div>
            <p className="footer-full__address">
              31/30 Noble House Phayathai Building, Phayathai Road, Thanon Phayathai
              Subdistricts, Ratchathewi District, Bangkok 10400
            </p>
          </div>

          {/* Quick links */}
          <div className="footer-full__section">
            <h4 className="footer-full__title">ลิงก์ด่วน</h4>
            <ul className="footer-full__links">
              {quickLinks.map((item, i) => (
                <li key={i}>
                  {item.path.startsWith('http') ? (
                    <a href={item.path} target="_blank" rel="noreferrer">{item.label || item.path}</a>
                  ) : (
                    <Link to={item.path || '/'}>{item.label || item.path || ''}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Products / Services */}
          <div className="footer-full__section">
            <h4 className="footer-full__title">ผลิตภัณฑ์และบริการ</h4>
            <ul className="footer-full__links">
              {productLinks.map((item, i) => (
                <li key={i}>
                  {item.path.startsWith('http') ? (
                    <a href={item.path} target="_blank" rel="noreferrer">{item.label || item.path}</a>
                  ) : (
                    <Link to={item.path || '/'}>{item.label || item.path || ''}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div className="footer-full__section footer-full__social">
            <div className="footer-full__social-grid">
              <a className="footer-full__social-icon" href="https://www.tiktok.com" target="_blank" rel="noreferrer" aria-label="TikTok">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                </svg>
              </a>
              <a className="footer-full__social-icon" href="https://www.facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a className="footer-full__social-icon" href="https://www.youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
              <a className="footer-full__social-icon" href="https://line.me" target="_blank" rel="noreferrer" aria-label="LINE">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom full-bleed */}
      <div className="footer-full__bottom">
        <div className="footer-full__bottom-inner">
          <p className="footer-full__copyright">
            สงวนลิขสิทธิ์ © {new Date().getFullYear()} Happy MPM Co., Ltd. สงวนสิทธิ์ทั้งหมด
          </p>
        </div>
      </div>
    </footer>
  );
}
