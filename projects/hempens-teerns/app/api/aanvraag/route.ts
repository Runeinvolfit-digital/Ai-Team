import { NextResponse } from "next/server";
import { submit } from "../../../lib/server/data";
import { origin, limit, read, failure } from "../../../lib/server/http";

export async function POST(req: Request) {
  try {
    origin(req);
    limit(req, "forms", 30, 600);
    submit(await read(req));
    return NextResponse.json(
      { ok: true },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return failure(error);
  }
}
