import { images, list, canCreate, managed } from "../../lib/server/data";
import type { User } from "../../lib/server/auth";
import type { Kind } from "../../lib/types";
import { displayDate, today } from "../../lib/site";
import Form from "./form";
import s from "./beheer.module.css";

export function Hidden({
  values,
}: {
  values: Record<string, string | number>;
}) {
  return (
    <>
      {Object.entries(values).map(([name, value]) => (
        <input key={name} name={name} value={value} type="hidden" />
      ))}
    </>
  );
}
export function Clubs({ value = "" }: { value?: string }) {
  return (
    <label>
      Vereniging
      <select name="club" defaultValue={value}>
        <option value="">Geen vereniging</option>
        {list("verenigingen").map((item) => (
          <option value={item.id} key={item.id}>
            {item.title}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function Editor({
  kind,
  user,
  id,
}: {
  kind: Kind;
  user: User;
  id?: string;
}) {
  const items = managed(user, kind);
  const create = canCreate(user, kind);
  const current = items.find((e) => e.item.id === id);
  const item = current?.item;
  const url = "/beheer?tab=" + kind;
  const agenda = kind === "agenda";
  if (!id)
    return (
      <>
        {create && (
          <a className={s.button} href={url + "&edit=new"}>
            Nieuw toevoegen
          </a>
        )}
        {items.length === 0 && <p>Hier staat nog niets.</p>}
        {items.map(({ item, status, publish }) => (
          <a
            className={s.row}
            key={item.id}
            href={url + "&edit=" + encodeURIComponent(item.id)}
          >
            {item.image && <img src={item.image} alt="" loading="lazy" />}
            <span>
              <strong>{item.title}</strong>
              <small>
                {item.demo ? "Voorbeeld · " : ""}
                {status === "archive"
                  ? "Gearchiveerd"
                  : status === "draft"
                    ? "Concept"
                    : publish > today()
                      ? "Gepland voor " + displayDate(publish)
                      : "Openbaar"}
                {agenda && " · " + displayDate(item.date) + " · " + item.time}
              </small>
            </span>
            <span className={s.under}>Bewerken</span>
          </a>
        ))}
      </>
    );
  if (!current && !(id === "new" && create))
    return <p>Dit onderdeel is niet beschikbaar.</p>;
  const meta = { id: item?.id || "", kind, version: current?.version || 0 };
  return (
    <>
      <a className={s.under} href={url}>
        Terug naar de lijst
      </a>
      {item?.demo && (
        <p>Dit is voorbeeldinhoud. Maak voor eigen inhoud een nieuw bericht.</p>
      )}
      <Form preview>
        <Hidden values={{ ...meta, action: "save" }} />
        <label>
          Titel
          <input
            name="title"
            defaultValue={item?.title}
            required
            minLength={2}
            maxLength={140}
          />
        </label>
        <label>
          Inleiding
          <textarea
            name="summary"
            defaultValue={item?.summary}
            rows={3}
            minLength={2}
            maxLength={600}
            required
          />
        </label>
        <label>
          Tekst
          <textarea
            name="body"
            defaultValue={item?.body}
            rows={7}
            maxLength={12000}
          />
        </label>
        <div className={s.split}>
          <label>
            {kind === "fotos" ? "Album" : "Categorie"}
            <input
              name="category"
              defaultValue={item?.category}
              maxLength={80}
            />
          </label>
          <label>
            Datum
            <input
              name="date"
              type="date"
              required
              defaultValue={item?.date || today()}
            />
          </label>
          {agenda ? (
            <label>
              Begintijd
              <input
                type="time"
                name="time"
                required
                defaultValue={item?.time}
              />
            </label>
          ) : (
            <Hidden values={{ time: "" }} />
          )}
          <label>
            Locatie
            <input
              name="location"
              defaultValue={item?.location}
              maxLength={200}
              required={agenda}
            />
          </label>
          {agenda && !item ? (
            <label>
              Aantal weken, inclusief de eerste
              <input
                name="weeks"
                type="number"
                defaultValue={1}
                min={1}
                max={12}
                required
              />
              <small>Elke week krijgt een eigen bericht.</small>
            </label>
          ) : (
            <Hidden values={{ weeks: 1 }} />
          )}
          {(agenda || kind === "nieuws") && user.role !== "club" ? (
            <Clubs value={item?.club} />
          ) : (
            <Hidden values={{ club: user.club }} />
          )}
        </div>
        <label>
          {kind === "documenten"
            ? "Link naar document of vul de tekst hierboven in"
            : "Weblink (optioneel)"}
          <input
            name="url"
            inputMode="url"
            defaultValue={item?.url}
            placeholder="https://"
            maxLength={1000}
          />
        </label>
        <fieldset>
          <legend>Afbeelding · tijdelijke illustraties</legend>
          <div className={s.pictures}>
            {images.map(({ src, label }) => (
              <label key={src}>
                <img src={src} alt="" loading="lazy" />
                <input
                  type="radio"
                  name="image"
                  value={src}
                  required
                  defaultChecked={(item?.image || images[0].src) === src}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {user.role === "club" && kind === "verenigingen" ? (
          <>
            <p>
              Wijzigingen aan je profiel worden direct zichtbaar als het al
              gepubliceerd is.
            </p>
            <Hidden
              values={{ status: "public", publish: current?.publish || "" }}
            />
          </>
        ) : (
          <div className={s.split}>
            <label>
              Status
              <select
                name="status"
                defaultValue={current?.status === "public" ? "public" : "draft"}
              >
                <option value="draft">Concept</option>
                <option value="public">Publiceren</option>
              </select>
            </label>
            <label>
              Zichtbaar vanaf
              <input
                type="date"
                name="publish"
                defaultValue={current?.publish}
              />
              <small>
                Laat leeg voor directe publicatie. Een concept blijft verborgen.
              </small>
            </label>
          </div>
        )}
        <button>Opslaan</button>
      </Form>
      {item && create && current?.status !== "archive" && (
        <details>
          <summary>Archiveren</summary>
          <Form>
            <Hidden values={{ ...meta, action: "archive" }} />
            <label>
              <input type="checkbox" name="confirm" value="yes" required />{" "}
              Verberg dit item op de website. Je kunt het later herstellen.
            </label>
            <button className={s.danger}>Archiveren</button>
          </Form>
        </details>
      )}
    </>
  );
}
