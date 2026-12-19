import { cp, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDirectory = process.env.UPLOADS_SOURCE_DIR || path.join(projectRoot, 'server', 'uploads');
const outputDirectory = process.env.UPLOADS_OUTPUT_DIR || path.join(projectRoot, 'dist', 'uploads');
const publicDirectory = path.join(projectRoot, 'server', 'public');
const supportedExtensions = new Set(['.jpg', '.jpeg', '.png']);
const widths = [480, 960, 1440];

await mkdir(outputDirectory, { recursive: true });

if (process.env.IMAGE_OPTIMIZER_ONLY !== '1') {
  for (const name of ['robots.txt', 'sitemap.xml', 'llms.txt', 'googlef2a0a8b0f70348bc.html', 'BingSiteAuth.xml']) {
    await cp(path.join(publicDirectory, name), path.join(projectRoot, 'dist', name));
  }
  await cp(path.join(publicDirectory, 'og'), path.join(projectRoot, 'dist', 'og'), { recursive: true });
}

for (const name of await readdir(sourceDirectory)) {
  const extension = path.extname(name).toLowerCase();
  if (!supportedExtensions.has(extension)) continue;

  const source = path.join(sourceDirectory, name);

  const image = sharp(source, { failOn: 'none' });
  const metadata = await image.metadata();
  if (!metadata.width || !metadata.height) continue;

  for (const width of widths) {
    if (width >= metadata.width) continue;
    const resized = image.clone().resize({ width, withoutEnlargement: true });
    await Promise.all([
      resized.clone().webp({ quality: 78, effort: 4 }).toFile(
        path.join(outputDirectory, `${path.basename(name, extension)}-${width}.webp`),
      ),
      resized.clone().avif({ quality: 48, effort: 4 }).toFile(
        path.join(outputDirectory, `${path.basename(name, extension)}-${width}.avif`),
      ),
    ]);
  }

  await image.clone().webp({ quality: 78, effort: 4 }).toFile(
    path.join(outputDirectory, `${path.basename(name, extension)}.webp`),
  );
  await image.clone().avif({ quality: 48, effort: 4 }).toFile(
    path.join(outputDirectory, `${path.basename(name, extension)}.avif`),
  );
}
