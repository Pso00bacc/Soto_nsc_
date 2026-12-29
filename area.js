// Piezas comunes del área de clientes y del panel del entrenador.
window.AREA=(()=>{
const previa=self!==top||location.protocol==="file:"||/(^|\.)claude/.test(location.hostname);
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
const base=Object.fromEntries(EJERCICIOS.map(e=>[e.id,e]));
// Junta el ejercicio de la biblioteca base con los cambios guardados en el panel.
function ejercicio(id,extra={},en=false){
  const b=base[id],x=extra[id]||{},v=(k,es,ing)=>{const s=x[k]??b?.[es]??"";return en&&b&&s===b[es]?b[ing]:s};
  return{id,en,base:b,nombre:v("nombre","n","en")||id,grupo:x.grupo??b?.g??"Otros",claves:v("claves","c","ce"),video:x.video||"",foto:x.foto||""}}
function imagen(e){const f=el("div",null,"foto");
  if(e.foto){const i=el("img");i.src=e.foto;i.alt=e.nombre;f.append(i)}else if(e.base){f.innerHTML=dibujar(e.base);const s=f.querySelector(".mov");
    if(s){const b=el("button",null,"pau"),ver=p=>{b.classList.toggle("on",p);b.setAttribute("aria-label",(e.en?["Pause","Play"]:["Pausar","Reproducir"])[+p]+": "+e.nombre)};b.type="button";let p=false;ver(p);b.onclick=()=>{p=!p;p?s.pauseAnimations():s.unpauseAnimations();ver(p)};f.append(b)}}else f.append(el("span",e.nombre));return f}
const K="demo-area",E=(ej,series,reps,descanso,nota="")=>({ej,series,reps,descanso,nota});
const inicial=()=>({ejercicios:{},clientes:[{id:"demo",nombre:"Laura (ejemplo)",activo:true,codigo:"DEMO",nota:"Calienta 5 minutos antes de empezar.",dias:[
 {nombre:"Día 1",ejercicios:[E("sentadilla-goblet",4,"8-10",120,"Baja en 3 segundos"),E("remo-mancuerna",3,"10-12",90),E("press-hombro",3,"10",90),E("plancha",3,"30-40 s",60)]},
 {nombre:"Día 2",ejercicios:[E("peso-muerto-rumano",4,"8",120),E("flexiones",3,"8-12",90),E("jalon-pecho",3,"10-12",90),E("bird-dog",3,"8 por lado",45)]},
 {nombre:"Día 3",ejercicios:[E("hip-thrust",4,"10",120),E("zancada",3,"10 por lado",90),E("elevacion-lateral",3,"12-15",60),E("curl-biceps",3,"12",60),E("triceps-polea",3,"12",60)]}]}]});
let memoria;const leer=()=>{try{memoria=JSON.parse(localStorage[K])}catch{}return memoria||=inicial()},guardar=d=>{memoria=d;try{localStorage[K]=JSON.stringify(d)}catch{}};
const limpiar=c=>String(c).toUpperCase().replace(/[^A-Z0-9]/g,"");
const nuevoCodigo=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(n=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n%32]).join("").replace(/(.{4})(?=.)/g,"$1-");
// Vista previa: imita al servidor y guarda solo en este navegador.
async function demo(cab,d){const s=leer();
  if(!d){if(cab["x-codigo"]!=null){const c=s.clientes.find(c=>c.activo&&limpiar(c.codigo)===limpiar(cab["x-codigo"]));if(!c)throw Object.assign(Error("Código incorrecto"),{status:401});return{...c,ejercicios:s.ejercicios}}return structuredClone(s)}
  const c=s.clientes.find(c=>c.id===d.id);let r={ok:true};
  if(d.accion==="crear"){r={id:crypto.randomUUID(),codigo:nuevoCodigo()};s.clientes.push({id:r.id,codigo:r.codigo,nombre:d.nombre,activo:true,nota:"",dias:[]})}
  if(d.accion==="guardar")Object.assign(c,{nombre:d.nombre,activo:d.activo,nota:d.nota,dias:d.dias});
  if(d.accion==="codigo")c.codigo=r.codigo=nuevoCodigo();
  if(d.accion==="borrar")s.clientes=s.clientes.filter(x=>x!==c);
  if(d.accion==="ejercicio")s.ejercicios[d.ejercicio.id]=d.ejercicio;
  if(d.accion==="borrar-ejercicio")delete s.ejercicios[d.id];
  guardar(s);return r}
async function api(cab,d){if(previa)return demo(cab,d);
  const r=await fetch("/api/clientes",{method:d?"POST":"GET",headers:{...cab,"content-type":"application/json"},body:d&&JSON.stringify(d)}),j=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(Error(j.error||(r.status===429?"Demasiados intentos. Espera un minuto.":"No se ha podido conectar")),{status:r.status});return j}
return{previa,el,base,ejercicio,imagen,api,limpiar}})();
