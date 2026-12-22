export const site = {
  name: "Hempens-Teerns",
  greeting: "Wolkom yn Himpens & Tearns",
  hall: "De Bining",
  intro: "Twee dorpen.",
  motto: "Samen één gemeenschap.",
  tagline: "Ontdek, ontmoet en beleef onze dorpen.",
  email: "",
  logo: "/merk.svg",
  green: "#263f35",
  ink: "#172d26",
  cream: "#f4f1e8",
  sage: "#82967c",
  sand: "#c5a477",
  landscapes: ["dorp", "pad", "meer"],
  modules: { booking: true, submissions: true },
  nav: {
    "/": "Home",
    "/onze-dorpen": "Onze dorpen",
    "/nieuws": "Dorpsnieuws",
    "/agenda": "Agenda",
    "/verenigingen": "Verenigingen",
    "/de-bining": "De Bining",
    "/contact": "Contact",
  },
};
export const pages: Record<string, string> = {
  ...site.nav,
  "/geschiedenis": "Geschiedenis",
  "/dorpsbelang": "Dorpsbelang",
  "/bregenijs": "Brêgenijs",
  "/fotoarchief": "Fotoarchief",
  "/privacy": "Privacyverklaring",
};
export function today() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Amsterdam",
  }).format(new Date());
}
export function displayDate(
  iso: string,
  opts: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
  },
) {
  return iso
    ? new Date(iso + "T12:00:00Z").toLocaleDateString("nl-NL", {
        ...opts,
        timeZone: "UTC",
      })
    : "";
}
