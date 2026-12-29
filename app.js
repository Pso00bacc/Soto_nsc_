{
const C=window.CONFIG,$=i=>document.getElementById(i),all=(s,e=document)=>[...e.querySelectorAll(s)];
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
// Vista previa: dentro de un marco o en local no hay servidor de formularios.
const previa=self!==top||location.protocol==="file:"||/(^|\.)claude/.test(location.hostname);

$("borrador").hidden=!C.borrador;
all("[data-nombre]").forEach(e=>e.textContent=C.nombre);

// Idioma: siempre empieza en inglés. Vale ?lang=es en el enlace, y la elección dura toda la visita.
const EN=window.INGLES,origen=new WeakMap(),IDIOMAS=["es","en"];
for(const v of C.videos){if(v.titulo_en)EN[v.titulo]=v.titulo_en;if(v.texto_en)EN[v.texto]=v.texto_en}
let idioma=new URLSearchParams(location.search).get("lang");
if(!IDIOMAS.includes(idioma))try{idioma=sessionStorage.idioma}catch{}
if(!IDIOMAS.includes(idioma))idioma="en";
const t=s=>idioma==="en"&&EN[s]||s;
function traducir(raiz=document.body){
  const w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){const n=w.currentNode;
    if(!n.data.trim()||n.parentElement.closest("script,style,[data-sin-traducir]"))continue;
    if(!origen.has(n))origen.set(n,n.data);
    const o=origen.get(n),s=o.trim();n.data=o.replace(s,()=>t(s))}
  for(const e of all("[aria-label],img[alt]",raiz)){
    if(!origen.has(e))origen.set(e,["aria-label","alt"].map(a=>[a,e.getAttribute(a)]).filter(x=>x[1]));
    for(const [a,s] of origen.get(e))e.setAttribute(a,t(s))}
}
function cambiarIdioma(){
  try{sessionStorage.idioma=idioma}catch{}document.documentElement.lang=idioma;$("ci").value=idioma;
  document.title=`${C.nombre}, ${t("entrenador y dietista")}`;
  document.querySelector("meta[name=description]").content=`${document.title}. ${t("Entrenamiento online y presencial, y nutrición online.")}`;
  all("[data-idioma]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.idioma===idioma));
  pintar();traducir();
  document.documentElement.style.visibility="";
}
all("[data-idioma]").forEach(b=>b.addEventListener("click",()=>{idioma=b.dataset.idioma;try{sessionStorage.idioma=idioma}catch{}all(".msg").forEach(m=>{m.textContent=""});cambiarIdioma()}));

const foto=(src,alt)=>{const i=el("img");i.src=src;i.alt=alt;i.onerror=()=>i.remove();return i};
all("[data-foto]").forEach(f=>{const s=C.fotos[f.dataset.foto];if(s)f.replaceChildren(foto(s,["portada","retrato"].includes(f.dataset.foto)?C.nombre:f.dataset.alt||""))});

// En la vista previa, el área de clientes y el panel se abren encima de la web. Publicada, es un enlace normal.
if(previa)all("[data-area]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();const d=$("v-area"),f=d.querySelector("iframe");
  const ver=u=>{f.src=u+"?lang="+idioma;all("[data-ver]",d).forEach(b=>b.setAttribute("aria-pressed",b.dataset.ver===u))};
  all("[data-ver]",d).forEach(b=>{b.onclick=()=>ver(b.dataset.ver)});d.querySelector("[data-cerrar]").onclick=()=>d.close();ver("clientes.html");d.showModal()}));

// Ventanas flotantes
const abrir=d=>{d.showModal();d.onclick=e=>{if(e.target===d)d.close()}};
all("[data-ventana]").forEach(b=>b.addEventListener("click",()=>abrir($(b.dataset.ventana))));
all("dialog.ventana .btn").forEach(a=>a.addEventListener("click",()=>a.closest("dialog").close()));

