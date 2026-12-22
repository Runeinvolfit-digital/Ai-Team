# Hempens-Teerns

Lokaal demonstratieplatform voor het dorpsbestuur. Bekijk de [presentatie](review/Hempens-Teerns.pdf), [desktop](review/1440/home.jpg), [telefoon](review/390/home.jpg) en [testresultaten](review/README.md).

## Starten

Gebruik Node.js 24 en npm. Voer in de projectmap uit.

```sh
npm ci
npm run build
npm run start -- -H 127.0.0.1 -p 3100
```

Open op dezelfde machine het adres 127.0.0.1 op poort 3100. Voor ontwikkeling werkt ook `npm run dev -- -H 127.0.0.1 -p 3100`. De publieke site werkt zonder accounts. Gebruik voor /beheer de [lokale installatie-instructies](docs/backend.md). Voor de eerste aanmelding zijn ADMIN_EMAIL en ADMIN_PASSWORD nodig. Er is geen standaardwachtwoord. Gebruik alleen verzonnen testgegevens. Formulieren slaan inzendingen op in de testdatabase, er wordt geen e-mail verzonden.

## Demonstratie

- Kies op de homepage **Bekijk de agenda**, filter op **Cultuur** en kies **Kalender**. Tik een dag met een stip aan. Open de activiteit en vervolgens de vereniging. Bij teruggaan blijft de gekozen dag staan.
- Zoek in Brêgenijs op *proef*. Open het voorbeeldnummer. De fotoalbums tonen tijdelijke AI-illustraties.
- Vraag via **De Bining** een toekomstig uur aan. Controleer in **Reserveringen en post** de aanvraag. Na goedkeuring ziet een bezoeker de bezetting na verversen.
- Maak in **Nieuwsberichten** een concept. Bekijk de voorvertoning en kies een publicatiedatum. Archiveren haalt het bericht uit het publieke overzicht.

## Ontwikkeling

`npm run check` controleert de types. `npm run test:server` gebruikt SQLite in het geheugen. Voer na de productiebuild `npm test` uit met Chromium op /usr/bin/chromium of geef het uitvoerbare bestand op via CHROMIUM_PATH. De Playwright-configuratie start een eigen server op 3101 met een willekeurig testwachtwoord en een aparte database. CAPTURE wijst desgewenst een map voor de screenshots aan.

- Next.js App Router, TypeScript, gewone CSS met variabelen, Lucide en lokale lettertypen via Fontsource. Voor de beperkte bewegingen volstaat CSS. De publieke pagina's renderen op de server. Interactieve filters, menu en formulieren gebruiken React.
- Pas in lib/site.ts naam, kleuren, logo, navigatie, begroeting, beelden, e-mailadres en de publieke ingangen voor activiteiten en reserveringen aan. De moduleopties bedienen de interface en zijn geen autorisatieregels. Pas ook dorpsspecifieke teksten in app/(site), de media in public en de keuzelijst in lib/server/data.ts aan.
- De lokale voorbeelden uit lib/seed.ts verschuiven dagelijks mee. Bewerkingen worden opgeslagen in SQLite. Schakel voorbeelden uit met DORP_DEMO=false. Vervang voor werkelijk gebruik alle illustraties, het voorbeeldblad en de tijdelijke redactie-inhoud. Controleer links, jaartallen en rechten met het bestuur.
- De demo blokkeert indexering. Gebruik SITE_URL uitsluitend bij een goedgekeurde toekomstige productiebuild met het definitieve HTTPS-adres. Daarmee krijgen robots.txt en de sitemap de juiste oorsprong. Het beheer blijft uitgesloten. Zie [architectuur en inventaris](docs/plan.md) en [beveiliging en migratie](docs/backend.md).

De opslag vereist één Node-proces met een blijvend volume. Vóór een serverless deployment zijn een gedeelde database, beheer van uploads, back-ups, privacyafspraken en aanvullende beveiliging nodig. Er is geen live koppeling met externe infrastructuur.
