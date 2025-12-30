import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../../components/Footer/Footer";
import "./promotionDetail.css";

const PromotionDetail = ({ promotionId, language, t, setCurrentPage, setLanguage }) => {
  const navigate = useNavigate();
  const promotionsData = useMemo(() => [
    {
      id: 1,
      title: t.promotions?.starterPackage?.title || "Starter Package",
      audience: t.promotions?.starterPackage?.audience || "For New Applicants",
      description: t.promotions?.starterPackage?.description || "Unlock strong value sets and exclusive gifts to begin your journey with confidence.",
      duration: t.promotions?.starterPackage?.duration || "Now - 31 Dec 2025",
      image: "/promotions/starter-package.jpg",
      details: "Our Starter Package is designed to give new business owners everything they need to launch successfully. Includes premium products, training materials, and exclusive welcome bonuses.",
      includes: ["Complete product starter set", "Premium packaging", "Training materials", "Welcome gifts", "Business support kit"],
      terms: ["Valid for new applicants only", "Limit 1 per person", "Non-transferable", "Terms and conditions apply"],
      value: ["₹5000+ worth of products", "₹1000 welcome bonus", "Free training (₹2000 value)"]
    },
    {
      id: 2,
      title: t.promotions?.welcomeBonus?.title || "Welcome Bonus Points",
      audience: t.promotions?.welcomeBonus?.audience || "For New Members",
      description: t.promotions?.welcomeBonus?.description || "Earn extra reward points redeemable for products, discounts, and special privileges exclusively for new members.",
      duration: t.promotions?.welcomeBonus?.duration || "Starting 1 Sep 2025 onward",
      image: "/promotions/welcome-bonus.jpg",
      details: "New members receive bonus points that can be redeemed for products, discounts, or exclusive benefits. The more you engage, the more rewards you earn!",
      includes: ["500 welcome bonus points", "2x earning rate for first month", "Priority reward redemption", "Exclusive member offers", "Lifetime rewards tracking"],
      terms: ["Must be active member", "Points expire in 12 months", "Cannot be transferred", "Terms apply"],
      value: ["500 bonus points (₹500 value)", "200% earning increase", "Exclusive access to offers"]
    },
    {
      id: 3,
      title: t.promotions?.installment?.title || "0% Installment Plan - Up to 36 Months",
      audience: t.promotions?.installment?.audience || "For New Applicants",
      description: t.promotions?.installment?.description || "Pay for products interest-free over up to 36 months to make starting your business easier.",
      duration: t.promotions?.installment?.duration || "1 Jul 2025 - 31 Dec 2025",
      image: "/promotions/installment-plan.jpg",
      details: "No hidden charges, no interest, no surprises. Our flexible installment plans make it easy to invest in your business without financial strain.",
      includes: ["0% interest rate", "Flexible payment terms", "Up to 36 months", "No hidden charges", "Easy approval process"],
      terms: ["Minimum purchase amount", "Valid ID required", "Income verification may apply", "Auto-debit option preferred"],
      value: ["Save up to ₹1000 in interest", "Flexible payment schedule", "Low minimum payment"]
    },
    {
      id: 4,
      title: t.promotions?.fastTrack?.title || "Fast Track Bonus",
      audience: t.promotions?.fastTrack?.audience || "For New Members",
      description: t.promotions?.fastTrack?.description || "Receive additional rewards by completing qualifying activities within your first month. Boost your early success from day one.",
      duration: t.promotions?.fastTrack?.duration || "Available throughout 2025",
      image: "/promotions/fast-track.jpg",
      details: "Achieve major milestones in your first month and unlock substantial bonus rewards. Perfect for motivated new members who want to accelerate their success.",
      includes: ["₹2000 bonus for first sale", "₹5000 bonus for 5 sales", "₹10000 bonus for 10 sales", "Exclusive fast track badge", "Priority mentoring access"],
      terms: ["Active member status required", "Sales must be genuine", "Verification process applies", "Bonuses credited within 30 days"],
      value: ["Up to ₹17000 in bonuses", "Fast growth rewards", "Exclusive recognition"]
    },
    {
      id: 5,
      title: t.promotions?.specialDiscount?.title || "Special Welcome Discount - 30% Off",
      audience: t.promotions?.specialDiscount?.audience || "For New Applicants",
      description: t.promotions?.specialDiscount?.description || "Get a special 30% discount on selected products exclusively for new applicants on their first purchase.",
      duration: t.promotions?.specialDiscount?.duration || "1 Jan 2025 - 28 Feb 2025",
      image: "/promotions/starter-package.jpg",
      details: "Welcome to our family! Enjoy massive 30% discount on selected premium products during your first purchase. Limited time offer for new members only.",
      includes: ["30% discount on selected items", "Free shipping", "Extended return period", "Complimentary gift with purchase", "Loyalty points doubled"],
      terms: ["First purchase only", "Minimum purchase amount", "Valid on selected products only", "Cannot combine with other offers"],
      value: ["Save up to ₹3000", "Free shipping value ₹200", "Extra loyalty points (₹500 value)"]
    },
    {
      id: 6,
      title: t.promotions?.referralProgram?.title || "Referral Rewards Program",
      audience: t.promotions?.referralProgram?.audience || "For New Members",
      description: t.promotions?.referralProgram?.description || "Invite friends, family, and acquaintances to join Happy MPM and earn rewards based on successful referrals.",
      duration: t.promotions?.referralProgram?.duration || "Throughout 2025",
      image: "/promotions/welcome-bonus.jpg",
      details: "Share the opportunity and earn rewards! For every successful referral, you'll receive bonus points, commissions, and exclusive rewards. Unlimited earning potential!",
      includes: ["₹500 per successful referral", "Bonus points (500 points)", "Lifetime commission percentage", "Referral tracking dashboard", "Exclusive referrer badge"],
      terms: ["Referred person must be active", "Valid ID required for both parties", "No limit on referrals", "Commission credited monthly"],
      value: ["Up to ₹500 per referral", "Lifetime earnings potential", "Unlimited referral opportunity"]
    }
  ], [t.promotions, language]); // Add language dependency

  const promotion = promotionsData.find(item => item.id === promotionId);

  if (!promotion) {
    return (
      <div className="promotion-detail-page">
        <div className="container">
          <p className="no-found">{t.promotions?.notFound || "ไม่พบโปรโมชั่น"}</p>
        </div>
        <Footer language={language} t={t} />
      </div>
    );
  }

  return (
    <div className="promotion-detail-page" data-promotion-id={promotionId}>
      <div className="promotion-detail-hero">
        <button 
          className="back-to-home-button"
          onClick={() => {
            // remember to scroll back to promotions section on home
            sessionStorage.setItem("scrollToSection", "promotions");
            // reset hash and current page to home
            if (typeof window !== "undefined") {
              window.location.hash = "";
            }
            navigate("/");
            // ensure state updates in App
            setCurrentPage?.("home");
          }}
        >
          ← {t.promotions?.backHome || t.common?.backToHome || "กลับหน้าหลัก"}
        </button>
        <div className="promotion-detail-hero-content">
          <h1 className="promotion-detail-title">{promotion.title}</h1>
          <p className="promotion-detail-audience">{promotion.audience}</p>
          <p className="promotion-detail-duration">{promotion.duration}</p>
        </div>
      </div>

      <section className="promotion-detail-section">
        <div className="container">
          <div className="promotion-detail-grid">
            {/* Image Section */}
            <div className="promotion-detail-image">
              <img src={promotion.image} alt={promotion.title} />
            </div>

            {/* Content Section */}
            <div className="promotion-detail-content">
              <div className="detail-card">
                <h2 className="detail-heading">{t.promotions?.about || "เกี่ยวกับ"}</h2>
                <p className="detail-text">{promotion.details}</p>
              </div>

              <div className="detail-card">
                <h2 className="detail-heading">{t.promotions?.whatsIncluded || "สิ่งที่รวมอยู่"}</h2>
                <ul className="detail-list">
                  {promotion.includes.map((item, idx) => (
                    <li key={idx} className="detail-list-item">
                      <span className="check-icon">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="detail-card value-card">
                <h2 className="detail-heading">{t.promotions?.value || "มูลค่า"}</h2>
                <div className="value-list">
                  {promotion.value.map((val, idx) => (
                    <div key={idx} className="value-item">
                      <span className="value-icon">💎</span>
                      <span>{val}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="detail-card">
                <h2 className="detail-heading">{t.promotions?.terms || "เงื่อนไขและข้อกำหนด"}</h2>
                <ul className="detail-list">
                  {promotion.terms.map((term, idx) => (
                    <li key={idx} className="detail-list-item">
                      <span className="check-icon">•</span>
                      {term}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="detail-cta">
                <button className="detail-cta-btn">
                  {t.promotions?.claimNow || "เข้าร่วมตอนนี้"}
                </button>
                <p className="detail-cta-text">
                  {t.promotions?.dontMiss || "ไม่พลาดโปรโมชั่นที่ยอดเยี่ยมนี้!"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer language={language} t={t} />
    </div>
  );
};

export default PromotionDetail;
