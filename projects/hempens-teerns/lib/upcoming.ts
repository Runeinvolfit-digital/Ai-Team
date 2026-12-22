import { list } from "./server/data";
import { today } from "./site";
export function upcoming() {
  const now =
    today() +
    new Intl.DateTimeFormat("nl-NL", {
      timeZone: "Europe/Amsterdam",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
  return list("agenda").filter((e) => e.date + e.time >= now);
}
