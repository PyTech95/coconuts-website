// Writes the name, description and share picture of the app's own pages (Banta Bro and one page per
// product) as JSON for the WordPress theme:  node scripts/page-meta.mjs <mock.js> <out.json>
//
// The pages themselves are drawn in the browser, but WhatsApp, Facebook and search engines read the
// title and description from the first HTML they get — the theme prints them from this file.
// It is built from the website's own content file, so the two always agree. (Run by build-wp-theme.sh.)
import { copyFileSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('usage: node scripts/page-meta.mjs <mock.js> <out.json>'); process.exit(2); }

// The content file is an ES module inside a CommonJS package, so it is loaded from a copy named .mjs
// (a small file in the system's temporary folder).
const copy = join(mkdtempSync(join(tmpdir(), 'mc-meta-')), 'content.mjs');
copyFileSync(src, copy);
const M = await import(pathToFileURL(copy).href);

const pages = {
  banta: {
    title: 'Banta Bro — Luxury Retro Goli Soda Bar',
    description: M.BANTA.about,
    image: '/images/brand/banta-bro-share.jpg',
  },
  products: M.PRODUCTS.map((p) => ({
    slug: p.slug,
    name: p.name,
    description: p.description,
    image: M.productImage(p),
  })),
};
if (!pages.banta.description || !pages.products.length || pages.products.some((p) => !p.slug || !p.name)) {
  console.error('page-meta: the content file is missing the Banta Bro text or a product name.');
  process.exit(1);
}
// Written in one go at the very end, so a failure above never leaves half a file behind.
writeFileSync(out, `${JSON.stringify(pages, null, 2)}\n`);
console.log(`page-meta: ${1 + pages.products.length} pages → ${out}`);
