/**
 * Dynamic robots.txt for Vercel – ใช้โดเมนจริงจาก request
 * เข้าผ่าน rewrite: /robots.txt -> /api/robots
 */

const DISALLOW = [
  '/admin',
  '/login',
  '/live-editor',
  '/builder',
  '/section-order',
  '/article-editor',
  '/social-activity-editor',
  '/knowledge-base-editor',
  '/business-tool-editor',
];

function getBaseUrl(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  const proto = (req.headers['x-forwarded-proto'] || 'https') === 'https' ? 'https' : 'https';
  if (!host) return process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '';
  return `${proto}://${host.split(',')[0].trim()}`;
}

module.exports = function handler(req, res) {
  const base = getBaseUrl(req);
  const sitemapLine = base ? `\nSitemap: ${base}/sitemap.xml` : '';
  const body = `# https://www.robotstxt.org/robotstxt.html
User-agent: *
${DISALLOW.map((p) => `Disallow: ${p}`).join('\n')}
Allow: /
${sitemapLine}
`;
  res.setHeader('Content-Type', 'text/plain').setHeader('Cache-Control', 'public, max-age=3600').send(body);
}
