import { cookies } from "next/headers";
import {
  BookOpen,
  Calendar,
  FileText,
  House,
  Images,
  Inbox as InboxIcon,
  Newspaper,
  Settings,
  UserRound,
  Users,
} from "lucide-react";
import {
  current,
  configured,
  accounts,
  cookieName,
  roles,
  board,
  type User,
} from "../../lib/server/auth";
import {
  kinds,
  sections,
  canRead,
  managed,
  inbox,
  list,
} from "../../lib/server/data";
import { site, today, displayDate } from "../../lib/site";
import type { Kind } from "../../lib/types";
import Form from "./form";
import Editor, { Clubs, Hidden } from "./editor";
import s from "./beheer.module.css";

export const metadata = {
  title: "Dorpsbeheer",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
const menu = {
  home: "Overzicht",
  ...sections,
  inbox: "Reserveringen en post",
  users: "Gebruikers",
  settings: "Instellingen",
};
const icons = {
  home: House,
  nieuws: Newspaper,
  agenda: Calendar,
  verenigingen: Users,
  documenten: FileText,
  fotos: Images,
  users: UserRound,
  settings: Settings,
  inbox: InboxIcon,
};
const done = {
  save: "Opgeslagen. Controleer de status hieronder.",
  archive: "Gearchiveerd. Kies Bewerken om dit item later terug te plaatsen.",
  request: "Verwerkt. Er is geen e-mail verstuurd.",
  create: "Account aangemaakt.",
  remove: "Account verwijderd en sessies beëindigd.",
};
type Tab = keyof typeof menu;
function allowed(user: User, tab: Tab) {
  if (tab === "settings" || tab === "home") return true;
  if (tab === "inbox") return board(user);
  if (tab === "users") return user.role === "admin";
  return canRead(user, tab);
}

function Password({
  old = false,
  name = "password",
  label = "Wachtwoord",
}: {
  old?: boolean;
  name?: string;
  label?: string;
}) {
  return (
    <label>
      {label}
      <input
        type="password"
        autoComplete={old ? "current-password" : "new-password"}
        name={name}
        required
        minLength={old ? 1 : 14}
        maxLength={128}
      />
      {!old && (
        <small>Gebruik een unieke wachtzin van minimaal 14 tekens.</small>
      )}
    </label>
  );
}
function Address({ login = false }: { login?: boolean }) {
  return (
    <label>
      E-mailadres
      <input
        type="email"
        name="email"
        required
        autoComplete={login ? "username" : "off"}
        maxLength={254}
      />
    </label>
  );
}
function Login({ changed }: { changed: boolean }) {
  return (
    <main className={s.root} id="main">
      <article className={s.login}>
        <div className={s.landscape} />
        <div className={s.welcome}>
          <a href="/" className={s.brand}>
            <BookOpen aria-hidden />
            {site.name}
          </a>
          <h1>Dorpsbeheer</h1>
          {changed && (
            <p role="status">Je wachtwoord is gewijzigd. Log opnieuw in.</p>
          )}
          {configured() ? (
            <Form>
              <Hidden values={{ action: "login" }} />
              <Address login />
              <Password old />
              <button>Inloggen</button>
            </Form>
          ) : (
            <p>
              Het beheer is nog niet ingesteld. De technisch beheerder kan het
              eerste account lokaal activeren.
            </p>
          )}
          <a href="/" className={s.under}>
            Terug naar de dorpswebsite
          </a>
        </div>
      </article>
    </main>
  );
}

function AccountList() {
  const clubs = list("verenigingen");
  return (
    <Form>
      <h2>Nieuw account</h2>
      <Hidden values={{ action: "create" }} />
      <Address />
      <Password />
      <div className={s.split}>
        <label>
          Rol
          <select name="role" defaultValue="editor">
            {Object.entries(roles).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <Clubs />
      </div>
      <small>
        Een verenigingsbeheerder heeft een vereniging nodig en mag alleen die
        vereniging beheren. Bij andere rollen wordt de keuze genegeerd.
        {!clubs.length &&
          " Publiceer eerst een vereniging om deze te kunnen selecteren."}
      </small>
      <button>Account aanmaken</button>
    </Form>
  );
}

function UsersPanel({ user }: { user: User }) {
  return (
    <>
      {accounts().map((account) => (
        <div key={account.email} className={s.entry}>
          <strong>{account.email}</strong>
          <small>
            {roles[account.role]}{" "}
            {account.club &&
              " · " +
                (list("verenigingen").find((c) => c.id === account.club)
                  ?.title || account.club)}
          </small>
          {account.email !== user.email && (
            <details>
              <summary>Toegang intrekken</summary>
              <Form>
                <Hidden values={{ action: "remove", email: account.email }} />
                <label>
                  <input type="checkbox" name="confirm" value="yes" required />{" "}
                  Verwijder dit account en beëindig alle sessies.
                </label>
                <button className={s.danger}>Definitief verwijderen</button>
              </Form>
            </details>
          )}
        </div>
      ))}
      <AccountList />
    </>
  );
}

function Requests({ user }: { user: User }) {
  const entries = inbox(user);
  return (
    <>
      <p>
        Neem zelf contact op met de aanvrager. Er worden geen automatische
        berichten verstuurd.
      </p>
      {!entries.length && <p>Er zijn nog geen aanvragen.</p>}
      {entries.map((item) => {
        const reserved = item.status === "akkoord";
        const booking = item.type === "reservering";
        return (
          <article className={s.entry} key={item.id}>
            <small>
              {new Date(item.created).toLocaleString("nl-NL", {
                timeZone: "Europe/Amsterdam",
              })}{" "}
              · {item.status}
            </small>
            <h2>
              {
                {
                  contact: "Contact",
                  reservering: "Reservering",
                  activiteit: "Activiteit",
                }[item.type]
              }
              {item.date && " · " + displayDate(item.date) + " om " + item.time}
            </h2>
            <strong>{item.name}</strong> · {item.email}
            <p className={s.body}>{item.message}</p>
            {item.status === "open" && (
              <Form>
                <Hidden values={{ action: "request", id: item.id }} />
                {booking ? (
                  <label>
                    Besluit
                    <select name="status" defaultValue="" required>
                      <option value="">Maak een keuze</option>
                      <option value="akkoord">
                        Goedkeuren en uur blokkeren
                      </option>
                      <option value="afgewezen">Afwijzen</option>
                    </select>
                  </label>
                ) : (
                  <Hidden values={{ status: "afgehandeld" }} />
                )}
                <button>
                  {booking ? "Besluit opslaan" : "Markeer als afgehandeld"}
                </button>
              </Form>
            )}
            <details>
              <summary>
                {reserved ? "Reservering annuleren" : "Verzoek verwijderen"}
              </summary>
              <Form>
                <Hidden
                  values={{
                    action: "request",
                    id: item.id,
                    status: reserved ? "geannuleerd" : "wissen",
                  }}
                />
                <label>
                  <input type="checkbox" name="confirm" value="yes" required />{" "}
                  {reserved
                    ? "Maak dit uur weer beschikbaar."
                    : "Wis dit verzoek, inclusief persoonsgegevens."}
                </label>
                <button className={s.danger}>
                  {reserved
                    ? "Annulering bevestigen"
                    : "Definitief verwijderen"}
                </button>
              </Form>
            </details>
          </article>
        );
      })}
    </>
  );
}

function Overview({ user }: { user: User }) {
  return (
    <>
      <p>
        Welkom bij het beheer van {site.name}. Kies een onderdeel om te
        beginnen.
      </p>
      {board(user) && (
        <a className={s.notice} href="/beheer?tab=inbox">
          <InboxIcon aria-hidden />
          Openstaande aanvragen ·{" "}
          {inbox(user).filter((entry) => entry.status === "open").length}
        </a>
      )}
      {kinds
        .filter((kind) => canRead(user, kind))
        .map((kind) => {
          const all = managed(user, kind);
          const draft = all.filter((e) => e.status === "draft").length;
          const live = all.filter(
            (e) => e.status === "public" && e.publish <= today(),
          ).length;
          const upcoming = all.filter(
            (e) => e.status === "public" && e.publish > today(),
          ).length;
          const Icon = icons[kind];
          return (
            <a key={kind} href={"/beheer?tab=" + kind} className={s.row}>
              <Icon aria-hidden />
              <span>
                <strong>{sections[kind]}</strong>
                <small>
                  {live} openbaar · {draft} concept · {upcoming} gepland
                </small>
              </span>
            </a>
          );
        })}
    </>
  );
}
function SettingsPanel({ user }: { user: User }) {
  return (
    <>
      <p>
        {user.email} · {roles[user.role]}
      </p>
      <Form>
        <Hidden values={{ action: "password" }} />
        <h2>Wachtwoord wijzigen</h2>
        <Password old name="old" label="Huidig wachtwoord" />
        <Password label="Nieuw wachtwoord" />
        <small>Alle sessies van dit account worden beëindigd.</small>
        <button>Wijzigen en uitloggen</button>
      </Form>
    </>
  );
}

export default async function Panel({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; edit?: string; done?: string }>;
}) {
  const params = await searchParams;
  const user = current((await cookies()).get(cookieName)?.value);
  if (!user) return <Login changed={params.done === "password"} />;
  const tabs = (Object.keys(menu) as Tab[]).filter((tab) => allowed(user, tab));
  const tab = tabs.find((key) => key === params.tab) || "home";
  return (
    <main className={s.root} id="main">
      <div className={s.shell}>
        <aside className={s.sidebar}>
          <a href="/" className={s.brand}>
            <BookOpen aria-hidden />
            {site.name}
          </a>
          <nav aria-label="Beheer">
            {tabs.map((key) => {
              const Icon = icons[key];
              return (
                <a
                  key={key}
                  href={"/beheer?tab=" + key}
                  aria-current={tab === key ? "page" : undefined}
                >
                  <Icon size={19} aria-hidden />
                  {menu[key]}
                </a>
              );
            })}
          </nav>
          <small>{roles[user.role]}</small>
          <Form>
            <Hidden values={{ action: "logout" }} />
            <button className={s.logout}>Uitloggen</button>
          </Form>
        </aside>
        <section className={s.content}>
          <a className={s.under} href="/">
            Dorpswebsite bekijken
          </a>
          <h1>{menu[tab]}</h1>
          {params.done && Object.hasOwn(done, params.done) && (
            <p role="status" className={s.notice}>
              {done[params.done as keyof typeof done]}
            </p>
          )}
          {tab === "home" ? (
            <Overview user={user} />
          ) : tab === "users" ? (
            <UsersPanel user={user} />
          ) : tab === "settings" ? (
            <SettingsPanel user={user} />
          ) : tab === "inbox" ? (
            <Requests user={user} />
          ) : (
            <Editor user={user} kind={tab as Kind} id={params.edit} />
          )}
        </section>
      </div>
    </main>
  );
}
