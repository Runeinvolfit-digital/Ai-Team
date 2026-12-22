"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Search, Menu, X } from "lucide-react";
import { site, pages } from "@/lib/site";
export function Brand() {
  return (
    <a href="/" className="brand">
      <img src={site.logo} alt="" width="68" height="44" />
      {site.name}
    </a>
  );
}
type Hit = { path: string; label: string; category: string };
export function Header({ index }: { index: Hit[] }) {
  const path = usePathname(),
    dialog = useRef<HTMLDialogElement>(null);
  const [opened, open] = useState(false);
  useEffect(() => {
    if (opened) dialog.current?.showModal();
  }, [opened]);
  const [solid, set] = useState(false),
    [menu, toggle] = useState(false),
    [query, search] = useState("");
  useEffect(() => {
    const onScroll = () => set(scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const hits = [
    ...Object.entries(pages).map(([path, label]) => ({
      path,
      label,
      category: "Pagina",
    })),
    ...index,
  ].filter((x) =>
    (x.label + " " + x.category)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <header className={solid || path !== "/" ? "solid" : ""}>
      <div className="bar">
        <Brand />
        <nav aria-label="Hoofdmenu" className="desktop">
          {Object.entries(site.nav).map(([href, name]) => (
            <a
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
            >
              {name}
            </a>
          ))}
        </nav>
        <div className="tools">
          <button
            aria-label="Zoeken"
            onClick={() => {
              toggle(false);
              search("");
              open(true);
            }}
          >
            <Search />
          </button>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => {
              toggle(true);
              open(true);
            }}
          >
            <Menu />
          </button>
        </div>
        <dialog
          onClose={() => open(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              dialog.current?.close();
            }
          }}
          aria-label={menu ? "Menu" : "Zoeken"}
          ref={dialog}
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close();
          }}
        >
          {opened && (
            <div className="panel">
              <div className="row">
                <h2>{menu ? "Menu" : "Zoeken"}</h2>
                <button
                  aria-label="Sluiten"
                  onClick={() => dialog.current?.close()}
                >
                  <X />
                </button>
              </div>
              {menu ? (
                <nav>
                  {Object.entries(site.nav).map(([href, name]) => (
                    <a key={href} href={href}>
                      {name}
                    </a>
                  ))}
                </nav>
              ) : (
                <>
                  <input
                    aria-label="Zoek in het dorp"
                    autoFocus
                    placeholder="Zoek in het dorp…"
                    type="search"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                  <div aria-live="polite">
                    {!hits.length && (
                      <p>Geen resultaten. Probeer een ander woord.</p>
                    )}
                    {hits.map((h) => (
                      <a key={h.path} href={h.path}>
                        {h.label}
                        <small>{h.category}</small>
                      </a>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </dialog>
      </div>
    </header>
  );
}
