import "./footer.css";

export default function Footer() {
  return (
    <footer className="footer-full">
      <div className="footer-full__inner">
        <div className="footer-full__grid">
          {/* Company */}
          <div className="footer-full__section footer-full__company">
            <div className="footer-full__logo">HAPPY MPM</div>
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
              <li><a href="/about">About Us</a></li>
              <li><a href="/join">Join Our Business</a></li>
              <li><a href="/news">News & Articles</a></li>
              <li><a href="/faq">FAQ</a></li>
              <li><a href="/contact">Contact Us</a></li>
            </ul>
          </div>

          {/* Help */}
          <div className="footer-full__section">
            <h4 className="footer-full__title">ช่วยเหลือ</h4>
            <ul className="footer-full__links">
              <li><a href="/privacy">Privacy Policy</a></li>
              <li><a href="/terms">Terms of Use</a></li>
              <li><a href="/faq">FAQ</a></li>
              <li><a href="/support">Contact Support</a></li>
            </ul>
          </div>

          {/* Products */}
          <div className="footer-full__section">
            <h4 className="footer-full__title">ผลิตภัณฑ์</h4>
            <ul className="footer-full__links">
              <li><a href="/products/pollitin">Pollitin</a></li>
              <li><a href="/products/health">Health & Wellness Solutions</a></li>
              <li><a href="/products/beauty">Beauty & Body Care</a></li>
              <li><a href="/products/enrollment">Online Membership Enrollment Set (CR)</a></li>
              <li><a href="/products/agriculture">Agriculture & Equipment</a></li>
            </ul>
          </div>

          {/* Social */}
          <div className="footer-full__section footer-full__social">
            <div className="footer-full__social-grid">
              <a className="footer-full__social-icon" href="https://www.tiktok.com" target="_blank" rel="noreferrer" aria-label="TikTok">
                Tk
              </a>
              <a className="footer-full__social-icon" href="https://www.facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                fb
              </a>
              <a className="footer-full__social-icon" href="https://www.youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                yt
              </a>
              <a className="footer-full__social-icon" href="https://line.me" target="_blank" rel="noreferrer" aria-label="LINE">
                ln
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
