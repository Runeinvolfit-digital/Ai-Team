import { test } from "node:test";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { POST as request } from "../app/api/aanvraag/route";
import { POST as admin } from "../app/api/beheer/route";
import {
  list,
  managed,
  save,
  reservations,
  submit,
  decide,
  inbox,
} from "../lib/server/data";
import {
  login,
  current,
  cookieName,
  accounts,
  logout,
  type User,
} from "../lib/server/auth";
import { db } from "../lib/server/store";
import { operate } from "../lib/server/operations";
import { limit } from "../lib/server/http";

process.env.DORP_DB = ":memory:";
process.env.DORP_DEMO = "true";
delete process.env.DORP_ORIGIN;
const secret = () => randomBytes(24).toString("base64url");
const address = "admin@example.invalid";
const initial = secret();
const board: User = { email: "board@example.invalid", role: "board", club: "" };
const editor: User = {
  email: "editor@example.invalid",
  role: "editor",
  club: "",
};
const club: User = {
  email: "sport@example.invalid",
  role: "club",
  club: "groen",
};
const article = {
  id: "",
  version: "0",
  kind: "nieuws",
  title: "Bericht",
  summary: "Inleiding",
  body: "Nieuws",
  category: "Algemeen",
  time: "",
  date: "2030-07-14",
  location: "",
  url: "",
  image: "/images/boot.webp",
  club: "groen",
  publish: "",
  status: "draft",
  weeks: "1",
  action: "save",
};
const booking = {
  type: "reservering",
  name: "Test",
  message: "Proefaanvraag",
  email: "test@example.invalid",
  date: "2099-12-10",
  time: "13:00",
};

test("Geen standaardaccount. Wachtwoord en token worden gehasht, sessies kunnen verlopen en worden ingetrokken.", async () => {
  delete process.env.ADMIN_EMAIL;
  delete process.env.ADMIN_PASSWORD;
  await assert.rejects(login(address, initial), { status: 503 });
  process.env.ADMIN_EMAIL = address;
  process.env.ADMIN_PASSWORD = initial;
  await assert.rejects(login(address, secret()), { status: 401 });
  const session = await login(address, initial);
  assert.equal(current(session)?.role, "admin");
  assert.notEqual(
    db().prepare("SELECT hash FROM accounts").get()?.hash,
    initial,
  );
  assert.notEqual(
    db().prepare("SELECT token FROM sessions").get()?.token,
    session,
  );
  db().prepare("UPDATE sessions SET expires=0").run();
  assert.equal(current(session), undefined);
  const recent = await login(address, initial);
  logout(recent);
  assert.equal(current(recent), undefined);
});

test("Alleen de administrator maakt gebruikers aan. Verwijderen en wachtwoordwijziging beëindigen sessies.", async () => {
  const adminSession = await login(address, initial);
  const memberPassword = secret();
  const create = { ...club, action: "create", password: memberPassword };
  await operate(adminSession, create);
  assert.equal(accounts().length, 2);
  const clubSession = await login(club.email, memberPassword);
  assert.deepEqual({ ...current(clubSession) }, club);
  await assert.rejects(operate(clubSession, { ...create, role: "admin" }), {
    status: 403,
  });
  await assert.rejects(operate(clubSession, { ...article, club: "klank" }), {
    status: 403,
  });
  await assert.rejects(
    operate(clubSession, { action: "request", id: "irrelevant" }),
    { status: 403 },
  );
  await assert.rejects(
    operate(adminSession, { action: "remove", email: address, confirm: "yes" }),
    { status: 403 },
  );
  const reset = secret();
  await operate(clubSession, {
    action: "password",
    old: memberPassword,
    password: reset,
  });
  assert.equal(current(clubSession), undefined);
  const fresh = await login(club.email, reset);
  await operate(adminSession, {
    action: "remove",
    email: club.email,
    confirm: "yes",
  });
  assert.equal(current(fresh), undefined);
  logout(adminSession);
});

test("Clubgrenzen en concepten blijven beschermd. Publicatie, planning, versiecontrole en archief werken.", () => {
  const original = list("nieuws").length;
  assert.throws(() => managed(club, "documenten"), { status: 403 });
  assert.throws(
    () =>
      save(club, "verenigingen", { ...article, id: "klank", status: "public" }),
    { status: 403 },
  );
  assert.throws(() => save(club, "nieuws", { ...article, id: "blad" }), {
    status: 403,
  });
  save(club, "nieuws", article);
  const draft = managed(club, "nieuws").find(
    (entry) => entry.item.title === article.title,
  )!;
  assert.equal(list("nieuws").length, original);
  const item = {
    ...article,
    id: draft.item.id,
    status: "public",
    version: "1",
  };
  save(editor, "nieuws", { ...item, publish: "2099-12-01" });
  assert.equal(list("nieuws").length, original);
  assert.throws(() => save(editor, "nieuws", item), { status: 409 });
  save(editor, "nieuws", { ...item, version: "2" });
  assert.equal(list("nieuws").length, original + 1);
  assert.throws(
    () => save(editor, "nieuws", { ...item, version: "3", action: "archive" }),
    { status: 403 },
  );
  save(editor, "nieuws", {
    ...item,
    version: "3",
    action: "archive",
    confirm: "yes",
  });
  assert.equal(list("nieuws").length, original);
  process.env.DORP_DEMO = "false";
  assert.equal(list("nieuws").length, 0);
  process.env.DORP_DEMO = "true";
});

