import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Footer from "../../components/Footer/Footer";
import { supabase } from "../../lib/supabase";
import "./knowledgeBaseDetail.css";

const KnowledgeBaseDetail = ({ articleId, language, t, setCurrentPage, setLanguage }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [expandedFAQ, setExpandedFAQ] = useState(null);
  const [knowledgeArticles, setKnowledgeArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  const slugFromUrl = (location.pathname || "").replace(/^\/knowledge-base\/?/, "").split("/")[0] || "";

  const loadArticlesFromCMS = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("site_content")
        .select("*")
        .eq("section_id", "knowledge-base")
        .eq("content_key", "articles")
        .eq("is_active", true);

      if (error) throw error;

      const row = data?.[0];
      let parsed = [];
      if (row) {
        const langKey = `content_value_${language === "th" ? "th" : language === "en" ? "en" : language === "id" ? "id" : language === "ms" ? "ms" : "ar"}`;
        const raw = row[langKey] || row.content_value_th || row.content_value_en || row.content_value_id || row.content_value_ms || row.content_value_ar;
        if (raw) {
          try {
            parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
          } catch (_) {}
        }
      }
      setKnowledgeArticles(Array.isArray(parsed) ? parsed : []);
    } catch (err) {
      console.error("KnowledgeBaseDetail load CMS:", err);
      setKnowledgeArticles([]);
    } finally {
      setLoading(false);
    }
  }, [language]);

  useEffect(() => {
    loadArticlesFromCMS();
  }, [loadArticlesFromCMS]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [articleId, slugFromUrl]);

  // Fallback default (ใช้เมื่อ CMS ยังไม่มีข้อมูล)
  const defaultArticles = [
    {
      id: 1,
      slug: "basic-health",
      titleTh: "หมวดพื้นฐาน",
      titleEn: "Basic Health",
      categoryTh: "หมวดพื้นฐาน",
      categoryEn: "Basic Health",
      imagePath: "/images/newsection/1.webp",
      bgColor: "#C8E6FF",
      faqs: [
        {
          question: "สุขภาพที่ดีเริ่มต้นจากสิ่งใด?",
          answer: "สุขภาพที่ดีเริ่มต้นจากการมีนิสัยดี เช่น การนอนหลับพอเพียง การออกกำลังกายสม่ำเสมอ และการกินอาหารที่มีประโยชน์"
        },
        {
          question: "ควรนอนกี่ชั่วโมงต่อวัน?",
          answer: "ผู้ใหญ่ควรนอน 7-9 ชั่วโมงต่อวัน เพื่อให้ร่างกายได้พักผ่อนเพียงพอและสมองทำงานได้อย่างเต็มที่"
        },
        {
          question: "การออกกำลังกายอย่างไรจึงเป็นประโยชน์?",
          answer: "ควรออกกำลังกายอย่างน้อย 150 นาทีต่อสัปดาห์ แบบปานกลาง หรือ 75 นาทีแบบหนัก พร้อมทำแบบฝึกบริหารความแข็งแรง 2 ครั้งต่อสัปดาห์"
        },
        {
          question: "ควรดื่มน้ำกี่แกลลอนต่อวัน?",
          answer: "ควรดื่มน้ำ 6-8 แกลลอนต่อวัน แต่ปริมาณที่เหมาะสมอาจแตกต่างกันไปตามกิจกรรมและสภาพอากาศของแต่ละบุคคล"
        },
        {
          question: "อาหารที่ดีต่อสุขภาพประกอบด้วยอะไรบ้าง?",
          answer: "อาหารที่ดีต่อสุขภาพควรมีผัก ผลไม้ โปรตีนจาก สัตว์ปีก ปลา ธัญพืช และน้อยน้ำตาล เกลือ และไขมันอิ่มตัว"
        }
      ]
    },
    {
      id: 2,
      slug: "weight-control",
      titleTh: "หมวดการควบคุมน้ำหนัก",
      titleEn: "Weight Control",
      categoryTh: "หมวดการควบคุมน้ำหนัก",
      categoryEn: "Weight Control",
      imagePath: "/images/newsection/2.webp",
      bgColor: "#D6F5E3",
      faqs: [
        {
          question: "ดัชนีมวลกายคำนวณอย่างไร?",
          answer: "ดัชนีมวลกาย (BMI) = น้ำหนัก(กิโลกรัม) ÷ ส่วนสูง(เมตร)² โดยค่าปกติอยู่ระหว่าง 18.5-24.9"
        },
        {
          question: "วิธีลดน้ำหนักที่ปลอดภัยคือ?",
          answer: "ลดน้ำหนักโดยลดแคลอรี่ 500-750 แคลอรี่ต่อวัน จะช่วยให้ลดน้ำหนักประมาณ 0.5-1 กิโลกรัมต่อสัปดาห์ซึ่งถือว่าปลอดภัย"
        },
        {
          question: "ความหนาทำให้เกิดโรคอะไรบ้าง?",
          answer: "ความหนาอาจนำไปสู่ โรคเบาหวาน โรคหัวใจ ความดันโลหิตสูง และปัญหาข้อต่อได้"
        },
        {
          question: "ควรออกกำลังกายกี่วันต่อสัปดาห์เพื่อควบคุมน้ำหนัก?",
          answer: "ควรออกกำลังกาย 4-5 วันต่อสัปดาห์ โดยรวมการออกกำลังกายแบบแอโรบิก และการยกน้ำหนัก"
        },
        {
          question: "หลีกเลี่ยงอาหารประเภทใดเพื่อลดน้ำหนัก?",
          answer: "หลีกเลี่ยงอาหารไขมันสูง น้ำตาลสูง เบียร์ และของหวาน แต่ไม่ต้องตัดมันออกจากการกินอย่างสิ้นเชิง เพราะร่างกายต้องมันเพื่อสร้างฮอร์โมน"
        }
      ]
    },
    {
      id: 3,
      slug: "digestion",
      titleTh: "หมวดทางเดินอาหาร",
      titleEn: "Digestion",
      categoryTh: "หมวดทางเดินอาหาร",
      categoryEn: "Digestion",
      imagePath: "/images/newsection/3.webp",
      bgColor: "#FFE0C4",
      faqs: [
        {
          question: "ปัญหาสำคัญของระบบทางเดินอาหารคืออะไร?",
          answer: "ปัญหาสำคัญ ได้แก่ อาเจียน ท้องเสีย ท้องผูก อกัดอาหาร และการอักษณ์ย่อยไม่ดี"
        },
        {
          question: "โรคกระเพาะอาหารเกิดจากสาเหตุใด?",
          answer: "เกิดจากแบคทีเรีย Helicobacter pylori ความเครียด ยา NSAIDs หรือการกินอาหารรุนแรงนานเนื่อง"
        },
        {
          question: "อาหารใยอาหารสำคัญต่อสุขภาพเพราะเหตุใด?",
          answer: "อาหารใยอาหารช่วยให้ระบบทางเดินอาหารทำงานดี หลีกเลี่ยงท้องผูก ลดน้ำหนัก และควบคุมระดับน้ำตาล"
        },
        {
          question: "ควรกินอาหารใยอาหารเท่าไหร่ต่อวัน?",
          answer: "ผู้ใหญ่ควรกินอาหารใยอาหาร 25-35 กรัมต่อวัน โดยเพิ่มค่อยๆ เพื่อหลีกเลี่ยงอาการท้องอืด"
        },
        {
          question: "โปรไบโอติกส์มีประโยชน์อย่างไร?",
          answer: "โปรไบโอติกส์เป็นแบคทีเรียดี ที่ช่วยปรับสมดุลลำไส้ ลดอาการท้องอืด ท้องเสีย และช่วยให้การย่อยอาหารดีขึ้น"
        }
      ]
    },
    {
      id: 4,
      slug: "heart-liver",
      titleTh: "หมวดหัวใจและตับ",
      titleEn: "Heart & Liver",
      categoryTh: "หมวดหัวใจและตับ",
      categoryEn: "Heart & Liver",
      imagePath: "/images/newsection/4.webp",
      bgColor: "#FFD7DD",
      faqs: [
        {
          question: "สัญญาณของโรคหัวใจคืออะไร?",
          answer: "อาการเจ็บหน้าอก หายใจติดขัด เหนื่อยง่าย ใจเต้นผิดจังหวะ และปวดแขนซ้าย"
        },
        {
          question: "ความดันโลหิตปกติเท่าไหร่?",
          answer: "ความดันโลหิตปกติคือ น้อยกว่า 120/80 mmHg ความดันก่อนสูงคือ 120-139/80-89 และความดันสูงคือ 140/90 ขึ้นไป"
        },
        {
          question: "โรคตับมีประเภทใดบ้าง?",
          answer: "โรคตับมี ไขมันพอก ไวรัสตับอักษร ตับแข็ง และโรคไต้ตับจากการดื่มเหล้ามากเกินไป"
        },
        {
          question: "ควรกินอะไรเพื่อรักษาสุขภาพหัวใจและตับ?",
          answer: "กินอาหารต่อไปนี้: ปลา ผัก ผลไม้ ถั่ว และนม โดยลดการรับประทานเกลือ น้ำตาล และไขมันอิ่มตัว"
        },
        {
          question: "การออกกำลังกายช่วยป้องกันโรคหัวใจหรือไม่?",
          answer: "ใช่ การออกกำลังกายสม่ำเสมอช่วยลดน้ำหนัก ลดความดัน ลดคอเลสเตอรอล และเพิ่มความแข็งแรงของหัวใจ"
        }
      ]
    },
    {
      id: 5,
      slug: "bones",
      titleTh: "หมวดกระดูก",
      titleEn: "Bones",
      categoryTh: "หมวดกระดูก",
      categoryEn: "Bones",
      imagePath: "/images/newsection/5.webp",
      bgColor: "#E4D9FF",
      faqs: [
        {
          question: "กระดูกมีแร่ธาตุสำคัญอะไรบ้าง?",
          answer: "แร่ธาตุสำคัญคือ แคลเซียม ฟอสฟอรัส และแมกนีเซียม ซึ่งช่วยรักษาความแข็งแรงของกระดูก"
        },
        {
          question: "โรคกระดูกพรุนเกิดจากสาเหตุใด?",
          answer: "เกิดจากการสูญเสียแคลเซียม เพศหญิงอายุ 50 ปีขึ้นไป หยุดประจำเดือน ขาดวิตามินดี และออกกำลังกายไม่เพียงพอ"
        },
        {
          question: "วิตามินดีสำคัญต่อกระดูกอย่างไร?",
          answer: "วิตามินดีช่วยให้ร่างกายดูดซึมแคลเซียมได้ดี คุณสามารถได้มาจากแสงแดด ปลา นมสด และไข่"
        },
        {
          question: "ผู้ใหญ่ควรรับแคลเซียมเท่าไหร่ต่อวัน?",
          answer: "ผู้ใหญ่ควรรับแคลเซียม 1000-1200 มิลลิกรัมต่อวัน สามารถหาได้จากนม ชีส โยเกิร์ต และผักใบเขียว"
        },
        {
          question: "ข้อต่อมีความเสี่ยงต่อโรคอะไร?",
          answer: "ข้อต่อเสี่ยงต่อ โรคข้ออักษร ข้อส้วน รอยน้ำเค็มในข้อ และการบาดเจ็บจากการใช้งาน"
        }
      ]
    },
    {
      id: 6,
      slug: "immunity",
      titleTh: "หมวดภูมิคุ้มกัน",
      titleEn: "Immunity",
      categoryTh: "หมวดภูมิคุ้มกัน",
      categoryEn: "Immunity",
      imagePath: "/images/newsection/6.webp",
      bgColor: "#D9F4ED",
      faqs: [
        {
          question: "ระบบภูมิคุ้มกันทำหน้าที่อะไร?",
          answer: "ระบบภูมิคุ้มกันป้องกันเชื้อโรค แบคทีเรีย ไวรัส และสารพิษต่างๆ ที่เข้าสู่ร่างกาย"
        },
        {
          question: "วิตามินซีสำคัญต่อภูมิคุ้มกันหรือไม่?",
          answer: "ใช่ วิตามินซีช่วยกระตุ้นภูมิคุ้มกัน คุณสามารถหาได้จากสัก มะนาว มะเขือเทศ และบรอกโคลี"
        },
        {
          question: "เซ็งมีบทบาทอย่างไรในภูมิคุ้มกัน?",
          answer: "เซ็งช่วยให้ร่างกายสร้างเซลล์ภูมิคุ้มกันใหม่ คุณหาได้จากไก่ เนื้อ ถั่ว นมสด และเมล็ดเทียน"
        },
        {
          question: "สุขภาพจิตส่งผลต่อภูมิคุ้มกันหรือไม่?",
          answer: "ใช่ ความเครียดและการนอนหลับไม่พอเพียงลดภูมิคุ้มกัน การนอนพอเพียงและจัดการความเครียดช่วยเสริมภูมิคุ้มกัน"
        },
        {
          question: "การออกกำลังกายเสริมภูมิคุ้มกันหรือไม่?",
          answer: "ใช่ การออกกำลังกายปานกลาง 150 นาทีต่อสัปดาห์เสริมภูมิคุ้มกัน แต่การออกกำลังกายหนักเกินไปอาจลดภูมิคุ้มกัน"
        }
      ]
    },
    {
      id: 7,
      slug: "skin",
      titleTh: "ผิวพรรณ",
      titleEn: "Skin",
      categoryTh: "ผิวพรรณ",
      categoryEn: "Skin",
      imagePath: "/images/newsection/7.webp",
      bgColor: "#F7E5EB",
      faqs: [
        {
          question: "ปัญหาผิวพบทั่วไปคืออะไร?",
          answer: "ปัญหาผิวทั่วไป: สิว ผิวแห้ง ผิวมัน ริ้วรอย จุดด่างดำ และการอักษณ์ย่อยบกพร่อง"
        },
        {
          question: "ควรล้างหน้ากี่ครั้งต่อวัน?",
          answer: "ควรล้างหน้า 2 ครั้งต่อวัน (เช้าและเย็น) และหลังออกกำลังกาย เพื่อเอาน้ำมันและสิ่งสกปรกออก"
        },
        {
          question: "กันแดดมีความสำคัญเพียงใด?",
          answer: "กันแดดป้องกันรังสี UV ซึ่งทำให้ผิวแก่ และเพิ่มความเสี่ยงของมะเร็งผิว ควรใช้ SPF 30 ขึ้นไปทุกวัน"
        },
        {
          question: "ควรกินอาหารอะไรเพื่อผิวสวย?",
          answer: "ควรกินอาหารสีส้มแดง เช่น แครอท มะเขือเทศ ผลไม้เบอร์รี และปลา ที่มี omega-3"
        },
        {
          question: "วิตามินอีและซีช่วยผิวอย่างไร?",
          answer: "วิตามินอีและซีเป็นแอนติออกซิแดนท์ ที่ช่วยป้องกันริ้วรอย ลดความเสื่อมสลายของคอลลาเจน และช่วยให้ผิวดูอ่อนเยาว์"
        }
      ]
    },
    {
      id: 8,
      slug: "women-health",
      titleTh: "หมวดผู้หญิง",
      titleEn: "Women's Health",
      categoryTh: "หมวดผู้หญิง",
      categoryEn: "Women's Health",
      imagePath: "/images/newsection/8.webp",
      bgColor: "#F5D9EF",
      faqs: [
        {
          question: "วัฏจักรประจำเดือนปกติกี่วัน?",
          answer: "วัฏจักรประจำเดือนปกติ 21-35 วัน โดยมีการไหลประมาณ 3-7 วัน ถ้าผิดปกติควรพบแพทย์"
        },
        {
          question: "อาการก่อนประจำเดือนเป็นอย่างไร?",
          answer: "อาการ ได้แก่ เจ็บเต้านม ปวดหัว ปวดท้อง ความเครียด และความกระวนกระวายใจ"
        },
        {
          question: "วัยจังหวะมีอาการอะไรบ้าง?",
          answer: "อาการ ได้แก่ น้ำร้อนระเหิด นอนไม่หลับ อารมณ์ปั่นป่วน ปวดหัว และความไม่แน่นอนทางเพศ"
        },
        {
          question: "ผู้หญิงควรตรวจสุขภาพเพื่ออะไร?",
          answer: "ตรวจมะเร็งเต้านม ปากมดลูก ต่อมไทรอยด์ และศูนย์วัยกำลัง เพื่อการค้นหาและป้องกันโรค"
        },
        {
          question: "การออกกำลังกายช่วยลดอาการวัยจังหวะไหม?",
          answer: "ใช่ การออกกำลังกายสม่ำเสมอลดน้ำร้อนระเหิด ปรับปรุงอารมณ์ และช่วยให้นอนหลับดีขึ้น"
        }
      ]
    },
    {
      id: 9,
      slug: "others",
      titleTh: "หมวดอื่น ๆ",
      titleEn: "Others",
      categoryTh: "หมวดอื่น ๆ",
      categoryEn: "Others",
      imagePath: "/images/newsection/9.webp",
      bgColor: "#D9ECFF",
      faqs: [
        {
          question: "การจัดการความเครียดช่วยอะไรได้บ้าง?",
          answer: "จัดการความเครียดช่วยลดความดัน ปรับปรุงสุขภาพจิตใจ นอนหลับดี และลดปัญหาจากความเครียด"
        },
        {
          question: "นาทีสมาธิมีประโยชน์อย่างไร?",
          answer: "นาทีสมาธิช่วยลดความเครียด ปรับปรุงความเข้าใจ เพิ่มสมาธิ และเพิ่มความสุข"
        },
        {
          question: "ควรกินชาร้อนหรือชาเย็นดี?",
          answer: "ชาแนวนอนและชาสีขาวต่ำแคลอรี่ มีประโยชน์ต่อสุขภาพ แต่ควรไม่ใส่น้ำตาลมากเกินไป"
        },
        {
          question: "สารเคมีอาจเป็นอันตรายหรือไม่?",
          answer: "สารเคมีบางอย่างเป็นอันตรายต่อสุขภาพ ลดการใช้จะช่วยป้องกันการเป็นโรคได้ บ้าน จริงหรือไม่"
        },
        {
          question: "คนไทยมีการกินอาหารเฮลตี่บ่อยไหม?",
          answer: "คนไทยส่วนใหญ่ยังกินอาหารจำพวกทอด ผัด และมีเกลือเยอะ ควรเปลี่ยนเป็นอาหารสุขภาพดีเพิ่มมากขึ้น"
        }
      ]
    }
  ];

  // ใช้เฉพาะข้อมูลจาก CMS — หลังบ้านมีเท่าไหร่ หน้าบ้านก็แสดงเท่านั้น (ไม่ใช้ defaultArticles)
  const articles = knowledgeArticles;

  // Backend เก็บไทยใน question/answer, อังกฤษใน questionEn/answerEn, อื่นๆ questionId/answerId ฯลฯ
  const getFaqText = (faq, field) => {
    if (!faq) return "";
    const suffixMap = { th: "", en: "En", id: "Id", ms: "Ms", ar: "Ar" };
    const suf = suffixMap[language] ?? "En";
    const key = language === "th" ? field : (field + suf);
    const val = faq[key];
    if (val) return val;
    if (language !== "en" && faq[field + "En"]) return faq[field + "En"];
    if (faq[field]) return faq[field];
    return faq[field + "En"] || "";
  };

  // Helper: เลือกข้อความตามภาษาที่เลือก (backend ใช้ titleTh, titleEn, categoryTh, categoryEn)
  const getText = (obj, field) => {
    if (!obj) return '';
    const suffixMap = { th: 'Th', en: 'En', id: 'Id', ms: 'Ms', ar: 'Ar' };
    const suf = suffixMap[language] || 'Th';
    const langField = field + suf;
    if (obj[langField]) return obj[langField];
    if (language !== 'th' && obj[field + 'Th']) return obj[field + 'Th'];
    if (language !== 'en' && obj[field + 'En']) return obj[field + 'En'];
    return obj[field] || '';
  };

  const article = articles.find((item) => item.slug === slugFromUrl || item.id === articleId || String(item.id) === String(articleId));

  if (loading) {
    return (
      <div className="knowledge-detail-container">
        <p>{t?.knowledgeBase?.loading || "กำลังโหลด..."}</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="knowledge-detail-container">
        <p>{t?.knowledgeBase?.articleNotFound || t?.common?.noResults || "ไม่พบบทความ"}</p>
      </div>
    );
  }

  const toggleFAQ = (index) => {
    setExpandedFAQ(expandedFAQ === index ? null : index);
  };

  return (
    <div className="knowledge-detail-page-wrapper">
      <div className="knowledge-detail-page">
        {/* Header Banner */}
        <div 
          className="knowledge-detail-header" 
          style={{ 
            backgroundColor: article.bgColor,
            backgroundImage: `url(${article.imagePath || article.image})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center right',
            backgroundRepeat: 'no-repeat'
          }}
        >
          <div className="knowledge-detail-header-content">
            <button 
              className="knowledge-detail-back-btn"
              onClick={() => {
                sessionStorage.setItem("scrollToSection", "knowledge-base");
                navigate("/");
              }}
            >
              ← {language === 'th' ? 'ย้อนกลับ' : language === 'en' ? 'Back' : language === 'id' ? 'Kembali' : language === 'ms' ? 'Kembali' : 'رجوع'}
            </button>
            <h1 className="knowledge-detail-title">{getText(article, 'title')}</h1>
            <p className="knowledge-detail-category">{getText(article, 'category')}</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="knowledge-detail-container">
          <div className="knowledge-detail-content">
            <h2 className="knowledge-detail-faq-title">คำถามที่พบบ่อย (FAQ)</h2>
            
            {/* FAQ Accordion */}
            <div className="knowledge-detail-faq">
              {(article.faqs || []).map((faq, index) => (
                <div key={index} className="faq-item">
                  <button
                    className="faq-question"
                    onClick={() => toggleFAQ(index)}
                    style={{
                      backgroundColor: expandedFAQ === index ? article.bgColor : "#f5f5f5",
                      borderLeftColor: article.bgColor
                    }}
                  >
                    <span className="faq-question-text">{getFaqText(faq, "question")}</span>
                    <span className="faq-toggle-icon">{expandedFAQ === index ? "−" : "+"}</span>
                  </button>
                  {expandedFAQ === index && (
                    <div className="faq-answer">
                      <p>{getFaqText(faq, "answer")}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Related Articles */}
            <div className="knowledge-detail-related">
              <h3>{t?.knowledgeBase?.relatedArticles || "บทความที่เกี่ยวข้อง"}</h3>
              <div className="related-articles-list">
                {articles
                  .filter((item) => item.id !== article.id && item.slug !== article.slug)
                  .slice(0, 3)
                  .map((relatedArticle) => (
                    <button
                      key={relatedArticle.id}
                      className="related-article-link"
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: "smooth" });
                        navigate(`/knowledge-base/${relatedArticle.slug}`);
                      }}
                    >
                      {getText(relatedArticle, "title")}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer t={t} language={language} setLanguage={setLanguage} setCurrentPage={setCurrentPage} />
    </div>
  );
};

export default KnowledgeBaseDetail;
