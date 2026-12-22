import { z } from "zod";
import type { Kind } from "../types";
import { decide, save, list } from "./data";
import {
  changePassword,
  current,
  email,
  encode,
  login,
  logout,
  roles,
} from "./auth";
import { check, db } from "./store";

const values = z.record(z.string(), z.string());
type Result = { target: string; session?: string };
export async function operate(
  session: string,
  input: unknown,
): Promise<Result> {
  const parsed = values.safeParse(input);
  check(parsed.success, "Controleer het formulier.", 400);
  const form = parsed.data;
  switch (form.action) {
    case "login":
      check(
        form.email && form.password && form.password.length <= 128,
        "Vul je inloggegevens in.",
        400,
      );
      return {
        session: await login(form.email, form.password),
        target: "/beheer",
      };
    case "logout":
      logout(session);
      return { session: "", target: "/beheer" };
    case "password":
      check(
        form.old && form.old.length <= 128,
        "Vul je huidige wachtwoord in.",
        400,
      );
      await changePassword(session, form.old, form.password);
      return { session: "", target: "/beheer?done=password" };
  }
  const user = current(session);
  check(user, "Je sessie is verlopen. Meld je opnieuw aan.", 401);
  switch (form.action) {
    case "save":
    case "archive":
      save(user, form.kind as Kind, form);
      return { target: "/beheer?tab=" + form.kind + "&done=" + form.action };
    case "request":
      decide(user, form.id, form.status, form.confirm);
      return { target: "/beheer?tab=inbox&done=request" };
    case "create": {
      check(user.role === "admin");
      const address = email.safeParse(form.email);
      check(
        address.success && Object.hasOwn(roles, form.role),
        "Controleer het e-mailadres en de rol.",
        400,
      );
      const hash = await encode(form.password);
      check(current(session)?.role === "admin");
      const club = form.role === "club" ? form.club : "";
      check(
        form.role !== "club" ||
          list("verenigingen").some((item) => item.id === club),
        "Kies een vereniging.",
        400,
      );
      const result = db()
        .prepare("INSERT OR IGNORE INTO accounts VALUES (?,?,?,?)")
        .run(address.data, hash, form.role, club);
      check(result.changes, "Dit e-mailadres is al in gebruik.", 409);
      return { target: "/beheer?tab=users&done=create" };
    }
    case "remove":
      check(
        user.role === "admin" &&
          user.email !== form.email &&
          form.email &&
          form.confirm === "yes",
      );
      db().prepare("DELETE FROM accounts WHERE email=?").run(form.email);
      return { target: "/beheer?tab=users&done=remove" };
    default:
      check(false, "Onbekende actie.", 400);
  }
}
