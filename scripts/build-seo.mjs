import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Static HTML keeps the translated product content available without JavaScript.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origin = 'https://www.houseinmeta.com';
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const write = (p, value) => { fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true }); fs.writeFileSync(path.join(root, p), value); };
const esc = s => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const locales = [
  { lang: 'fr', name: 'Français', file: 'pages/solutions/maquette-3d.html', title: 'Transformer un plan 2D en appartement 3D et visite VEFA', description: 'Transformez un plan d’appartement 2D en 3D. Visualisez l’agencement, la lumière, le mobilier et les finitions avant un achat VEFA ou une livraison sur plan.', question: 'Comment transformer un plan 2D en appartement 3D ?', answer: 'HouseInMeta transforme un plan d’appartement approuvé en expérience 3D interactive. Explorez l’agencement, les circulations, le mobilier et les finitions avant la construction, puis vérifiez les surfaces et spécifications sur les documents officiels VEFA.', demo: 'Explorer la démonstration', contact: 'Parlons de votre projet', home: 'Accueil', sections: [ ['Explorer le programme et son environnement', 'La vue aérienne permet de comprendre l’implantation des bâtiments, les espaces paysagers et les accès. Le parcours piéton présente les façades et les cheminements à hauteur humaine.'], ['Passer du plan au logement', 'Transformez un plan PDF ou une image approuvée en représentation 3D pour explorer les pièces, les circulations et les vues intérieures avant la livraison.'], ['Préparer un achat ou aménagement VEFA', 'Une visite virtuelle aide à discuter du mobilier, des teintes et des finitions. Les surfaces, détails techniques et la lumière doivent être vérifiés sur les documents officiels.'] ] },
  { lang: 'en', name: 'English', file: 'pages/solutions/3d-model.html', title: '2D to 3D condo and apartment walkthrough visualiser', description: 'Convert a builder or blueprint floor plan into a pre-construction condo or off-plan apartment walkthrough. Explore layouts, sunlight, furniture and finishes in 3D.', question: 'How do you create a 3D apartment walkthrough from a floor plan?', answer: 'HouseInMeta turns approved 2D apartment, condo or flat floor plans into browser-based 3D experiences. Buyers can review room layouts, circulation, furniture placement, finishes and illustrative sunlight before construction or renovation.', demo: 'Explore the live demo', contact: 'Discuss your project', home: 'Home', sections: [ ['Convert a floor plan into 3D', 'Upload or provide an approved apartment plan to create an interactive spatial representation, including 2 BHK or 3 BHK layouts for suitable projects.'], ['Explore before construction', 'Move through a virtual apartment, compare layouts and review room proportions. Sunlight views are illustrative and should be checked against official plans and local conditions.'], ['Plan furniture and finishes', 'Preview furniture layout options and interior finishes before renovation or purchase. Confirm dimensions, building specifications and Vastu requirements separately where relevant.'] ] },
];
const url = l => `${origin}/${l.file}`;
const alternates = locales.map(l => `<link rel="alternate" hreflang="${l.lang}" href="${url(l)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${url(locales[1])}">`;
const languageNav = current => `<nav class="product-languages" aria-label="${current.lang === 'fr' ? 'Langues' : current.lang === 'en' ? 'Languages' : esc(current.name)}">${locales.map(l => `<a href="/${l.file}" lang="${l.lang}" hreflang="${l.lang}"${l === current ? ' aria-current="page"' : ''}>${l.name}</a>`).join('\n')}</nav>`;
const structured = l => JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${url(l)}#webpage`, url: url(l), name: l.title, description: l.description, inLanguage: l.lang, mainEntity: { '@type': 'Service', name: l.title, description: l.description, serviceType: 'Interactive 3D real estate visualization', provider: { '@type': 'Organization', name: 'HouseInMeta', url: origin } } });
const head = l => `<link rel="canonical" href="${url(l)}">\n${alternates}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(l.title)} | HouseInMeta">
<meta property="og:description" content="${esc(l.description)}">
<meta property="og:url" content="${url(l)}">
<meta property="og:image" content="${origin}/assets/images/projects/parc-de-lac-overview.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${structured(l)}</script>`;

for (const l of locales) {
  if (['fr', 'en'].includes(l.lang)) {
    let html = read(l.file);
    html = html.replace(/<title>.*?<\/title>/, `<title>${esc(l.title)} | HouseInMeta</title>`).replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(l.description)}">`);
    // Replace generated regions so rebuilding never duplicates metadata or content.
    html = html.replace(/\n<!-- product-seo:start -->[\s\S]*?<!-- product-seo:end -->/g, '');
    html = html.replace('</head>', `\n<!-- product-seo:start -->\n${head(l)}\n<!-- product-seo:end -->\n</head>`);
    html = html.replace(/<h1>[\s\S]*?<\/h1>/, `<h1>${esc(l.title)}</h1>`);
    html = html.replace('</main>', `\n<!-- product-seo:start -->\n<section class="shell model-journey"><h2>${esc(l.question)}</h2><p class="lead">${esc(l.answer)}</p>${languageNav(l)}</section>\n<!-- product-seo:end -->\n</main>`);
    write(l.file, html);
  } else {
    write(l.file, `<!doctype html>
<html lang="${l.lang}"${l.lang === 'ar' ? ' dir="rtl"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(l.title)} | HouseInMeta</title>
<meta name="description" content="${esc(l.description)}">
${head(l)}
<link rel="stylesheet" href="/assets/css/premium.css">
<link rel="stylesheet" href="/assets/css/product-languages.css">
<link rel="icon" href="/assets/images/favicon.ico">
</head>
<body>
<header class="site-header"><div class="shell header-inner"><a class="wordmark" href="/en/"><img src="/assets/images/HouseInMeta-newlogo.png" alt="HouseInMeta" width="2172" height="724"></a><a class="text-link" href="#contact">${esc(l.contact)} ↗</a></div></header>
<main id="main">
<section class="shell model-intro"><p class="eyebrow">HouseInMeta</p><h1>${esc(l.title)}</h1><p class="lead">${esc(l.description)}</p><div class="button-row"><a class="button" href="/clients/ParcDeLac/parc.html">${esc(l.demo)} ↗</a><a class="text-link" href="#contact">${esc(l.contact)} →</a></div></section>
<section class="shell model-journey"><h2>${esc(l.question)}</h2><p class="lead">${esc(l.answer)}</p>
<figure class="journey-figure"><img src="/assets/images/projects/parc-de-lac-overview.png" alt="${esc(l.title)} — Parc de Lac" width="1074" height="805" decoding="async" fetchpriority="high"></figure>
${l.sections.map(([title, copy]) => `<article class="product-detail"><h2>${esc(title)}</h2><p>${esc(copy)}</p></article>`).join('\n')}
</section>
<section id="contact" class="shell closing-cta"><h2>${esc(l.contact)}</h2><a class="button button-light" href="mailto:houseinmeta@gmail.com">houseinmeta@gmail.com ↗</a></section>
</main>
<footer class="shell site-footer"><span>© 2026 HouseInMeta</span>${languageNav(l)}<a href="/privacy-policy.html">Privacy policy</a></footer>
</body>
</html>
`);
  }
}

