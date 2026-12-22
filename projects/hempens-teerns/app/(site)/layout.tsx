import "./site.css";
import { Header, Brand } from "@/components/Header";
import { list } from "@/lib/server/data";
import { site, pages } from "@/lib/site";
export const dynamic = "force-dynamic";
export default function Layout({ children }: { children: React.ReactNode }) {
  const index = (["nieuws", "agenda", "verenigingen"] as const).flatMap((k) =>
    list(k).map((e) => ({
      path: "/" + k + "/" + e.id,
      label: e.title,
      category: e.category,
    })),
  );
  return (
    <div className="site">
      <a className="skip" href="#inhoud">
        Ga naar inhoud
      </a>
      <Header index={index} />
      <main id="inhoud">{children}</main>
      <footer>
        <div className="wrap">
          <div className="foot">
            <div>
              <Brand />
              <p>
                Het digitale dorpsplein van
                <br /> Hempens en Teerns.
              </p>
            </div>
            <div>
              <h2>In het dorp</h2>
              {Object.entries(site.nav)
                .slice(1, -1)
                .map(([k, v]) => (
                  <a key={k} href={k}>
                    {v}
                  </a>
                ))}
            </div>
            <div>
              <h2>Ontdek meer</h2>
              {[
                "/dorpsbelang",
                "/geschiedenis",
                "/bregenijs",
                "/fotoarchief",
              ].map((k) => (
                <a key={k} href={k}>
                  {pages[k]}
                </a>
              ))}
            </div>
            <div>
              <h2>Contact</h2>
              <a href="/contact">Stuur een bericht</a>
              {site.email && <a href={"mailto:" + site.email}>{site.email}</a>}
              {site.modules.submissions && (
                <a href="/contact?type=activiteit">Activiteit aanmelden</a>
              )}
              <a href="/beheer">Beheer</a>
            </div>
          </div>
          <div className="legal">
            <span>© {site.name} · Concept met tijdelijke AI-illustraties</span>
            <a href="/privacy">Privacyverklaring</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
