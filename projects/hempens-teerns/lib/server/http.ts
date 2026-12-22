import { NextResponse } from "next/server";
import { check, db, Problem } from "./store";
import { digest } from "./auth";

export function origin(req: Request) {
  const raw = req.headers.get("origin");
  check(raw, "Herkomst ontbreekt. Herlaad de pagina.", 403);
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Problem("Ongeldige herkomst.", 403);
  }
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  const target = process.env.DORP_ORIGIN;
  check(
    raw === url.origin &&
      (target ? raw === target : local && url.host === req.headers.get("host")),
    "Herkomst niet toegestaan. Controleer het websiteadres.",
    403,
  );
  check(url.protocol === "https:" || (local && url.protocol === "http:"));
  return url;
}

export function limit(
  req: Request,
  key: string,
  max: number,
  windowSeconds: number,
) {
  const client =
    process.env.DORP_TRUST_IP === "true" ? req.headers.get("x-real-ip") : "";
  const now = Date.now();
  db().prepare("DELETE FROM limits WHERE expires<=?").run(now);
  const result = db()
    .prepare(
      `INSERT INTO limits VALUES(?,1,?) ON CONFLICT(key)
    DO UPDATE SET count=count+1 RETURNING count`,
    )
    .get(key + digest(client || "shared"), now + windowSeconds * 1000);
  check(
    result && Number(result.count) <= max,
    "Te veel pogingen. Probeer het over enkele minuten opnieuw.",
    429,
  );
}

export async function read(req: Request, allowForm = false) {
  const content = req.headers.get("content-type")?.split(";")[0].trim();
  check(
    content === "application/json" ||
      (allowForm && content === "application/x-www-form-urlencoded"),
    "Onbekend formulierformaat.",
    415,
  );
  const reader = req.body?.getReader();
  check(reader, "Vul het formulier in.", 400);
  const maxBytes = allowForm ? 200000 : 20000;
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    total += chunk.value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Problem("Het formulier is te groot.", 413);
    }
    chunks.push(chunk.value);
  }
  const source = Buffer.concat(chunks).toString();
  if (content !== "application/json")
    return Object.fromEntries(new URLSearchParams(source));
  try {
    return JSON.parse(source) as unknown;
  } catch {
    throw new Problem("Controleer de ingevoerde gegevens.", 400);
  }
}

export function failure(error: unknown) {
  if (!(error instanceof Problem))
    console.error(
      "Platformbewerking mislukt",
      error instanceof Error ? error.name : "onbekend",
    );
  const problem =
    error instanceof Problem
      ? error
      : new Problem("Opslaan lukt nu niet. Probeer het later opnieuw.", 500);
  return NextResponse.json(
    { error: problem.message },
    { status: problem.status, headers: { "Cache-Control": "no-store" } },
  );
}
