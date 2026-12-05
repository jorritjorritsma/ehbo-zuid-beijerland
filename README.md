# EHBO Zuid-Beijerland — static site

Static export of the website, hosted on **GitHub Pages** from the `gh-pages` branch
(content = the `dist/` folder, served from the branch root). Live at:
`https://jorritjorritsma.github.io/ehbo-zuid-beijerland/`

## Repository layout

- `dist/` — the website itself. This is what gets deployed.
- `dist/assets/site.json` — **all editable content** (see below).
- `dist/assets/site.js` — small loader that fills the page markers from `site.json`.
- `dist/assets/menu-fix.js` — one-click fix for the desktop submenu.
- `dist2/` — newer JouwWeb export, kept for reference, not deployed.
- `deploy.sh` — deploys `dist/` to `gh-pages` and pushes.

## Editing content (no HTML needed)

All page content lives in **`dist/assets/site.json`**, keyed by page path
(without `.html`). Edit it in the GitHub web UI (pencil icon) and commit, or
edit locally, commit on `main`, and run `./deploy.sh`.

Each HTML page contains empty placeholder elements with a marker attribute;
`site.js` fetches `site.json` (with a cache-busting `?v=` timestamp, so changes
show on the next page load) and fills them:

| Marker | Effect | Example |
|---|---|---|
| `data-content="<key>"` | innerHTML of the element = value (HTML allowed) | `data-content="contact.text"` |
| `data-content-href="<key>"` | `href` of the link = value | `data-content-href="contact.links.email"` |
| `data-content-src="<key>"` | `src` of the `<img>` = value (srcset cleared) | `data-content-src="index.images.cursussen"` |
| `data-gallery="<key>"` | strip-root filled with photo tiles (title + photos) | `data-gallery="nieuws-en-foto-s"` |
| `data-faq="<key>"` | accordion filled with `[{q, a}]` items, all closed | `data-faq="index.faq"` |

JSON editing rules that keep hand-editing painless:

- Use **single quotes** for HTML attributes (`class='x'`) — no `"` escaping needed.
- No `\n` needed: HTML collapses whitespace, keep the string on one line.
- `{{year}}` in any `data-content` value is replaced with the current year
  (used by the footer, so it never goes stale).
- Photos for the gallery / images go in `dist/images/` (upload via GitHub web UI
  or locally); reference them as `images/<file>` (root pages) — subpages would
  need `../images/<file>`.
- Validate after editing: any JSON linter, or just reload the page — a broken
  file shows a friendly error message instead of the content.

### Keys in site.json

- `index` — home: `intro`, `cursussen`, `evenementen`, `links.*` (4 buttons),
  `faq`, `images.cursussen`, `images.evenementen`, `faq_title`
- `nieuws-en-foto-s` — array of `{ "title": ..., "photos": [3 paths] }`,
  newest entry first
- `contact` — `text`, `links.email` / `links.whatsapp` / `links.facebook`
- `over-ons` — `text` (includes the Bestuur list as `<ul><li>...`)
- `cursussen`, `evenementen` — overview pages: `text`, `links.*`
- `cursussen/beginnerscursus-ehbo`, `cursussen/herhalingscursus-ehbo`,
  `evenementen/hulpverlener-worden`, `evenementen/hulpverlening-aanvragen` —
  subpages: `text`, `faq`
- `footer` — `text` shown in the footer of every page (uses `{{year}}`)

## Deploying

```bash
git add -A && git commit -m "Update content"   # on main
./deploy.sh                                    # syncs dist/ -> gh-pages and pushes
```

GitHub Pages builds in ~1 min; the CDN edge cache lasts up to 10 min
(`Cache-Control: max-age=600`, no manual purge). Content changes made through
`site.json` are visible on the next page load regardless, because `site.js`
fetches it with a cache-busting query string.

## Custom domain (www.ehbozuidbeijerland.nl)

1. At the DNS provider: point `www` with a **CNAME** record to
   `jorritjorritsma.github.io` (remove any existing record for `www` first).
