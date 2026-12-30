// Removes internal cover-render pages and cover source crops from the production export.
// Set KEEP_COVERS=1 to keep them (needed only while running scripts/capture-covers.mjs).
import fs from 'node:fs';
import path from 'node:path';

if (process.env.KEEP_COVERS !== '1') {
  for (const p of ['out/cover', 'out/images/covers/src']) fs.rmSync(p, { recursive: true, force: true });
  for (const f of fs.existsSync('out') ? fs.readdirSync('out') : []) {
    if (/^cover(\.html|\.txt)?$/.test(f)) fs.rmSync(`out/${f}`, { recursive: true, force: true });
  }
  console.log('postbuild: removed internal cover pages from ./out');
}

// The Hindi pages (/hi/…) are a second build, from a translated copy of the source. SKIP_HINDI=1 leaves them out of a quick test build.
if (process.env.SKIP_HINDI !== '1') await import('./build-hindi.mjs');
