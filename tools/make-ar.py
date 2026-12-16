"""Build ar.html (served at /ar) from index.html with an Arabic <head>.

Run after ANY edit to index.html:  python3 tools/make-ar.py
The page body is the same; only the head is Arabic so Google sees the Arabic
title, description, language and canonical without running JavaScript.
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / "index.html").read_text(encoding="utf-8")

TITLE = "سايبر إكسبرت | شركة ذكاء اصطناعي وتطبيقات في أبوظبي"
DESC = ("سايبر إكسبرت (CyberXpert) شركة مرخّصة في أبوظبي لتطوير حلول الذكاء الاصطناعي: "
        "منظومات متطورة ترد على عملائك في واتساب وإنستغرام، وتطبيقات الجوال، والمواقع والمتاجر، "
        "وأتمتة الأعمال، ومخططات لوحات التحكم. نخدم جميع إمارات الدولة.")
OG_TITLE = "سايبر إكسبرت — منظومات متطورة وتطبيقات جوال ومواقع في الإمارات"

ORG = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://www.cyberxpert.ae/#org",
    "name": "سايبر إكسبرت",
    "alternateName": ["Cyber Xpert", "CyberXpert", "سايبر اكسبرت"],
    "legalName": "سايبر اكسبرت خدمات تطوير الذكاء الاصطناعي - ذ.م.م - ش.ش.و",
    "url": "https://www.cyberxpert.ae/ar",
    "logo": "https://www.cyberxpert.ae/assets/logo.png",
    "telephone": "+971541323331",
    "email": "info@cyberxpert.ae",
    "address": {"@type": "PostalAddress", "addressLocality": "أبوظبي", "addressCountry": "AE"},
    "areaServed": "AE",
}

REPL = [
    ('<html lang="en" dir="ltr">', '<html lang="ar" dir="rtl">'),
    ('<title>Cyber Xpert — Advanced AI Systems &amp; App Development, Abu Dhabi | سايبر إكسبرت</title>',
     f"<title>{TITLE}</title>"),
    ('<meta name="description" content="Cyber Xpert is an Abu Dhabi AI development company building advanced AI systems for WhatsApp and Instagram, machine-learning solutions, mobile apps and websites for businesses across the UAE and the GCC.">',
     f'<meta name="description" content="{DESC}">'),
    ('<link rel="canonical" id="canonicalLink" href="https://www.cyberxpert.ae/">',
     '<link rel="canonical" id="canonicalLink" href="https://www.cyberxpert.ae/ar">'),
    ('<meta property="og:title" content="Cyber Xpert — Advanced AI Systems, AI Development &amp; Mobile Apps in the UAE">',
     f'<meta property="og:title" content="{OG_TITLE}">'),
    ('<meta property="og:locale" content="en_AE">', '<meta property="og:locale" content="ar_AE">'),
    ('<meta property="og:locale:alternate" content="ar_AE">', '<meta property="og:locale:alternate" content="en_AE">'),
    ('<meta property="og:url" id="ogUrl" content="https://www.cyberxpert.ae/">',
     '<meta property="og:url" id="ogUrl" content="https://www.cyberxpert.ae/ar">'),
]

out = src
for old, new in REPL:
    if out.count(old) != 1:
        raise SystemExit(f"make-ar: expected exactly one match for: {old[:70]}...")
    out = out.replace(old, new)

org = f'<script type="application/ld+json">{json.dumps(ORG, ensure_ascii=False)}</script>\n</head>'
if out.count("</head>") != 1:
    raise SystemExit("make-ar: </head> not found once")
out = out.replace("</head>", org, 1)

(ROOT / "ar.html").write_text(out, encoding="utf-8")
print("wrote ar.html")
