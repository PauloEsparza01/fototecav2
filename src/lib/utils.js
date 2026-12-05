import { SUPABASE_URL } from "./supabase";

export const storageUrl = (p) => {
  if (!p) return null;
  const url = p.startsWith("http")
    ? p
    : `${SUPABASE_URL}/storage/v1/object/public/imagenes/${p}`;
  return url.replace(/^http:\/\//i, "https://");
};

export const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("es-MX", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";
    
export const parseKw = (s) =>
  String(s || "").split(",").map((k) => k.trim()).filter(Boolean);