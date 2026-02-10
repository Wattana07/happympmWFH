import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import "./allKnowledgeBase.css";

const AllKnowledgeBase = ({ t, setCurrentPage, language }) => {
  const navigate = useNavigate();
  const [knowledgeArticles, setKnowledgeArticles] = useState([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const { data, error } = await supabase
          .from("site_content")
          .select("*")
          .eq("section_id", "knowledge-base")
          .eq("content_key", "articles")
          .eq("is_active", true);

        if (error || !mounted) return;

        const row = data?.[0];
        const raw = row?.content_value_th || row?.content_value_en;
        if (raw) {
          try {
            const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
            if (Array.isArray(parsed) && mounted) {
              setKnowledgeArticles(parsed.filter((a) => a.visible !== false));
              return;
            }
          } catch (_) {}
        }
        if (mounted) setKnowledgeArticles([]);
      } catch (_) {
        if (mounted) setKnowledgeArticles([]);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const getText = (article, field) => {
    if (!article) return "";
    const langSuffix = { th: "Th", en: "", id: "Id", ms: "Ms", ar: "Ar" };
    const suffix = langSuffix[language] || "";
    const langField = suffix ? field + suffix : field;
    return article[langField] || article[field + "Th"] || article[field] || "";
  };

  const defaultArticles = [
    {
      id: 1,
      slug: "basic-health",
      titleTh: "หมวดพื้นฐาน",
      titleEn: "Basic Health",
      titleId: "Kesehatan Dasar",
      titleMs: "Kesihatan Asas",
      titleAr: "الصحة الأساسية",
      category: "สุขภาพ",
      categoryEn: "Health",
      categoryId: "Kesehatan",
      categoryMs: "Kesihatan",
      categoryAr: "الصحة",
      description: "บทความพื้นฐานเกี่ยวกับการดูแลสุขภาพและคุณภาพชีวิต",
      descriptionEn: "Basic articles about health care and quality of life",
      descriptionId: "Artikel dasar tentang perawatan kesehatan dan kualitas hidup",
      descriptionMs: "Artikel asas tentang penjagaan kesihatan dan kualiti hidup",
      descriptionAr: "مقالات أساسية حول الرعاية الصحية وجودة الحياة",
      image: "/images/newsection/1.webp"
    },
    {
      id: 2,
      slug: "weight-control",
      titleTh: "หมวดการควบคุมน้ำหนัก",
      titleEn: "Weight Control",
      category: "สุขภาพ",
      description: "คำแนะนำและวิธีการควบคุมน้ำหนักอย่างปลอดภัยและสุขภาพ",
      image: "/images/newsection/2.webp"
    },
    {
      id: 3,
      slug: "digestion",
      titleTh: "หมวดทางเดินเดินอาหาร",
      titleEn: "Digestion",
      category: "สุขภาพ",
      description: "ข้อมูลเกี่ยวกับการดูแลระบบทางเดินอาหารให้ดีขึ้น",
      image: "/images/newsection/3.webp"
    },
    {
      id: 4,
      slug: "heart-liver",
      titleTh: "หมวดหัวใจและตับ",
      titleEn: "Heart & Liver",
      category: "สุขภาพ",
      description: "บทความเกี่ยวกับการดูแลสุขภาพหัวใจและตับอย่างถูกต้อง",
      image: "/images/newsection/4.webp"
    },
    {
      id: 5,
      slug: "bones",
      titleTh: "หมวดกระดูก",
      titleEn: "Bones",
      category: "สุขภาพ",
      description: "ข้อมูลการดูแลสุขภาพกระดูกและข้อต่อให้แข็งแรง",
      image: "/images/newsection/5.webp"
    },
    {
      id: 6,
      slug: "immunity",
      titleTh: "หมวดภูมิคุ้มกัน",
      titleEn: "Immunity",
      category: "สุขภาพ",
      description: "คำแนะนำเกี่ยวกับการเสริมภูมิคุ้มกันและสุขภาพ",
      image: "/images/newsection/6.webp"
    },
    {
      id: 7,
      slug: "skin",
      titleTh: "ผิวพรรณ",
      titleEn: "Skin Care",
      category: "สุขภาพ",
      description: "บทความเกี่ยวกับการดูแลและรักษาผิวพรรณให้สวยสดใส",
      image: "/images/newsection/7.webp"
    },
    {
      id: 8,
      slug: "women-health",
      titleTh: "หมวดผู้หญิง",
      titleEn: "Women's Health",
      category: "สุขภาพ",
      description: "ข้อมูลสุขภาพโดยเฉพาะสำหรับผู้หญิงในทุกช่วงวัย",
      image: "/images/newsection/8.webp"
    },
    {
      id: 9,
      slug: "others",
      titleTh: "หมวดอื่นๆ",
      titleEn: "Others",
      category: "สุขภาพ",
      description: "บทความเกี่ยวกับสุขภาพและความเป็นอยู่ที่ดีอื่นๆ",
      image: "/images/newsection/9.webp"
    }
  ];

  const articles = knowledgeArticles.length ? knowledgeArticles : defaultArticles;

  const handleArticleClick = (slug) => {
    setCurrentPage("knowledgeBaseDetail");
    navigate(`/knowledge-base/${slug}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackHome = () => {
    setCurrentPage("home");
    navigate("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="all-knowledge-base-page">
      <div className="all-knowledge-base-container">
        <div className="all-knowledge-base-header">
          <button className="all-knowledge-base-back-btn" onClick={handleBackHome}>
            ← {t.common?.back || "ย้อนกลับ"}
          </button>
          <h1 className="all-knowledge-base-title">
            {t.knowledgeBase?.title || "บทความ คลังความรู้"}
          </h1>
          <p className="all-knowledge-base-subtitle">
            {t.knowledgeBase?.subtitle || "เรียนรู้เพิ่มเติมเกี่ยวกับ Happy MPM และทำให้ธุรกิจของคุณเติบโต"}
          </p>
        </div>

        <div className="all-knowledge-base-grid">
          {articles.map((article) => (
            <div
              key={article.id}
              className="all-knowledge-base-card"
              onClick={() => handleArticleClick(article.slug)}
            >
              <div className="all-knowledge-base-card-image">
                <img src={article.image || article.imagePath} alt={getText(article, "title")} />
              </div>
              <div className="all-knowledge-base-card-content">
                <div className="all-knowledge-base-card-category">
                  {getText(article, 'category') || t.common?.category || article.category}
                </div>
                <h3 className="all-knowledge-base-card-title">
                  {getText(article, 'title')}
                </h3>
                <p className="all-knowledge-base-card-description">
                  {getText(article, 'description')}
                </p>
                <button className="all-knowledge-base-card-link">
                  {t.knowledgeBase?.readMore || "อ่านเพิ่มเติม"} →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AllKnowledgeBase;
