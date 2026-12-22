import { NextRequest, NextResponse } from "next/server";
import { cookieName, sessionSeconds } from "../../../lib/server/auth";
import { operate } from "../../../lib/server/operations";
import { origin, limit, read, failure } from "../../../lib/server/http";

export async function POST(req: NextRequest) {
  try {
    const source = origin(req);
    limit(req, "admin", 180, 600);
    const input = await read(req, true);
    if (
      input &&
      typeof input === "object" &&
      "action" in input &&
      ["login", "password", "create"].includes(String(input.action))
    )
      limit(req, "auth", 12, 600);
    const result = await operate(
      req.cookies.get(cookieName)?.value || "",
      input,
    );
    const response =
      req.headers.get("accept") === "application/json"
        ? NextResponse.json({ target: result.target })
        : NextResponse.redirect(new URL(result.target, source), 303);
    response.headers.set("Cache-Control", "private, no-store");
    if (result.session !== undefined)
      response.cookies.set(cookieName, result.session, {
        httpOnly: true,
        secure: source.protocol === "https:",
        sameSite: "strict",
        path: "/",
        maxAge: result.session ? sessionSeconds : 0,
      });
    return response;
  } catch (error) {
    return failure(error);
  }
}
