"""Replace only HTML in the temporary Pages artifact, leaving storefront feeds intact."""
from pathlib import Path
import json
import re
import sys

SITE = 'https://sskeurope.com'
SPECIAL = {
    'zomer-korting': 'outlet',
}


def target_for(path):
    if path.name == 'index.html' and len(path.parts) == 2:
        slug = path.parts[0]
        if slug not in ('concepts', 'stijlen', 'logo') and re.fullmatch('[a-z0-9-]+', slug):
            return SITE + '/' + SPECIAL.get(slug, slug) + '/'
    return SITE + '/'


def redirect(target):
    return f'''<!doctype html>
<html lang="nl"><head>
<meta charset="utf-8">
<title>SSK Europe</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="{target}">
<script>location.replace({json.dumps(target)} + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url={target}"></noscript>
</head><body><a href="{target}">Verder naar SSK Europe</a></body></html>
'''


def package(root):
    root = root.resolve(strict=True)
    if root == Path(__file__).resolve().parents[1] or (root / '.git').exists():
        raise ValueError('Expected an exported Pages artifact')
    for required in ['catalog/search.json', 'assets', 'inventory', 'product/index.html', 'index.html']:
        if not (root / required).exists():
            raise ValueError(required)
    for page in root.rglob('*.html'):
        path = page.relative_to(root)
        if path.parts[0] in ('src', 'concepts', 'stijlen', 'logo') or path.name == '404.html':
            page.unlink()
        else:
            page.write_text(redirect(target_for(path)), encoding='utf-8')


if __name__ == '__main__':
    package(Path(sys.argv[1]))
