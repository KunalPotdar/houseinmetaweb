import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origin = 'https://www.houseinmeta.com';
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const sitemap = read('sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
assert.equal(urls.length, new Set(urls).size, 'Duplicate sitemap URL');
const products = urls.filter(u => new URL(u).pathname.startsWith('/pages/solutions/'));
assert.equal(products.length, 2, 'Expected French and English product pages');
let jsonCount = 0;
const titles = new Map();
const descriptions = new Map();
for (const url of urls) {
  const pathname = new URL(url).pathname;
  const file = pathname.endsWith('/') ? `${pathname}index.html` : pathname;
  const html = read(file.slice(1));
  for (const [label, match, seen] of [
    ['title', html.match(/<title>([\s\S]*?)<\/title>/i), titles],
    ['description', html.match(/<meta name="description" content="([^"]+)"/i), descriptions]
  ]) {
    assert.ok(match, `Missing ${label}: ${file}`);
    assert.ok(!seen.has(match[1]), `Duplicate ${label}: ${file} and ${seen.get(match[1])}`);
    seen.set(match[1], file);
  }
  const description = html.match(/<meta name="description" content="([^"]+)"/i)[1];
  assert.ok(description.length <= 165, `Description too long (${description.length}): ${file}`);
  assert.ok(/<meta property="og:image"/.test(html), `Missing og:image: ${file}`);
  assert.ok(!/<meta name="robots" content="[^"]*noindex/.test(html), `Sitemap page is noindex: ${file}`);
  assert.equal([...html.matchAll(/rel="canonical"/g)].length, 1, file);
  assert.ok(html.includes(`rel="canonical" href="${url}"`), `Canonical: ${file}`);
  assert.equal([...html.matchAll(/<h1[ >]/g)].length, 1, `H1: ${file}`);
  assert.ok(!html.includes('\uFFFD'), `Encoding: ${file}`);
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const data = JSON.parse(match[1]);
    if (data['@type'] === 'BlogPosting') for (const key of ['headline', 'image', 'datePublished', 'publisher']) assert.ok(data[key], `BlogPosting missing ${key}: ${file}`);
    jsonCount++;
  }
  for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    const target = match[1].endsWith('/') ? `${match[1]}index.html` : match[1];
    assert.ok(fs.existsSync(path.join(root, target.slice(1))), `Missing local target ${target} in ${file}`);
  }
  if (pathname.startsWith('/pages/blog/')) assert.ok(html.includes('id="related-heading"'), `Missing related articles: ${file}`);
  if (products.includes(url)) {
    const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)];
    assert.equal(alternates.length, products.length + 1, `Language annotations: ${file}`);
    for (const product of products) assert.ok(alternates.some(m => m[2] === product), `Missing reciprocal alternate ${product}`);
    const lang = html.match(/<html lang="([^"]+)"/)[1];
    assert.ok(alternates.some(m => m[1] === lang && m[2] === url));
    if (lang === 'ar') assert.ok(html.includes('dir="rtl"'));
  }
}
assert.ok(read('robots.txt').includes(`Sitemap: ${origin}/sitemap.xml`));
console.log(`SEO checks passed: ${products.length} product languages, ${urls.length} sitemap URLs, ${jsonCount} valid JSON-LD blocks, local links and reciprocal hreflang.`);