test("Een reeks bevat afzonderlijke weken, beeldpaden en links worden begrensd.", () => {
  const event = {
    ...article,
    status: "public",
    location: "Zaal",
    time: "14:30",
    weeks: "3",
    club: "",
  };
  save(editor, "agenda", event);
  const dates = list("agenda")
    .filter((item) => !item.demo)
    .map((item) => item.date);
  assert.deepEqual(dates, ["2030-07-14", "2030-07-21", "2030-07-28"]);
  for (const url of [
    "javascript:alert(1)",
    "//example.invalid",
    "https://user:pass@example.invalid",
  ]) {
    assert.throws(() => save(editor, "nieuws", { ...article, url }), {
      status: 400,
    });
  }
  assert.throws(
    () =>
      save(editor, "fotos", {
        ...article,
        image: "https://example.invalid/a.png",
      }),
    { status: 400 },
  );
  assert.throws(
    () => save(editor, "documenten", { ...article, url: "", body: "" }),
    { status: 400 },
  );
  save(editor, "fotos", { ...article, status: "public", category: "Archief" });
  assert.equal(list("fotos").find((item) => !item.demo)?.category, "Archief");
});

test("Reserveringen tonen geen persoonsgegevens, blokkeren dubbele goedkeuring en worden veilig geannuleerd.", () => {
  assert.throws(() => submit({ ...booking, time: "15:30" }), { status: 400 });
  assert.throws(() => submit({ ...booking, date: "2020-06-01" }), {
    status: 400,
  });
  submit(booking);
  submit(booking);
  submit({ ...booking, email: "twee@example.invalid" });
  const [first, second] = inbox(board);
  assert.equal(inbox(board).length, 2);
  assert.throws(() => inbox(editor), { status: 403 });
  assert.throws(() => decide(editor, first.id, "akkoord", ""), { status: 403 });
  assert.equal(reservations().length, 0);
  decide(board, first.id, "akkoord", "");
  assert.deepEqual(
    reservations().map((row) => ({ ...row })),
    [{ date: booking.date, time: booking.time }],
  );
  assert.throws(() => decide(board, second.id, "akkoord", ""), { status: 409 });
  assert.throws(() => submit({ ...booking, email: "derde@example.invalid" }), {
    status: 409,
  });
  assert.throws(() => decide(board, first.id, "wissen", "yes"), {
    status: 403,
  });
  decide(board, first.id, "geannuleerd", "yes");
  decide(board, first.id, "wissen", "yes");
  assert.equal(reservations().length, 0);
  assert.equal(inbox(board).length, 1);
});

const origin = "http://127.0.0.1:3100";
const headers = {
  host: "127.0.0.1:3100",
  origin,
  "content-type": "application/json",
  accept: "application/json",
};
test("Aanvraag-API controleert herkomst, omvang, JSON, extra velden en frequentie.", async () => {
  const payload = { ...booking, type: "contact", date: "", time: "" };
  const post = (body: string, overrides: Record<string, string> = {}) =>
    request(
      new Request(origin + "/api/aanvraag", {
        method: "POST",
        headers: { ...headers, ...overrides },
        body,
      }),
    );
  assert.equal(
    (await post(JSON.stringify(payload), { origin: "https://example.invalid" }))
      .status,
    403,
  );
  assert.equal(
    (await post("{}", { "content-type": "text/plain" })).status,
    415,
  );
  assert.equal((await post("[")).status, 400);
  assert.equal((await post("x".repeat(22000))).status, 413);
  assert.equal(
    (await post(JSON.stringify({ ...payload, status: "akkoord" }))).status,
    400,
  );
  assert.equal((await post(JSON.stringify(payload))).status, 201);
  const req = new Request(origin);
  limit(req, "test", 1, 60);
  assert.throws(() => limit(req, "test", 1, 60), { status: 429 });
});

test("Beheer-API weigert anonieme wijzigingen en geeft alleen een HttpOnly-cookie terug.", async () => {
  const post = (input: unknown, extra: Record<string, string> = {}) =>
    admin(
      new NextRequest(origin + "/api/beheer", {
        method: "POST",
        headers: { ...headers, ...extra },
        body: JSON.stringify(input),
      }),
    );
  assert.equal((await post(article)).status, 401);
  const response = await post({
    action: "login",
    email: address,
    password: initial,
  });
  assert.equal(response.status, 200);
  const cookie = response.cookies.get(cookieName)!;
  assert.ok(cookie.httpOnly);
  assert.equal(cookie.sameSite, "strict");
  assert.equal(current(cookie.value)?.email, address);
  assert.deepEqual(await response.json(), { target: "/beheer" });
  await post({ action: "logout" }, { cookie: cookieName + "=" + cookie.value });
  assert.equal(current(cookie.value), undefined);
  process.env.DORP_ORIGIN = "https://voorbeeld.invalid";
  const tls = await post(
    { action: "login", email: address, password: initial },
    { origin: process.env.DORP_ORIGIN },
  );
  assert.ok(tls.cookies.get(cookieName)?.secure);
  delete process.env.DORP_ORIGIN;
});