// Homepages retain their existing design and link to the translated product family.
for (const [file, lang, homepage, other] of [['index.html', 'en', '/', '/fr/'], ['en/index.html', 'en', '/', '/fr/'], ['fr/index.html', 'fr', '/fr/', '/']]) {
  let html = read(file);
  const product = locales.find(l => l.lang === lang);
  const l = lang === 'en' ? { ...product, title: '3D floor plans and walkthroughs for home buyers & renovators', description: 'Visualize future homes and renovations in 3D. Explore floor plans, layouts, sunlight and finishes before you buy, build or renovate with HouseInMeta.' } : { ...product, title: 'Maquette orbitale 3D et visites immobilières interactives', description: 'Maquettes orbitales 3D, catalogues de maisons et visites immersives pour présenter vos programmes immobiliers neufs et aider les acheteurs à se projeter.' };
  html = html.replace(/<title>.*?<\/title>/, `<title>${esc(l.title)} | HouseInMeta</title>`);
  html = html.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(l.description)}">`);
  for (const prop of ['og:description']) html = html.replace(new RegExp(`<meta property="${prop}"[^>]*>`), `<meta property="${prop}" content="${esc(l.description)}">`);
  html = html.replace(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(l.description)}">`);
  // Describe the actual platform; avoid agency claims and FAQs absent from the page.
  html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  const graph = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': `${origin}/#organization`, name: 'HouseInMeta', url: `${origin}/`, logo: `${origin}/assets/images/HouseInMeta-newlogo.png`, email: 'houseinmeta@gmail.com' },
    { '@type': 'WebSite', '@id': `${origin}/#website`, name: 'HouseInMeta', url: `${origin}/`, inLanguage: ['en', 'fr'], publisher: { '@id': `${origin}/#organization` } },
    { '@type': 'WebPage', '@id': `${origin}${homepage}#webpage`, url: `${origin}${homepage}`, name: l.title, description: l.description, inLanguage: lang, isPartOf: { '@id': `${origin}/#website` }, about: { '@type': 'Service', name: l.title, provider: { '@id': `${origin}/#organization` } } }
  ] };
  html = html.replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(l.title)} | HouseInMeta">`);
  html = html.replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(l.title)} | HouseInMeta">`);
  html = html.replace(/<meta property="og:locale"[^>]*>/, `<meta property="og:locale" content="${lang === 'fr' ? 'fr_FR' : 'en_GB'}">`).replace(/<meta property="og:locale:alternate"[^>]*>/, `<meta property="og:locale:alternate" content="${lang === 'fr' ? 'en_GB' : 'fr_FR'}">`);
  html = html.replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${origin}${homepage}">`);
  html = html.replace(/\n<!-- home-seo:start -->[\s\S]*?<!-- home-seo:end -->/g, '');
  html = html.replace('</head>', `\n<!-- home-seo:start -->\n<link rel="canonical" href="${origin}${homepage}">\n<link rel="alternate" hreflang="${lang}" href="${origin}${homepage}">\n<link rel="alternate" hreflang="${lang === 'fr' ? 'en' : 'fr'}" href="${origin}${other}">\n<link rel="alternate" hreflang="x-default" href="${origin}/">\n<script type="application/ld+json">${JSON.stringify(graph)}</script>\n<!-- home-seo:end -->\n</head>`);
  html = html.replace('<div>\n<a href="/contact.html">', `<!-- home-seo:start -->\n${languageNav(l).replace(' aria-current="page"', '')}\n<!-- home-seo:end -->\n<div>\n<a href="/contact.html">`);
  write(file, html);
}

