import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig } from 'vite';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const sourceRoot = resolve(projectRoot, 'src');

export default defineConfig(({ mode }) => ({
  root: sourceRoot,
  publicDir: false,
  plugins: [
    ...(mode === 'analyze'
      ? [visualizer({
        filename: resolve(projectRoot, 'bundle-stats.html'),
        gzipSize: true,
        brotliSize: true,
        open: false,
      })]
      : []),
    {
      name: 'async-home-css',
      transformIndexHtml: {
        order: 'post',
        handler(html, context) {
          if (!context.path.endsWith('/index.html')) return html;
          const asyncHtml = html.replace(
            /<link rel="stylesheet" crossorigin href="([^"]+)">/g,
            '<link rel="stylesheet" crossorigin href="$1" media="print" onload="this.media=\'all\'">',
          );
          const stylesheets = [...asyncHtml.matchAll(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)]
            .map((match) => `<link rel="stylesheet" href="${match[1]}">`)
            .join('');
          return asyncHtml.replace('<noscript></noscript>', `<noscript>${stylesheets}</noscript>`);
        },
      },
    },
  ],
  build: {
    outDir: resolve(projectRoot, 'dist'),
    emptyOutDir: true,
    target: 'es2020',
    minify: 'esbuild',
    cssCodeSplit: true,
    modulePreload: { polyfill: true },
    rollupOptions: {
      input: [
        resolve(sourceRoot, 'index.html'),
        resolve(sourceRoot, 'pages/menu.html'),
        resolve(sourceRoot, 'pages/events.html'),
        resolve(sourceRoot, 'pages/contact.html'),
        resolve(sourceRoot, 'pages/privacy.html'),
        resolve(sourceRoot, 'pages/cookies.html'),
        resolve(sourceRoot, 'pages/terms.html'),
        resolve(sourceRoot, 'pages/admin-login.html'),
      ],
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
}));
