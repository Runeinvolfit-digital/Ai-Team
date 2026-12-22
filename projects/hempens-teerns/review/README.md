# Lokale ontwerp- en kwaliteitscontrole

Geteste bron op site/hempens-teerns is [fcb52c8](https://github.com/Runeinvolfit-digital/Ai-Team/commit/fcb52c8f9f16311dc942e1a10d3a0d71258ff500). Productiebuild op de lokale cloudmachine, 22 december 2026 tussen 21.01 en 21.03 UTC volgens de machineklok. Geen deployment. Alleen SSH is beschikbaar. Zonder geautoriseerde HTTP-preview is het werk volgens de agencyregels nog niet extern reviewbaar opgeleverd.

[Voorstel aan het dorpsbestuur](Hempens-Teerns.pdf) · [desktop](1440/) · [mobiel](390/). Beide mappen bevatten 35 volledige schermbeelden van bereikbare routes inclusief de inlogpagina, plus tien ingelogde beheerschermen op een aparte lokale testdatabase met fictief account. De schermen zijn 1440 × 940 en 390 × 844, met de hele scrollhoogte vastgelegd. De kalenderdata horen bij de testdag.

## Bewijs

- Productiebuild en TypeScript geslaagd. npm audit meldde nul bekende kwetsbaarheden op het meetmoment. Dit is geen beveiligingscertificering.
- Alle zeven servertests geslaagd, inclusief rollen, sessies, publicatiestatus, dubbele goedkeuring, invoercontrole, herkomst en snelheidslimiet.
- Tien van tien Playwright-tests geslaagd in Chromium. Alle 35 gevonden routes op 1440, 820 en 390 pixels hadden een succesvolle respons, één hoofdkop en geen horizontale overloop, consolefouten of foutresponses. De ingelogde beheerschermen zijn aanvullend op 1440 en 390 pixels gecontroleerd. De opnamen tonen geen echte persoonsgegevens.
- Mobiel menu, zoeken, Escape, toetsenbord, gereduceerde beweging, wisselen van landschap, agenda, categorie, terugnavigatie, maandwisseling, archief, drie formulieren, validatie, aanmelden, concept, voorbeeld, publiceren, archiveren en afmelden getest. De eerste testronde had drie dubbelzinnige selectors. Specifiekere rollen en exacte namen maakten de taken reproduceerbaar.
- Axe op homepage, agenda, contact, De Bining, nieuws en beheeraanmelding vond bij de geteste WCAG A/AA-regels geen overtredingen. Een volledige handmatige WCAG-audit, andere browserengines en veldmetingen blijven open.

## Mobiele metingen

Lighthouse 13.9.1 op de lokaal gebouwde homepage, standaard gesimuleerde mobiele omstandigheden. Drie nieuwe metingen na de optimalisaties.

| Maatstaf | Eerste | Tweede | Derde | Mediaan |
| --- | ---: | ---: | ---: | ---: |
| Performance | 91 | 87 | 96 | 91 |
| Toegankelijkheid | 100 | 100 | 100 | 100 |
| Best practices | 100 | 100 | 100 | 100 |
| SEO | 66 | 66 | 66 | 66 |
| LCP in seconden | 1,7 | 3,4 | 1,7 | 1,7 |
| CLS | 0 | 0,001 | 0,001 | 0,001 |
| Totale blokkeertijd in ms | 380 | 240 | 230 | 240 |

De eerste ontwerpversie scoorde 77 op performance en 96 op toegankelijkheid. Het mobiele openingsbeeld ging van 331 kB WebP naar circa 43 kB AVIF. De kop kreeg meer contrast. Het prestatiedoel 95 is niet consistent gehaald. Analyseer bij verdere optimalisatie de JavaScript-belasting. De enige aftrek bij SEO was de bewuste blokkade van indexering. INP is niet gemeten. Er zijn geen productiegegevens.

## Onafhankelijke beoordeling

De coördinator controleerde compositie, visuele identiteit, uitsneden, typografie en interacties op de geïmplementeerde versie. Een onafhankelijke reviewer die geen code schreef, doorliep vervolgens de agendataak met toetsenbord en touch op 1440, 390 en 320 pixels. De beoordeling beschrijft de eerste geïntegreerde versie vóór herstel.

| Criterium | Gewicht | Cijfer | Waarneming |
| --- | ---: | ---: | --- |
| Identiteit | 20% | 9,5 | Dorpssilhouet, Friese begroeting en geschilderd landschap |
| Gebruiksgemak | 20% | 8,5 | Activiteit zelfstandig gevonden, oorspronkelijke selectie ging verloren bij teruggaan |
| Afwerking | 15% | 9 | Rustig ritme, veel lege ruimte naast de kalender |
| Mobiel | 15% | 9 | Touch werkt op beide smalle formaten, vijf snelkoppelingen dicht bijeen op 390 px |
| Techniek | 15% | 7,5 | Rollen en transacties gecontroleerd, formulier zonder JavaScript vroeg om herstel |
| Performance en toegankelijkheid | 10% | 7,5 | Zichtbare focus en reduced motion, eerste LCP 6,1 s |
| Content en SEO | 5% | 7,5 | Voorbeelden gelabeld, metadata aanwezig, broncontrole en indexering open |

Gewogen intern oordeel vóór herstel 8,55/10. Geen nieuwe totaalscore toegekend.

**Hersteld en hergecontroleerd**. De oorspronkelijke formulierterugval kon gegevens via GET in de URL plaatsen. Zonder JavaScript is de knop nu uitgeschakeld en de methode POST. Het beheerscherm gebruikte al POST. De coördinator heeft de onafhankelijke tests opnieuw gedraaid. Teruggaan behoudt nu de geselecteerde dag op alle drie geteste breedtes en de kalender beperkt resultaten tot de juiste maand. Escape sluit ook een ingevuld zoekveld. De aanvullende regressietests zijn geslaagd.

**Open voor bestuur en projectleiding**. De proxy weigert de oorspronkelijke website met HTTP 403. De inventaris is gebaseerd op de briefing. Bevestig eerst de bronnen, privacyverklaring, mediarechten, contactgegevens en migratie. De redactie bepaalt de echte inhoud. Het technische team moet voor ingebruikname de opslag, distributie, strengere CSP, toegangsbeveiliging, bewaartermijnen en monitoring inrichten. Productiepublicatie vereist een apart besluit.
