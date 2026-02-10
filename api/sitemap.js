/**
 * Dynamic sitemap.xml for Vercel – ใช้โดเมนจริงจาก request
 * เข้าผ่าน rewrite: /sitemap.xml -> /api/sitemap
 */

const PATHS = [
  { loc: '/', changefreq: 'weekly', priority: '1.0' },
  { loc: '/history', changefreq: 'monthly', priority: '0.8' },
  { loc: '/vision', changefreq: 'monthly', priority: '0.8' },
  { loc: '/awards', changefreq: 'monthly', priority: '0.8' },
  { loc: '/executive', changefreq: 'monthly', priority: '0.8' },
  { loc: '/social-activity', changefreq: 'weekly', priority: '0.8' },
  { loc: '/join-our-business', changefreq: 'monthly', priority: '0.8' },
  { loc: '/business-tool/1', changefreq: 'monthly', priority: '0.7' },
  { loc: '/calendar-of-events', changefreq: 'weekly', priority: '0.8' },
  { loc: '/all-promotions', changefreq: 'weekly', priority: '0.8' },
  { loc: '/all-news', changefreq: 'weekly', priority: '0.8' },
  { loc: '/knowledge-base/all', changefreq: 'weekly', priority: '0.8' },
  { loc: '/branches', changefreq: 'monthly', priority: '0.8' },
];

function getBaseUrl(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  const proto = (req.headers['x-forwarded-proto'] || 'https') === 'https' ? 'https' : 'https';
  if (!host) return process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '';
  return `${proto}://${host.split(',')[0].trim()}`;
}

module.exports = function handler(req, res) {
  const base = getBaseUrl(req);
  if (!base) {
    res.status(500).setHeader('Content-Type', 'text/plain').send('Missing host');
    return;
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PATHS.map(
  (p) => `  <url>
    <loc>${base}${p.loc}</loc>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
).join('\n')}
</urlset>`;
  res.setHeader('Content-Type', 'application/xml').setHeader('Cache-Control', 'public, max-age=3600').send(xml);
}