// Share the language selector styling with the existing product and home pages.
for (const file of ['index.html', 'en/index.html', 'fr/index.html', ...locales.slice(0, 2).map(l => l.file)]) {
  let html = read(file);
  if (!html.includes('href="/assets/css/product-languages.css"')) html = html.replace('</head>', '<link rel="stylesheet" href="/assets/css/product-languages.css">\n</head>');
  write(file, html);
}

// Blog articles: related-article links (internal linking), breadcrumbs and complete BlogPosting data.
const text = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&rsquo;/g, '’').replace(/\s+/g, ' ').trim();
const tagsOf = s => new Set(text(s).replace(/&middot;/g, '·').toUpperCase().split(/[·.?]/).map(t => t.trim()).filter(Boolean));
const posts = fs.readdirSync(path.join(root, 'pages/blog')).filter(file => file.endsWith('.html')).map(file => {
  const p = `pages/blog/${file}`;
  const html = read(p);
  const pick = re => html.match(re)?.[1];
  return {
    file: p, url: `${origin}/${p}`, html,
    title: text(pick(/<h1[^>]*>([\s\S]*?)<\/h1>/)),
    headline: text(pick(/<title>([\s\S]*?)<\/title>/).replace(/\s*\|\s*HouseInMeta\s*$/, '')),
    description: pick(/<meta name="description" content="([^"]+)"/),
    image: pick(/<meta property="og:image" content="([^"]+)"/),
    date: pick(/<time datetime="([^"]+)"/) || pick(/"datePublished":"([^"]+)"/),
    tags: tagsOf(pick(/<p class="eyebrow">([\s\S]*?)<\/p>/) || '')
  };
}).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
const publisher = { '@type': 'Organization', '@id': `${origin}/#organization`, name: 'HouseInMeta', url: `${origin}/`, logo: { '@type': 'ImageObject', url: `${origin}/assets/images/HouseInMeta-newlogo.png` } };
for (const post of posts) {
  let html = post.html.replace(/\n?<!-- blog-seo:start -->[\s\S]*?<!-- blog-seo:end -->/g, '');
  // Most-shared topic tags first, newest article as the tie-breaker.
  const related = posts.filter(p => p !== post)
    .map(p => ({ p, score: [...p.tags].filter(t => post.tags.has(t)).length }))
    .sort((a, b) => b.score - a.score || (b.p.date || '').localeCompare(a.p.date || '')).slice(0, 3).map(r => r.p);
  const aside = `<aside class="article-summary" aria-labelledby="related-heading"><h2 id="related-heading">Related articles</h2><ul>${related.map(r => `<li><a href="/${r.file}">${esc(r.title)}</a></li>`).join('')}</ul><p><a href="/journal/">Browse all articles in the HouseInMeta Journal &rarr;</a></p></aside>`;
  html = html.replace('</article>', `\n<!-- blog-seo:start -->\n${aside}\n<!-- blog-seo:end -->\n</article>`);
  // Complete the existing BlogPosting rather than replacing hand-written fields.
  html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (whole, json) => {
    const data = JSON.parse(json);
    if (data['@type'] !== 'BlogPosting') return whole;
    if (post.image && !data.image) data.image = post.image;
    if (post.date && !data.datePublished) data.datePublished = post.date;
    if (data.datePublished && !data.dateModified) data.dateModified = data.datePublished;
    data.author = { '@type': 'Organization', name: 'HouseInMeta', url: `${origin}/` };
    data.publisher = publisher;
    data.mainEntityOfPage = { '@type': 'WebPage', '@id': post.url };
    return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
  });
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', `${origin}/`], ['Journal', `${origin}/journal/`], [post.headline, post.url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) };
  html = html.replace('</head>', `\n<!-- blog-seo:start -->\n<script type="application/ld+json">${JSON.stringify(crumbs)}</script>\n<!-- blog-seo:end -->\n</head>`);
  write(post.file, html);
}

