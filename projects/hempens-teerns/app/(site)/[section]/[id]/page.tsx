import { notFound } from "next/navigation";
import { displayDate, pages } from "@/lib/site";
import { list } from "@/lib/server/data";
import { upcoming } from "@/lib/upcoming";
import { Cards, Demo } from "@/components/Cards";
import type { Kind } from "@/lib/types";
type Props = { params: Promise<{ section: string; id: string }> };
const kinds: Record<string, Kind> = {
  agenda: "agenda",
  nieuws: "nieuws",
  verenigingen: "verenigingen",
  bregenijs: "documenten",
  fotoarchief: "fotos",
};
async function find(params: Props["params"]) {
  const { section, id } = await params;
  if (!Object.hasOwn(kinds, section)) notFound();
  const item = list(kinds[section]).find((x) => x.id === id);
  if (!item) notFound();
  return { section, item };
}
export async function generateMetadata({ params }: Props) {
  const { item } = await find(params);
  return {
    title: item.title,
    description: item.summary,
    robots: item.demo ? { index: false } : undefined,
  };
}
export default async function Detail({ params }: Props) {
  const { section, item: e } = await find(params);
  const club = e.club && list("verenigingen").find((c) => c.id === e.club);
  const schema = e.demo
    ? null
    : e.kind === "nieuws"
      ? {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: e.title,
          datePublished: e.date,
          description: e.summary,
        }
      : e.kind === "agenda"
        ? {
            "@context": "https://schema.org",
            "@type": "Event",
            name: e.title,
            startDate: e.date + "T" + e.time,
            location: { "@type": "Place", name: e.location },
            description: e.summary,
          }
        : null;
  return (
    <article className="inner wrap">
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
          }}
        />
      )}
      <a className="back" href={"/" + section}>
        {pages["/" + section]}
      </a>
      <div className="lead split">
        <div>
          <h1>{e.title}</h1>
          <p>{e.summary}</p>
          <div className="meta">
            <Demo item={e} />
            {[
              e.category,
              e.kind !== "verenigingen" && displayDate(e.date),
              e.time,
              e.location,
            ]
              .filter(Boolean)
              .join(" · ")}
          </div>
        </div>
        {e.image && (
          <img
            className={e.kind === "fotos" ? "uncrop" : ""}
            src={e.image}
            alt={e.kind === "fotos" ? e.title : ""}
          />
        )}
      </div>
      <div className="prose">
        <p>{e.body}</p>
        <div className="actions">
          {e.url && (
            <a className="btn" href={e.url}>
              {e.kind === "documenten" ? "Document openen" : "Meer informatie"}
            </a>
          )}
          {club && (
            <a className="textlink" href={"/verenigingen/" + club.id}>
              {club.title}
            </a>
          )}
          {e.kind === "verenigingen" && (
            <a className="btn" href={"/contact?over=" + e.id}>
              Contact opnemen
            </a>
          )}
        </div>
      </div>
      {e.kind === "verenigingen" && (
        <>
          <h2>Activiteiten</h2>
          <Cards items={upcoming().filter((a) => a.club === e.id)} />
          <h2>Nieuws</h2>
          <Cards items={list("nieuws").filter((a) => a.club === e.id)} />
        </>
      )}
    </article>
  );
}
