"use client";
import { useEffect, useState, type FormEvent } from "react";
import { site, displayDate } from "@/lib/site";
import { Month } from "./Agenda";
export default function Request({
  start,
  booked,
  activity = false,
  subject = "",
}: {
  start: string;
  booked?: { date: string; time: string }[];
  activity?: boolean;
  subject?: string;
}) {
  const [date, choose] = useState(""),
    [type, set] = useState(
      booked ? "reservering" : activity ? "activiteit" : "contact",
    ),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [done, finish] = useState(false);
  const [ready, enable] = useState(false);
  useEffect(() => enable(true), []);
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    wait(true);
    fail("");
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/api/aanvraag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: "", time: "", ...fields, type }),
      });
      if (!r.ok) fail((await r.json()).error || "Controleer de invoer.");
      else finish(true);
    } catch {
      fail(
        "Opslaan lukt nu niet. Controleer je verbinding en probeer het opnieuw.",
      );
    } finally {
      wait(false);
    }
  }
  if (done)
    return (
      <div className="notice" role="status">
        Je {type === "contact" ? "bericht" : "aanvraag"} is lokaal opgeslagen in
        deze demo. Er is geen e-mail verstuurd.
        {booked && " De reservering is nog niet goedgekeurd."}
      </div>
    );
  return (
    <div className="request">
      {booked && (
        <Month
          start={start}
          date={date}
          dates={booked.map((b) => b.date)}
          booking
          choose={choose}
        />
      )}
      <form
        method="post"
        action="/api/aanvraag"
        className="form"
        onSubmit={send}
      >
        <p className="notice">
          Testomgeving. Gebruik alleen fictieve gegevens. Je inzending wordt
          lokaal opgeslagen voor het bestuur. Er wordt geen e-mail verzonden.{" "}
          <a href="/privacy">Privacy</a>
        </p>
        {!booked && site.modules.submissions && (
          <label>
            Ik wil
            <select value={type} onChange={(e) => set(e.target.value)}>
              <option value="contact">Een bericht sturen</option>
              <option value="activiteit">Een activiteit aanmelden</option>
            </select>
          </label>
        )}
        {booked && (
          <>
            <strong aria-live="polite">
              {date ? displayDate(date) : "Kies eerst een dag in de kalender."}
            </strong>
            <input type="hidden" name="date" value={date} />
            <label>
              Starttijd (één uur)
              <select
                name="time"
                key={date}
                required
                disabled={!date}
                defaultValue=""
              >
                <option value="">Kies een tijd</option>
                {Array.from({ length: 24 }, (_, i) => {
                  const t = String((8 + i) % 24).padStart(2, "0") + ":00";
                  const full = booked.some(
                    (b) => b.date === date && b.time === t,
                  );
                  return (
                    <option key={t} value={t} disabled={full}>
                      {t}
                      {full && " · bezet"}
                    </option>
                  );
                })}
              </select>
            </label>
          </>
        )}
        {type === "activiteit" && (
          <div className="fields">
            <label>
              Datum
              <input type="date" min={start} required name="date" />
            </label>
            <label>
              Begintijd
              <input type="time" required name="time" />
            </label>
          </div>
        )}
        <label>
          Naam
          <input
            name="name"
            required
            minLength={2}
            maxLength={100}
            autoComplete="name"
          />
        </label>
        <label>
          E-mailadres
          <input
            type="email"
            name="email"
            required
            maxLength={254}
            autoComplete="email"
          />
        </label>
        <label>
          {type === "activiteit"
            ? "Titel, locatie en beschrijving"
            : booked
              ? "Waarvoor wil je de ruimte gebruiken?"
              : "Bericht"}
          <textarea
            name="message"
            rows={5}
            required
            minLength={3}
            maxLength={3000}
            defaultValue={subject ? "Vraag over " + subject + "\n" : ""}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button
          type="submit"
          className="btn"
          disabled={!ready || busy || (!!booked && !date)}
        >
          {busy
            ? "Opslaan…"
            : type === "contact"
              ? "Bericht indienen"
              : type === "activiteit"
                ? "Activiteit aanmelden"
                : "Reservering aanvragen"}
        </button>
        <noscript>
          Schakel JavaScript in om dit formulier te gebruiken.
        </noscript>
      </form>
    </div>
  );
}
