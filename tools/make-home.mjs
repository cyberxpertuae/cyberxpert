/* Build index.html (Arabic homepage, served at /) from en.html (English, served at /en).
 *
 * EDIT en.html ONLY, then run:  node tools/make-home.mjs
 * index.html is generated: head, page text and FAQ schema are written in Arabic
 * in the HTML itself, so Google reads Arabic without running JavaScript.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let out = fs.readFileSync(path.join(ROOT, 'en.html'), 'utf8');
const fail = m => { console.error('make-home: ' + m); process.exit(1); };

const dict = out.match(/const I18N_AR = (\{[\s\S]*?\n\});/);
if (!dict) fail('I18N_AR not found');
const AR = vm.runInNewContext('(' + dict[1] + ')');

const TITLE = 'سايبر إكسبرت | شركة ذكاء اصطناعي وتطبيقات في أبوظبي';
const DESC = 'سايبر إكسبرت (CyberXpert) شركة مرخّصة في أبوظبي لتطوير حلول الذكاء الاصطناعي: منظومات متطورة ترد على عملائك في واتساب وإنستغرام، وتطبيقات الجوال، والمواقع والمتاجر، وأتمتة الأعمال، ومخططات لوحات التحكم. نخدم جميع إمارات الدولة.';
const OG_TITLE = 'سايبر إكسبرت — منظومات متطورة وتطبيقات جوال ومواقع في الإمارات';
const ORG = {
  '@context': 'https://schema.org', '@type': 'Organization', '@id': 'https://www.cyberxpert.ae/#org',
  name: 'سايبر إكسبرت', alternateName: ['Cyber Xpert', 'CyberXpert', 'سايبر اكسبرت'],
  legalName: 'سايبر اكسبرت خدمات تطوير الذكاء الاصطناعي - ذ.م.م - ش.ش.و',
  url: 'https://www.cyberxpert.ae/', logo: 'https://www.cyberxpert.ae/assets/logo.png',
  telephone: '+971541323331', email: 'info@cyberxpert.ae',
  address: { '@type': 'PostalAddress', addressLocality: 'أبوظبي', addressCountry: 'AE' }, areaServed: 'AE',
};

function once(re, value, name) {
  const n = (out.match(new RegExp(re.source, re.flags + 'g')) || []).length;
  if (n !== 1) fail(`expected one ${name}, found ${n}`);
  out = out.replace(re, () => value);
}
once(/<html lang="en" dir="ltr">/, '<html lang="ar" dir="rtl">', 'html tag');
once(/<title>[^<]*<\/title>/, `<title>${TITLE}</title>`, 'title');
once(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${DESC}">`, 'description');
once(/<link rel="canonical"[^>]*>/, '<link rel="canonical" id="canonicalLink" href="https://www.cyberxpert.ae/">', 'canonical');
once(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${OG_TITLE}">`, 'og:title');
once(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${DESC}">`, 'og:description');
once(/<meta property="og:locale" content="en_AE">/, '<meta property="og:locale" content="ar_AE">', 'og:locale');
once(/<meta property="og:locale:alternate" content="ar_AE">/, '<meta property="og:locale:alternate" content="en_AE">', 'og:locale:alternate');
once(/<meta property="og:url"[^>]*>/, '<meta property="og:url" id="ogUrl" content="https://www.cyberxpert.ae/">', 'og:url');

// FAQ schema in the language of the page
const plain = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
out = out.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (all, a, json, z) => {
  const d = JSON.parse(json);
  if (d['@type'] !== 'FAQPage') return all;
  d.inLanguage = 'ar';
  d.mainEntity.forEach((q, i) => {
    const Q = AR[`faq.q${i + 1}`], A = AR[`faq.a${i + 1}`];
    if (!Q || !A) fail(`no Arabic for FAQ ${i + 1}`);
    q.name = plain(Q); q.acceptedAnswer.text = plain(A);
  });
  return a + JSON.stringify(d) + z;
});
once(/<\/head>/, `<script type="application/ld+json">${JSON.stringify(ORG)}</script>\n</head>`, '</head>');

// page text: put the Arabic inside every data-i18n element
const bodyAt = out.indexOf('<body');
const dictAt = out.lastIndexOf('<script', out.indexOf('const I18N_AR = '));
let body = out.slice(bodyAt, dictAt);
const missing = new Set();
const openRe = /<([a-z][a-z0-9]*)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>/g;
let m, count = 0;
while ((m = openRe.exec(body))) {
  const [tag, name, key] = m;
  if (AR[key] === undefined) { missing.add(key); continue; }
  const start = m.index + tag.length;
  const tagRe = new RegExp(`<(/?)${name}\\b[^>]*>`, 'g');
  tagRe.lastIndex = start;
  let depth = 1, t;
  while (depth && (t = tagRe.exec(body))) depth += t[1] ? -1 : 1;
  if (depth) fail(`no closing </${name}> for ${key}`);
  body = body.slice(0, start) + AR[key] + body.slice(t.index);
  openRe.lastIndex = start + AR[key].length;
  count++;
}
body = body.replace(/<[^>]*\bdata-i18n-ph="([^"]+)"[^>]*>/g, (tag, key) =>
  AR[key] ? tag.replace(/placeholder="[^"]*"/, () => `placeholder="${AR[key].replace(/"/g, '&quot;')}"`) : tag);

// language switch: on the Arabic page it leads to /en
const swap = (a, b) => { if (body.split(a).length !== 2) fail('language switch changed: ' + a); body = body.replace(a, () => b); };
swap('id="langToggleDesktop" href="/" hreflang="ar">العربية<', 'id="langToggleDesktop" href="/en" hreflang="en">English<');
swap('id="langToggleMobile" href="/" hreflang="ar" aria-label="التبديل إلى العربية">AR<', 'id="langToggleMobile" href="/en" hreflang="en" aria-label="Switch to English">EN<');

out = out.slice(0, bodyAt) + body + out.slice(dictAt);
out = out.replace('<!DOCTYPE html>\n', '<!DOCTYPE html>\n<!-- GENERATED FILE: edit en.html, then run: node tools/make-home.mjs -->\n');

fs.writeFileSync(path.join(ROOT, 'index.html'), out);
console.log(`wrote index.html (${count} Arabic texts)`);
if (missing.size) console.log('no Arabic for: ' + [...missing].join(', '));
