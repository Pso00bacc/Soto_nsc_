// Piezas comunes del área de clientes y del panel del entrenador.
window.AREA=(()=>{
const previa=self!==top||location.protocol==="file:"||/(^|\.)claude/.test(location.hostname);
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
const base=Object.fromEntries(EJERCICIOS.map(e=>[e.id,e]));
// Junta el ejercicio de la biblioteca base con los cambios guardados en el panel.
function ejercicio(id,extra={},en=false){
  const b=base[id],x=extra[id]||{},v=(k,es,ing)=>{const s=x[k]??b?.[es]??"";return en&&b&&s===b[es]?b[ing]:s};
  return{id,en,base:b,nombre:v("nombre","n","en")||id,grupo:x.grupo??b?.g??"Otros",claves:v("claves","c","ce"),video:x.video||"",foto:x.foto||""}}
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
const K="demo-area",E=(ej,series,reps,descanso,nota="",peso=0)=>({ej,series,reps,descanso,nota,peso,unidad:"kg"});
const inicial=()=>{const sem=k=>({entrenos:[
 {nombre:"Entreno 1",ejercicios:[E("sentadilla-goblet",4,"8-10",120,"Baja en 3 segundos",20+k),E("remo-mancuerna",3,"10-12",90,"",22.5+k),E("press-hombro",3,"10",90,"",12+k),E("plancha",3,"30-40 s",60)]},
 {nombre:"Entreno 2",ejercicios:[E("peso-muerto-rumano",4,"8",120,"",24+k),E("pasos-laterales-banda",3,"12 por lado",60),E("flexiones",3,"8-12",90),E("jalon-pecho",3,"10-12",90,"",40+k),E("bird-dog",3,"8 por lado",45)]},
 {nombre:"Entreno 3",ejercicios:[E("hip-thrust",4,"10",120,"",60+k),E("zancada-adelante",3,"10 por lado",90),E("elevacion-lateral",3,"12-15",60,"",6),E("curl-biceps",3,"12",60,"",10),E("triceps-polea",3,"12",60,"",20+k)]}]});
 return{ejercicios:{},clientes:[{id:"demo",nombre:"Laura (ejemplo)",activo:true,codigo:"DEMO",nota:"Calienta 5 minutos antes de empezar.",semanas:[0,2,4,5].map(sem)}]}};
// Pasa a semanas las rutinas guardadas por días. Igual en netlify/functions/clientes.mjs.
function conSemanas({dias=[],...c}){if(c.semanas)return c;const l=dias.map(d=>({...d,nombre:d.nombre.replace(/^D[ií]a (\d+)$/i,"Entreno $1")})),s=[];
  while(l.length)s.push({entrenos:l.splice(0,l.length===5?3:4)});for(const x of s)while(x.entrenos.length<2)x.entrenos.push({nombre:"Entreno "+(x.entrenos.length+1),ejercicios:[]});return{...c,semanas:s}}
let memoria;const leer=()=>{try{memoria=JSON.parse(localStorage[K]);memoria.clientes=memoria.clientes.map(conSemanas)}catch{}return memoria||=inicial()},guardar=d=>{memoria=d;try{localStorage[K]=JSON.stringify(d)}catch{}};
const limpiar=c=>String(c).toUpperCase().replace(/[^A-Z0-9]/g,"");
const nuevoCodigo=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(n=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n%32]).join("").replace(/(.{4})(?=.)/g,"$1-");
// Vista previa: imita al servidor y guarda solo en este navegador.
async function demo(cab,d){const s=leer();
  if(!d){if(cab["x-codigo"]!=null){const c=s.clientes.find(c=>c.activo&&limpiar(c.codigo)===limpiar(cab["x-codigo"]));if(!c)throw Object.assign(Error("Código incorrecto"),{status:401});return{...c,ejercicios:s.ejercicios}}return structuredClone(s)}
  const c=s.clientes.find(c=>c.id===d.id);let r={ok:true};
  if(d.accion==="crear"){r={id:crypto.randomUUID(),codigo:nuevoCodigo()};s.clientes.push({id:r.id,codigo:r.codigo,nombre:d.nombre,activo:true,nota:"",semanas:[]})}
  if(d.accion==="guardar")Object.assign(c,{nombre:d.nombre,activo:d.activo,nota:d.nota,semanas:d.semanas});
  if(d.accion==="codigo")c.codigo=r.codigo=nuevoCodigo();
  if(d.accion==="borrar")s.clientes=s.clientes.filter(x=>x!==c);
  if(d.accion==="ejercicio")s.ejercicios[d.ejercicio.id]=d.ejercicio;
  if(d.accion==="borrar-ejercicio")delete s.ejercicios[d.id];
  guardar(s);return r}
async function api(cab,d){if(previa)return demo(cab,d);
  const r=await fetch("/api/clientes",{method:d?"POST":"GET",headers:{...cab,"content-type":"application/json"},body:d&&JSON.stringify(d)}),j=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(Error(j.error||(r.status===429?"Demasiados intentos. Espera un minuto.":"No se ha podido conectar")),{status:r.status});return j}
return{previa,el,base,ejercicio,imagen,api,limpiar}})();
