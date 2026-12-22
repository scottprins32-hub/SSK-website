# SSK Europe website redesigns

Five homepage layouts for [sskeurope.ccvshop.nl](https://sskeurope.ccvshop.nl/), all built on the SSK Europe design system: the SSK colours black, white and red `#C8102E` (red as the action colour), Barlow Condensed headings, Barlow body text, IBM Plex Mono prices, 3/6px radii, a 1200px container and the dashed red stitch line once per page. The versions share one stylesheet and one set of components and differ only in layout.

Every version keeps the content of the current shop: all 17 categories, new arrivals, balls, outlet, club apparel and printing with lead times, the Hoofdklasse Holland Series 2026, brands, the showroom with opening hours, and the full footer. Each one gives the glove customiser a prominent spot and button. The customiser itself is not changed.

Open `concepts/index.html` for an overview of the five earlier versions, or open any file in `concepts/` on its own. Every file is self-contained (fonts load from Google Fonts), so it can be emailed or opened straight from disk.

| # | Version | Layout |
|---|---------|--------|
| 01 | Klassiek | Split hero with a featured glove, category tiles, customiser block mid-page |
| 02 | Customizer voorop | Customiser as the hero, all categories as buttons below |
| 03 | Catalogus | Shop layout with a sticky category sidebar and a customiser card |
| 04 | Rustig | White header, lots of whitespace, products in tabs |
| 05 | Promoraster | Large customiser tile next to New Arrivals and Outlet tiles |

## Homepage versie 2 (gekozen richting)

`index.html` is version 02 "Customizer voorop" worked out as a complete homepage:

- **Hero:** the shop first. Six new products from the shop (gloves, a 2026 bat, a helmet, the SSK ball) cycle on their own, each with its name, price and a link; thumbnails switch them. The cut-outs in `assets/hero/` are the shop's own product photos with their transparent background kept.
- **Round category photos:** all seventeen categories in one row right under the hero, each with a product photo from that category (picked from Pim's favourite parts of the Heritage concept). The same row closes every category page.
- **Laatst bekeken:** a row with the last products someone clicked, under the round category photos and above "Andere categorieën" on every category page. It appears from two products on, is kept only in that browser (`localStorage`, key `ssk-seen`) and can be cleared with *Wis*.
- **Nieuw binnen:** a drag-to-scroll rail with eleven new gloves and a customiser card at the end.
- **Welke positie speel je?** A drawn field with the nine positions and the batter. Pick one and you get what that position needs, a real product photo, the number of matching products and a link to the category page with that filter on. It plays through the positions on its own until someone touches it. `build.py` works out the counts, photos and links from the catalogue (`POS`).
- **Shop per categorie:** a photo grid with real product photos.
- **Outlet band:** a red band with the highest discount that is really in the outlet right now, and four of its most reduced products. Also worked out by `build.py` (`deals()`), so it follows the catalogue.
- **Uitgelicht:** tabs for 2026 bats, helmets, balls and outlet.
- **Glove Customizer:** one compact block after the shop: the seven steps next to a real screenshot of each, which play on their own and open the customiser when clicked. Below it a row of seven custom gloves from the customiser that lift when the pointer is over them (from the Clean concept). Kept secondary on purpose (feedback from Pim: the custom gloves were too much in the foreground).
- **Heritage, club apparel, Holland Series, brands** and the footer, which opens with the showroom: address, a live open/closed label, route and call buttons and the opening hours with today marked (from the Heritage concept).
- **Header:** search on the left, logo in the middle, account and cart on the right, the menu centred below, and one message at a time in the top bar (the calmer bar from the Game Ready concept). It slides away when you scroll down and comes back when you scroll up. On phones it is one row (menu, logo, account, cart) with the search below; the light/dark choice is in the menu there.

Motion: line-by-line title reveal, scroll reveals, a red stitch scroll bar, a brand band and magnetic buttons. Everything respects *reduce motion*.

Every product shown is a real product from the shop, with its real name, price, link and photo. Every button and link goes somewhere real: shop categories, shop pages, search (it searches the shop), account, cart, Google Maps, phone, e-mail and the customiser. The heritage line "Baseball, it's our game." comes from SSK's US site, sskbaseballshop.com.

### Category pages

Every category has its own page: `handschoenen/`, `knuppels/`, `ballen/`, `helmen/` and so on, 17 in all, linked from the menu, the homepage and the search. Each page lists every product of that category in the shop, with its real name, price, sale price and photo, and links each product to the shop, where it is bought.

- **Hero:** the category name, the number of products, the main brands, buttons for the subcategories (or a "Kies je vereniging" list for Clubkleding) and three floating product photos.
- **Filters:** subcategory, brand (with live counts), a price slider, "alleen aanbiedingen" and a search within the category. Sorting by price, discount or name. On phones the filters open as a panel.
- **Shareable:** the filters live in the address, so `handschoenen/?merk=Wilson&sub=catcher-handschoenen` opens exactly that selection.
- **Grid:** 24 products at a time with "Toon meer"; the second product photo shows on hover; 3 or 4 per row on large screens.

The products come from `src/catalog/<slug>.json`, written by `scripts/fetch_catalog.py`, which reads every page and subcategory of each category in the shop. Photos load from the shop's own 620×620 thumbnails. The *Catalogue* GitHub Action runs it every Monday (or on demand from the Actions tab), rebuilds the pages and commits the result, so prices stay current.

### Glove Customizer page

`customizer/` (built from `src/customizer.html` + `cz.css` + `cz.js`) is the site's own page about the customiser; "Glove Customizer" in the menu, the menu drawer and the search open it. It has the hero of a category page and then:

- **Jouw positie:** four positions with their advised sizes and the webs SSK makes in those sizes, each with an example glove drawn by the customiser. A card opens the customiser with exactly that glove.
- **Wat je kunt kiezen:** one tile per step: hand, sizes and finger protection; the thirteen webs with the sizes each one comes in; the 28 leather colours; the 15 wrist logos; lettering, number and the nine flags; the review. A tile opens the customiser on that step.
- **Begin vanuit een handschoen:** the starter colourways, and a blank start.

Every fact comes from one file, the catalogue the customiser publishes (`catalog.json`). The nightly Catalogue workflow copies it to `src/glove-catalog.json` and `build.py` puts it in the page; an open page also asks for the newest itself, so the Base44 copy follows without a new port. Nothing is typed here. Links into the customiser carry `?step=2` (or the step of the tile), which opens it past its own start page, and `lang=nl`. The pictures in `assets/customizer/page/` are drawn by the customiser itself.

The homepage's customiser block links to the page ("Bekijk wat je kunt kiezen").

**On the Base44 copy:** `scripts/base44_customizer.py` puts the page there as `/customizer/`, on top of that app's own head, menu and footer. Its pictures are read from this site, its links open the app's own glove configurator in a new tab, and it is linked from the glove card of the app's configurators page and from its homepage. The app's menu ("Ontwerp op maat") still opens its configurators page.

### Product pages

Every product has a page on this site: `product/?p=<the product's path in the shop>`. All product cards, the hero, the search and "Laatst bekeken" link to it; ordering still happens in the shop ("Bestel in de webshop").

- **What it shows:** every photo (swipe, thumbnails, large view), brand, name, article number, price with discount, stock as the shop reports it, sibling colours, the sizes or other options the shop offers, the shop's description, a short specification list, eight related products and the recently viewed row. On phones the price and the order button stay in reach in a bar at the bottom.
- **One page, one small file per product:** `src/product.html` + `product.css` + `product.js` build into `product/index.html`. Each product's data is `product/d/<id>.json`, where the id is a hash of the shop path (the same function in `scripts/fetch_products.py` and in the page's `<head>`), so a link needs no lookup table. The page starts loading that file before it draws.
- **Where the data comes from:** `scripts/fetch_products.py` reads each product's own page in the shop (photos, article number, stock, description, options, sibling colours). The description is reduced to plain structure: paragraphs, headings, lists, tables, bold and italic, with every attribute, link, image and script dropped. `build.py` then adds price, category, the small local photo and related products from the catalogue.
- **Fallbacks:** a product whose shop page gives an error still gets a page from what the catalogue knows; an unknown `?p=` shows a short "niet gevonden" page with a link to the shop. Shop links are kept exactly as the shop writes them and fully encoded when used: a few product paths really contain the text `&amp;#039;`.
- **Refresh:** the weekly Catalogue workflow fetches new products, products whose price changed and the 400 least recently fetched ones. `python3 scripts/fetch_products.py --all` fetches everything again (about ten minutes).

- **The copy on Base44:** the "SSK Europe website" app on Base44 is a separate copy with its own menu and links. `scripts/base44_port.py` puts the product page and the icon set into that copy; its product page reads the product files from this site (`window.SSK_PDATA`), so the weekly refresh here reaches it too. That app is also changed on Base44 itself (its editor, other tools), so the port reads the app's current files fresh every time, stops when its pages are not the ones the last port wrote, and carries what was made there inside the parts it writes: the quiet fade on the way back from a product page and the category pictograms.

### Icons

Category and service icons (`I` in `src/data.js`) are on one 256 grid with one line weight. Most come from [Phosphor Icons](https://phosphoricons.com) (regular weight, MIT licence, `assets/icons-LICENSE.txt`). Phosphor has no fielding glove, bat, batting glove, catcher's mask, field or whistle, so those six are drawn in the same weight and corner style.

### Performance mix

The live site is the homepage and category pages above, restyled with the Performance concept from `stijlen/`: wide black capitals for every heading (one small self-hosted font file, `assets/fonts/archivo-wide-900.woff2`), hard edges, a red diagonal in the hero, a stats bar with counters, black label bars on the category tiles and flush tags on the product cards. `src/perf.css` holds the look and `src/motion.js` the movement; `build.py` adds both to the homepage and the category pages only.

Motion: the red diagonal opens the page by sweeping back from full width while the headline slams in line by line; hero products change with a diagonal wipe and a white stripe crossing the slab; the counters run when the stats bar comes into view; the brand band and the big heritage type lean and speed up with the scroll speed; section rules draw themselves; the dark sections arrive with a slanted edge that straightens; product cards tilt towards the pointer and show a red corner; category tiles fill red on hover; and going from one page to the next wipes the new page in on the diagonal. All of it is off with *reduce motion*.

### Logo

The header, the menu drawer and the footer use the official SSK logo from the Drive folder *SSK Europe / ssk-custom-kleding / brand*. The four original files are in `assets/brand/`; `src/ui.js` draws the logo from the same paths, with the S mark in the text colour (dark on light, light on dark) and the letters in SSK red. `assets/brand/favicon.svg` is the full logo in its original colours on a white tile.

**Colour rule (agreement with SSK Japan):** the logo may only appear in its original colours (#2b2a28 mark, #e31e25 letters) or all white (#f5f5f2, the brand folder's light file). Never site colours and never a mix such as a white S with red letters. `theme.css` sets `--lm`/`--lt` per context: all white on the dark header and dark footer, original on light backgrounds. When changing styles, check that every visible `.logo-m` still gets one of the two pairs.

### Logo reveals

`logo/index.html` (built from `src/logo-reveals.html`, not linked from the site) shows six ways to reveal the logo, for SSK Europe to choose from. The shapes come straight from `assets/brand/ssk-full-dark.svg`; the reveals only use masks, movement and even scaling, never a colour change.

### Themes

A picker in the header switches between **Licht** (the whole site light), **Standaard** (the original look: black header and hero, light content) and **Donker** (the whole site dark). The choice is remembered per visitor and applied before the first paint; switching reveals the new theme in a circle from the button. On phones the picker is one button that steps through the three. The themes live in `src/theme.css`, which `build.py` adds last on every page.

### Product photos

Products stand in the foreground; a white box behind a photo is only there when the photo needs it.

- **Cut-out photos** (a transparent background, about one product in six) stand free: no tile or card behind them, a real shadow, and on dark surfaces a hair of rim light so a black product stays readable. That holds for the category hero, the position card on the homepage, product cards, the product page and "Laatst bekeken".
- **Photos with their own white background** (most of the shop's JPGs) sit on a soft light tile and melt into it, so there is no box inside a box. On a dark page that tile stays, because the photo cannot be shown without it.
- **How the site knows:** `scripts/fetch_products.py` checks the border of every PNG photo. The result is `ia` in the product file (one digit per photo, 1 = cut-out), `al` for the main photo, and `"a":1` on the product in `src/catalog/<slug>.json`. Nothing is cut out automatically: a photo is only treated as a cut-out when the shop's own file is one.
- **Category hero:** three cut-outs when the category has them, otherwise three photos on cards (`hero_pick` in `scripts/fetch_thumbs.py`, mirrored in `src/cat.js`).
- **Sharpness:** the product page asks the shop for the 620 px photo and, on a screen with twice the pixels (every phone), the 1200 px one, so a photo is as sharp as its original. Some originals in the shop are only 250–650 px and look blocky at that size. Those get a sharp copy in `assets/sharp/<photo id>.webp` (1200 px), made by `scripts/upscale.py <category>`: it enlarges the shop's original four times with Real-ESRGAN, which redraws edges and print instead of blurring them. Cards, the product page and the zoom then use that copy (`hq` in the product file, one digit per photo). It is run by hand, per category (so far: `ballen`, 22 photos), and each result is checked by eye before it is committed. A better original in the shop is always better than this; when the shop gets one, delete the copy here.

### Back button

The product page has a back button next to the breadcrumb. Coming from this site it goes back one step ("Terug"); on a direct visit it names and opens the product's subcategory. A category page keeps how many products were shown and the scroll position in its history entry, so Back returns to the same product in the list, also when the browser has dropped the page from memory.

### Loading and 404

One look for every SSK screen (this site and the glove, bag and clothing configurators): the official logo, a 2 px line with a red part running through it, and a small label in the mono type.

- **Loading line:** these pages are complete when they arrive, so there is no loading screen in front of them. After a click on a link a thin red line runs along the top until the next page is there, but only when that takes longer than a quarter of a second (`.ssk-nav` in `src/base.css`, the script is in `src/ui.js`). On a normal connection nobody sees it. The product page shows grey placeholder bars while its product file loads.
- **404:** `404.html` is what GitHub Pages shows for an address that does not exist ("Foutbal."): the hero of a category page with a way back, and all categories below it. It is built from `src/404.html`; because it can show at any depth, its links start at `SITE_ROOT` in `build.py` (`/SSK-website/`; change it to `/` on a custom domain).
- **Base44 copy:** that app loads every page as data, so there it does have a loading screen (it shows itself after 0.35 s, so a page that comes at once shows nothing), and its "page not found" and "page could not load" screens have the same look. `scripts/base44_port.py` puts all three in the app's shell.

### Speed

Target: every page finishes loading within one second on a 4G connection (Chrome's "Fast 4G": 9 Mbit/s, 165 ms delay per request). What makes that work: the pages are minified by `build.py` (needs `pip install rjsmin rcssmin`; without them the build still works, only larger), fonts are cut down to the characters the site uses, everything the first screen needs is preloaded from the `<head>`, and every image below the first screen waits until the page has loaded. Measure with a throttled Chrome; on "Slow 4G" one second is not reachable for any page with photos.

Fonts are hosted with the site (`assets/fonts/`, preloaded), so nothing waits on Google.

- **Photos from this site, not the shop:** the shop's server takes about half a second per photo. `scripts/fetch_thumbs.py` copies the first photo of every product, 400 px, into `assets/thumbs/`; category pages, the homepage and the first screen of a product page show that copy. Only the large photos on a product page still come from the shop, over the small one that is already there, and the small photos under it show together once the first row is in. The Catalogue workflow refreshes the copies along with the products.
- **The next page before the click:** a touch or a hover on a link fetches that page, and for a product also its product file (`src/ui.js`). The small photo is named after the product (`assets/thumbs/<product id>.webp`), so the product page asks for it at once, next to its product file, and it is on the stage before that file is in (`src/product.html`).
- **First things first:** what a page marks `<!--EARLY-->` (its first photos, the product page's loader) goes to the top of `<head>`, before the fonts (`page()` in `build.py`). Requests leave in that order, so the photo and the product file do not wait behind seven font files.
- **No photos nobody sees:** the second photo of a card (shown on hover) loads only for a mouse, never on a touch screen.

### Phone

On a touch screen (`@media (pointer:coarse)` at the end of `src/perf.css`) every link and button is at least about 44 px high: the box grows, the look stays. Fields have 16 px type there, because iOS zooms the whole page in on a field with smaller type. A product page keeps price and order button in a bar at the bottom of the screen.

On the Base44 copy every page is data the shell reads, so the first photos used to wait for two files. `scripts/base44_port.py` puts a small script at the top of the shell that asks for the page's data and its first photos at once (the three in the hero and the first row, the same choice as `preloads` in `build.py`), and opens the connection to this site. A category page there is complete in view in about 0.7 s on a phone at Fast 4G (it was 1.3 s).

### Customiser

The customiser is `scottprins32-hub/ssk-glove-demo`, live at https://scottprins32-hub.github.io/ssk-glove-demo/ (`CUSTOMIZER_URL` in `src/data.js`). `assets/customizer/` holds what was captured from it: `glove-*.webp` (a transparent render of each starter glove), `step-1.webp` … `step-7.webp` (a screenshot of each step, in Dutch) and `og.jpg` (the share image). The share link for each starter (`CZ_LINKS` in `src/data.js`) was made with the customiser's own Share button.

### Product photos

Copies live in `assets/products/`. `scripts/fetch_photos.py` downloads any that are missing; the *Product photos* GitHub Action runs it whenever `src/data.js` changes. If a copy is missing, the page loads the photo from the live shop instead.

### GitHub Pages

Turn it on once in the repository: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)`**. The site is then at https://scottprins32-hub.github.io/SSK-website/. On a free GitHub plan, Pages only works for public repositories.

## Placeholders

- **Logo:** the design system uses a text wordmark ("SSK EUROPE"), so the pages do too.

## Editing

`src/base.css` holds the design tokens and components, `src/ui.js` the shared header, cards, customiser block, showroom and footer, `src/data.js` the content, and `src/home.css` / `src/home.js` the layout and motion of the version 2 homepage. `src/category.html`, `src/cat.css` and `src/cat.js` make the category pages. Edit `src/`, then run `python3 build.py` to rebuild `index.html`, the category pages and the files in `concepts/`.
