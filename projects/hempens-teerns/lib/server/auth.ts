import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { check, db, atomic } from "./store";

export const roles = {
  admin: "Super Administrator",
  board: "Dorpsbestuur",
  editor: "Redacteur",
  club: "Verenigingsbeheerder",
} as const;
export type User = { email: string; role: keyof typeof roles; club: string };
export const email = z.email().max(254).toLowerCase();
export const password = z
  .string()
  .min(14)
  .max(128)
  .refine((p) => p.trim().length >= 14);
export const sessionSeconds = 8 * 60 * 60;
export const cookieName = "dorp_session";
export function board(user: User) {
  return ["admin", "board"].includes(user.role);
}
export function accounts() {
  return db()
    .prepare("SELECT email,role,club FROM accounts ORDER BY email")
    .all() as User[];
}

function token() {
  return randomBytes(32).toString("hex");
}
export function digest(data: string) {
  return createHash("sha256").update(data).digest("hex");
}
async function derive(secret: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(
      secret,
      salt,
      64,
      { N: 32768, r: 8, p: 3, maxmem: 64 << 20 },
      (err, key) => (err ? reject(err) : resolve(key)),
    );
  });
}
export async function encode(secret: string) {
  check(
    password.safeParse(secret).success,
    "Kies een wachtwoord van 14 tot 128 tekens.",
    400,
  );
  const salt = token();
  return salt + ":" + (await derive(secret, salt)).toString("hex");
}
async function matches(secret: string, hash: string) {
  const [salt, value] = hash.split(":");
  const key = await derive(secret, salt);
  return Boolean(value) && timingSafeEqual(key, Buffer.from(value, "hex"));
}

export function configured() {
  return (
    Boolean(db().prepare("SELECT 1 FROM accounts LIMIT 1").get()) ||
    (email.safeParse(process.env.ADMIN_EMAIL).success &&
      password.safeParse(process.env.ADMIN_PASSWORD).success)
  );
}

export async function login(address: string, secret: string) {
  check(configured(), "De beheeromgeving is nog niet ingesteld.", 503);
  if (!db().prepare("SELECT 1 FROM accounts LIMIT 1").get()) {
    const hash = await encode(process.env.ADMIN_PASSWORD!);
    db()
      .prepare(
        `INSERT INTO accounts SELECT ?,?,'admin',''
                  WHERE NOT EXISTS (SELECT 1 FROM accounts)`,
      )
      .run(email.parse(process.env.ADMIN_EMAIL), hash);
  }
  const normalized = address.trim().toLowerCase();
  const account = db()
    .prepare("SELECT hash FROM accounts WHERE email=?")
    .get(normalized);
  const hash = String(account?.hash || token());
  const valid = await matches(secret, hash);
  return atomic(() => {
    check(
      valid &&
        db()
          .prepare("SELECT 1 FROM accounts WHERE email=? AND hash=?")
          .get(normalized, hash),
      "E-mailadres of wachtwoord klopt niet.",
      401,
    );
    const id = token();
    db().prepare("DELETE FROM sessions WHERE expires<=?").run(Date.now());
    db()
      .prepare("INSERT INTO sessions VALUES (?,?,?)")
      .run(digest(id), normalized, Date.now() + sessionSeconds * 1000);
    return id;
  });
}

export function logout(id: string) {
  db().prepare("DELETE FROM sessions WHERE token=?").run(digest(id));
}
export function current(id?: string) {
  if (!id) return;
  return db()
    .prepare(
      `SELECT a.email,a.role,a.club FROM sessions s JOIN accounts a USING(email)
    WHERE s.token=? AND s.expires>?`,
    )
    .get(digest(id), Date.now()) as User | undefined;
}

export async function changePassword(
  id: string,
  old: string,
  replacement: string,
) {
  const user = current(id);
  check(user);
  const hash = String(
    db().prepare("SELECT hash FROM accounts WHERE email=?").get(user.email)
      ?.hash,
  );
  check(await matches(old, hash), "Het huidige wachtwoord klopt niet.", 401);
  const next = await encode(replacement);
  atomic(() => {
    check(current(id));
    db()
      .prepare("UPDATE accounts SET hash=? WHERE email=?")
      .run(next, user.email);
    db().prepare("DELETE FROM sessions WHERE email=?").run(user.email);
  });
}
