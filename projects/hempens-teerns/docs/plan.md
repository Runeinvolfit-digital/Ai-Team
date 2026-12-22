# Hempens-Teerns · opdracht en ontwerpbesluit

Involfit-Digital wil het dorpsbestuur een lokaal werkend concept tonen. Bewoners, ook ouderen, willen snel een datum, vereniging of contact vinden. Vrijwilligers willen achteraf zelf kunnen publiceren. Basis is de aangeleverde masterprompt en de kennisbank op 5932e5e. Bouw in projects/hempens-teerns op site/hempens-teerns, zonder publicatie op het dorpsdomein.

## Inventaris en sitemap
De bestaande site gaf CONNECT 403 via de cloudproxy. Dit is een doelinventaris uit de opdracht, geen crawl. Namen uit de briefing zijn Hempens, Teerns, de Friese begroeting, De Bining, Dorpsbelang en Brêgenijs. Er is geen bevestigde bron voor verenigingen, lokaal nieuws, locaties, contactgegevens, jaartallen, agenda of beeldrechten. Redactie moet die aanleveren en vóór migratie de bestaande URL's, bijlagen en doorverwijzingen controleren. Er staan geen verzonnen historische feiten in de presentatie.

- / → /onze-dorpen → /geschiedenis, /fotoarchief, /bregenijs en /dorpsbelang
- /nieuws, /agenda en /verenigingen → /[rubriek]/[id] met onderlinge koppelingen
- /de-bining → bezetting en aanvraag, /contact → bericht of activiteit
- /privacy en afgeschermd /beheer met eigen navigatie

## Richting en uitvoering
Een informatieportaal met dichte tabellen versnelt naslag maar is minder toegankelijk op mobiel. Een fotomagazine leunt op nog ontbrekende beeldrechten. We kiezen een geïllustreerd dorpsblad met een eigen lijntekening, breed geschilderd Fries landschap, warme papierkleur en stevige, leesbare letters. De landschappen zijn tijdelijke AI-illustraties van een denkbeeldige plek. Direct na de begroeting volgen vijf herkenbare ingangen. Op smalle schermen krijgen de agenda en bediening prioriteit. Het bladeren door het landschap en de maandkalender werkt ook met gereduceerde beweging.

1. Coördinator verzorgt onderzoek, ontwerp, frontend, SEO, toegankelijkheid, integratie en lokale preview. Test via Chromium op telefoon, tablet en desktop, toetsenbord, linkcontrole, formulieren en Lighthouse.
2. Platformagent verzorgt lib/server, app/api en app/beheer, met autorisatie, invoercontrole en tests. Gedeeld contract in lib/types.ts. Next App Router rendert de publieke inhoud op de server. Kleine interactieve onderdelen gebruiken React en CSS. Lokaal Node 24 met SQLite op een blijvend volume omdat er geen PostgreSQL-service is. Voor horizontaal schalen of serverless eerst migreren naar een externe database met transacties en gedeelde sessies.
3. Na integratie onafhankelijke beoordeling en hercontrole. Alleen lokale testomgeving beschikbaar (SSH, geen HTTP-portal). Geen betaalde integraties, echte testgegevens, productiepublicatie of openbare voorbeeldsite.
