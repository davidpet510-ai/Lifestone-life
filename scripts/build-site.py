#!/usr/bin/env python3
"""
Rebuilds the generated pages and the sitemap:
  articles/  (scripts/articles.py)  and  tools/  (scripts/tools.py)
Run:  python3 scripts/build-site.py   then commit the result.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import articles, tools
from sitekit import write_sitemap

pages = ['/', '/start.html', '/policy-review.html'] + tools.build() + articles.build()
write_sitemap(pages)
print('built', len(pages), 'pages in the sitemap')
