import { list } from "@/lib/server/data";
import { pages } from "@/lib/site";
export const dynamic = "force-dynamic";
export default function sitemap() {
  const root = process.env.SITE_URL || "http://127.0.0.1:3100";
  const urls = Object.keys(pages);
  for (const kind of [
    "agenda",
    "nieuws",
    "verenigingen",
    "documenten",
    "fotos",
  ] as const) {
    const path =
      kind === "documenten"
        ? "bregenijs"
        : kind === "fotos"
          ? "fotoarchief"
          : kind;
    for (const item of list(kind))
      if (!item.demo) urls.push("/" + path + "/" + item.id);
  }
  return urls.map((path) => ({ url: new URL(path, root).href }));
}
