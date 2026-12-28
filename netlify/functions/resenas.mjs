import { getStore } from "@netlify/blobs";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";

export const config = {
  path: "/api/resenas",
  rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ["ip", "domain"] },
};

const json = (data, status = 200) =>
  Response.json(data, { status, headers: { "cache-control": "no-store" } });
const hash = (s) => createHash("sha256").update(s).digest();
const TIPOS = ["entreno", "nutricion", "ambos"];

function esAdmin(req) {
  const clave = process.env.ADMIN_KEY;
  const dada = req.headers.get("x-admin-key");
  return Boolean(clave && dada && timingSafeEqual(hash(clave), hash(dada)));
}

export default async (req) => {
  const store = getStore({ name: "resenas", consistency: "strong" });
  const url = new URL(req.url);

  if (req.method === "GET") {
    const todas = url.searchParams.has("todas");
    if (todas && !esAdmin(req)) return json({ error: "Clave incorrecta" }, 401);
    const { blobs } = await store.list();
    const filas = (await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })))).filter(Boolean);
    return json(
      filas
        .filter((r) => todas || r.aprobada)
        .sort((a, b) => b.fecha.localeCompare(a.fecha))
    );
  }

  let d;
  if (req.method === "POST" || req.method === "PATCH") {
    try { d = await req.json(); } catch { d = null; }
    if (!d || typeof d !== "object") return json({ error: "Datos no válidos" }, 400);
  }

  if (req.method === "POST") {
    if (d.web) return json({ ok: true }); // trampa para robots
    const nombre = String(d.nombre ?? "").trim();
    const texto = String(d.texto ?? "").trim();
    const nota = Number(d.nota);
    if (!nombre || nombre.length > 60 || texto.length < 10 || texto.length > 1000 ||
        !Number.isInteger(nota) || nota < 1 || nota > 5 || !TIPOS.includes(d.tipo) || d.acepta !== true)
      return json({ error: "Revisa los campos" }, 400);
    const id = randomUUID();
    await store.setJSON(id, { id, nombre, texto, nota, tipo: d.tipo, fecha: new Date().toISOString(), aprobada: false });
    return json({ ok: true }, 201);
  }

  if (!esAdmin(req)) return json({ error: "Clave incorrecta" }, 401);
  const id = url.searchParams.get("id") ?? "";
  const fila = id && (await store.get(id, { type: "json" }));
  if (!fila) return json({ error: "No existe" }, 404);

  if (req.method === "PATCH") {
    await store.setJSON(id, { ...fila, aprobada: d.aprobada === true });
    return json({ ok: true });
  }
  if (req.method === "DELETE") {
    await store.delete(id);
    return json({ ok: true });
  }
  return json({ error: "Método no permitido" }, 405);
};
