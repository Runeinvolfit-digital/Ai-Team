import "./base.css";
import { site } from "@/lib/site";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: {
    default: site.name + " | Digitaal dorpsplein",
    template: "%s | " + site.name,
  },
  description:
    "Ontdek Hempens en Teerns. Lees het dorpsnieuws, bekijk de agenda en vind verenigingen en dorpshuis De Bining.",
  icons: { icon: "/merk.svg" },
  robots: process.env.SITE_URL ? undefined : { index: false, follow: false },
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="nl"
      style={
        {
          "--green": site.green,
          "--cream": site.cream,
          "--ink": site.ink,
          "--sage": site.sage,
          "--sand": site.sand,
        } as React.CSSProperties
      }
    >
      <body>{children}</body>
    </html>
  );
}
