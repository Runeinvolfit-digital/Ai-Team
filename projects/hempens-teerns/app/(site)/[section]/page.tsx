import { notFound } from "next/navigation";
import { pages, site, today } from "@/lib/site";
import { list, reservations } from "@/lib/server/data";
import { upcoming } from "@/lib/upcoming";
import { Cards } from "@/components/Cards";
import { Agenda } from "@/components/Agenda";
import Request from "@/components/Request";
import Archive from "@/components/Archive";
type Props = {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ type?: string; over?: string }>;
};
const intro: Record<string, string> = {
  "onze-dorpen":
    "Welkom in Hempens en Teerns. Van het dorpshuis tot het dorpsblad, hier vind je wat onze dorpen verbindt.",
  geschiedenis:
    "Welke verhalen uit Hempens en Teerns mogen niet verloren gaan?",
  nieuws: "Lees wat er speelt en waar je een handje kunt helpen.",
  agenda: "Wat is er te doen in Hempens en Teerns?",
  verenigingen: "Ontdek welke groepen bij je passen en hoe je mee kunt doen.",
  "de-bining":
    "Ons dorpshuis is een plek om elkaar te ontmoeten. Bekijk de activiteiten of vraag een ruimte aan.",
  dorpsbelang:
    "Een plan voor de buurt, een vraag aan het bestuur of zin om mee te helpen?",
  bregenijs:
    "Blader door het digitale dorpsblad en de documenten van de dorpen.",
  fotoarchief:
    "Verken de albums per categorie. In afwachting van beeldtoestemming zie je hier uitsluitend tijdelijke AI-illustraties.",
  contact:
    "Stel een vraag, meld je aan als vrijwilliger of deel een idee met het dorpsbestuur.",
  privacy: "Hoe deze lokale testomgeving met je gegevens omgaat.",
};
export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  return { title: pages["/" + section], description: intro[section] };
}
export default async function Page({ params, searchParams }: Props) {
  const { section: s } = await params,
    query = await searchParams;
  const title = pages["/" + s];
  if (!title) notFound();
  const images: Record<string, string> = {
    "onze-dorpen": "meer",
    geschiedenis: "kerk",
    dorpsbelang: "brug",
    "de-bining": "bining",
  };
  const subject =
    typeof query.over === "string"
      ? list("verenigingen").find((x) => x.id === query.over)?.title
      : "";
  return (
    <div className="inner wrap">
      <a href="/" className="back">
        Home
      </a>
      <div className={"lead " + (images[s] ? "split" : "")}>
        <div>
          <h1>{title}</h1>
          <p>{intro[s]}</p>
          {s === "de-bining" && site.modules.booking && (
            <a href="#aanvraag" className="btn">
              Bekijk beschikbaarheid
            </a>
          )}
        </div>
        {images[s] && <img src={"/images/" + images[s] + ".webp"} alt="" />}
      </div>
      {s === "agenda" && <Agenda items={upcoming()} start={today()} />}
      {s === "verenigingen" && <Cards items={list("verenigingen")} />}
      {s === "nieuws" && <Archive items={list("nieuws")} />}
      {s === "bregenijs" && <Archive items={list("documenten")} />}
      {s === "fotoarchief" && <Archive items={list("fotos")} />}
      {s === "contact" && (
        <Request
          start={today()}
          subject={subject}
          activity={site.modules.submissions && query.type === "activiteit"}
        />
      )}
      {s === "de-bining" && (
        <>
          <h2>In {site.hall}</h2>
          <Cards
            items={upcoming().filter(
              (e) => e.location.toLowerCase() === site.hall.toLowerCase(),
            )}
          />
          {site.modules.booking && (
            <section className="block" id="aanvraag">
              <h2>Ruimte aanvragen</h2>
              <p>
                Een aanvraag geldt voor één uur. Het bestuur beoordeelt de
                aanvraag. De kalender toont alleen goedgekeurde reserveringen in
                deze demo.
              </p>
              <Request start={today()} booked={reservations()} />
            </section>
          )}
        </>
      )}
      {s === "onze-dorpen" && (
        <>
          <section className="prose">
            <h2>Een eigen dorpsblad</h2>
            <p>
              In Brêgenijs is ruimte voor verhalen van bewoners. Heb je een
              herinnering aan Hempens of Teerns? Deel je idee met de redactie
              via het contactformulier.
            </p>
          </section>
          <div className="directory">
            {[
              "/geschiedenis",
              "/bregenijs",
              "/fotoarchief",
              "/dorpsbelang",
              "/de-bining",
              "/verenigingen",
            ].map((path) => (
              <a key={path} href={path}>
                {pages[path]}
              </a>
            ))}
          </div>
        </>
      )}
      {s === "geschiedenis" && (
        <div className="prose">
          <h2>Het dorpsarchief</h2>
          <p>
            De historische tijdlijn wacht op gecontroleerde bronnen. Heb je een
            oude kaart, een gedateerde foto of een passage uit het dorpsblad?
            Vertel ons waar het stuk vandaan komt en wie de rechten heeft.
          </p>
          <a className="btn" href="/contact">
            Een bron aanmelden
          </a>
        </div>
      )}
      {s === "dorpsbelang" && (
        <>
          <div className="prose">
            <h2>Meedenken en meedoen</h2>
            <p>
              Omschrijf wat er speelt, waar het om gaat en wie je bij het plan
              wilt betrekken. Deel geen persoonsgegevens van anderen.
            </p>
            <a className="btn" href="/contact">
              Schrijf aan het bestuur
            </a>
          </div>
          <h2>Vrijwilligers gezocht</h2>
          <Cards
            items={list("nieuws").filter((e) => e.category === "Vrijwilligers")}
          />
        </>
      )}
      {s === "privacy" && (
        <div className="prose">
          <h2>Gebruik fictieve gegevens</h2>
          <p>
            Deze demonstratie is bedoeld voor lokale tests. Bij een bericht of
            aanvraag bewaren we je naam, e-mailadres, bericht en eventueel datum
            en tijd in de lokale database. Alleen beheerders met bestuursrechten
            kunnen die inzendingen bekijken. In de kalender verschijnen
            uitsluitend bezette momenten.
          </p>
          <h2>Opslag en cookies</h2>
          <p>
            De demo verstuurt geen e-mail en gebruikt geen advertentie- of
            analysecookies. Bij inloggen in het beheer wordt een noodzakelijke
            sessiecookie geplaatst. De server beperkt het aantal aanvragen om
            misbruik tegen te gaan.
          </p>
          <h2>Verwijderen en vragen</h2>
          <p>
            Inzendingen blijven bewaard tot het bestuur ze verwijdert of de
            lokale testdatabase wordt gewist. Vraag de demonstratiebeheerder om
            inzage of verwijdering. De beheerder moet vóór livegang de
            verantwoordelijke organisatie, grondslagen, contactroute,
            bewaartermijnen en klachtenprocedure vastleggen.
          </p>
        </div>
      )}
    </div>
  );
}
