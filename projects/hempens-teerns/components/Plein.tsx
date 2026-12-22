import { pages } from "@/lib/site";
const routes = {
  "/agenda": (
    <>
      <rect x="7" y="12" width="38" height="33" rx="4" />
      <path d="M7 22h38M16 7v10M36 7v10M15 29h3m6 0h3m6 0h3M15 36h3m6 0h3" />
      <path className="gold" d="M32 36l2 2 5-6" />
    </>
  ),
  "/verenigingen": (
    <>
      <circle cx="26" cy="16" r="7" />
      <path d="M13 44v-4a13 13 0 0 1 26 0v4M14 13a6 6 0 1 0 0 11M3 40v-3a10 10 0 0 1 11-10M38 13a6 6 0 1 1 0 11m0 3a10 10 0 0 1 11 10v3" />
    </>
  ),
  "/nieuws": (
    <>
      <path d="M12 43h30a4 4 0 0 0 4-4V9H14v30a4 4 0 0 1-8 0V17h8M20 17h19M20 36h19M32 24h7m-7 6h7" />
      <rect x="20" y="23" width="7" height="7" />
    </>
  ),
  "/de-bining": (
    <>
      <path d="M4 23 25 7l22 16M9 20v23h33V20M4 43h43M21 43V30h9v13M14 30h2m19 0h2M34 13V9h5v9" />
      <circle cx="25.5" cy="20" r="3.5" />
    </>
  ),
  "/dorpsbelang": (
    <>
      <path d="M4 28h7l5 4h11a4 4 0 0 1 0 8h-8m12-3 12-7c5-3 8 3 4 6L33 46H17L4 41z" />
      <path className="gold" d="M27 26 15 15C8 6 21 0 27 10c6-10 19-4 12 5z" />
    </>
  ),
};
export function Plein() {
  return (
    <nav className="plein" id="dorpsplein" aria-label="Digitaal dorpsplein">
      <div className="wrap">
        {Object.entries(routes).map(([k, v]) => (
          <a key={k} href={k}>
            <svg aria-hidden viewBox="0 0 52 52">
              {v}
            </svg>
            {pages[k]}
          </a>
        ))}
      </div>
    </nav>
  );
}
