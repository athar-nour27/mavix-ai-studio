# Deployment notes

The build output in `dist/` is static: `index.html`, `favicon.svg`, and
`assets/*.js|*.css`. Routing is hash-based, so hosts do not need SPA rewrites.

## GitHub Pages

```bash
npm run build
git add dist -f   # only if you publish from a branch folder other than /root
```

Recommended: publish the repository root and let Pages serve the built files
from the branch root, or use an `actions/deploy-pages` workflow.

## Cloudflare Pages

- Framework preset: none / Vite
- Build command: `npm run build`
- Output directory: `dist`
- Node version: 18 or 20

## Vercel

- Framework: Vite
- Build command: `npm run build`
- Output: `dist`

All three are free at this size. No environment variables are required.
