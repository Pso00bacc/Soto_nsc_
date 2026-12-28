import { getStore } from "@netlify/blobs";
import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const config = {
  path: "/api/resenas",
  rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ["ip", "domain"] },
};

const CABECERAS = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
};
const json = (data, status = 200) => Response.json(data, { status, headers: CABECERAS });
const hash = (s) => createHash("sha256").update(s).digest();
const TIPOS = ["entreno", "nutricion", "ambos"];
const MAX_CUERPO = 8000; // caracteres
const MAX_PENDIENTES = 200;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const LIMITES = {
  clave: { max: 10, minutos: 15 }, // claves incorrectas por visitante
  envio: { max: 5, minutos: 10 }, // testimonios por visitante
};

// Quita caracteres de control e invisibles que sirven para falsear un texto. Deja los saltos de línea si se piden.
const limpiar = (v, lineas) =>
  (typeof v === "string" ? v : "")
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(lineas ? /[^\P{Cc}\n]/gu : /\p{Cc}/gu, " ")
    .replace(/[\u061c\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, "")
    .trim();

// Apunta un intento y dice si el visitante se ha pasado. Se apunta antes de contar para que no sirva mandar muchos a la vez.
// La IP no se guarda: solo un código derivado de ella, que se borra al caducar.
async function intento(tipo, ip) {
  const { max, minutos } = LIMITES[tipo];
  const store = getStore({ name: "limites", consistency: "strong" });
  const tramo = Math.floor(Date.now() / 60000 / minutos);
  const quien = createHmac("sha256", process.env.ADMIN_KEY || "sin-clave").update(ip || "sin-ip").digest("hex").slice(0, 32);
  const prefijo = `${tipo}/${tramo}/${quien}/`;
  const clave = prefijo + randomUUID();
  await store.set(clave, "1");
  const { blobs } = await store.list({ prefix: `${tipo}/` });
  const viejos = blobs.filter((b) => Number(b.key.split("/")[1]) < tramo).slice(0, 50);
  await Promise.allSettled(viejos.map((b) => store.delete(b.key)));
  return {
    pasado: blobs.filter((b) => b.key.startsWith(prefijo)).length > max,
    olvidar: () => store.delete(clave),
  };
}

// Devuelve null si la clave es correcta, o la respuesta de error.
async function exigirClave(req, ip) {
  const clave = process.env.ADMIN_KEY;
  const dada = req.headers.get("x-admin-key");
  if (!clave || !dada) return json({ error: "Clave incorrecta" }, 401);
  const i = await intento("clave", ip);
  if (i.pasado) return json({ error: "Demasiados intentos. Espera 15 minutos." }, 429);
  if (!timingSafeEqual(hash(clave), hash(dada))) return json({ error: "Clave incorrecta" }, 401);
  await i.olvidar();
  return null;
}

// Solo se aceptan cambios enviados desde la propia web.
function deOtraWeb(req, url) {
  const sitio = req.headers.get("sec-fetch-site");
  if (sitio && sitio !== "same-origin") return true;
  const origen = req.headers.get("origin");
  if (!origen) return false;
  try {
    return ![url.host, req.headers.get("host")].includes(new URL(origen).host);
  } catch {
    return true;
  }
}

async function leerCuerpo(req) {
  if (!/^application\/json\b/i.test(req.headers.get("content-type") ?? "")) return null;
  if (Number(req.headers.get("content-length")) > MAX_CUERPO * 4) return null;
  const texto = await req.text();
  if (texto.length > MAX_CUERPO) return null;
  try {
    const d = JSON.parse(texto);
    return d && typeof d === "object" && !Array.isArray(d) ? d : null;
  } catch {
    return null;
  }
}

export default async (req, context) => {
  const store = getStore({ name: "resenas", consistency: "strong" });
  const url = new URL(req.url);
  const ip = context?.ip;
  const leerTodas = async () => {
    const { blobs } = await store.list();
    return (await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })))).filter(Boolean);
  };

  if (req.method === "GET") {
    const todas = url.searchParams.has("todas");
    if (todas) {
      const error = await exigirClave(req, ip);
      if (error) return error;
    }
    const filas = (await leerTodas()).sort((a, b) => b.fecha.localeCompare(a.fecha));
    return json(
      todas
        ? filas
        : filas.filter((r) => r.aprobada).map(({ nombre, texto, nota, tipo, fecha }) => ({ nombre, texto, nota, tipo, fecha }))
    );
  }

  if (!["POST", "PATCH", "DELETE"].includes(req.method)) return json({ error: "Método no permitido" }, 405);
  if (deOtraWeb(req, url)) return json({ error: "Origen no permitido" }, 403);

  if (req.method === "POST") {
    const d = await leerCuerpo(req);
    if (!d) return json({ error: "Datos no válidos" }, 400);
    if (d.web) return json({ ok: true }); // trampa para robots
    const nombre = limpiar(d.nombre);
    const texto = limpiar(d.texto, true);
    const nota = d.nota;
    if (!nombre || nombre.length > 60 || texto.length < 10 || texto.length > 1000 ||
        !Number.isInteger(nota) || nota < 1 || nota > 5 || !TIPOS.includes(d.tipo) || d.acepta !== true)
      return json({ error: "Revisa los campos" }, 400);
    if ((await intento("envio", ip)).pasado) return json({ error: "Demasiados envíos. Espera unos minutos." }, 429);
    if ((await leerTodas()).filter((r) => !r.aprobada).length >= MAX_PENDIENTES)
      return json({ error: "Ahora no se admiten más testimonios" }, 503);
    const id = randomUUID();
    await store.setJSON(id, { id, nombre, texto, nota, tipo: d.tipo, fecha: new Date().toISOString(), aprobada: false });
    return json({ ok: true }, 201);
  }

  const error = await exigirClave(req, ip);
  if (error) return error;
  const id = url.searchParams.get("id") ?? "";
  const fila = UUID.test(id) && (await store.get(id, { type: "json" }));
  if (!fila) return json({ error: "No existe" }, 404);

  if (req.method === "DELETE") {
    await store.delete(id);
    return json({ ok: true });
  }
  const d = await leerCuerpo(req);
  if (typeof d?.aprobada !== "boolean") return json({ error: "Datos no válidos" }, 400);
  await store.setJSON(id, { ...fila, aprobada: d.aprobada });
  return json({ ok: true });
};
