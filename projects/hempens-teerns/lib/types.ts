export type Kind =
  "agenda" | "nieuws" | "verenigingen" | "documenten" | "fotos";
export type Item = {
  id: string;
  kind: Kind;
  title: string;
  summary: string;
  body: string;
  category: string;
  date: string;
  time: string;
  location: string;
  image: string;
  url: string;
  club: string;
  demo: boolean;
};
