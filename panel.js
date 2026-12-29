{
const{el,api,ejercicio,imagen,base,previa}=AREA,$=i=>document.getElementById(i),z=$("z");
let clave="",D,vista="clientes",sucio=false,pendiente=null;
const decir=s=>{$("estado").textContent=s||""},pedir=d=>api({"x-admin-key":clave},d);
const intentar=async(b,f)=>{b.disabled=true;decir("");try{await f()}catch(e){decir(e.message);$("estado").scrollIntoView({block:"center"})}b.disabled=false};
const boton=(txt,f,c="btn alt")=>{const b=el("button",txt,c);b.type="button";b.onclick=()=>f(b);return b};
const confirmar=(txt,seguro,f)=>boton(txt,b=>{b.textContent=seguro;b.onclick=()=>intentar(b,f)});
const campo=(txt,i,c)=>{const l=el("label",txt,c);l.append(i);return l};
const entrada=(v,o={})=>Object.assign(el("input"),{value:v??""},o);
// Los ejercicios nuevos salen con la última unidad elegida.
let unidad="kg";try{if(localStorage.unidadPanel==="lb")unidad="lb"}catch{}
const lista=()=>[...new Set([...Object.keys(base),...Object.keys(D.ejercicios)])].map(id=>ejercicio(id,D.ejercicios)).sort((a,b)=>a.grupo.localeCompare(b.grupo,"es")||a.nombre.localeCompare(b.nombre,"es"));
async function cargar(){D=await pedir()}
function ir(f){const paso=()=>{sucio=false;pendiente=null;decir("");f();scrollTo(0,0)};
  if(sucio&&pendiente!==f.name){pendiente=f.name;decir("Tienes cambios sin guardar. Pulsa otra vez para salir sin guardarlos.");$("estado").scrollIntoView({block:"center"});return}paso()}
addEventListener("beforeunload",e=>{if(sucio)e.preventDefault()});
function clientes(){vista="clientes";marcar();
  const f=el("form",null,"fila"),n=entrada("",{placeholder:"Nombre del cliente",required:true,maxLength:80,id:"nuevo"}),b=el("button","Añadir cliente","btn");n.setAttribute("aria-label","Nombre del cliente");f.append(n,b);
  f.onsubmit=e=>{e.preventDefault();intentar(b,async()=>{const r=await pedir({accion:"crear",nombre:n.value});await cargar();editar(r.id,r.codigo)})};
  const l=el("div",null,"lst");for(const c of D.clientes){const x=boton(c.nombre,()=>editar(c.id),"");x.append(el("small",`${c.semanas.length} ${c.semanas.length===1?"semana":"semanas"}${c.activo?"":", sin acceso"}`));l.append(x)}
  z.replaceChildren(el("h1","Clientes"),f,D.clientes.length?l:el("p","Todavía no hay clientes. Añade el primero.","sua"))}
function editar(id,codigo){
  const c=structuredClone(D.clientes.find(x=>x.id===id)),ops=lista();
  const nom=entrada(c.nombre,{maxLength:80}),act=entrada("",{type:"checkbox",checked:c.activo}),nota=Object.assign(el("textarea"),{value:c.nota,maxLength:1000}),dd=el("div",null,"ejs"),cod=el("div");
  nom.oninput=()=>{c.nombre=nom.value;sucio=true};act.onchange=()=>{c.activo=act.checked;sucio=true};nota.oninput=()=>{c.nota=nota.value;sucio=true};
  const verCod=k=>{const d=el("div",null,"cod");d.append(el("span","Código de acceso. Cópialo ahora: no se vuelve a mostrar."),el("b",k));cod.replaceChildren(d)};if(codigo)verCod(codigo);
  const cambio=()=>{sucio=true;pintar()},mover=(a,i,d)=>{const j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];cambio()};
  const mini=(s,t,f)=>{const b=boton(s,f,"mini");b.setAttribute("aria-label",t);b.title=t;return b};
  function linea(d,x,i){const r=el("div",null,"lin"),s=el("select");let g,o;
    if(!ops.some(e=>e.id===x.ej))s.append(new Option("(ejercicio borrado)",x.ej));
    for(const e of ops){if(e.grupo!==g){g=e.grupo;o=el("optgroup");o.label=g;s.append(o)}o.append(new Option(e.nombre,e.id))}s.value=x.ej;
    s.onchange=()=>{x.ej=s.value;sucio=true};const inp=(k,o)=>{const e=entrada(x[k],o);e.oninput=()=>{x[k]=o?.type==="number"?+e.value:e.value;sucio=true};return e};
    const bt=el("div",null,"bot");bt.append(mini("↑","Subir",()=>mover(d.ejercicios,i,-1)),mini("↓","Bajar",()=>mover(d.ejercicios,i,1)),mini("×","Quitar ejercicio",()=>{d.ejercicios.splice(i,1);cambio()}));
    const pe=el("div",null,"pe"),ps=entrada(x.peso||"",{type:"number",min:0,max:2000,step:"any",placeholder:"–"}),un=el("select");ps.inputMode="decimal";ps.oninput=()=>{x.peso=+ps.value||0;sucio=true};
    un.append(new Option("kg"),new Option("lb"));un.value=x.unidad||="kg";un.setAttribute("aria-label","Unidad de peso");un.onchange=()=>{x.unidad=unidad=un.value;try{localStorage.unidadPanel=unidad}catch{}sucio=true};pe.append(campo("Peso",ps),un);
    r.append(campo("Ejercicio",s,"ancho"),campo("Series",inp("series",{type:"number",min:1,max:20})),campo("Repeticiones",inp("reps",{maxLength:40})),pe,campo("Descanso (s)",inp("descanso",{type:"number",min:0,max:900,step:15})),campo("Nota para el cliente",inp("nota",{maxLength:300}),"an"),bt);return r}
  // Rutina por semanas: se ve una semana cada vez, con 2, 3 o 4 entrenos.
  let sem=0;const nuevo=i=>({nombre:"Entreno "+(i+1),ejercicios:[]}),vacia=n=>({entrenos:Array.from({length:n},(_,i)=>nuevo(i))});
  const poner=(i,s)=>{if(c.semanas.length>=24){decir("Como máximo, 24 semanas.");return}c.semanas.splice(i,0,s);sem=i;cambio()};
  function cuantos(s){const g=el("div",null,"idioma"),f=el("div",null,"cuan");g.setAttribute("role","group");g.setAttribute("aria-label","Entrenos por semana");
    for(const n of[2,3,4]){const b=el("button",n);b.type="button";b.setAttribute("aria-pressed",s.entrenos.length===n);
      b.onclick=()=>{const sobran=s.entrenos.slice(n).some(d=>d.ejercicios.length);
        if(sobran&&b.dataset.seguro!=="1"){g.querySelectorAll("button").forEach(x=>delete x.dataset.seguro);b.dataset.seguro=1;av.textContent=`Se borrará lo que hay ${s.entrenos.length-n>1?"en los últimos "+(s.entrenos.length-n)+" entrenos":"en el último entreno"}. Pulsa ${n} otra vez para confirmar.`;return}
        s.entrenos.length=Math.min(s.entrenos.length,n);while(s.entrenos.length<n)s.entrenos.push(nuevo(s.entrenos.length));cambio()};g.append(b)}
    const av=el("p",null,"sua");av.setAttribute("role","status");f.append(el("span","Entrenos por semana"),g,av);return f}
  function pintar(){sem=Math.max(0,Math.min(sem,c.semanas.length-1));const s=c.semanas[sem],p=el("div",null,"pest");
    c.semanas.forEach((_,i)=>{const b=boton("Semana "+(i+1),()=>{sem=i;pintar()});b.setAttribute("aria-pressed",i===sem);p.append(b)});
    if(!s){dd.replaceChildren(el("h2","Rutina"),el("p","Todavía no hay semanas.","sua"),boton("Crear la primera semana",()=>poner(0,vacia(3)),"btn"));return}
    const h=el("div",null,"fila");h.append(boton("Duplicar semana",()=>poner(sem+1,structuredClone(s))),boton("Añadir semana vacía",()=>poner(c.semanas.length,vacia(s.entrenos.length))),
      confirmar("Quitar semana "+(sem+1),"Pulsa otra vez para quitarla",async()=>{c.semanas.splice(sem,1);cambio()}));
    dd.replaceChildren(el("h2","Rutina"),p,h,cuantos(s),...s.entrenos.map((d,i)=>{const x=el("section",null,"dia"),f=el("div",null,"fila"),n=entrada(d.nombre,{maxLength:60});n.setAttribute("aria-label","Nombre del entreno");n.oninput=()=>{d.nombre=n.value;sucio=true};
      f.append(n,mini("↑","Subir entreno",()=>mover(s.entrenos,i,-1)),mini("↓","Bajar entreno",()=>mover(s.entrenos,i,1)));
      x.append(f,...d.ejercicios.map((e,j)=>linea(d,e,j)),boton("Añadir ejercicio",()=>{d.ejercicios.push({ej:ops[0].id,series:3,reps:"10",peso:0,unidad,descanso:90,nota:""});cambio()}));return x}));
    p.children[sem].scrollIntoView({block:"nearest",inline:"nearest"})}
  pintar();
  const de=el("select");de.append(new Option("Elige un cliente",""));for(const o of D.clientes)if(o.id!==id&&o.semanas.length)de.append(new Option(o.nombre,o.id));
  de.onchange=()=>{const o=D.clientes.find(x=>x.id===de.value);de.value="";if(!o)return;if(c.semanas.length+o.semanas.length>24){decir("Como máximo, 24 semanas.");return}sem=c.semanas.length;c.semanas.push(...structuredClone(o.semanas));cambio()};
  const okl=el("label",null,"ok");okl.append(act,el("span","Puede entrar con su código"));
  const bar=el("div",null,"barra fila"),ok=boton("Guardar rutina",b=>intentar(b,async()=>{await pedir({accion:"guardar",...c});await cargar();sucio=false;pendiente=null;b.textContent="Guardado";setTimeout(()=>{b.textContent="Guardar rutina"},1800)}),"btn");bar.append(ok);
  const ac=el("div",null,"fila");ac.append(confirmar("Crear código nuevo","El anterior dejará de valer. ¿Seguro?",async()=>{const r=await pedir({accion:"codigo",id});verCod(r.codigo);cod.scrollIntoView({block:"center"})}),confirmar("Borrar cliente","Confirmar borrado",async()=>{await pedir({accion:"borrar",id});await cargar();sucio=false;clientes()}));
  z.replaceChildren(boton("← Clientes",()=>ir(clientes)),el("h1",c.nombre),cod,campo("Nombre",nom),okl,campo("Mensaje general para el cliente",nota),dd,
    campo("Añadir las semanas de otro cliente",de),ac,bar);scrollTo(0,0)}