const red=(txt,h)=>{const a=el("a",txt,"btn alt");a.href=h;a.target="_blank";a.rel="noopener";$("redes").append(a)};
if(C.whatsapp)red("WhatsApp","https://wa.me/"+C.whatsapp);
if(C.instagram){red("Instagram: "+C.instagram.split("/").filter(Boolean).pop(),C.instagram);$("ig").href=C.instagram;$("ig").hidden=false}

// Vídeos: la sección y sus enlaces solo aparecen si hay algún vídeo puesto en config.js
const videos=C.videos.filter(v=>v.archivo);
all("[data-videos]").forEach(e=>{e.hidden=!videos.length});
for(const v of videos){
  const a=el("article"),s=el("figure","","slot");
  if(v.imagen)s.append(foto(v.imagen,""));
  const yt=/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/.exec(v.archivo)?.[1];
  if(yt){const b=el("button","","play");b.setAttribute("aria-label","Reproducir vídeo");
    b.onclick=()=>{const f=el("iframe");f.src=`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1`;f.title=v.titulo;f.allow="autoplay; fullscreen";b.replaceWith(f)};s.append(b)}
  else{const m=el("video");m.src=v.archivo;m.controls=m.playsInline=true;m.preload="metadata";if(v.imagen)m.poster=v.imagen;s.append(m)}
  a.append(s,el("h3",v.titulo),el("p",v.texto));$("carril").append(a);
}
const mover=d=>$("carril").scrollBy({left:d*316,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
$("ant").onclick=()=>mover(-1);$("sig").onclick=()=>mover(1);
$("carril").onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&e.target===$("carril")){e.preventDefault();mover(d)}};

all("[data-interes]").forEach(a=>a.addEventListener("click",()=>{all("[name=interes]").find(r=>r.value===a.dataset.interes).checked=true}));
all('[href="#privacidad"]').forEach(a=>a.addEventListener("click",()=>{$("privacidad").open=true}));

// Testimonios
const TIPO={entreno:"Entrenamiento",nutricion:"Nutrición",ambos:"Entrenamiento y nutrición"};
let lista=[],filtro="",fallo=false;
function pintar(){
  const v=lista.filter(r=>!filtro||r.tipo===filtro||r.tipo==="ambos");
  if(!v.length){const d=el("div","","vacio");
    d.append(el("h3",fallo?"No se han podido cargar los testimonios":"Todavía no hay testimonios aquí"),el("p",fallo?"Recarga la página para volver a intentarlo.":"¿Has trabajado conmigo? El tuyo puede ser el primero."));
    $("lr").replaceChildren(d);traducir($("lr"));return}
  $("lr").replaceChildren(...v.map(r=>{const a=el("article"),e=el("div","★".repeat(r.nota)+"☆".repeat(5-r.nota),"est");
    e.setAttribute("role","img");e.setAttribute("aria-label",idioma==="en"?`${r.nota} out of 5 stars`:`${r.nota} de 5 estrellas`);
    a.append(e,el("p",r.texto,"t"),el("small",`${r.nombre}, ${t(TIPO[r.tipo])}, ${new Date(r.fecha).toLocaleDateString(idioma==="en"?"en-GB":"es-ES",{month:"long",year:"numeric"})}`));a.dataset.sinTraducir="";return a}));
}
$("filtros").onclick=e=>{const b=e.target.closest("button");if(!b)return;filtro=b.dataset.f;all("button",$("filtros")).forEach(x=>x.setAttribute("aria-pressed",x===b));pintar()};
if(!previa)fetch("/api/resenas").then(r=>r.ok?r.json():Promise.reject()).then(d=>{lista=d},()=>{fallo=true}).then(pintar);

