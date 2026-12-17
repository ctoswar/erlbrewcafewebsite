import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig } from 'vite';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const sourceRoot = resolve(projectRoot, 'src');

export default defineConfig(({ mode }) => ({
  root: sourceRoot,
  publicDir: false,
  // Use the automatic JSX runtime even if tsconfig.json is absent from a build
  // context (e.g. older Docker layers); prevents unimported React.createElement.
  esbuild: { jsx: 'automatic' },
  plugins: [
    ...(mode === 'analyze'
      ? [visualizer({
        filename: resolve(projectRoot, 'bundle-stats.html'),
        gzipSize: true,
        brotliSize: true,
        open: false,
      })]
      : []),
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
