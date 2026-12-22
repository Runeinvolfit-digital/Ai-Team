import { site } from "@/lib/site";
import { list } from "@/lib/server/data";
import Hero from "@/components/Hero";
import { Plein } from "@/components/Plein";
import { Cards } from "@/components/Cards";
import { upcoming } from "@/lib/upcoming";
export default function Home() {
  const parts = [
    {
      title: "Binnenkort in onze dorpen",
      path: "/agenda",
      link: "Volledige agenda",
      items: upcoming(),
      story: "Onze dorpen",
      text: "Hempens en Teerns delen een dorpshuis, een dorpsblad en dit digitale plein. Hier vind je de verhalen van dorpsgenoten en lees je hoe je zelf kunt meedoen.",
      image: "pad",
      url: "/onze-dorpen",
      cta: "Over Hempens en Teerns",
    },
    {
      title: "Actueel dorpsnieuws",
      path: "/nieuws",
      link: "Al het nieuws",
      items: list("nieuws"),
      story: site.hall,
      text: "Een activiteit organiseren of een ruimte aanvragen? Bekijk wat er op de agenda staat en wanneer er plek is in ons dorpshuis.",
      image: "bining",
      url: "/de-bining",
      cta: "Ontdek " + site.hall,
    },
    {
      title: "Verenigingen",
      path: "/verenigingen",
      link: "Alle verenigingen",
      items: list("verenigingen"),
    },
  ];
  return (
    <>
      <Hero />
      <Plein />
      {parts.map((s) => (
        <div key={s.path}>
          <section className="wrap block">
            <div className="row">
              <h2>{s.title}</h2>
              <a className="textlink" href={s.path}>
                {s.link}
              </a>
            </div>
            <Cards items={s.items.slice(0, 3)} />
          </section>
          {s.story && (
            <section className={"story " + s.image}>
              <img loading="lazy" alt="" src={"/images/" + s.image + ".webp"} />
              <div>
                <h2>{s.story}</h2>
                <p>{s.text}</p>
                <a className="btn" href={s.url}>
                  {s.cta}
                </a>
              </div>
            </section>
          )}
        </div>
      ))}
      <section className="join">
        <h2>Samen maken we het dorp</h2>
        <p>Een idee voor de buurt of een paar uur over om te helpen?</p>
        <a className="btn pale" href="/contact">
          Neem contact op
        </a>
      </section>
    </>
  );
}
