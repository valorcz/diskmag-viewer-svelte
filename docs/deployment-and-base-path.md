# Static Deployment & Subdirectory Configuration

## Overview

`diskmag-svelte` compiles to 100% static HTML, CSS, and JavaScript using `@sveltejs/adapter-static`. It has zero server runtime dependencies and can be hosted on any static web host, CDN, or object storage bucket (e.g. GitHub Pages, Cloudflare Pages, Netlify, AWS S3, Nginx, or Apache).

When deploying to a subdirectory rather than the root domain (for example, `https://example.com/diskmag/` or `https://username.github.io/diskmag/`), you must configure the base path prefix so all assets, route links, and data fetches resolve correctly.

---

## 1. Setting the Subdirectory Prefix (`BASE_PATH`)

The build pipeline reads the `BASE_PATH` environment variable defined in `svelte.config.js`:

```bash
# Linux / macOS (Bash / Zsh)
BASE_PATH=/diskmag npm run build

# Windows (PowerShell)
$env:BASE_PATH="/diskmag"; npm run build

# Windows (Command Prompt)
set BASE_PATH=/diskmag && npm run build
```

> [!IMPORTANT]
> The path must start with a leading slash `/` and have **no trailing slash** (e.g. `/diskmag` or `/demoscene/diskmag`, NOT `/diskmag/`).

---

## 2. Local Testing Before Deployment

You can test the exact subdirectory routing locally before deploying:

### In Local Development

```bash
BASE_PATH=/diskmag npm run dev
```

Open `http://localhost:5173/diskmag/` in your browser.

### Previewing Production Build

```bash
BASE_PATH=/diskmag npm run build
npm run preview
```

Open `http://localhost:4173/diskmag/` in your browser.

---

## 3. Directory Structure of the Build Output

When `npm run build` finishes, the deployable static site is located in `build/`:

```text
build/
├── _app/               # Compiled JavaScript bundles, stylesheets, and assets
│   ├── immutable/
│   │   ├── assets/     # Optimized CSS stylesheets
│   │   ├── chunks/     # Reusable JavaScript modules
│   │   ├── entry/      # Client hydration entry points
│   │   └── nodes/      # Route page components
│   └── version.json
├── issue/              # Prerendered HTML pages for each issue
│   ├── 01.html
│   ├── 02.html
│   ├── 03.html
│   ├── 04.html
│   ├── 05.html
│   └── 06.html
├── issues/             # Raw Markdown articles and master index
│   ├── index.json
│   ├── issue01.md
│   └── ...
├── config.json         # Runtime magazine configuration
├── music01.mp3         # Background audio track
├── robots.txt
└── index.html          # Homepage virtual drive deck
```

---

## 4. Hosting Provider Recipes

### GitHub Pages

1. If your repository is `https://github.com/username/diskmag`, your base path is `/diskmag`:
   ```bash
   BASE_PATH=/diskmag npm run build
   ```
2. Upload the contents of `build/` to your `gh-pages` branch, or use a GitHub Actions workflow:
   ```yaml
   name: Deploy to GitHub Pages
   on:
     push:
       branches: [main]
   jobs:
     deploy:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with:
             node-version: 20
         - run: npm ci
         - run: BASE_PATH=/${{ github.event.repository.name }} npm run build
         - uses: actions/upload-pages-artifact@v3
           with:
             path: build/
         - uses: actions/deploy-pages@v4
   ```

### Nginx Subdirectory

If serving from `/var/www/html/diskmag/`:

```nginx
location /diskmag/ {
    alias /var/www/html/diskmag/;
    try_files $uri $uri/ $uri.html =404;
}
```

### Cloudflare Pages / Netlify (Root Domain)

If deploying to the root of a custom domain (`https://diskmag.mydomain.com/`):

```bash
npm run build
```

_(No `BASE_PATH` needed; defaults to `""`.)_

---

## 5. How Path Prefixing Works Internally

The application handles path resolution through three synchronized layers:

1. **SvelteKit Configuration** (`svelte.config.js`):
   ```javascript
   paths: {
   	base: process.env.BASE_PATH || '';
   }
   ```
2. **SvelteKit Runtime Paths** (`$app/paths`):
   All internal links and fetches import `base`:

   ```typescript
   import { base } from '$app/paths';

   // Navigation:
   goto(`${base}/issue/${issue.id}`);

   // Data fetching:
   fetch(`${base}/issues/index.json`);

   // Audio assets:
   const musicSrc = `${base}/${cleanPath}`;
   ```

3. **Asset Bundling**:
   SvelteKit automatically compiles relative asset references (`./_app/...` and `../_app/...`) into the generated HTML headers, ensuring that stylesheets and JavaScript bundles load without 404 errors regardless of server directory nesting.
