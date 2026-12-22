# Dorpsbeheer en gegevensbescherming

## Beheer activeren

1. Gebruik Node.js 24 en een lokale installatie met `npm ci`. Maak in de projectmap een privébestand `.env.local` met `ADMIN_EMAIL` en `ADMIN_PASSWORD`. Gebruik voor een demonstratie een fictief adres op example.invalid en een unieke, willekeurig gegenereerde wachtzin van 14 tot 128 tekens. Deel geen wachtwoorden via Git.
2. Start `npm run dev` en open `/beheer` via localhost of 127.0.0.1. Bij een lege database maakt de eerste inlogpoging het eerste beheerdersaccount aan met de ingestelde gegevens. Zonder configuratie blijft de toegang gesloten.
3. Verwijder na de eerste succesvolle aanmelding beide variabelen, herstart de server en wijzig de wachtzin via **Instellingen**. Alle sessies van dat account eindigen bij deze wijziging. Een bestaande database negeert de opstartgegevens. Er is geen herstel via e-mail.
4. Maak via **Gebruikers** indien nodig aparte accounts aan. Een rolwijziging verloopt via toegang intrekken en een nieuw account aanmaken. Het eigen account kan niet worden verwijderd.

| Rol | Bevoegdheid |
| --- | --- |
| Super Administrator | Alle onderdelen inclusief accounts aanmaken en toegang intrekken |
| Dorpsbestuur | Redactie, aanvragen en reserveringsbesluiten |
| Redacteur | Nieuws, evenementen, verenigingen, documenten en beeldarchief |
| Verenigingsbeheerder | Eigen gepubliceerd profiel bewerken en eigen nieuws en evenementen beheren |

De eigen wachtzin is voor alle rollen instelbaar. Alleen bestuur en beheer lezen de inbox. De server toetst de rol, de bestaande eigenaar én de aangeleverde vereniging. Een verenigingsaccount vereist een gepubliceerde vereniging.

## Werkstromen

- Kies **Nieuw toevoegen**, controleer **Voorbeeld bekijken** en sla op als concept. Kies **Publiceren** en eventueel een startdatum. De site controleert zichtbaarheid bij elke dynamische weergave volgens Europe/Amsterdam. Een toekomstige artikeldatum alleen plant de publicatie niet. Archiveren verbergt inhoud met bevestiging. Herstellen kan door opnieuw op te slaan. Een verouderde versie geeft status 409.
- Een evenement kan bij aanmaak tot twaalf opeenvolgende weken beslaan. De weken worden in één transactie opgeslagen en zijn daarna apart te bewerken. De mediabibliotheek beheert archiefkaarten en albums met lokale illustraties. De beheerder kan documenten als tekst of link invoeren. Nieuwe bestanden vereisen voorafgaande rechtencontrole en toevoeging aan de lokale beeldlijst in `lib/server/data.ts`. Publieke uploads zijn uitgeschakeld.
- `POST /api/aanvraag` ontvangt JSON met type, name, email, message, date en time. Gebruik contact met lege datum en tijd, activiteit met toekomstige datum en tijd, of reservering op een toekomstig heel uur. Openstaande identieke verzoeken worden samengevoegd. Goedkeuren blokkeert één uur. Een unieke index voorkomt dubbele goedkeuring. De openbare agenda ontvangt uitsluitend datum en tijd. Annuleer eerst een goedgekeurde boeking om het verzoek daarna te wissen. Contact en activiteiten worden handmatig afgehandeld. Publiceer nooit de persoonsgegevens van de afzender zonder toestemming.
- `POST /api/beheer` verwerkt sessies, redactie, accounts en besluiten. Er wordt geen e-mail verstuurd. Koppel eventuele latere bevestigingen aan een transactionele verzendwachtrij met unieke sleutel per aanvraag en statuswijziging.

## Opslag en grenzen

SQLite via node:sqlite bewaart accounts, sessies, inhoud, verzoeken en limieten op één vertrouwde machine. `DORP_DB` is standaard `.data/platform.sqlite`. Gebruik een schrijfbare, afgeschermde map buiten public. Voorbeeldinhoud uit `lib/seed.ts` wordt bij lezen samengevoegd met lokale wijzigingen. Zet `DORP_DEMO=false` om voorbeelden inclusief wijzigingen eraan te verbergen. Maak voor eigen inhoud nieuwe records en verbind deze met eigen verenigingen. Deze instelling verwijdert geen illustraties of teksten elders op de website.

Gebruik geen vluchtige serverless opslag. Kies voor meerdere instanties eerst een gedeelde database zoals PostgreSQL. Neem bij migratie primaire sleutels, versiecontrole, transacties, unieke tijdsloten en autorisatietests over. Maak vóór wijzigingen een versleutelde SQLite-back-up via de back-up-API of kopieer bij gestopte server de volledige datamap inclusief eventuele WAL-bestanden. Controleer herstel op een aparte locatie. Bij terugdraaien moeten applicatie en gegevensversie overeenkomen.

## Dreigingen en beheersmaatregelen

| Risico | Aanpak en resterende aandacht |
| --- | --- |
| Overname van een account | Scrypt met willekeurig zout, 256-bits sessietokens, alleen tokenhashes in opslag, acht uur geldigheid, HttpOnly, SameSite Strict en Secure op HTTPS. Intrekking wist de bijbehorende sessies. Voeg vóór gebruik met echte gegevens MFA en een gecontroleerd herstelproces toe. |
| Misbruik van formulieren | Expliciete Origin-controle. Standaard alleen loopback op dezelfde host en poort. Stel bij een geautoriseerde HTTPS-testomgeving `DORP_ORIGIN` in op de exacte origin zonder afsluitende slash. De limieten per tien minuten zijn 30 formulieren, 180 beheeracties en daarbinnen 12 aanmeld- of wachtwoordacties. Standaard delen alle bezoekers deze limieten. Gebruik `DORP_TRUST_IP=true` uitsluitend achter een afgeschermde proxy die X-Real-IP overschrijft. Beperk ook verkeer aan de netwerkgrens. |
| Invoer en gegevenslekken | Begrensde verzoeken, Zod-validatie, gebonden SQL-parameters, React-tekstweergave en gecontroleerde media. Externe links vereisen HTTPS en redactionele controle. Er worden geen verzoekteksten in foutlogs geschreven. |
| Privacy en continuïteit | Gebruik alleen fictieve testgegevens. Wissen van verzoeken is handmatig. Leg voor productie bewaartermijnen, grondslag, toegangscontrole, back-upverwijdering, auditlog en incidentmelding vast. Beperk bestandstoegang en versleutel de schijf. |

## Controle

`npm run test:server` gebruikt een eigen database in het geheugen. De tests bestrijken rollen, sessies, planningen, invoer, conflicten, reserveringen, limieten en beide HTTP-routes. Voor `npx playwright test tests/backend.spec.ts` moeten de testserver en testloper dezelfde tijdelijke ADMIN_EMAIL en ADMIN_PASSWORD ontvangen. Gebruik voor de testserver altijd een nieuwe, wegwerpbare DORP_DB op localhost. De proef laat een gearchiveerd nieuwsbericht achter. De browsertest wordt overgeslagen wanneer de inlogvariabelen ontbreken.
