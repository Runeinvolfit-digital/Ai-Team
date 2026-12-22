"use client";
import { useState, useRef, type ReactNode, type FormEvent } from "react";
import s from "./beheer.module.css";

type Preview = Record<string, string>;
export default function Form({
  children,
  preview = false,
}: {
  children: ReactNode;
  preview?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const alert = useRef<HTMLParagraphElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [fields, setFields] = useState<Preview>({});
  const values = (form: HTMLFormElement) =>
    Object.fromEntries(new FormData(form)) as Preview;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = values(event.currentTarget);
    setBusy(true);
    setProblem("");
    try {
      const response = await fetch("/api/beheer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (response.ok && result.target) {
        window.location.assign(result.target);
        return;
      }
      setProblem(result.error || "Controleer het formulier.");
    } catch {
      setProblem("Geen verbinding. Controleer of de wijziging is opgeslagen.");
    }
    setBusy(false);
    requestAnimationFrame(() => alert.current?.focus());
  }
  return (
    <form
      className={s.form}
      method="post"
      action="/api/beheer"
      onSubmit={submit}
      aria-busy={busy}
    >
      {children}
      {preview && (
        <>
          <button
            type="button"
            className={s.minor}
            onClick={(event) => {
              setFields(values(event.currentTarget.form!));
              dialog.current?.showModal();
            }}
          >
            Voorbeeld bekijken
          </button>
          <dialog ref={dialog} className={s.preview} aria-label="Voorbeeld">
            <button type="button" onClick={() => dialog.current?.close()}>
              Sluiten
            </button>
            {fields.image && <img src={fields.image} alt="" />}
            <p>
              {[fields.category, fields.date, fields.time, fields.location]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <h2>{fields.title || "Titel"}</h2>
            <strong>{fields.summary}</strong>
            <p className={s.body}>{fields.body}</p>
            <small>{fields.url}</small>
          </dialog>
        </>
      )}
      {busy && <span role="status">Bezig…</span>}
      {problem && (
        <p ref={alert} tabIndex={-1} role="alert" className={s.error}>
          {problem}
        </p>
      )}
    </form>
  );
}
