// Protecciones del área de clientes, iguales a las de resenas.mjs.
import { getStore } from "@netlify/blobs";
import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";

const CABECERAS = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
};
export const json = (data, status = 200) => Response.json(data, { status, headers: CABECERAS });
export const hash = (s) => createHash("sha256").update(s).digest();
const LIMITES = {
  clave: { max: 10, minutos: 15 }, // claves de administrador incorrectas por visitante
  codigo: { max: 10, minutos: 15 }, // códigos de cliente incorrectos por visitante
};

// Quita caracteres de control e invisibles que sirven para falsear un texto. Deja los saltos de línea si se piden.
export const limpiar = (v, lineas) =>
  (typeof v === "string" ? v : "")
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(lineas ? /[^\P{Cc}\n]/gu : /\p{Cc}/gu, " ")
    .replace(/[\u061c\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, "")
    .trim();

// Apunta un intento y dice si el visitante se ha pasado. Se apunta antes de contar para que no sirva mandar muchos a la vez.
// La IP no se guarda: solo un código derivado de ella, que se borra al caducar.
export async function intento(tipo, ip) {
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
export async function exigirClave(req, ip) {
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
export function deOtraWeb(req, url) {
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

export async function leerCuerpo(req, max) {
  if (!/^application\/json\b/i.test(req.headers.get("content-type") ?? "")) return null;
  if (Number(req.headers.get("content-length")) > max * 4) return null;
  const texto = await req.text();
  if (texto.length > max) return null;
  try {
    const d = JSON.parse(texto);
    return d && typeof d === "object" && !Array.isArray(d) ? d : null;
  } catch {
    return null;
  }
}
