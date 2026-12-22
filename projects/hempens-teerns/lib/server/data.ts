import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { Item, Kind } from "../types";
import { site, today } from "../site";
import { seed } from "../seed";
import { atomic, db, check } from "./store";
import { board, type User } from "./auth";

export const sections = {
  nieuws: "Nieuwsberichten",
  agenda: "Evenementen",
  verenigingen: "Verenigingen",
  documenten: "Documenten",
  fotos: "Mediabibliotheek",
} satisfies Record<Kind, string>;
export const kinds = Object.keys(sections) as Kind[];
export const photos = {
  kerk: "Kerk",
  weide: "Weide",
  water: "Water",
  bining: "De Bining",
  muziek: "Muziek",
  tuin: "Tuin",
  blad: "Dorpsblad",
  brug: "Brug",
  boot: "Boot",
};
export const images = Object.entries(photos).map(([file, label]) => ({
  src: "/images/" + file + ".webp",
  label,
}));

type Entry = {
  item: Item;
  status: "draft" | "public" | "archive";
  publish: string;
  version: number;
};

function entries(kind: Kind) {
  const values = new Map<string, Entry>();
  for (const item of seed()) {
    if (item.kind === kind)
      values.set(item.id, { item, status: "public", publish: "", version: 0 });
  }
  for (const row of db()
    .prepare("SELECT * FROM content WHERE kind=?")
    .all(kind)) {
    values.set(String(row.id), {
      item: JSON.parse(String(row.data)),
      status: row.status as Entry["status"],
      publish: String(row.publish),
      version: Number(row.version),
    });
  }
  return [...values.values()].filter(
    (e) => !e.item.demo || process.env.DORP_DEMO !== "false",
  );
}

export function list(kind: Kind): Item[] {
  const date = today();
  return entries(kind)
    .filter((e) => e.status === "public" && e.publish <= date)
    .map((e) => e.item)
    .sort((a, b) =>
      kind === "verenigingen"
        ? 0
        : (a.date + a.time).localeCompare(b.date + b.time) *
          (kind === "agenda" ? 1 : -1),
    );
}

export function canRead(user: User, kind: Kind) {
  return (
    user.role !== "club" || ["agenda", "nieuws", "verenigingen"].includes(kind)
  );
}
export function canCreate(user: User, kind: Kind) {
  return (
    canRead(user, kind) && !(user.role === "club" && kind === "verenigingen")
  );
}
function owns(user: User, item: Item) {
  return (
    user.role !== "club" ||
    (Boolean(user.club) &&
      (item.kind === "verenigingen" ? item.id : item.club) === user.club)
  );
}
export function managed(user: User, kind: Kind) {
  check(canRead(user, kind));
  return entries(kind).filter((e) => owns(user, e.item));
}

const link = z.union([
  z.literal(""),
  z.url({ protocol: /^https$/ }).refine((url) => {
    const parsed = URL.parse(url);
    return (
      parsed !== null &&
      url.startsWith("https://") &&
      !parsed.username &&
      !parsed.password
    );
  }),
  z.string().regex(/^\/[a-zA-Z0-9][a-zA-Z0-9/_-]*(?:\.[a-zA-Z0-9]+)?$/),
]);
export const isoTime = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const article = z.object({
  title: z.string().trim().min(2).max(140),
  summary: z.string().trim().min(2).max(600),
  body: z.string().trim().max(12000),
  category: z.string().trim().max(80),
  time: z.union([z.literal(""), isoTime]),
  date: z.union([z.literal(""), z.iso.date()]),
  location: z.string().trim().max(200),
  url: z.string().trim().max(1000).pipe(link),
  image: z
    .string()
    .refine((src) => src === "" || images.some((i) => i.src === src)),
  club: z.string().max(100),
  publish: z.union([z.literal(""), z.iso.date()]),
  status: z.enum(["public", "draft"]),
  weeks: z.coerce.number().int().min(1).max(12),
});
function insert(entry: Entry) {
  const { item, status, publish, version } = entry;
  db()
    .prepare(
      `INSERT INTO content VALUES(?,?,?,?,?,?)
    ON CONFLICT(kind,id) DO UPDATE SET data=excluded.data,status=excluded.status,
    publish=excluded.publish,version=excluded.version`,
    )
    .run(item.kind, item.id, JSON.stringify(item), status, publish, version);
}
export function save(user: User, kind: Kind, form: Record<string, string>) {
  check(kinds.includes(kind) && canRead(user, kind));
  return atomic(() => {
    const old = form.id
      ? managed(user, kind).find((e) => e.item.id === form.id)
      : undefined;
    check(form.id ? old : canCreate(user, kind));
    check(
      Number(form.version) === (old?.version || 0),
      "Deze versie is verouderd. Herlaad de pagina en controleer de wijzigingen.",
      409,
    );
    if (form.action === "archive") {
      check(old && canCreate(user, kind) && form.confirm === "yes");
      insert({ ...old, status: "archive", version: old.version + 1 });
      return;
    }
    const result = article.safeParse(form);
    check(
      result.success,
      "Controleer titel, inleiding, datum en link. Gebruik een beveiligde link die begint met https://.",
      400,
    );
    const { weeks, status, publish, ...fields } = result.data;
    const club = kind === "nieuws" || kind === "agenda" ? fields.club : "";
    if (club)
      check(
        list("verenigingen").some((c) => c.id === club),
        "Kies een gepubliceerde vereniging.",
        400,
      );
    const item: Item = {
      ...fields,
      club,
      kind,
      id: old?.item.id || randomUUID(),
      demo: old?.item.demo ?? false,
    };
    check(owns(user, item));
    if (user.role === "club" && kind === "verenigingen") {
      check(
        old &&
          old.status === "public" &&
          old.publish === publish &&
          status === "public",
      );
    }
    check(weeks === 1 || (!old && kind === "agenda"));
    if (kind === "agenda")
      check(
        item.time && item.date && item.location,
        "Vul de datum, begintijd en locatie in.",
        400,
      );
    if (kind === "nieuws") check(item.date, "Vul de artikeldatum in.", 400);
    if (kind === "documenten")
      check(
        item.url || item.body,
        "Vul de tekst of de link naar het document in.",
        400,
      );
    if (kind === "fotos") check(item.image, "Kies een afbeelding.", 400);
    for (let i = 0; i < weeks; i++) {
      const occurrence =
        i === 0
          ? item
          : {
              ...item,
              id: randomUUID(),
              date: new Date(Date.parse(item.date) + 604800000 * i)
                .toISOString()
                .slice(0, 10),
            };
      check(
        z.iso.date().safeParse(occurrence.date).success || !i,
        "Ongeldige herhaaldatum.",
        400,
      );
      insert({
        item: occurrence,
        status,
        publish,
        version: (old?.version || 0) + 1,
      });
    }
  });
}

