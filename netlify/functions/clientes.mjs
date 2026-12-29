import { getStore } from "@netlify/blobs";
import { randomBytes, randomUUID } from "node:crypto";
import { deOtraWeb, exigirClave, hash, intento, json, leerCuerpo, limpiar } from "../lib/seguridad.mjs";

export const config = {
  path: "/api/clientes",
  rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ["ip", "domain"] },
};

const MAX_CUERPO = 700000; // caracteres: cabe una foto reducida
const huella = (c) => hash(String(c).toUpperCase().replace(/[^A-Z0-9]/g, "")).toString("hex");
const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const nuevoCodigo = () => [...randomBytes(12)].map((n) => LETRAS[n % 32]).join("").replace(/(.{4})(?=.)/g, "$1-");
const txt = (v, max) => limpiar(String(v ?? ""), true).slice(0, max);
const UUID = /^[0-9a-f-]{36}$/, EJ = /^[a-z0-9-]{1,60}$/;

const entreno = (d, i) => ({
  nombre: txt(d?.nombre, 60) || "Entreno " + (i + 1),
  ejercicios: (Array.isArray(d?.ejercicios) ? d.ejercicios : []).slice(0, 40).filter((e) => EJ.test(e?.ej)).map((e) => ({
    ej: e.ej,
    series: Math.min(20, Math.max(1, Math.round(Number(e.series)) || 1)),
    reps: txt(e.reps, 40),
    peso: Math.min(2000, Math.max(0, Math.round(Number(e.peso) * 100) / 100 || 0)), // 0: sin peso
    unidad: e.unidad === "lb" ? "lb" : "kg",
    descanso: Math.min(900, Math.max(0, Math.round(Number(e.descanso)) || 0)),
    nota: txt(e.nota, 300),
  })),
});
// Una rutina son semanas, y cada semana tiene de 2 a 4 entrenos.
const semanas = (v) => v.slice(0, 24).map((s) => {
  const l = (Array.isArray(s?.entrenos) ? s.entrenos : []).slice(0, 4);
  while (l.length < 2) l.push({});
  return { entrenos: l.map(entreno) };
});
// Las rutinas guardadas antes por días pasan a semanas, sin perder ningún día. Igual en area.js.
const conSemanas = ({ dias = [], ...c }) => {
  if (c.semanas) return c;
  const l = dias.map((d) => ({ ...d, nombre: d.nombre.replace(/^D[ií]a (\d+)$/i, "Entreno $1") })), s = [];
  while (l.length) s.push({ entrenos: l.splice(0, l.length === 5 ? 3 : 4) });
  return { ...c, semanas: semanas(s) };
};

export default async (req, context) => {
  const ip = context?.ip;
  const store = getStore({ name: "clientes", consistency: "strong" });
  const leer = (k) => store.get(k, { type: "json" });
  const todos = async (prefix) => {
    const { blobs } = await store.list({ prefix });
    return (await Promise.all(blobs.map((b) => leer(b.key)))).filter(Boolean);
  };
  // Nunca sale del servidor la huella del código.
  const publico = ({ huella: _, ...c }) => conSemanas(c);

  if (req.method === "GET") {
    const codigo = req.headers.get("x-codigo");
    if (codigo !== null) {
      const i = await intento("codigo", ip);
      if (i.pasado) return json({ error: "Demasiados intentos. Espera 15 minutos." }, 429);
      const puntero = await leer("codigo/" + huella(codigo));
      const c = puntero && (await leer("cliente/" + puntero.id));
      if (!c || !c.activo || c.huella !== huella(codigo)) return json({ error: "Código incorrecto" }, 401);
      await i.olvidar();
      const { semanas: s } = conSemanas(c);
      const usados = [...new Set(s.flatMap((x) => x.entrenos).flatMap((d) => d.ejercicios.map((e) => e.ej)))];
      const extra = (await Promise.all(usados.map((id) => leer("ejercicio/" + id)))).filter(Boolean);
      return json({ id: c.id, nombre: c.nombre, nota: c.nota, semanas: s, ejercicios: Object.fromEntries(extra.map((e) => [e.id, e])) });
    }
    const error = await exigirClave(req, ip);
    if (error) return error;
    const [clientes, ejercicios] = await Promise.all([todos("cliente/"), todos("ejercicio/")]);
    return json({
      clientes: clientes.map(publico).sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
      ejercicios: Object.fromEntries(ejercicios.map((e) => [e.id, e])),
    });
  }

  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  if (deOtraWeb(req, new URL(req.url))) return json({ error: "Origen no permitido" }, 403);
  const error = await exigirClave(req, ip);
  if (error) return error;
  const d = await leerCuerpo(req, MAX_CUERPO);
  if (!d) return json({ error: "Datos no válidos" }, 400);

  if (d.accion === "crear") {
    const nombre = txt(d.nombre, 80);
    if (!nombre) return json({ error: "Falta el nombre" }, 400);
    const id = randomUUID(), codigo = nuevoCodigo(), h = huella(codigo);
    await store.setJSON("cliente/" + id, { id, nombre, activo: true, nota: "", semanas: [], huella: h });
    await store.setJSON("codigo/" + h, { id });
    return json({ id, codigo }, 201);
  }
  if (d.accion === "ejercicio") {
    const e = d.ejercicio ?? {};
    const video = txt(e.video, 300), foto = String(e.foto ?? "");
    if (!EJ.test(e.id) || !txt(e.nombre, 80)) return json({ error: "Falta el nombre" }, 400);
    if (video && !/^https:\/\//i.test(video)) return json({ error: "El vídeo debe ser un enlace https://" }, 400);
    if (foto && (foto.length > 600000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(foto))) return json({ error: "Foto no válida" }, 400);
    await store.setJSON("ejercicio/" + e.id, { id: e.id, nombre: txt(e.nombre, 80), grupo: txt(e.grupo, 40) || "Otros", claves: txt(e.claves, 600), video, foto });
    return json({ ok: true });
  }
  if (d.accion === "borrar-ejercicio") {
    if (!EJ.test(d.id)) return json({ error: "No existe" }, 404);
    await store.delete("ejercicio/" + d.id);
    return json({ ok: true });
  }

  const c = UUID.test(d.id) && (await leer("cliente/" + d.id));
  if (!c) return json({ error: "No existe ese cliente" }, 404);
  if (d.accion === "guardar") {
    // Un panel abierto desde antes del cambio a semanas no debe borrar la rutina.
    if (!Array.isArray(d.semanas)) return json({ error: "El panel se ha actualizado. Recarga la página." }, 400);
    const { dias: _, ...resto } = c;
    await store.setJSON("cliente/" + c.id, { ...resto, nombre: txt(d.nombre, 80) || c.nombre, activo: d.activo === true, nota: txt(d.nota, 1000), semanas: semanas(d.semanas) });
    return json({ ok: true });
  }
  if (d.accion === "codigo") {
    const codigo = nuevoCodigo(), h = huella(codigo);
    await store.setJSON("codigo/" + h, { id: c.id });
    await store.setJSON("cliente/" + c.id, { ...c, huella: h });
    await store.delete("codigo/" + c.huella);
    return json({ codigo });
  }
  if (d.accion === "borrar") {
    await store.delete("codigo/" + c.huella);
    await store.delete("cliente/" + c.id);
    return json({ ok: true });
  }
  return json({ error: "Acción desconocida" }, 400);
};
