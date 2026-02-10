/**
 * SeoHelmet - ตั้ง title, description, og:, twitter: ตาม path และข้อมูลจาก CMS
 */
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { getSeoForPage, pathToSeoPageKey, DEFAULT_SITE_TITLE, DEFAULT_SITE_DESCRIPTION } from '../../lib/api/seo';

const SITE_NAME = 'Happy MPM';

export default function SeoHelmet({ language = 'th' }) {
  const location = useLocation();
  const pathname = location.pathname || '/';
  const pageKey = pathToSeoPageKey(pathname);

  const [meta, setMeta] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoaded(false);
    getSeoForPage(pageKey).then((data) => {
      if (!cancelled) {
        setMeta(data);
        setLoaded(true);
      }
    }).catch(() => {
      if (!cancelled) {
        setMeta(null);
        setLoaded(true);
      }
    });
    return () => { cancelled = true; };
  }, [pageKey]);

  const isTh = language === 'th';
  const title = meta
    ? (isTh ? (meta.title_th || meta.title_en) : (meta.title_en || meta.title_th))
    : null;
  const description = meta
    ? (isTh ? (meta.description_th || meta.description_en) : (meta.description_en || meta.description_th))
    : null;
  const ogImage = meta?.og_image || '';

  const finalTitle = (title && title.trim()) ? `${title.trim()} | ${SITE_NAME}` : DEFAULT_SITE_TITLE;
  const finalDesc = (description && description.trim()) ? description.trim() : DEFAULT_SITE_DESCRIPTION;
  // ใช้โดเมนจริงจากเบราว์เซอร์ หรือ REACT_APP_SITE_URL (Vercel/ทุกโดเมน)
  const origin = typeof window !== 'undefined' ? window.location.origin : (process.env.REACT_APP_SITE_URL || '');
  const canonicalUrl = origin ? `${origin}${pathname}` : '';
  const imageUrl = ogImage && ogImage.startsWith('http') ? ogImage : (ogImage && origin ? `${origin}${ogImage.startsWith('/') ? '' : '/'}${ogImage}` : '');

  // hreflang: alternate th/en (same URL with ?lang=)
  const urlTh = canonicalUrl ? `${canonicalUrl}${canonicalUrl.includes('?') ? '&' : '?'}lang=th` : '';
  const urlEn = canonicalUrl ? `${canonicalUrl}${canonicalUrl.includes('?') ? '&' : '?'}lang=en` : '';

  // JSON-LD Organization + WebSite (ใช้ origin ให้ตรงโดเมนที่เปิดอยู่)
  const siteUrl = origin || process.env.REACT_APP_SITE_URL || '';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: SITE_NAME,
        ...(siteUrl && { url: siteUrl }),
        description: finalDesc,
        ...(imageUrl && { logo: imageUrl }),
      },
      {
        '@type': 'WebSite',
        name: SITE_NAME,
        ...(siteUrl && { url: siteUrl }),
        description: finalDesc,
        inLanguage: [language === 'th' ? 'th' : 'en'],
        publisher: { '@type': 'Organization', name: SITE_NAME },
      },
    ],
  };

  return (
    <Helmet>
      <title>{finalTitle}</title>
      <meta name="description" content={finalDesc} />
      <link rel="canonical" href={canonicalUrl} />
      {/* hreflang */}
      {urlTh && <link rel="alternate" hrefLang="th" href={urlTh} />}
      {urlEn && <link rel="alternate" hrefLang="en" href={urlEn} />}
      {urlTh && <link rel="alternate" hrefLang="x-default" href={urlTh} />}
      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDesc} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content={language === 'th' ? 'th_TH' : 'en_US'} />
      {imageUrl && <meta property="og:image" content={imageUrl} />}
      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDesc} />
      {imageUrl && <meta name="twitter:image" content={imageUrl} />}
      {/* JSON-LD */}
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
  );
}
