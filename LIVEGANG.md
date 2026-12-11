# SSK Europe livegang

De storefront krijgt `https://sskeurope.com`. CCV Shop verwerkt producten, winkelmand, accounts, verzendopties en betaling via `https://shop.sskeurope.com`.

De eerste publicatie gebruikt `https://sskeurope.ccvshop.nl` voor winkel, account en afrekenen. Controleer die route bij stap 4 voordat het hoofddomein overgaat. Zet `SHOP_ORIGIN` in `src/lib/storefront-launch.js` op het merkadres zodra de controles in stap 2 daar zijn geslaagd. Publiceer vervolgens de nieuwe linkconfiguratie en test beide ingangen naar de kassa opnieuw.

| Ontwerp | Publieke link | Bestemming |
| --- | --- | --- |
| Handschoen | `https://sskeurope.com/ontwerp/handschoen/` | De handschoenconfigurator. De taal, stap en gedeelde ontwerpcodes blijven bruikbaar. |
| Tas | `https://sskeurope.com/ontwerp/tas/` | De tasconfigurator met de bestaande specificatie- en offerteroute. |
| Teamkleding | `https://sskeurope.com/ontwerp/teamkleding/` | De Teamkleding-kaart met Coming Soon. Reguliere kleding en clubkleding blijven bereikbaar. |

## 1. Leg de herstelpunten vast

- Gebruik in Base44 het checkpoint **Voor SSK-livegang – bestaande storefront** (`6b1c2b13b0b13529ff3b4f8a`) als herstelpunt. Bewaar ook het huidige publicatie-ID van de handschoenconfigurator.
- Exporteer in het DNS-paneel de bestaande zone. Bewaar de huidige instellingen voor de hoofddomeinnaam, `www` en `shop`, inclusief de doorverwijzing van de bestaande website. Houd de e-mailrecords in bedrijf.
- Werk aan de Base44-branch **ssk-livegang** tot alle controles hieronder zijn uitgevoerd. Controleer of `main` sindsdien nog wijzigingen heeft gekregen voordat je de branch samenvoegt.

## 2. Koppel eerst de CCV-winkel aan het subdomein

