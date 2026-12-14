#!/usr/bin/env node
// ─── Cache-bust gallery uploads ────────────────────────────────────────────
// Renames every gallery photo to a fresh slot-N-<hex>.jpg and updates
// gallery_photos to match, so browsers that cached the old bytes under the
// old URL are forced to re-fetch.
//
// WHY THIS EXISTS
//   /uploads is served with Cache-Control: max-age=604800 (7 days). Re-encoding
//   a file in place under its existing name is invisible to every browser that
//   already cached the old bytes — it keeps using the heavy original for a week.
//   Any time an upload is re-encoded (resized, recompressed, stripped), the URL
//   has to change too. The upload route already does this naturally because it
//   mints a new random name per upload; in-place edits do not.
//
// Usage:
//   node bin/cachebust-uploads.js            # dry run — prints what it would do
//   node bin/cachebust-uploads.js --apply    # renames files + updates the DB
//
// Or with custom credentials:
//   DB_USER=root DB_PASSWORD=yourpass node bin/cachebust-uploads.js --apply
// ────────────────────────────────────────────────────────────────────────────

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const mysql = require('mysql2/promise');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const APPLY = process.argv.includes('--apply');

async function main() {
  const host = process.env.DB_HOST || '192.168.75.101';
  const port = parseInt(process.env.DB_PORT || '3306', 10);
  const user = process.env.DB_USER || 'erlbrew';
  const password = process.env.DB_PASSWORD || 'erlbrew_prod_2026';
  const database = process.env.DB_NAME || 'erlbrew';

  console.log(`Connecting to ${host}:${port}/${database}...`);
  const conn = await mysql.createConnection({ host, port, user, password, database });

  if (!APPLY) console.log('DRY RUN — pass --apply to rename files and update the DB.\n');

  try {
    const [rows] = await conn.execute(
      'SELECT slot, filename, file_size FROM gallery_photos ORDER BY slot ASC'
    );
    if (!rows.length) { console.log('No gallery photos to bust.'); return; }

    let renamed = 0, skipped = 0;

    for (const row of rows) {
      const oldPath = path.join(UPLOAD_DIR, row.filename);

      if (!fs.existsSync(oldPath)) {
        console.log(`[MISS] slot ${row.slot}: ${row.filename} not on disk — leaving DB row alone`);
        skipped++;
        continue;
      }

      const ext = path.extname(row.filename) || '.jpg';
      const base = `slot-${row.slot}`;
      let newFilename;
      let newPath;
      do {  // never collide with a file that already exists
        newFilename = `${base}-${crypto.randomBytes(6).toString('hex')}${ext}`;
        newPath = path.join(UPLOAD_DIR, newFilename);
      } while (fs.existsSync(newPath));

      const size = fs.statSync(oldPath).size;

      if (APPLY) {
        fs.renameSync(oldPath, newPath);
        await conn.execute(
          'UPDATE gallery_photos SET filename = ?, file_size = ? WHERE slot = ?',
          [newFilename, size, row.slot]
        );
      }

      console.log(`[OK] slot ${row.slot}: ${row.filename} -> ${newFilename} (${size} bytes)`);
      renamed++;
    }

    console.log(`\nDone. ${renamed} cache-busted, ${skipped} missing.`);
    if (!APPLY) console.log('Dry run only — nothing was changed.');
  } finally {
    await conn.end();
  }
}

main().catch(err => { console.error('[FAIL]', err.message); process.exit(1); });
