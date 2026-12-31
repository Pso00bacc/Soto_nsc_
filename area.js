// Piezas comunes del área de clientes y del panel del entrenador.
window.AREA=(()=>{
const previa=self!==top||location.protocol==="file:"||/(^|\.)claude/.test(location.hostname);
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
// Músculos de cada ejercicio en texto, en español (p, s) y en inglés (pe, se).
const musc=(l,i)=>l.split(" ").filter(Boolean).map(k=>MUSCULOS[k][i]).join(", "),base=Object.fromEntries(EJERCICIOS.map(e=>[e.id,{...e,p:musc(e.p,0),pe:musc(e.p,1),s:musc(e.s,0),se:musc(e.s,1)}]));
const grupos=["Pecho","Espalda","Hombro","Bíceps","Tríceps","Cuádriceps","Isquiotibiales","Glúteo","Aductores","Gemelos","Core"];
// Si en el panel se cambian los músculos, los nombres conocidos se traducen igual.
const enIngles=Object.fromEntries(Object.values(MUSCULOS).map(([a,b])=>[a.toLowerCase(),b])),trad=(l,en)=>en?l.split(/\s*,\s*/).map(m=>enIngles[m.toLowerCase()]||m).join(", "):l;
// Junta el ejercicio de la biblioteca base con los cambios guardados en el panel. "Pierna" y "Brazo" eran los grupos de antes.
function ejercicio(id,extra={},en=false){
  const b=base[id],x=extra[id]||{},v=(k,es,ing)=>{const s=x[k]??b?.[es]??"";return en&&b&&s===b[es]?b[ing]:s};
  return{id,en,base:b,nombre:v("nombre","n","en")||id,grupo:(b&&/^(Pierna|Brazo)$/.test(x.grupo)?b.g:x.grupo)??b?.g??"Otros",principales:trad(v("principales","p","pe"),en),secundarios:trad(v("secundarios","s","se"),en),claves:v("claves","c","ce"),video:x.video||"",foto:x.foto||""}}
// La animación solo se carga y se mueve cuando está a la vista. Con "reducir movimiento" empieza parada.
const quieto=matchMedia("(prefers-reduced-motion:reduce)").matches;
const vigia=new IntersectionObserver(l=>{for(const x of l){const v=x.target;v.dataset.vista=x.isIntersecting?1:"";x.isIntersecting&&!v.dataset.parado?v.play().catch(()=>{}):v.pause()}},{threshold:.25});
function animacion(e,f){
  const v=el("video"),b=el("button",null,"pau");v.muted=v.loop=v.playsInline=true;v.setAttribute("muted","");v.preload="none";v.width=720;v.height=640;
  v.poster=`ejercicios/${e.id}.jpg`;v.src=`ejercicios/${e.id}.mp4`;v.setAttribute("aria-label",e.nombre);if(quieto)v.dataset.parado=1;
  const ver=()=>{b.classList.toggle("on",v.paused);b.setAttribute("aria-label",(e.en?["Pause","Play"]:["Pausar","Reproducir"])[+v.paused]+": "+e.nombre)};
  b.type="button";b.onclick=()=>{if(v.paused){v.dataset.parado="";v.play().catch(()=>{})}else{v.dataset.parado=1;v.pause()}};v.onplay=v.onpause=ver;ver();
  f.classList.add("anim");f.append(v,b);vigia.observe(v)}
function imagen(e){const f=el("div",null,"foto");
  if(e.foto){const i=el("img");i.src=e.foto;i.alt=e.nombre;f.append(i)}else if(e.base)animacion(e,f);else f.append(el("span",e.nombre));return f}
// Agrupa los ejercicios de un entreno: los marcados con "sup" van en superserie con el de arriba. Devuelve listas de posiciones.
const bloques=l=>l.reduce((b,e,i)=>{if(i&&e.sup)b.at(-1).push(i);else b.push([i]);return b},[]);
const nuevoId=()=>[...crypto.getRandomValues(new Uint8Array(4))].map(n=>n.toString(16).padStart(2,"0")).join("");
const K="demo-area",E=(ej,series,reps,descanso,nota="",peso=0)=>({id:nuevoId(),ej,series,reps,descanso,nota,peso,unidad:"kg"});
const inicial=()=>{const sem=(k,i)=>({apuntar:i===3,entrenos:[
 {nombre:"Entreno 1",ejercicios:[E("sentadilla-goblet",4,"8-10",120,"Baja en 3 segundos",20+k),E("remo-mancuerna",3,"10-12",90,"",22.5+k),E("press-hombro",3,"10",90,"",12+k),E("plancha",3,"30-40 s",60)]},
 {nombre:"Entreno 2",ejercicios:[E("peso-muerto-rumano",4,"8",120,"",24+k),E("pasos-laterales-banda",3,"12 por lado",60),E("flexiones",3,"8-12",90),k?{...E("jalon-pecho",3,"10-12",90),nivel:1}:E("jalon-pecho",3,"10-12",90,"Elige la placa con la que llegues justo a las repeticiones"),E("bird-dog",3,"8 por lado",45)]},
 {nombre:"Entreno 3",ejercicios:[{...E("hip-thrust",4,"10",120,"",60+k),pausa:2},E("zancada-adelante",3,"10 por lado",90),E("elevacion-lateral",3,"12-15",60,"",6),E("curl-biceps",3,"12",60,"",10),{...E("triceps-polea",3,"12",60,"",20+k),sup:true}]}]});
 return{ejercicios:{},clientes:[{id:"demo",nombre:"Laura (ejemplo)",activo:true,codigo:"DEMO",nota:"Calienta 5 minutos antes de empezar.",semanas:[0,2,4,5].map(sem),suplementos:supEj()}]}};
function supEj(){return[{nombre:"Creatina monohidrato",dosis:"5 g",cuando:"Con el desayuno",nota:"Todos los días, también los de descanso."},{nombre:"Proteína de suero",dosis:"30 g",cuando:"Después de entrenar",nota:""}]}
// Pasa a semanas las rutinas guardadas por días. Igual en netlify/functions/clientes.mjs.
function conSemanas({dias=[],...c}){if(c.semanas)return c;const l=dias.map(d=>({...d,nombre:d.nombre.replace(/^D[ií]a (\d+)$/i,"Entreno $1")})),s=[];
  while(l.length)s.push({entrenos:l.splice(0,l.length===5?3:4)});for(const x of s)while(x.entrenos.length<2)x.entrenos.push({nombre:"Entreno "+(x.entrenos.length+1),ejercicios:[]});return{...c,semanas:s}}
let memoria;const leer=()=>{try{memoria=JSON.parse(localStorage[K]);memoria.clientes=memoria.clientes.map(conSemanas);for(const c of memoria.clientes)c.suplementos||=c.id==="demo"?supEj():[]}catch{}return memoria||=inicial()},guardar=d=>{memoria=d;try{localStorage[K]=JSON.stringify(d)}catch{}};
const limpiar=c=>String(c).toUpperCase().replace(/[^A-Z0-9]/g,"");
const nuevoCodigo=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(n=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n%32]).join("").replace(/(.{4})(?=.)/g,"$1-");
// Historial de ejemplo y su apunte. Igual que "anotar" en netlify/functions/clientes.mjs.
const historia=s=>s.historial||={demo:[90,60,30].flatMap((d,i)=>[["sentadilla-goblet",["8 8 7 7","9 9 8 8","10 10 9 8"],[16,18,20]],["remo-mancuerna",["10 10 9","12 11 10","11 10 10"],[20,20,22.5]],["peso-muerto-rumano",["8 8 8 8","8 8 8 7","8 8 8 8"],[20,24,26]],["hip-thrust",["10 10 9 9","10 10 10 9","10 10 10 10"],[50,60,65]],["press-hombro",["10 9 8","10 9 9","10 8 7"],[12,12,12]]].map(([ej,r,p])=>{const l=r[i].split(" ");return{k:"ej"+d,ej,fecha:new Date(Date.now()-d*864e5).toISOString().slice(0,10),sets:l.map(reps=>({reps,peso:p[i]})),unidad:"kg",pauta:{series:l.length,reps:"8-10",peso:p[i],unidad:"kg"}}}))};
function anotar(h,e,a,hoy){const i=h.findLastIndex(x=>x.k===e.id&&x.ej===e.ej&&Date.parse(hoy)-Date.parse(x.fecha)<12096e5);if(!a)return i<0?h:h.filter((_,j)=>j!==i);
  const x={k:e.id,ej:e.ej,fecha:i<0?hoy:h[i].fecha,sets:a.sets,unidad:a.unidad,pauta:{series:e.series,reps:e.reps,peso:e.peso,unidad:e.unidad,nivel:e.nivel??null}};return i<0?[...h,x]:h.map((y,j)=>j===i?x:y)}
// Vista previa: imita al servidor y guarda solo en este navegador.
async function demo(cab,d){const s=leer();
  if(cab["x-codigo"]!=null){const c=s.clientes.find(c=>c.activo&&limpiar(c.codigo)===limpiar(cab["x-codigo"]));if(!c)throw Object.assign(Error("Código incorrecto"),{status:401});if(d?.accion==="aceptar"){(s.avisos||={})[c.id]={version:d.version,idioma:d.idioma,fecha:new Date().toISOString()};guardar(s);return{ok:true}}if(d){(s.apuntes||={})[c.id]||={};if(d.sets.length)s.apuntes[c.id][d.id]={sets:d.sets,unidad:d.unidad,fecha:new Date().toISOString().slice(0,10)};else delete s.apuntes[c.id][d.id];const e=c.semanas.flatMap(x=>x.entrenos).flatMap(x=>x.ejercicios).find(x=>x.id===d.id);if(e)historia(s)[c.id]=anotar(historia(s)[c.id]||[],e,s.apuntes[c.id][d.id],new Date().toISOString().slice(0,10));guardar(s);return{ok:true}}return{...structuredClone(c),aviso:s.avisos?.[c.id]?.version||"",apuntes:s.apuntes?.[c.id]||{},ejercicios:s.ejercicios}}if(!d){const r=structuredClone(s);for(const c of r.clientes){c.apuntes=s.apuntes?.[c.id]||{};c.aviso=s.avisos?.[c.id]||null}return r}
  const c=s.clientes.find(c=>c.id===d.id);let r={ok:true};
  if(d.accion==="crear"){r={id:crypto.randomUUID(),codigo:nuevoCodigo()};s.clientes.push({id:r.id,codigo:r.codigo,nombre:d.nombre,activo:true,nota:"",semanas:[]})}
  if(d.accion==="guardar")Object.assign(c,{nombre:d.nombre,activo:d.activo,nota:d.nota,semanas:d.semanas,suplementos:d.suplementos||c.suplementos||[]});
  if(d.accion==="codigo")c.codigo=r.codigo=nuevoCodigo();
  if(d.accion==="historial")return{h:structuredClone(historia(s)[d.id]||[])};
  if(d.accion==="borrar")s.clientes=s.clientes.filter(x=>x!==c);
  if(d.accion==="ejercicio")s.ejercicios[d.ejercicio.id]=d.ejercicio;
  if(d.accion==="borrar-ejercicio")delete s.ejercicios[d.id];
  guardar(s);return r}
async function api(cab,d){if(previa)return demo(cab,d);
  const r=await fetch("/api/clientes",{method:d?"POST":"GET",headers:{...cab,"content-type":"application/json"},body:d&&JSON.stringify(d)}),j=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(Error(j.error||(r.status===429?"Demasiados intentos. Espera un minuto.":"No se ha podido conectar")),{status:r.status});return j}
return{previa,el,base,grupos,ejercicio,imagen,api,limpiar,nuevoId,bloques}})();
