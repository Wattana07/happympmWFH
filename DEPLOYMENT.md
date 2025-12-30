# 🚀 Happy MPM Deployment Guide

## Overview

Happy MPM consists of two separate deployments:
- **Public Frontend** - Main website for visitors
- **Admin Backend** - CMS for content management

Both share the same codebase but are built with different environment variables.

---

## 🌐 Recommended Setup

| Site | URL Example | Environment |
|------|-------------|-------------|
| Public | `https://happympm.com` | `REACT_APP_MODE=public` |
| Admin | `https://admin.happympm.com` | `REACT_APP_MODE=admin` |

---

## 📦 Option 1: Vercel (Recommended)

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Deploy Public Site
```bash
# Build public version
set REACT_APP_MODE=public
npm run build

# Deploy
vercel --prod
```

### Step 3: Deploy Admin Site (Separate Project)
```bash
# Build admin version
set REACT_APP_MODE=admin
npm run build

# Deploy to different project
vercel --prod
```

### Vercel Dashboard Settings
1. Go to Project Settings > Environment Variables
2. Add: `REACT_APP_MODE` = `public` (for public site)
3. Add: `REACT_APP_MODE` = `admin` (for admin site)
4. Add your Supabase credentials:
   - `REACT_APP_SUPABASE_URL`
   - `REACT_APP_SUPABASE_ANON_KEY`

---

## 📦 Option 2: Netlify

### Step 1: Install Netlify CLI
```bash
npm install -g netlify-cli
```

### Step 2: Deploy
```bash
# Login
netlify login

# Build and deploy
npm run build
netlify deploy --prod
```

### Netlify Dashboard Settings
1. Go to Site Settings > Build & Deploy > Environment
2. Add environment variables:
   - `REACT_APP_MODE` = `public` or `admin`
   - `REACT_APP_SUPABASE_URL`
   - `REACT_APP_SUPABASE_ANON_KEY`

---

## 📦 Option 3: Manual Hosting

### Build Commands

**For Public Site:**
```bash
# Windows
set REACT_APP_MODE=public && npm run build

# Mac/Linux
REACT_APP_MODE=public npm run build
```

**For Admin Site:**
```bash
# Windows
set REACT_APP_MODE=admin && npm run build

# Mac/Linux
REACT_APP_MODE=admin npm run build
```

### Upload
1. Build creates a `build/` folder
2. Upload contents to your web server
3. Configure server to redirect all routes to `index.html`

### Apache (.htaccess)
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

### Nginx
```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

---

## 🔐 Environment Variables

Create `.env.production` file (DO NOT commit to git):

```env
REACT_APP_MODE=public
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key
```

---

## ✅ Pre-Deployment Checklist

- [ ] Update Supabase URL and keys for production
- [ ] Test login functionality
- [ ] Test image uploads
- [ ] Test all CRUD operations
- [ ] Check mobile responsiveness
- [ ] Verify all pages load correctly
- [ ] Check console for errors

---

## 🔄 After Deployment

### Public Site Access
```
https://happympm.com
```

### Admin Site Access
```
https://admin.happympm.com/login
```

Use your Supabase Auth credentials to login.

---

## 🛠 Troubleshooting

### Issue: Blank page after deploy
- Check if routes are redirecting to index.html
- Verify environment variables are set

### Issue: API errors
- Verify Supabase URL and keys
- Check Supabase RLS policies

### Issue: Images not loading
- Check Supabase Storage bucket permissions
- Verify image URLs are correct

---

## 📞 Support

For issues, check:
1. Browser console for errors
2. Network tab for failed requests
3. Supabase dashboard for database issues