2. Repo → **Settings → Pages → Custom domain**: enter `www.ehbozuidbeijerland.nl`
   → **Save**. GitHub verifies DNS, commits a `CNAME` file to `gh-pages`, and
   provisions a Let's Encrypt certificate (minutes to ~1 h). Then tick
   **Enforce HTTPS**.
3. `deploy.sh` preserves the `CNAME` file, so deploys won't remove the domain.

Note: the domain currently points at JouwWeb — switching it moves the live site
to GitHub Pages, so do this when ready to leave JouwWeb.

## Local preview

Open `dist/` as the workspace in VSCodium and run **Five-Server: Start**
(or `cd dist && npx five-server`), then browse `http://localhost:5500/`.

## Full example: dist/assets/site.json

The real, current configuration file:

```json
{
  "index": {
    "intro": "<p style='text-align: center;'>EHBO Zuid-Beijerland biedt betrouwbare en professionele EHBO-diensten aan organisaties in de HoekscheWaard. Onze goed opgeleide leden kunnen ingezet worden bij plaatselijke evenementen en onze vereniging biedt bij voldoende aanmeldingen diverse EHBO cursussen aan.</p>",
    "cursussen": "<h2 class='jw-heading-100'>Cursussen</h2> <p>Één van de doelstellingen van een EHBO-vereniging is het opleiden van mensen in eerste hulp technieken. We doen dit met enthousiaste instructeurs, die op hun beurt ondersteund worden door andere leden van de vereniging en lesassistenten.</p> <p>EHBO draait vooral om het leren van vaardigheden, maar dat kan niet zonder de nodige theoretische kennis. Lesavonden maak je samen, dus instructeurs en cursisten bepalen samen de sfeer en de snelheid van de les.</p> <p></p> <p>Vind meer informatie over onze cursussen:</p>",
    "evenementen": "<h2 class=''>Evenementen hulpverlening</h2> <p></p> <p><span>In het dagelijks leven vinden er grote en kleine ongevallen plaats, maar er zijn momenten waar de risico's hierop groter zijn dan anders, bijvoorbeeld bij sportwedstrijden en grote publieksevenementen. Onze vereniging heeft een enthousiaste groep EHBO-ers, die zich geschoold heeft om evenementen te bemannen, variërend van wedstrijden in het voetbal tot braderieën en van hardloopwedstrijden tot feesten.</span></p> <p></p> <p><span>Wil je hulpverlening aanvragen óf wil je hulpverlener worden? Klik dan snel verder voor meer informatie.</span></p>",
    "links": {
      "beginner": "cursussen/beginnerscursus-ehbo.html",
      "herhaling": "cursussen/herhalingscursus-ehbo.html",
      "aanvragen": "evenementen/hulpverlening-aanvragen.html",
      "worden": "evenementen/hulpverlener-worden.html"
    },
    "faq": [
      {
        "q": "Wat is EHBO Zuid-Beijerland?",
        "a": "<p>EHBO Zuid-Beijerland is een afdeling van de Landelijke KNV organisatie Wij bieden EHBO-diensten en cursussen aan in Zuid-Beijerland.</p>"
      },
      {
        "q": "Welke diensten bieden jullie aan?",
        "a": "<p>Wij bieden EHBO-cursussen, evenementen-EHBO en eventueel Reanimatie cursus op locatie.</p>"
      },
      {
        "q": "Hoe kan ik contact opnemen?",
        "a": "U kunt contact met ons opnemen via het contactformulier op onze website of door ons rechtstreeks te bellen of te e-mailen."
      }
    ],
    "images": {
      "cursussen": "images/ehbo1-standard.jpg",
      "evenementen": "images/468325847_17932265288958692_8584402840889907270_n-standard.jpg"
    },
    "faq_title": "<h2 class='jw-heading-100' style='text-align: center;'>Veelgestelde vragen</h2>"
  },
  "nieuws-en-foto-s": [
    {
      "title": "Kerstmarkt Zuid-Beijerland",
      "photos": [
        "images/afbeelding2-high-pnp73b.jpg",
        "images/ehbokerst-high.jpg",
        "images/468275461_17932257113958692_950518516137245562_n-high.jpg"
      ]
    },
    {
      "title": "Taste of Zuid Beijerland",
      "photos": [
        "images/456817600_17920295033958692_8815519882754712288_n-high.jpg",
        "images/eh1-high.jpg",
        "images/1-high.jpg"
      ]
    },
    {
      "title": "Oranjefeesten Zuid-Beijerland",
      "photos": [
        "images/468307789_17932266725958692_8412900877388025918_n-high.jpg",
        "images/468325847_17932265288958692_8584402840889907270_n-high.jpg",
        "images/10-high.jpg"
      ]
    },
    {
      "title": "Rommelmarkt Zuid-Beijerland",
      "photos": [
        "images/474221451_532132539851432_761165502628444189_n-high.jpg",
        "images/8-high.jpg",
        "images/9-high.jpg"
      ]
    },
    {
      "title": "Cressendo Zuid-Beijerland",
      "photos": [
        "images/2-high-9zpkk1.jpg",
        "images/3-high.jpg",
        "images/ehbo123456-high.jpg"
      ]
    },
    {
      "title": "ZBVH Zuid-Beijerland",
      "photos": [
        "images/zbvhehbo-high.jpg",
        "images/7-high.jpg",
        "images/ehbo5-high.jpg"
      ]
    },
    {
      "title": "Trekkertrek Zuid-Beijerland",
      "photos": [
        "images/5-high.jpg",
        "images/6-high.jpg",
        "images/cropped-EHBO_logo.jpg"
      ]
    }
  ],
  "contact": {
    "text": "<h2 class='jw-heading-100'>Contact</h2> <p><strong>EHBO Zuid-beijerland</strong><br />KvK: 40324662</p> <p>Heeft u vragen? Neem contact met ons op via een van de onderstaande kanalen.</p>",
    "links": {
      "email": "mailto:ehbozuidbeijerland1@gmail.com",
      "whatsapp": "https://api.whatsapp.com/send?phone=31623029009",
      "facebook": "https://facebook.com/profile.php?id=100091640700523"
    }
  },
  "over-ons": {
    "text": "<h2 class='jw-heading-100'>Over ons</h2> <p>KNV EHBO Zuid-Beijerland is een vereniging die zich inzet voor de veiligheid en gezondheid van de gemeenschap in de Hoeksche Waard. Ons ervaren team van EHBO-ers biedt hoogwaardige EHBO-diensten en cursussen. Wij zijn trots op onze persoonlijke benadering en toewijding aan het leveren van uitstekende service. Of het nu gaat om een noodgeval, een EHBO-cursus, of EHBO-diensten voor evenementen, wij staan klaar om te helpen.</p> <h3 class='jw-heading-85'>Bestuur</h3> <ul> <li>Gert Wagenmakers</li> <li>Janny van der Velde</li> <li>Henk van der Velden</li> <li>Jan de Ruiter</li> </ul>"
  },
  "cursussen": {
    "text": "<h2 class='jw-heading-100'>Cursussen</h2> <p>Wil je een EHBO-cursus volgen? Dan is de cursus via EHBO Zuid-Beijerland een goede keuze! Deze EHBO-cursus geeft je de basiskennis, vaardigheden en het vertrouwen om levensreddende hulp te bieden in geval van nood. De cursus wordt verzorgd door een gecertificeerde instructeur met veel ervaring.</p>",
    "links": {
      "beginner": "cursussen/beginnerscursus-ehbo.html",
      "herhaling": "cursussen/herhalingscursus-ehbo.html"
    }
  },
  "cursussen/beginnerscursus-ehbo": {
    "text": "<h2 class='jw-heading-100'>Beginnerscursus EHBO</h2> <p></p> <p>Een ongeluk zit in een klein hoekje… Veel ongelukken kunnen al gebeuren tijdens onze dagelijkse bezigheden, denk hierbij aan een bloedneus, een verstuikte enkel of een brandwond. Daarnaast kunnen ook ergere letsels voorkomen, weet jij bijvoorbeeld wat je moet doen bij bewusteloosheid of een hartaanval? Het beschikken over EHBO-kennis kan hierbij van levensbelang zijn. Door het uitvoeren van de juiste handelingen red je levens en kun je erger voorkomen!</p> <p>Wij organiseren regelmatig een beginnerscursus EHBO, inclusief verbandleer en reanimatie met AED-gebruik. Deze cursus wordt georganiseerd bij voldoende aanmeldingen.</p> <p></p> <p>De lessen vinden plaats in Zuid-Beijerland</p> <p></p>",
    "faq": [
      {
        "q": "Wat ga ik leren?",
        "a": "<p>Je leert iemand in veiligheid te brengen, de toestand te beoordelen, de hulpdiensten te alarmeren en adequaat EHBO te verlenen bij onder andere:</p> <p>• Bewusteloosheid<br />• Bloedverlies<br />• Brand- en huidwonden<br />• Letsels en (kinder)ziekten<br />• Vergiftiging<br />• Verslikking<br />• Besmettingen<br />• Steken en beten<br />• Reanimatie en AED</p>"
      },
      {
        "q": "Wat kost een beginnerscursus?",
        "a": "<p><span>De kosten voor een beginnerscursus zijn op aanvaag. Daarvoor krijg je een lesboek, een klein setje verbandmateriaal om thuis te oefenen, koffie en thee tijdens de lesdagen, de examenkosten en je inschrijving bij het Oranje Kruis na het behalen van je examen.</span></p>"
      },
      {
        "q": "Hoe zien de lessen eruit?",
        "a": "<p><span>Tijdens de lesdagen krijg je les van een gecertificeerde instructeur van het Oranje Kruis. Hij/zij demonstreert de handelingen en legt uit wat je het beste kunt doen in bovengenoemde situaties. Je gaat veel oefenen onder begeleiding van de instructeur, ontvangt tips van hem of haar en hebt de mogelijkheid om al jouw vragen te stellen.</span></p>"
      },
      {
        "q": "Hoe ziet het examen eruit?",
        "a": "<p>Dit examen bestaat uit praktijkhandelingen en mondelinge vragen die gebaseerd zijn op de lesstof van de lesdagen én het EHBO-boek dat je gedurende de eerste lesdag ontvangt. Enige zelfstudie is hierbij vereist.</p> <p>Nadat je het examen met een positief resultaat hebt afgelegd ontvang je het diploma Eerste Hulp van het Oranje Kruis.</p>"
      },
      {
        "q": "Hoelang is mijn behaalde diploma geldig?",
        "a": "<p><span>Het diploma is twee jaar geldig. Binnen deze twee jaar dien je één herhalingscursus te volgen om het diploma geldig te houden, na deze twee jaar dien je ieder jaar een herhalingscursus te volgen. Een herhalingscursus bestaat uit 5 lessen en 1 thema-avond.</span></p>"
      },
      {
        "q": "Worden de kosten voor een EHBO-cursus vergoed door mijn zorgverzekeraar?",
        "a": "<p><span>Dat hangt af van je zorgverzekeraar en je eventuele aanvullende verzekering. Kijk snel bij jouw zorgverzekeraar of je hier ook van kunt profiteren!</span></p>"
      }
    ]
  },
  "cursussen/herhalingscursus-ehbo": {
    "text": "<h2 class='jw-heading-100'>Herhalingscursus EHBO</h2> <p></p> <p>Weet jij nog wat je moet doen bij een beroerte of een verstikking? Verzeker jezelf ervan dat je op de juiste manier hulp kunt verlenen door je kennis en vaardigheden regelmatig op te frissen. De meest eenvoudige manier om je competenties in stand te houden en de geldigheid van je EHBO-diploma te garanderen is het jaarlijks volgen van een herhalingscursus.</p> <p></p>",
    "faq": [
      {
        "q": "Hoeveel lessen moet ik volgen om in aanmerking te komen voor verlenging?",
        "a": "<p><span>Een reguliere herhalingscursus bestaat uit meerdere lessen, namelijk 6 lessen en 1 special. Deze lessen volg je in een groep. Je dient minimaal aan 5 lesavonden actief deel te nemen.</span></p>"
      },
      {
        "q": "Wat kost een herhalingscursus?",
        "a": "<p>Graag een herhalingscursus doen? Informeer naar de kosten.</p>"
      },
      {
        "q": "Worden de kosten voor een herhalingscursus vergoed door mijn zorgverzekeraar?",
        "a": "<p><span>Dat hangt af van je zorgverzekeraar en je eventuele aanvullende verzekering. Kijk snel bij jouw zorgverzekeraar of je hier ook van kunt profiteren!</span></p>"
      }
    ]
  },
  "evenementen": {
    "text": "<h2 class='jw-heading-100'>Evenementen hulpverlening</h2> <p>Organiseert u een evenement en bent u daarvoor op zoek naar EHBO'ers? Onze vereniging werkt met een groot aantal vrijwillige EHBO'ers die bij uw evenement ingezet kunnen worden. Vraag hulpverlening aan via een van de onderstaande knoppen; wij verzoeken u de aanvraag minimaal drie weken voor aanvang van het evenement in te dienen.</p> <p>Elke van onze EHBO'ers is ook geschoold in de aantekening <em>Eerste Hulp aan Kinderen</em> van het Oranje Kruis.</p>",
    "links": {
      "worden": "evenementen/hulpverlener-worden.html",
      "aanvragen": "evenementen/hulpverlening-aanvragen.html"
    }
  },
  "evenementen/hulpverlener-worden": {
    "text": "<h2 class='jw-heading-100'>Hulpverlener worden?</h2> <p></p> <p><span><strong>EHBO voor iedereen</strong></span></p> <p><span><strong>I</strong>emand valt van de ladder , je kind stikt in een snoeptomaatje of de buurman verbrandt zich bij de buurtbarbecue…</span><br /><span><strong>V</strong>eel mensen zijn niet in staat om te helpen wanneer familie, vrienden, collega’s of onbekenden iets overkomen. Ze willen wel, maar weten niet wat ze moeten doen. Of ze verwachten dat een ander helpt. En dat terwijl het verlenen van eerste hulp levens kan redden!!</span></p> <p><span><strong>EHBO vereniging Zuid-Beijerland zoekt nieuwe leden. </strong></span></p> <p><span><strong>W</strong>anneer je lid wil worden van onze EHBO vereniging dan moet je wel in het bezit zijn van een geldige EHBO diploma of bij ons in opleiding zijn.</span></p> <p></p> <p><span><strong>Voorwaarden:</strong></span></p> <p><span><strong>J</strong>e bent als lid van de vereniging bereid <strong><em>minimaal</em></strong> twee keer per jaar gehoor te geven aan een oproep van het bestuur om, indien nodig, een EHBO dienst te draaien bij een evenement waarbij de vereniging hulpverlening biedt. Een en ander met respect en in overleg.</span></p> <p><span><strong>A</strong>anwezigheid van EHBO wordt door de overheid verplicht gesteld, geen EHBO-er geen evenement.</span></p> <p><span><strong>A</strong>ls EHBOer moet je jaarlijks je competenties ophalen. Dit is incl een AED training. Een instructeur bespreekt op deze avonden alle competenties zodat je diploma weer voor een jaar verlengd wordt. Per jaar zijn dit ongeveer 7á 8 lessen.</span></p> <p></p> <p><span><strong>EHBO'ers maken het verschil!</strong></span></p> <p><span><strong>W</strong>ij bieden een volledige EHBO cursus aan inclusief EHAK, Reanimatie/AED, Stop de bloeding, Alcohol en drugs, zodat ook jij kan helpen.</span></p> <p><span><strong>K</strong>osten van de opleiding: Voor 12 kandidaten, 12 lessen met elke avond een lotus, een proef examen en het echte examen, inclusief het werkboekje komt dit op €250,00 per persoon.</span></p> <p><span><strong>D</strong>e lessen worden gegeven op donderdagavond van 19:30 tot 21:30 door een gecertificeerde docentvolgens de eindtoetsen van het Oranje Kruis en deNederlandse Reanimatie Raad.</span></p> <p></p>",
    "faq": [
      {
        "q": "Wat heb ik nodig om hulpverlener te worden?",
        "a": "<p><span>Heel simpel, een geldig EHBO-diploma en een lidmaatschap bij onze vereniging.</span></p>"
      },
      {
        "q": "Hoe vaak word ik ingezet tijdens een evenement?",
        "a": "<p><span>Je bepaalt zelf hoe vaak en bij welk evenement je wordt ingezet. We vragen je als evenementenhulpverlener wel om minimaal bij twee evenementen per jaar actief te zijn, zodat je voldoende mogelijkheden hebt om je geleerde vaardigheden en kennis toe te passen in de praktijk.</span></p>"
      },
      {
        "q": "Moet ik zelf bepaalde materialen of kleding aanschaffen?",
        "a": "<p><span>Nee! Je hoeft zelf geen kleding of materialen aan te schaffen. Je ontvangt een EHBO-tas en EHBO-tenue (polo en jas) in bruikleen van de vereniging.</span></p>"
      },
      {
        "q": "Hoeveel hulpverleners worden ingezet tijdens een evenement?",
        "a": "<p><span>Je bent altijd met een andere hulpverlener tijdens een evenement en in sommige gevallen - afhankelijk van de grootte van het evenement - met een groter team, zodat jouw veiligheid en die van de bezoekers/deelnemers voldoende wordt geborgd.</span></p>"
      },
      {
        "q": "Ik ben enthousiast, hoe kan ik me aanmelden?",
        "a": "<p><span>Je kunt je aanmelden als hulpverlener door met ons <a href=../contact.html>contact op te nemen</a>. Wij nemen zo spoedig mogelijk contact met u op.! Wil je eerst meer informatie of eens een kijkje komen nemen bij een inzet? Ook dat kan!</span></p>"
      }
    ]
  },
  "evenementen/hulpverlening-aanvragen": {
    "text": "<h2 class='jw-heading-100'>Hulpverlening aanvragen</h2> <p></p> <p><span>Heeft u een evenement op cultureel of sportief gebied, dan hebt u beslist ook nagedacht over de veiligheid. Heeft u daarbij ook gedacht aan EHBO? Met onze jarenlange ervaring denken wij graag met u mee. Onze hulpverleners zijn goed uitgerust met herkenbare kleding en materialen, waaronder verbandtassen en AED's Onze deskundige kennis en ervaring op het gebied van evenementenhulpverlening waarborgt een veilige omgeving voor deelnemers en bezoekers van uw evenement.</span></p>",
    "faq": [
      {
        "q": "Hoe kan ik een aanvraag indienen voor evenementenhulpverlening?",
        "a": "<p><span>Op de <a href=../contact.html>contact pagina</a> vindt u hoe u ons kunt bereiken. Wij nemen zo spoedig mogelijk contact met u op.</span></p>"
      },
      {
        "q": "Hoelang van tevoren moet ik een aanvraag indienen?",
        "a": "<p><span>Het organiseren van een inzet voor evenementenhulpverlening vraagt om een degelijke voorbereiding. Een aanvraag dient daarom minimaal vier weken voorafgaand aan het evenement te worden ingediend.</span></p>"
      }
    ]
  },
  "footer": {
    "text": "© 2024 - {{year}} EHBO Zuid-Beijerland"
  }
}```
