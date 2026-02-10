# Happy MPM Deployment Guide

This guide explains how to deploy the Happy MPM website to Vercel.
The project is set up to be deployed as two separate applications (Public Frontend and Admin Backend) from the same repository.

## Prerequisites

1.  **Vercel Account**: You need a Vercel account.
2.  **Vercel CLI**: Install Vercel CLI globally.
    ```bash
    npm install -g vercel
    ```
3.  **Login**: Login to Vercel via CLI.
    ```bash
    vercel login
    ```

## 1. Deploying Public Frontend (หน้าบ้าน)

This will deploy the public-facing website (AppRoutes).

**Option A: Using Script (Recommended)**
Double-click `deploy-vercel-public.bat` (Windows) or run:
```powershell
.\deploy-vercel-public.ps1
```

**Option B: Manual Command**
```bash
vercel --prod --local-config vercel-public.json
```

**During Deployment:**
1.  Vercel will ask to set up and deploy. Type `Y`.
2.  Select your scope (your account).
3.  **Link to existing project?** Type `N` (unless you already created one).
4.  **Project Name:** Enter `happympm-public` (or your preferred name).
5.  **In which directory is your code located?** Press Enter (default `./`).
6.  It will automatically detect settings from `vercel-public.json`.

---

## 2. Deploying Admin Backend (หลังบ้าน)

This will deploy the admin dashboard (AdminApp).

**Option A: Using Script (Recommended)**
Double-click `deploy-vercel-admin.bat` (Windows) or run:
```powershell
.\deploy-vercel-admin.ps1
```

**Option B: Manual Command**
```bash
vercel --prod --local-config vercel-admin.json
```

**During Deployment:**
1.  Vercel will ask to set up and deploy. Type `Y`.
2.  Select your scope.
3.  **Link to existing project?** Type `N` (Create a NEW project).
4.  **Project Name:** Enter `happympm-admin` (or your preferred name).
5.  **In which directory is your code located?** Press Enter (default `./`).
6.  It will automatically detect settings from `vercel-admin.json`.

## Configuration Files

-   `vercel-public.json`: Configuration for public site. Sets `REACT_APP_MODE=public`.
-   `vercel-admin.json`: Configuration for admin site. Sets `REACT_APP_MODE=admin`.
-   `package.json`: Contains build scripts `build:public` and `build:admin`.

## Troubleshooting

-   **Routing Issues (404 on refresh):** The `vercel-*.json` files include rewrite rules to handle Client-Side Routing. If you see 404s, ensure the `rewrites` section is present in the config.
-   **Wrong App Mode:** Check the Environment Variables in Vercel Dashboard > Settings > Environment Variables. `REACT_APP_MODE` should be set to `public` or `admin` respectively.
