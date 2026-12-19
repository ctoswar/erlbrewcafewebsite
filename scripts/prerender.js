import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LazyMotion, MotionConfig, domMax } from 'motion/react';
import { createServer } from 'vite';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(projectRoot, 'dist');

const pages = [
  { file: 'pages/menu.html', module: '/redesign/MenuPage.tsx', exportName: 'MenuPage' },
  { file: 'pages/events.html', module: '/redesign/EventsPage.tsx', exportName: 'EventsPage' },
  { file: 'pages/contact.html', module: '/redesign/VisitPage.tsx', exportName: 'VisitPage' },
];

const vite = await createServer({
  configFile: path.join(projectRoot, 'vite.config.js'),
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

try {
  for (const { file, module, exportName } of pages) {
    const pageModule = await vite.ssrLoadModule(module);
    const Page = pageModule[exportName];
    if (!Page) throw new Error(`Missing export ${exportName} in ${module}`);

    const markup = renderToStaticMarkup(
      createElement(
        LazyMotion,
        { features: domMax, strict: true },
        createElement(MotionConfig, { reducedMotion: 'user' }, createElement(Page)),
      ),
    );

    const htmlPath = path.join(distDir, file);
    let html = await readFile(htmlPath, 'utf8');
    const rootPattern = /<div id="page-root">\s*<\/div>/;
    if (!rootPattern.test(html)) {
      throw new Error(`Could not find empty #page-root in ${file}`);
    }
    html = html.replace(rootPattern, `<div id="page-root">${markup}</div>`);
    await mkdir(path.dirname(htmlPath), { recursive: true });
    await writeFile(htmlPath, html, 'utf8');
    console.log(`Prerendered ${file} (${markup.length} bytes)`);
  }
} finally {
  await vite.close();
}
