import { Clock3, MapPin } from "lucide-react";
import { displayDate } from "@/lib/site";
import type { Item } from "@/lib/types";
export function Demo({ item }: { item: Item }) {
  return item.demo ? <small className="demo">Voorbeeld</small> : null;
}
export function Cards({ items }: { items: Item[] }) {
  return items.length ? (
    <div className="cards">
      {items.map((e) => (
        <article key={e.id}>
          <a
            href={
              "/" +
              (e.kind === "documenten"
                ? "bregenijs"
                : e.kind === "fotos"
                  ? "fotoarchief"
                  : e.kind) +
              "/" +
              e.id
            }
          >
            <div className="picture">
              <img loading="lazy" src={e.image || "/images/brug.webp"} alt="" />
              {e.kind === "agenda" && (
                <time dateTime={e.date}>
                  {displayDate(e.date, { day: "2-digit" })}
                  <span>
                    {displayDate(e.date, { month: "short" }).replace(".", "")}
                  </span>
                </time>
              )}
            </div>
            <div className="meta">
              {e.kind === "agenda" ? (
                <>
                  <Clock3 />
                  {e.time} <MapPin />
                  {e.location}
                </>
              ) : e.kind === "nieuws" ? (
                displayDate(e.date)
              ) : (
                e.category
              )}
              <Demo item={e} />
            </div>
            <h3>{e.title}</h3>
            <p>{e.summary}</p>
          </a>
        </article>
      ))}
    </div>
  ) : (
    <p>Hier staan op dit moment geen berichten.</p>
  );
}
