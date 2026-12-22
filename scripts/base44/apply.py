"""Put the team order and the languages into a checkout of the Base44 website app.

  python3 scripts/base44/apply.py <checkout>

The website itself lives in Base44; this is the part of it that is kept, tested and rebuilt here. Running it twice changes nothing.
"""
import hashlib, json, pathlib, shutil, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
APP = pathlib.Path(sys.argv[1]).resolve()


def edit(path, *swaps):
    f = APP / path
    s = f.read_text()
    for old, new in swaps:
        if new in s:
            continue
        if s.count(old) != 1:
            sys.exit(f'{path}: found {s.count(old)} times: {old[:70]}')
        s = s.replace(old, new)
    f.write_text(s)


def put(source, target):
    (APP / target).parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, APP / target)


dist = HERE / 'lang/dist'
subprocess.run(['node', str(HERE / 'lang/build.mjs'), str(dist)], check=True)
for f in dist.glob('ssk-lang*'):
    put(f, 'public/' + f.name)
put(dist / 'dictionaries.json', 'src/data/ssk-lang.json')
put(HERE / 'lang/core.js', 'src/lib/language/core.js')
put(HERE / 'lang/server.js', 'src/lib/language/server.js')
for name, target in {'team.server.js': 'base44/functions/team-order/team.server.js', 'entry.ts': 'base44/functions/team-order/entry.ts', 'team-page.js': 'src/lib/team-page.js', 'team.js': 'public/team.js', 'team.css': 'public/team.css', 'team-invite.js': 'public/team-invite.js',
                     'TeamOrder.jsonc': 'base44/entities/TeamOrder.jsonc', 'TeamEntry.jsonc': 'base44/entities/TeamEntry.jsonc'}.items():
    put(HERE / 'team' / name, target)
# The browser keeps a file until its address changes, so the address follows the contents.
def mark(*names):
    return hashlib.sha256(b''.join((APP / 'public' / n).read_bytes() for n in names)).hexdigest()[:10]
version = mark(*sorted(f.name for f in dist.glob('ssk-lang*')))
team = mark('team.js', 'team.css', 'team-invite.js')
(APP / 'src/data/ssk-build.json').write_text(json.dumps({'lang': version, 'team': team}) + '\n')

edit('src/lib/storefront-pages.server.js',
     ("import shell from './storefront-shell.html?raw';", "import shell from './storefront-shell.html?raw';\nimport dictionaries from '../data/ssk-lang.json';\nimport build from '../data/ssk-build.json';\nimport { languageOf, localize } from './language/server.js';\nimport { teamPage } from './team-page.js';"),
     ("  return new Response(found ? (path==='/product/' ? metadata(documents[path], incoming) : documents[path]) : shell, {\n    status: found ? 200 : 404,\n    headers: {",
      "  const team = path === '/team/', choice = languageOf(request);\n  const page = team ? teamPage(build.team, build.lang) : localize(found ? (path==='/product/' ? metadata(documents[path], incoming) : documents[path]) : shell, { ...choice, url: incoming, dictionaries, version: build.lang, found });\n  return new Response(page, {\n    status: found || team ? 200 : 404,\n    headers: {\n      'Vary': 'Cookie',\n      ...(choice.asked ? { 'Set-Cookie': `ssk_lang=${choice.lang}; Path=/; Max-Age=31536000; SameSite=Lax; Secure` } : {}),\n      ...(team ? { 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex' } : {}),"))
edit('src/lib/storefront-launch.js',
     ("export function launchRedirect(incoming, legacy, storefront = new Map()) {", "export function launchRedirect(incoming, legacy, storefront = new Map(), lang = 'nl') {"),
     ("target.searchParams.set('lang','nl');", "target.searchParams.set('lang', lang === 'nl' ? 'nl' : 'en');"))
edit('src/routes/$.jsx',
     ("import { storefrontResponse } from '@/lib/storefront-pages.server';", "import { storefrontResponse } from '@/lib/storefront-pages.server';\nimport { languageOf } from '@/lib/language/server';"),
     ("const target = launchRedirect(incoming, redirects, storefront);", "const target = launchRedirect(incoming, redirects, storefront, languageOf(request).lang);"))
edit('public/ssk-tools-v2.js', ('T("Teamlijst",()=>ze(n,a.products.filter(c=>c.s?.includes(s))))', 'T("Teambestelling",()=>location.assign("/team/#nieuw="+e.searchParams.get("sub")))'))
edit('src/lib/storefront-document.js',
     ("import { pageSafety } from './page-safety.js';", "import { pageSafety } from './page-safety.js';\nimport { readFileSync } from 'node:fs';"),
     (".replace('</head>', ready + '</head>'), path), path);", ".replace('</head>', ready + '</head>').replace('</body>', path === '/clubkleding/' ? `<script defer src=\"/team-invite.js?v=${JSON.parse(readFileSync('src/data/ssk-build.json', 'utf8')).team}\"></script></body>` : '</body>'), path), path);"))
print('applied, languages', version, 'team', team)
