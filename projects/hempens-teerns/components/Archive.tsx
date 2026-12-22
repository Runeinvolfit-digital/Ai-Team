"use client";
import { useState } from "react";
import type { Item } from "@/lib/types";
import { Cards } from "./Cards";
import { Categories } from "./Agenda";
export default function Archive({ items }: { items: Item[] }) {
  const [query, search] = useState(""),
    [cat, select] = useState(""),
    [year, change] = useState("");
  const matches = items.filter(
    (x) =>
      (!cat || x.category === cat) &&
      x.date.startsWith(year) &&
      [x.title, x.summary, x.body]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="filters">
        <label>
          Zoeken
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="Titel of onderwerp"
          />
        </label>
        <Categories items={items} select={select} value={cat} />
        <label>
          Jaar
          <select value={year} onChange={(e) => change(e.target.value)}>
            <option value="">Alle jaren</option>
            {[
              ...new Set(items.map((x) => x.date.slice(0, 4)).filter(Boolean)),
            ].map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
      </div>
      {matches.length ? (
        <Cards items={matches} />
      ) : (
        <p role="status">Geen resultaten. Probeer een andere zoekopdracht.</p>
      )}
    </>
  );
}
