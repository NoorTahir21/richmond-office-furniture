import { defineConfig } from 'vite';
import { readdirSync, cpSync } from 'node:fs';
import { REDIRECTS, templateFor } from './routes.js';

// Serve original-site URLs (e.g. /product/<handle>/) from the matching template shell.
function originalUrls() {
  const handler = (req, res, next) => {
    const [path, query = ''] = req.url.split('?');
    if (/\.\w+$/.test(path) || path.startsWith('/@') || path.startsWith('/node_modules/')) return next();
    const to = REDIRECTS[path] || REDIRECTS[path + '/'];
    if (to) { res.writeHead(301, { Location: to }); return res.end(); }
    if (!path.endsWith('/')) { res.writeHead(301, { Location: path + '/' + (query ? '?' + query : '') }); return res.end(); }
    const tpl = templateFor(path);
    req.url = (tpl === 'index' ? '/index.html' : `/templates/${tpl || 'not-found'}.html`) + (query ? '?' + query : '');
    next();
  };
  return {
    name: 'original-urls',
    configureServer: (s) => { s.middlewares.use(handler); },
    configurePreviewServer: (s) => { s.middlewares.use(handler); },
  };
}

const templates = Object.fromEntries(
  readdirSync('templates').filter((f) => f.endsWith('.html')).map((f) => [f.replace('.html', ''), `templates/${f}`]),
);

// data/ and assets/ are fetched at runtime by path, so copy them verbatim into the build.
const copyRuntimeFiles = () => ({
  name: 'copy-runtime-files',
  closeBundle() { for (const d of ['data', 'assets']) cpSync(d, `dist/${d}`, { recursive: true }); },
});

export default defineConfig({
  appType: 'mpa',
  plugins: [originalUrls(), copyRuntimeFiles()],
  build: { rollupOptions: { input: { index: 'index.html', ...templates } } },
  // assets/docs/tools hold thousands of generated files; watching them makes the dev server reload constantly.
  server: { port: 5173, watch: { ignored: ['**/assets/**', '**/docs/**', '**/tools/**', '**/dist/**'] } },
});