const requestSchema = z.strictObject({
  type: z.enum(["contact", "activiteit", "reservering"]),
  name: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[^\n\r]+$/),
  email: z.email().max(254),
  message: z.string().trim().min(3).max(3000),
  date: z.union([z.literal(""), z.iso.date()]),
  time: z.union([z.literal(""), isoTime]),
});
export function reservations() {
  return db()
    .prepare(
      "SELECT date,time FROM requests WHERE type='reservering' AND status='akkoord' ORDER BY date,time",
    )
    .all()
    .map((row) => ({ date: String(row.date), time: String(row.time) }));
}
function available(date: string, time: string) {
  check(
    !db()
      .prepare(
        `SELECT 1 FROM requests WHERE type='reservering' AND status='akkoord' AND date=? AND time=?`,
      )
      .get(date, time),
    "Dit uur is al gereserveerd. Kies een ander tijdstip.",
    409,
  );
}
export function submit(input: unknown) {
  const parsed = requestSchema.safeParse(input);
  check(
    parsed.success,
    "Controleer je naam, e-mailadres en bericht (3 tot 3000 tekens).",
    400,
  );
  const { type, name, email, message, date, time } = parsed.data;
  check(
    type !== "reservering" || site.modules.booking,
    "Reserveren is tijdelijk uitgeschakeld.",
    403,
  );
  check(
    type !== "activiteit" || site.modules.submissions,
    "Aanmelden is tijdelijk uitgeschakeld.",
    403,
  );
  if (type === "contact")
    check(!date && !time, "Laat de datum en tijd leeg.", 400);
  else {
    const now = new Intl.DateTimeFormat("nl-NL", {
      timeZone: "Europe/Amsterdam",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
    check(
      date && time && date + time > today() + now,
      "Kies een datum en tijd in de toekomst.",
      400,
    );
  }
  atomic(() => {
    if (type === "reservering") {
      check(time.endsWith(":00"), "Kies een heel uur.", 400);
      available(date, time);
    }
    const duplicate = db()
      .prepare(
        `SELECT 1 FROM requests WHERE type=? AND email=? AND message=? AND date=? AND time=? AND status='open'`,
      )
      .get(type, email, message, date, time);
    if (!duplicate)
      db()
        .prepare("INSERT INTO requests VALUES(?,?,?,?,?,?,?,'open',?)")
        .run(randomUUID(), type, name, email, message, date, time, Date.now());
  });
}

type Submission = z.infer<typeof requestSchema> & {
  id: string;
  status: string;
  created: number;
};
export function inbox(user: User) {
  check(board(user));
  return db()
    .prepare(
      "SELECT * FROM requests ORDER BY (status='open') DESC, created DESC",
    )
    .all() as Submission[];
}
export function decide(
  user: User,
  id: string,
  status: string,
  confirm: string,
) {
  check(board(user));
  atomic(() => {
    const row = db().prepare("SELECT * FROM requests WHERE id=?").get(id);
    check(row, "Dit verzoek bestaat niet meer.", 404);
    if (status === "wissen") {
      check(confirm === "yes" && row.status !== "akkoord");
      db().prepare("DELETE FROM requests WHERE id=?").run(id);
      return;
    }
    if (row.type === "reservering") {
      check(
        (row.status === "open" && ["akkoord", "afgewezen"].includes(status)) ||
          (row.status === "akkoord" &&
            status === "geannuleerd" &&
            confirm === "yes"),
        "Controleer de reserveringsstatus.",
        409,
      );
      if (status === "akkoord") available(String(row.date), String(row.time));
    } else check(row.status === "open" && status === "afgehandeld");
    db().prepare("UPDATE requests SET status=? WHERE id=?").run(status, id);
  });
}
