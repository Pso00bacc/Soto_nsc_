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

const ID = /^[a-z0-9]{8}$/, nuevoId = () => randomBytes(4).toString("hex");
const kilos = (v) => Math.min(2000, Math.max(0, Math.round(Number(v) * 100) / 100 || 0)); // 0: sin peso
const NIVELES = [-1, 0, 1, 2];
const entreno = (d, i) => ({
  nombre: txt(d?.nombre, 60) || "Entreno " + (i + 1),
  ejercicios: (Array.isArray(d?.ejercicios) ? d.ejercicios : []).slice(0, 40).filter((e) => EJ.test(e?.ej)).map((e, j) => ({
    id: ID.test(e.id) ? e.id : nuevoId(), // une el ejercicio con lo que apunta el cliente
    ej: e.ej,
    sup: j > 0 && e.sup === true, // superserie: va unido al ejercicio de arriba
    series: Math.min(20, Math.max(1, Math.round(Number(e.series)) || 1)),
    reps: txt(e.reps, 40),
    // nivel: para máquinas sin kilos claros, cuántas placas sube o baja respecto a la última vez. Sustituye al peso.
    nivel: NIVELES.includes(e.nivel) ? e.nivel : null,
    peso: NIVELES.includes(e.nivel) ? 0 : kilos(e.peso),
    unidad: e.unidad === "lb" ? "lb" : "kg",
    pausa: [1, 2].includes(e.pausa) ? e.pausa : 0, // segundos que aguanta la contracción en cada repetición
    descanso: Math.min(900, Math.max(0, Math.round(Number(e.descanso)) || 0)),
    nota: txt(e.nota, 300),
  })),
});
const suplementos = (v) => v.slice(0, 20).map((s) => ({ nombre: txt(s?.nombre, 60), dosis: txt(s?.dosis, 40), cuando: txt(s?.cuando, 60), nota: txt(s?.nota, 300) })).filter((s) => s.nombre);
// Una rutina son semanas, y cada semana tiene de 2 a 4 entrenos.
const semanas = (v) => v.slice(0, 24).map((s) => {
  const l = (Array.isArray(s?.entrenos) ? s.entrenos : []).slice(0, 4);
  while (l.length < 2) l.push({});
  return { apuntar: s?.apuntar === true, entrenos: l.map(entreno) }; // apuntar: el cliente rellena sus pesos esa semana
});
// Historial: todo lo que ha apuntado el cliente, aunque la rutina cambie. Corregir un dato en 14 días cambia el mismo apunte; después empieza otro, que es el del ciclo siguiente.
// Igual en area.js.
const anotar = (h, e, a, hoy) => {
  const i = h.findLastIndex((x) => x.k === e.id && x.ej === e.ej && Date.parse(hoy) - Date.parse(x.fecha) < 14 * 864e5);
  if (!a) return i < 0 ? h : h.toSpliced(i, 1);
  const x = { k: e.id, ej: e.ej, fecha: i < 0 ? hoy : h[i].fecha, sets: a.sets, unidad: a.unidad, pauta: { series: e.series, reps: e.reps, peso: e.peso, unidad: e.unidad, nivel: e.nivel ?? null } };
  return i < 0 ? [...h, x].slice(-5000) : h.with(i, x);
};
// Lo que hizo en cada serie, en su orden. Las que deja en blanco al final no se guardan.
const hechas = (v) => {
  const l = v.slice(0, 20).map((s) => ({ reps: txt(s?.reps, 20), peso: kilos(s?.peso) }));
  while (l.length && !l.at(-1).reps && !l.at(-1).peso) l.pop();
  return l;
};
const lineas = (s) => s.entrenos.flatMap((d) => d.ejercicios);
// Dos ejercicios no pueden compartir identificador: se mezclaría lo que apunta el cliente.
const sinRepetir = (l) => {
  const vistos = new Set();
  for (const e of l.flatMap(lineas)) {
    while (vistos.has(e.id)) e.id = nuevoId();
    vistos.add(e.id);
  }
  return l;
};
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

  // Devuelve el cliente de ese código, o la respuesta de error.
  const conCodigo = async (codigo) => {
    const i = await intento("codigo", ip);
    if (i.pasado) return { error: json({ error: "Demasiados intentos. Espera 15 minutos." }, 429) };
    const puntero = await leer("codigo/" + huella(codigo));
    const c = puntero && (await leer("cliente/" + puntero.id));
    if (!c || !c.activo || c.huella !== huella(codigo)) return { error: json({ error: "Código incorrecto" }, 401) };
    await i.olvidar();
    return { c };
  };
  const codigo = req.headers.get("x-codigo");

  if (req.method === "GET") {
    if (codigo !== null) {
      const { c, error } = await conCodigo(codigo);
      if (error) return error;
      const { semanas: s } = conSemanas(c);
      const usados = [...new Set(s.flatMap((x) => x.entrenos).flatMap((d) => d.ejercicios.map((e) => e.ej)))];
      const extra = (await Promise.all(usados.map((id) => leer("ejercicio/" + id)))).filter(Boolean);
      return json({ id: c.id, nombre: c.nombre, nota: c.nota, semanas: s, suplementos: c.suplementos ?? [], aviso: (await leer("avisos/" + c.id))?.version ?? "", apuntes: (await leer("apuntes/" + c.id))?.a ?? {}, ejercicios: Object.fromEntries(extra.map((e) => [e.id, e])) });
    }
    const error = await exigirClave(req, ip);
    if (error) return error;
    const [clientes, ejercicios, apuntes, avisos] = await Promise.all([todos("cliente/"), todos("ejercicio/"), todos("apuntes/"), todos("avisos/")]);
    const apuntado = Object.fromEntries(apuntes.map((x) => [x.id, x.a]));
    return json({
      clientes: clientes.map((c) => ({ ...publico(c), apuntes: apuntado[c.id] ?? {}, aviso: avisos.find((a) => a.id === c.id) ?? null })).sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
      ejercicios: Object.fromEntries(ejercicios.map((e) => [e.id, e])),
    });
  }

  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  if (deOtraWeb(req, new URL(req.url))) return json({ error: "Origen no permitido" }, 403);

  // Lo único que puede escribir un cliente: que acepta el aviso de salud, y sus series, repeticiones y peso, en una semana que el entrenador haya marcado.
  if (codigo !== null) {
    const { c, error } = await conCodigo(codigo);
    if (error) return error;
    const d = await leerCuerpo(req, 2000);
    if (d?.accion === "aceptar") {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d.version)) return json({ error: "Datos no válidos" }, 400);
      const previo = await leer("avisos/" + c.id); // se conserva la primera aceptación de cada texto
      if (previo?.version !== d.version) await store.setJSON("avisos/" + c.id, { id: c.id, version: d.version, idioma: d.idioma === "es" ? "es" : "en", fecha: new Date().toISOString() });
      return json({ ok: true });
    }
    if (d?.accion !== "apuntar") return json({ error: "Acción desconocida" }, 400);
    const l = conSemanas(c).semanas, abierta = l.filter((s) => s.apuntar).flatMap(lineas).find((e) => e.id === d.id);
    if (!Array.isArray(d.sets)) return json({ error: "Datos no válidos" }, 400);
    if (!ID.test(d.id) || !abierta) return json({ error: "Este ejercicio ya no se puede apuntar" }, 409);
    const a = (await leer("apuntes/" + c.id))?.a ?? {}, sets = hechas(d.sets);
    const hoy = new Date().toISOString().slice(0, 10);
    if (sets.length) a[d.id] = { sets, unidad: ["lb", "nivel"].includes(d.unidad) ? d.unidad : "kg", fecha: hoy };
    else delete a[d.id];
    const h = (await leer("historial/" + c.id))?.h ?? [];
    await store.setJSON("historial/" + c.id, { id: c.id, h: anotar(h, abierta, a[d.id], hoy) });
    // Lo apuntado en ejercicios que ya no existen no se guarda para siempre.
    const vivos = new Set(l.flatMap(lineas).map((e) => e.id));
    await store.setJSON("apuntes/" + c.id, { id: c.id, a: Object.fromEntries(Object.entries(a).filter(([k]) => vivos.has(k))) });
    return json({ ok: true });
  }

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
    // Sin estos campos se usan los músculos de la biblioteca base.
    const musculos = Object.fromEntries(["principales", "secundarios"].filter((k) => typeof e[k] === "string").map((k) => [k, txt(e[k], 200)]));
    await store.setJSON("ejercicio/" + e.id, { id: e.id, nombre: txt(e.nombre, 80), grupo: txt(e.grupo, 40) || "Otros", claves: txt(e.claves, 600), video, foto, ...musculos });
    return json({ ok: true });
  }
  if (d.accion === "borrar-ejercicio") {
    if (!EJ.test(d.id)) return json({ error: "No existe" }, 404);
    await store.delete("ejercicio/" + d.id);
    return json({ ok: true });
  }

  const c = UUID.test(d.id) && (await leer("cliente/" + d.id));
  if (!c) return json({ error: "No existe ese cliente" }, 404);
  if (d.accion === "historial") return json({ h: (await leer("historial/" + c.id))?.h ?? [] });
  if (d.accion === "guardar") {
    // Un panel abierto desde antes del cambio a semanas no debe borrar la rutina.
    if (!Array.isArray(d.semanas)) return json({ error: "El panel se ha actualizado. Recarga la página." }, 400);
    const { dias: _, ...resto } = c;
    await store.setJSON("cliente/" + c.id, { ...resto, nombre: txt(d.nombre, 80) || c.nombre, activo: d.activo === true, nota: txt(d.nota, 1000), semanas: sinRepetir(semanas(d.semanas)), suplementos: Array.isArray(d.suplementos) ? suplementos(d.suplementos) : c.suplementos ?? [] });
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
    await store.delete("apuntes/" + c.id);
    await store.delete("historial/" + c.id);
    await store.delete("avisos/" + c.id);
    return json({ ok: true });
  }
  return json({ error: "Acción desconocida" }, 400);
};