// Journal index: list every article for search engines.
{
  let html = read('journal/index.html').replace(/\n?<!-- journal-seo:start -->[\s\S]*?<!-- journal-seo:end -->/g, '');
  const blog = { '@context': 'https://schema.org', '@type': 'Blog', '@id': `${origin}/journal/#blog`, name: 'HouseInMeta Journal', url: `${origin}/journal/`, inLanguage: 'en', publisher, blogPost: posts.map(p => ({ '@type': 'BlogPosting', headline: p.headline, url: p.url, datePublished: p.date, image: p.image })) };
  html = html.replace('</head>', `\n<!-- journal-seo:start -->\n<script type="application/ld+json">${JSON.stringify(blog)}</script>\n<!-- journal-seo:end -->\n</head>`);
  write('journal/index.html', html);
}

const blogPages = posts.map(p => `/${p.file}`);
const lastmod = new Map(posts.map(p => [`/${p.file}`, p.html.match(/"dateModified":"([^"]+)"/)?.[1] || p.date]));
lastmod.set('/journal/', posts[0]?.date);
const pages = ['/', '/fr/', ...locales.map(l => `/${l.file}`), '/contact.html', '/journal/', ...blogPages];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${origin}${p}</loc>${lastmod.get(p) ? `<lastmod>${lastmod.get(p)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
console.log(`Built ${locales.length} localized product pages and sitemap (${pages.length} URLs).`);