1. Klik in CCV op **Startpunt → Mijn account → Domeinnamen koppelen** en open de koppeling voor `shop.sskeurope.com`. Neem het type, de hostnaam en het doel over die CCV voor dit subdomein toont. De ontvangen instructie van Anne noemt een A-record naar `31.186.174.140`. De algemene handleiding noemt `ccvshopserver.nl.`, dat op 11 december 2026 naar `87.233.134.100` verwees. Als het onderhoudsscherm geen waarden toont, laat CCV eerst bevestigen welk record bij deze winkel hoort. [Handleiding voor bestaande domeinen](https://ccvshop.zendesk.com/hc/nl/articles/115001963051) · [Algemene CCV DNS-instellingen](https://ccvshop.zendesk.com/hc/nl/articles/115001962371)
2. Log in bij Hosting2GO's **Control Panel** en open **Webhosting → DNS** voor `sskeurope.com`. Kies het door CCV bevestigde recordtype, vul bij **Hostnaam** `shop` in en bij **Doel** de bevestigde waarde. Klik op **Bevestigen**. Gebruik voor `shop` één type routeringsrecord. Voeg een eventueel verificatierecord toe onder exact de hostnaam die CCV opgeeft. Laat de records voor `@`, `www` en e-mail in deze stap staan. [Hosting2GO DNS-menu](https://support.hosting2go.nl/klantenservice/domeinen/dns/kan-ik-zelf-dns-records-aanmaken/)
3. Wacht tot CCV het subdomein en HTTPS heeft bevestigd. Open op `shop.sskeurope.com` de homepage, een bestaand product, de winkelmand, de klantlogin en de informatiepagina’s. Controleer ook een afrekenlink met een nieuw testmandje, vanuit dezelfde browsersessie. De browser moet op `shop.sskeurope.com` blijven en de juiste productregel, prijs, maat en leveropties tonen.
4. Publiceer de wijziging voor domeinondersteuning in de handschoenconfigurator. Die accepteert beide officiële CCV-adressen, houdt het orderkenmerk intact en gebruikt op de nieuwe route het merkdomein. Controleer ook de oude CCV-productpagina met de ingesloten configurator. Als de merchant-scriptversie in de productomschrijving nog uit cache komt, verhoog dan de versie van `shop-embed.js` en controleer de pagina opnieuw.

## 3. Zet automatische product- en voorraadsynchronisatie aan

1. Publiceer de websitecode in de repository `scottprins32-hub/SSK-website`. De bestaande **Catalogue**-taak werkt dagelijks categorieën, productdetails, prijzen en foto’s bij. De zoekindex en Base44-categoriefeeds komen uit diezelfde gegevens.
2. Klik in CCV op **Mijn webshop → Instellingen → Algemeen → API gegevens → Nieuwe API Key**. Geef de koppeling de naam `SSK voorraad`, beperk op het tabblad **Rechten** de toegang tot het lezen van producten en attribuutcombinaties en klik op **Toepassen**. Klik in de GitHub-repository op **Settings → Secrets and variables → Actions → New repository secret**. Voeg de CCV API Key toe als `CCV_CATALOG_API_KEY` en de API Secret als `CCV_CATALOG_API_SECRET`, ieder in een apart veld. Zet ze nooit in een chatbericht, broncode of browserbestand.
3. Start **CCV voorraad** handmatig. Controleer het aantal verwerkte artikelen, of de voorraadbestanden gepubliceerd zijn, en vergelijk ten minste een beschikbare maat, een uitverkochte maat en een combinatie van twee attributen met CCV. Bij succes zet je de Actions-variabele `CCV_INVENTORY_ENABLED` op `true`. De taak draait vervolgens ieder uur. Een voorraadpublicatie ouder dan drie uur wordt op de site niet als actuele voorraad gepresenteerd. CCV controleert de voorraad bij het bestellen opnieuw.
4. Controleer **Publish SSK storefront data** na beide synchronisaties. De taak vraagt onder legacy Pages een nieuwe build aan na een automatische gegevensupdate. Als het Actions-token hiervoor geen toestemming heeft, zet dan **Settings → Pages → Source** op **GitHub Actions** en draai de publicatietaak handmatig. Verifieer vervolgens dat de gegevens daadwerkelijk op de publieke uitvoer verschijnen. [GitHub Pages-publicatie](https://docs.github.com/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
5. Doe een gecontroleerde wijziging op een afgesproken testproduct in CCV en verifieer dat de wijziging doorwerkt in productdetail, categorie of zoekresultaat, afhankelijk van het gewijzigde veld. Herstel de testwaarde daarna in CCV en controleer de volgende synchronisatie.

De [alleen-lezen proef in GitHub Actions](https://github.com/scottprins32-hub/SSK-website/actions/runs/48840005702) heeft 3.912 CCV-producten en 19.394 varianten gelezen, waarvan 11.793 maatcombinaties. In de geteste websitesnapshot kwamen 3.894 van de 3.906 product-URL’s overeen met de CCV-voorraadfeed. Controleer de resterende twaalf URL’s na een verse catalogussynchronisatie. Waar CCV geen voorraad geeft, toont de site een verwijzing naar de actuele voorraad in de webshop. De proef heeft geen voorraadbestanden gepubliceerd.

## 4. Controleer de release voor de omschakeling

1. Bekijk de Base44-preview op een kleine telefoon en desktop. Open iedere categorie, zoek op naam en artikelnummer of subcategorie, test meerdere filters en ga terug uit een productdetail. Controleer telefoon, e-mail, showroom, retourvoorwaarden, privacy, levering, account en winkelmand.
2. Open de drie ontwerp-URL’s rechtstreeks en via het menu. Controleer de Coming Soon-strook en controleer dat gewone kledingartikelen gewoon bestelbaar zijn. Test een handschoen uit een leeg browsersessie en de bestaande tasroute.
3. Controleer een regulier product met en zonder varianten, een uitverkochte maat en een geldige maat-kleurcombinatie. Controleer de getoonde bedragen en de uiteindelijke winkelmand in CCV. Test zowel een bestaande zoeklink als een oude productlink met bijzondere tekens.
4. Controleer bij koud laden op mobiel dat de hoofdpagina, categorie en productdetail hun belangrijkste inhoud en afbeeldingen snel tonen. Controleer dat de zoek- en voorraadfeeds alleen laden waar nodig en dat pagina’s bruikbaar blijven als een feed tijdelijk faalt. Stop de livegang bij foutieve productlinks, onjuiste voorraadmeldingen, checkoutfouten of ontbrekende essentiële beelden.
5. Gebruik betalingen alleen voor een afgesproken betaaltest. Verifieer bij die test de terugkeerpagina, betalingsstatus en orderbevestiging in CCV. Ruim open testmandjes volgens de normale beheerprocedure op.

## 5. Zet het hoofddomein om

1. Voeg de geteste Base44-branch samen en publiceer de release. Controleer de nieuwe versie op het Base44-adres vóór de DNS-wijziging.
2. Gebruik de door Base44 opgegeven records. Zet voor `sskeurope.com` een `A`-record naar `216.24.57.1`, en voor `www.sskeurope.com` een `CNAME` naar `base44.onrender.com.`. Gebruik zo mogelijk TTL 300 seconden. Houd `shop.sskeurope.com` op CCV en behoud de bestaande e-mailrecords.
3. Koppel en verifieer daarna `sskeurope.com` in Base44. Controleer SSL en de variant met `www`. Open de website vanaf een tweede netwerk en controleer opnieuw de drie ontwerp-URL’s, een bestaand product, de winkelmand en de afrekenroute.
4. Controleer in de eerste uren de foutlogs van Base44 en CCV en de resultaten van de catalogus- en voorraadtaak. Gebruik bij een checkoutbreuk het vorige Base44-checkpoint of herstel de oude DNS-doorverwijzing. De bestaande CCV-webwinkel en bestellingen blijven beschikbaar via de oude shop-URL.