function ejercicios(){vista="ejercicios";marcar();const l=el("div",null,"lst");
  for(const e of lista()){const x=boton(e.nombre,()=>ficha(e),"");x.append(el("small",e.grupo+(e.video?", con vídeo":"")));l.append(x)}
  z.replaceChildren(el("h1","Ejercicios"),boton("Crear ejercicio",()=>ficha({id:"",nombre:"",grupo:"",claves:"",video:"",foto:""}),"btn"),l)}
// Reduce la foto a 900 px antes de guardarla.
async function reducir(f){const b=await createImageBitmap(f),k=Math.min(1,900/Math.max(b.width,b.height)),c=el("canvas");c.width=b.width*k;c.height=b.height*k;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(b,0,0,c.width,c.height);
  for(const q of[.8,.6,.4]){const s=c.toDataURL("image/jpeg",q);if(s.length<6e5)return s}throw Error("La foto pesa demasiado")}
function ficha(e){e={...e};
  const f=el("form"),n=entrada(e.nombre,{maxLength:80,required:true}),g=entrada(e.grupo,{maxLength:40,placeholder:"Pierna, Espalda, Core..."}),c=Object.assign(el("textarea"),{value:e.claves,maxLength:600}),v=entrada(e.video,{type:"url",maxLength:300,placeholder:"https://youtu.be/..."}),a=entrada("",{type:"file",accept:"image/*"}),im=el("div"),b=el("button","Guardar ejercicio","btn");
  const ver=()=>{const i=imagen(e);i.classList.add("peq");im.replaceChildren(i);if(e.foto)im.append(boton("Quitar foto",()=>{e.foto="";sucio=true;ver()}))};if(e.id)ver();
  f.oninput=()=>{sucio=true};a.onchange=async()=>{if(!a.files[0])return;try{e.foto=await reducir(a.files[0]);ver()}catch{decir("No se ha podido leer esa foto. Prueba con un JPG o PNG.")}};
  f.append(campo("Nombre",n),campo("Grupo muscular",g),campo("Claves técnicas",c),campo("Enlace al vídeo",v),campo("Foto (sustituye al dibujo)",a),im,b);
  f.onsubmit=x=>{x.preventDefault();intentar(b,async()=>{
    const id=e.id||(n.value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,48)||"ejercicio")+"-"+Date.now().toString(36);
    await pedir({accion:"ejercicio",ejercicio:{id,nombre:n.value.trim(),grupo:g.value.trim(),claves:c.value.trim(),video:v.value.trim(),foto:e.foto}});await cargar();sucio=false;ejercicios();scrollTo(0,0)})};
  z.replaceChildren(boton("← Ejercicios",()=>ir(ejercicios)),el("h1",e.nombre||"Ejercicio nuevo"),f);
  if(D.ejercicios[e.id])z.append(confirmar(e.base?"Volver a la ficha original":"Borrar ejercicio","Confirmar",async()=>{await pedir({accion:"borrar-ejercicio",id:e.id});await cargar();sucio=false;ejercicios()}));scrollTo(0,0)}
const marcar=()=>document.querySelectorAll("#pest button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===vista));
document.querySelectorAll("#pest button").forEach(b=>b.onclick=()=>ir(b.dataset.v==="clientes"?clientes:ejercicios));
async function abrir(){await cargar();$("acceso").hidden=true;$("pest").hidden=false;clientes()}
$("acceso").onsubmit=e=>{e.preventDefault();clave=$("clave").value;intentar(e.submitter||$("acceso").querySelector("button"),abrir)};
if(previa)abrir().then(()=>decir("Vista previa con datos de ejemplo. Los cambios se quedan en este navegador."));
}