// Formularios. El borrador se conserva si se recarga la página.
const netlify=d=>fetch("/",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams(d)});
// Campos sin rellenar o mal escritos: los marca y devuelve qué falta. No depende del aviso del navegador, que en algunos móviles no se ve.
function revisar(f){
  all(".mal",f).forEach(e=>{e.classList.remove("mal");e.removeAttribute("aria-invalid")});
  const faltan=[],vistos=new Set();let primero;
  for(const c of all("input:not([type=hidden]):not(.trampa),textarea",f)){
    const corto=c.minLength>0&&c.value.trim().length<c.minLength,vacio=c.required&&c.type!=="radio"&&c.type!=="checkbox"&&!c.value.trim();
    if((c.validity.valid&&!corto&&!vacio)||vistos.has(c.name))continue;
    vistos.add(c.name);primero??=c;
    (c.type==="radio"?c.closest("fieldset"):c.type==="checkbox"?c.closest("label"):c).classList.add("mal");c.setAttribute("aria-invalid","true");
    faltan.push(c.type==="radio"?`${t("elegir una opción en")} “${c.closest("fieldset").querySelector("legend").textContent}”`:
      c.type==="checkbox"?t("marcar la casilla de privacidad"):
      c.type==="email"&&c.value?t("un correo válido"):
      corto&&c.value.trim()?t("tu experiencia con al menos 10 letras"):f.querySelector(`label[for=${c.id}]`).textContent);
  }
  primero?.focus({preventScroll:true});
  return faltan;
}
function formulario(f,enviar,gracias,demo){
  f.noValidate=true;
  const k="borrador-"+f.id,campos=all("input:not([type=hidden]),textarea",f),msg=f.querySelector(".msg"),btn=f.querySelector("button"),decir=s=>{msg.textContent=s;traducir(msg)};
  try{const g=JSON.parse(sessionStorage[k]||"{}");campos.forEach(c=>{if(c.id in g)/radio|checkbox/.test(c.type)?c.checked=g[c.id]:c.value=g[c.id]})}catch{}
  f.addEventListener("input",e=>{msg.textContent="";const m=e.target.closest(".mal");if(m){m.classList.remove("mal");all("[aria-invalid]",f).forEach(x=>{if(x===m||m.contains(x))x.removeAttribute("aria-invalid")})}try{sessionStorage[k]=JSON.stringify(Object.fromEntries(campos.map(c=>[c.id,/radio|checkbox/.test(c.type)?c.checked:c.value])))}catch{}});
  f.addEventListener("submit",async e=>{e.preventDefault();
    const faltan=revisar(f);if(faltan.length){msg.textContent=`${t("No se ha enviado. Falta:")} ${faltan.join(", ")}.`;msg.scrollIntoView({block:"center"});return}
    const d=Object.fromEntries(new FormData(f));btn.disabled=true;decir("Enviando…");
    try{if(previa)demo?.(d);else if(!(await enviar(d)).ok)throw 0;
      f.reset();try{sessionStorage.removeItem(k)}catch{}
      decir(previa?"Vista previa: no se ha enviado nada. Funcionará cuando la web esté publicada.":gracias)}
    catch{decir("No se ha podido enviar. Inténtalo de nuevo en unos minutos.")}
    btn.disabled=false;msg.scrollIntoView({block:"center"})});
}
const limpiar=s=>s.replace(/\r\n?/g,"\n").replace(/[^\P{Cc}\n]/gu," ").replace(/[\u061c\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g,"").trim();
formulario($("fc"),d=>netlify(Object.fromEntries(Object.entries(d).map(([k,v])=>[k,limpiar(v).slice(0,$("fc").elements[k]?.maxLength>0?$("fc").elements[k].maxLength:200)]))),"Mensaje enviado. Te responderé por correo.");
formulario($("fr"),async d=>{
  const r=await fetch("/api/resenas",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({...d,nota:+d.nota,acepta:true})});
  if(r.ok&&!d.web)netlify({"form-name":"aviso-resena",nombre:d.nombre}).catch(()=>{});
  return r},"Gracias. Tu testimonio se publicará cuando lo revise.",
  d=>{lista.unshift({...d,nota:+d.nota,fecha:new Date().toISOString()});pintar()});

cambiarIdioma();
}
