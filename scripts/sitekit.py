"""Shared pieces for the generated pages (articles/ and tools/): header, footer, sitemap."""
import html, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://rooklife.com'
UPDATED = '2026-12-13'
UPDATED_LABEL = 'December 2026'
STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/></svg>'

# Main menu for pages one folder deep (articles/, tools/). Keep in sync with the hand-written pages.
NAV = [('How it works', '../index.html#how'), ('Coverage', '../index.html#coverage'), ('Tools', '../tools/'),
       ('Articles', '../articles/'), ('FAQ', '../index.html#faq'), ('Policy review', '../policy-review.html')]


def nav_links(active):
    return '\n'.join(f'      <a href="{href}"' + (' aria-current="page"' if label == active else '') + f'>{label}</a>' for label, href in NAV)


FOOTNAV = ('<p class="ft-h">Explore</p><a href="../index.html#how">How it works</a><a href="../index.html#why">Why Rook</a><a href="../index.html#coverage">Coverage options</a>'
           '<a href="../tools/">Free tools</a><a href="../articles/">Articles</a><a href="../index.html#faq">FAQ</a><a href="../policy-review.html">Free policy review</a>')


def head(title, desc, canonical, image, og_type, extra_ld, active='', css=()):
    ld = ''.join(f'\n<script type="application/ld+json">\n{json.dumps(x, ensure_ascii=False)}\n</script>' for x in extra_ld)
    e = html.escape
    extra_css = ''.join(f'\n<link rel="stylesheet" href="../css/{c}">' for c in css)
    nav = nav_links(active)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{e(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{canonical}">
<link rel="icon" href="../favicon.ico" sizes="any">
<link rel="icon" href="../favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
<link rel="manifest" href="../site.webmanifest">
<meta name="theme-color" content="#14263F">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="Rook Life">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{image}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&amp;display=swap">
<link rel="stylesheet" href="../css/home.css">
<link rel="stylesheet" href="../css/inner.css">
{extra_css}{ld}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>

<header class="top" id="top">
  <div class="w">
    <a href="../index.html" class="brand" aria-label="Rook Life home"><img src="../images/brand/rook-life-horizontal-primary.svg" width="148" height="34" alt="Rook Life"></a>
    <nav aria-label="Main">
{nav}
    </nav>
    <div class="r">
      <a class="pill p-line" href="tel:+19542056233">(954) 205-6233</a>
      <a class="pill p-rook" href="../start.html" data-ask-rook>{STAR}Ask Rook</a>
    </div>
  </div>
</header>

<main id="main">
'''


FOOT_TMPL = f'''</main>

<footer>
  <div class="w">
    <div class="ft-top">
      <div><img src="../images/brand/rook-life-horizontal-primary.svg" width="140" height="32" alt="Rook Life"><p>Life insurance, figured out in minutes. 50+ years in business.</p></div>
      <nav class="ft-col" aria-label="Footer">{FOOTNAV}</nav>
      <div class="ft-col"><p class="ft-h">Contact</p><a href="tel:+19542056233">(954) 205-6233</a><a href="mailto:policies@rooklife.com" style="overflow-wrap:anywhere">policies@rooklife.com</a><span>Mon–Fri 9–5 EST</span><span>2211 E Sample Rd, Suite 205<br>Lighthouse Point, FL 33064</span></div>
    </div>
    <div class="ft-legal">
      <p>Rook Life is a trade name of [AGENCY LEGAL NAME], a licensed insurance agency headquartered in Florida, License #[AGENCY LICENSE #]. Insurance products are offered through licensed agents. <a href="https://licenseesearch.fldfs.com/" target="_blank" rel="noopener">Verify a Florida insurance license</a>.</p>
      <p>We are an insurance agency, not an insurance company. All coverage is subject to underwriting and approval by the issuing insurance carrier. Agents may receive compensation from insurance carriers for policies sold. Articles are for general education only and are not financial, legal or tax advice.</p>
      <div class="ft-bottom"><span>© 2026 [AGENCY LEGAL NAME]. All rights reserved.</span><span><a href="../privacy.html">Privacy Policy</a> · <a href="../terms.html">Terms &amp; Conditions</a></span></div>
    </div>
  </div>
</footer>

<div class="sticky"><a class="s1" href="tel:+19542056233">Call now</a><a class="s2 s-rook" href="../start.html" data-ask-rook>{STAR}Ask Rook</a></div>

<script src="../js/site.js"></script>
<script src="../js/quote-flow.js"></script>
</body>
</html>
'''


FOOT = FOOT_TMPL.replace('{FOOTNAV}', FOOTNAV)


def publisher():
    return {'@type': 'Organization', 'name': 'Rook Life', 'url': SITE + '/', 'logo': {'@type': 'ImageObject', 'url': SITE + '/icon-512.png'}}


def write(path, text):
    with open(os.path.join(ROOT, path), 'w', encoding='utf-8') as f:
        f.write(text)


def write_sitemap(paths):
    urls = '\n'.join(f'  <url><loc>{SITE}{p}</loc><lastmod>{UPDATED}</lastmod></url>' for p in paths)
    write('sitemap.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}\n</urlset>\n')
