import React, { useState, useMemo } from "react";
import NavBar from "../../components/NavBar/NavBar";
import Footer from "../../components/Footer/Footer";
import "./allNews.css";

const AllNews = ({ language = "en", t, setCurrentPage, setLanguage, setBusinessToolId, setArticleId }) => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // News data - all articles
  const newsData = [
    {
      id: 1,
      title: t.newsArticles?.articles?.mainNews?.title || "26 Years of Happy MPM",
      image: "/images/news-articles/26 years.jpg",
      date: "May 29, 2024",
      category: "Anniversary",
      author: "Happy MPM Team",
      readTime: "5 min read",
      summary: "Happy MPM celebrates 26 years of success and innovation in the direct selling industry.",
      tags: ["Anniversary", "Company News", "Milestone"]
    },
    {
      id: 2,
      title: t.newsArticles?.articles?.article1?.title || "Open House Event 2024",
      image: "/images/news-articles/Open House.jpg",
      date: "May 25, 2024",
      category: "Events",
      author: "Marketing Team",
      readTime: "3 min read",
      summary: "Annual Open House event featuring product showcases, business opportunities, and training sessions.",
      tags: ["Events", "Product Launch", "Networking"]
    },
    {
      id: 3,
      title: t.newsArticles?.articles?.article2?.title || "Congratulations to Our Top Performers",
      image: "/images/news-articles/Congratulations.jpg",
      date: "May 20, 2024",
      category: "Business",
      author: "HR Department",
      readTime: "4 min read",
      summary: "Recognition of outstanding members who achieved excellence in sales, recruitment, and customer service.",
      tags: ["Business", "Recognition", "Success Stories"]
    },
    {
      id: 4,
      title: "New Product Launch - Happy Wellness",
      image: "/images/news-articles/Open House.jpg",
      date: "May 15, 2024",
      category: "Products",
      author: "Product Team",
      readTime: "3 min read",
      summary: "Introducing Happy Wellness - a revolutionary approach to health and nutrition.",
      tags: ["Products", "Innovation", "Wellness"]
    },
    {
      id: 5,
      title: "Training Program Updates",
      image: "/images/news-articles/26 years.jpg",
      date: "May 10, 2024",
      category: "Training",
      author: "Learning & Development",
      readTime: "4 min read",
      summary: "Enhanced training programs designed for member development and business growth.",
      tags: ["Training", "Learning", "Development"]
    },
    {
      id: 6,
      title: "Regional Expansion Announcement",
      image: "/images/news-articles/Congratulations.jpg",
      date: "May 5, 2024",
      category: "News",
      author: "Executive Team",
      readTime: "5 min read",
      summary: "Happy MPM expands operations to new regions in Southeast Asia.",
      tags: ["Expansion", "Growth", "News"]
    },
    {
      id: 7,
      title: "Sustainability Initiative",
      image: "/images/news-articles/Open House.jpg",
      date: "April 28, 2024",
      category: "News",
      author: "Sustainability Team",
      readTime: "4 min read",
      summary: "Commitment to environmental responsibility and sustainable business practices.",
      tags: ["Sustainability", "Environment", "CSR"]
    },
    {
      id: 8,
      title: "Member Success Stories",
      image: "/images/news-articles/26 years.jpg",
      date: "April 20, 2024",
      category: "Business",
      author: "Community Team",
      readTime: "6 min read",
      summary: "Inspiring stories from members who achieved their business goals with Happy MPM.",
      tags: ["Success Stories", "Business", "Inspiration"]
    },
  ];

  const categories = ["All", "News", "Events", "Business", "Products", "Training", "Anniversary"];

  // Filter news by category and search query
  const filteredNews = useMemo(() => {
    return newsData.filter((article) => {
      const matchesCategory = selectedCategory === "All" || article.category === selectedCategory;
      const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           article.summary.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleArticleClick = (articleId) => {
    setArticleId(articleId);
    setCurrentPage("newsArticleDetail");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="all-news-page">
      {/* NAVBAR */}
      <NavBar
        language={language}
        t={t}
        setCurrentPage={setCurrentPage}
        setLanguage={setLanguage}
        setBusinessToolId={setBusinessToolId}
      />

      {/* HERO SECTION */}
      <section className="all-news-hero">
        <div className="container">
          <h1>{t.newsArticles?.title || "News & Articles"}</h1>
          <p>{t.newsArticles?.subtitle || "Latest news, insightful articles, and updates from Happy MPM"}</p>
        </div>
      </section>

      {/* SEARCH & FILTER SECTION */}
      <section className="all-news-controls">
        <div className="container">
          {/* Search Bar */}
          <div className="search-bar">
            <input
              type="text"
              placeholder={t.newsArticles?.allNews || "Search articles..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          {/* Category Filter */}
          <div className="category-filter">
            {categories.map((category) => (
              <button
                key={category}
                className={`filter-btn ${selectedCategory === category ? "active" : ""}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* NEWS GRID */}
      <section className="all-news-section">
        <div className="container">
          {filteredNews.length > 0 ? (
            <div className="news-grid">
              {filteredNews.map((article) => (
                <article key={article.id} className="news-card" onClick={() => handleArticleClick(article.id)}>
                  <div className="news-image">
                    <img src={article.image} alt={article.title} />
                    <span className="news-category">{article.category}</span>
                  </div>
                  <div className="news-content">
                    <h3>{article.title}</h3>
                    <p className="news-summary">{article.summary}</p>
                    <div className="news-meta">
                      <span className="news-date">{article.date}</span>
                      <span className="news-read-time">{article.readTime}</span>
                    </div>
                    <div className="news-tags">
                      {article.tags.map((tag, idx) => (
                        <span key={idx} className="tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="no-results">
              <p>{t.newsArticles?.allNews || "No articles found"}</p>
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <Footer language={language} t={t} />
    </div>
  );
};

export default AllNews;
