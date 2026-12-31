{
const{el,api,ejercicio,imagen,previa,limpiar,bloques}=AREA,$=i=>document.getElementById(i);
const T={es:{t:"Área de clientes",i:"Escribe el código que te ha dado Pablo para ver tu rutina.",c:"Código personal",e:"Entrar",s:"Salir",h:"Hola",v:"Todavía no tienes rutina. Pablo la está preparando.",se:"series",r:"repeticiones",w:"peso",un:"Unidad de peso",sm:"Semana",en:"Entrenos",spl:"Suplementación",apt:"Apartados",do:"dosis",cu:"cuándo",spa:"Si tomas medicación, tienes una enfermedad o estás embarazada, consulta a tu médico antes de tomar un suplemento.",ap:"Esta semana, apunta las repeticiones y el peso de cada serie. Se guarda solo.",apc:"apuntar",mp:"Trabaja sobre todo",ms:"También",sg:"segundos",nv:"nivel",nvt:n=>n?`${n>0?"+":"−"}${Math.abs(n)} ${Math.abs(n)>1?"niveles":"nivel"}`:"Mismo nivel",nvx:n=>n>0?`Sube ${n>1?"dos niveles":"un nivel"} respecto a la última vez. Un nivel es la siguiente placa de la máquina o el siguiente peso que haya.`:n?"Baja un nivel respecto a la última vez: la placa o el peso anterior.":"Usa la misma placa o el mismo peso que la última vez.",nva:"Si la máquina marca kilos o libras, elige kg o lb. Si no, deja «nivel» y apunta el número de placa.",ot:"Añadir serie",fa:"Series sin completar",g0:"Guardando…",g1:"Guardado",g2:"Sin conexión. Se guardará solo cuando vuelva.",g3:"Esta semana ya no se puede apuntar.",g4:"Revisa el peso: escribe solo números.",av:"Antes de ver tu rutina, lee esto y acéptalo. Solo te lo pedimos una vez.",ac:"He leído y acepto las condiciones y el aviso de salud.",ab:"Aceptar y ver mi rutina",ae:"No se ha podido guardar. Comprueba la conexión e inténtalo de nuevo.",s2:"Superserie",s3:"Triserie",s4:"Circuito",sx:n=>`Haz los ${n} ejercicios seguidos, sin descansar entre ellos. Descansa al terminar el último y repite.`,sn:"Sin descansar, pasa al siguiente.",pa:"pausa",pax:n=>`En cada repetición, al terminar la parte de fuerza, aguanta ${n>1?n+" segundos":"1 segundo"} apretando el músculo antes de volver despacio.`,va:"Este entreno todavía no tiene ejercicios.",d:"descanso",m:"Marca cada serie al terminarla",b:"Empezar descanso",vi:"Ver vídeo",p:"Parar",ya:"¡Vamos!",mal:"Código incorrecto. Revísalo o pídele uno nuevo a Pablo.",err:"No se ha podido cargar. Comprueba la conexión e inténtalo de nuevo.",demo:"Vista previa: entra con el código DEMO.",n:"Serie",x:"Tu código queda guardado en este dispositivo hasta que pulses Salir.",mu:"Demasiados intentos. Espera 15 minutos."},
en:{t:"Client area",i:"Enter the code Pablo gave you to see your program.",c:"Personal code",e:"Log in",s:"Log out",h:"Hi",v:"You don’t have a program yet. Pablo is preparing it.",se:"sets",r:"reps",w:"weight",un:"Weight unit",sm:"Week",en:"Workouts",spl:"Supplements",apt:"Sections",do:"dose",cu:"when",spa:"If you take medication, have a medical condition or are pregnant, ask your doctor before taking a supplement.",ap:"This week, write down the reps and weight of each set. It saves by itself.",apc:"to fill in",mp:"Mainly works",ms:"Also",sg:"seconds",nv:"level",nvt:n=>n?`${n>0?"+":"−"}${Math.abs(n)} ${Math.abs(n)>1?"levels":"level"}`:"Same level",nvx:n=>n>0?`Go up ${n>1?"two levels":"one level"} from last time. One level is the next plate on the machine or the next weight available.`:n?"Go down one level from last time: the previous plate or weight.":"Use the same plate or weight as last time.",nva:"If the machine shows kilos or pounds, choose kg or lb. If not, leave “level” and write the plate number.",ot:"Add a set",fa:"Sets to complete",g0:"Saving…",g1:"Saved",g2:"No connection. It will save by itself when it is back.",g3:"This week can no longer be filled in.",g4:"Check the weight: use numbers only.",av:"Before you see your program, read this and accept it. We only ask once.",ac:"I have read and accept the terms and the health notice.",ab:"Accept and see my program",ae:"It could not be saved. Check your connection and try again.",s2:"Superset",s3:"Tri-set",s4:"Circuit",sx:n=>`Do the ${n} exercises back to back, with no rest in between. Rest after the last one and repeat.`,sn:"No rest, go to the next one.",pa:"pause",pax:n=>`On every rep, at the end of the effort phase, hold for ${n>1?n+" seconds":"1 second"} squeezing the muscle before you return slowly.`,va:"This workout has no exercises yet.",d:"rest",m:"Tick each set when you finish it",b:"Start rest",vi:"Watch video",p:"Stop",ya:"Go!",mal:"Wrong code. Check it or ask Pablo for a new one.",err:"It could not be loaded. Check your connection and try again.",demo:"Preview: log in with the code DEMO.",n:"Set",x:"Your code stays saved on this device until you log out.",mu:"Too many attempts. Wait 15 minutes."}};
const mem={get(k){try{return localStorage[k]}catch{}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage[k]=v}catch{}}};
let idi="en",codigo="",datos=null,vis=0,sem=0,dia=0,aviso="",reloj=0,meta=0,audio;
try{idi=sessionStorage.idioma||idi}catch{}const q=new URLSearchParams(location.search).get("lang");if(T[q])idi=q;if(!T[idi])idi="en";
const t=k=>T[idi][k],hoy=()=>new Date().toLocaleDateString("sv");
const mmss=s=>s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`:`${s} s`;
const nomDia=s=>idi==="en"?s.replace(/^(D[ií]a|Entreno) (\d+)$/i,(_,d,n)=>(/^e/i.test(d)?"Workout ":"Day ")+n):s;
// Marcas de series: solo en este dispositivo y solo para hoy.
let hechas={};const clave=()=>"series-"+datos.id;
function cargarMarcas(){hechas={};try{const g=JSON.parse(mem.get(clave()));if(g.f===hoy())hechas=g.h}catch{}}
function descansar(s){if(!s)return;try{audio||=new(window.AudioContext||webkitAudioContext)();audio.resume()}catch{}meta=Date.now()+s*1e3;clearInterval(reloj);reloj=setInterval(tic,250);$("crono").hidden=false;tic()}
function tic(){const f=Math.ceil((meta-Date.now())/1e3);if(f>0){$("tiempo").textContent=mmss(f);return}
  clearInterval(reloj);$("tiempo").textContent=t("ya");navigator.vibrate?.([200,100,200]);
  try{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.value=.15;o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.4)}catch{}
  const m=meta;setTimeout(()=>{if(meta===m)$("crono").hidden=true},4000)}
$("mas").onclick=()=>{meta=Math.max(meta,Date.now())+15e3;clearInterval(reloj);reloj=setInterval(tic,250);tic()};
$("fin").onclick=()=>{meta=0;clearInterval(reloj);$("crono").hidden=true};
// Peso: sale en la unidad que puso Pablo, o en la que elija el cliente, redondeado a 0,5.
const unidad=x=>{const u=mem.get("unidad");return u==="kg"||u==="lb"?u:x.unidad||"kg"};
function peso(x){const u=unidad(x),o=x.unidad||"kg",v=u===o?x.peso:Math.round(x.peso*(u==="lb"?2.20462:.453592)*2)/2||.5;return`${v.toLocaleString(idi==="en"?"en-GB":"es-ES")} ${u}`}
// Semana para apuntar: cada cambio se guarda solo. Si falla la conexión, espera en el dispositivo y se envía después.
let cola={},enviando=false,espera=0;const kCola=()=>"cola-"+datos.id;
const avisar=(id,k)=>{const m=document.querySelector(`[data-apu="${id}"]`);if(m){m.textContent=t(k);const x=k==="g1"&&datos.semanas[sem].entrenos.flatMap(d=>d.ejercicios).find(e=>e.id===id);if(x)falta(x,m)}};
function apuntar(id,a){cola[id]=a;if(a.sets.length)datos.apuntes[id]=a;else delete datos.apuntes[id];mem.set(kCola(),JSON.stringify(cola));avisar(id,"g0");clearTimeout(espera);espera=setTimeout(enviar,700)}
async function enviar(){if(enviando||!datos)return;enviando=true;const de=datos;
  try{for(let id;datos===de&&(id=Object.keys(cola)[0]);){const a=cola[id];let k="g1";
    try{await api({"x-codigo":mem.get("codigo-cliente")||codigo},{accion:"apuntar",id,...a})}catch(e){if(e.status!==409&&e.status!==400){for(const i in cola)avisar(i,"g2");clearTimeout(espera);espera=setTimeout(enviar,20000);break}k="g3"}
    if(datos!==de)break;if(cola[id]===a){delete cola[id];mem.set(kCola(),Object.keys(cola).length?JSON.stringify(cola):null);avisar(id,k)}}}finally{enviando=false}
  if(datos&&datos!==de)enviar()}
addEventListener("online",enviar);document.addEventListener("visibilitychange",()=>{if(document.hidden)enviar()});
// Una fila por serie: el botón para marcarla hecha, las repeticiones y el peso. Si la pauta va en segundos, se apuntan segundos.
function huecos(x,marca){const a=datos.apuntes[x.id]||{},f=el("div",null,"hs"),m=el("p",null,"sua"),u=el("div",null,"idioma"),cw=el("div"),filas=[],seg=/\d\s*(s\b|seg)/i.test(x.reps);const niv=x.nivel!=null;let un=a.unidad||(niv?"nivel":unidad(x));m.setAttribute("role","status");m.dataset.apu=x.id;
  const ok=()=>{const sets=[];for(const[r,w]of filas){const p=w.value.trim().replace(",","."),v=r.value.trim();if(p&&!(/^\d{1,4}(\.\d*)?$/.test(p)&&+p<=2000)){avisar(x.id,"g4");return}sets.push({reps:seg&&/^\d+$/.test(v)?v+" s":v,peso:+p||0})}
    while(sets.length&&!sets.at(-1).reps&&!sets.at(-1).peso)sets.pop();apuntar(x.id,{sets,unidad:un})};
  const mas=el("button",t("ot"),"btn alt"),fila=j=>{const s=a.sets?.[j]||{},c=[["r",seg?String(s.reps||"").replace(/ s$/,""):s.reps||"",20],["w",s.peso?String(s.peso).replace(".",idi==="en"?".":","):"",8]].map(([k,v,n])=>{const i=el("input");i.type="text";i.inputMode=k==="r"?"numeric":"decimal";i.autocomplete="off";i.maxLength=n;i.value=v;i.setAttribute("aria-label",`${t("n")} ${j+1}, ${t(k==="r"&&seg?"sg":k)}`);i.oninput=ok;return i});filas.push(c);f.append(marca(j),...c);mas.hidden=filas.length>=20;return c[0]};
  u.setAttribute("role","group");u.setAttribute("aria-label",t("un"));
  for(const k of niv||un==="nivel"?["kg","lb","nivel"]:["kg","lb"]){const b=el("button",k==="nivel"?t("nv"):k);b.type="button";b.setAttribute("aria-pressed",k===un);b.onclick=()=>{un=k;u.querySelectorAll("button").forEach(z=>z.setAttribute("aria-pressed",z===b));if(filas.some(([,w])=>w.value.trim()))ok()};u.append(b)}
  if(u.children.length>2)f.classList.add("tres");cw.append(el("span",t("w")),u);f.append(el("span"),el("span",t(seg?"sg":"r")),cw);for(let j=0;j<Math.max(x.series,a.sets?.length||0);j++)fila(j);
  mas.type="button";mas.onclick=()=>fila(filas.length).focus();if(cola[x.id])m.textContent=t("g2");else falta(x,m);const d=el("div",null,"hsc");d.append(f,...niv?[el("small",t("nva"),"sua")]:[],mas,m);return d}
// Dice qué series faltan. El peso solo se pide si Pablo ha puesto uno.
function falta(x,m){const l=datos.apuntes[x.id]?.sets;if(!l)return;const f=[];for(let j=0;j<x.series;j++)if(!l[j]?.reps||(x.peso||x.nivel!=null)&&!l[j].peso)f.push(j+1);m.textContent=t("g1")+(f.length?`. ${t("fa")}: ${f.join(", ")}`:"")}
// sigue: en una superserie, todos menos el último pasan al siguiente ejercicio sin descanso.
function tarjeta(x,i,sigue){const pausa=sigue?0:x.descanso;
  const e=ejercicio(x.ej,datos.ejercicios,idi==="en"),a=el("article",null,"ej"),d=el("div",null,"dat"),n=el("div",null,"num"),ap=datos.semanas[sem].apuntar&&x.id;
  for(const[v,k]of[[x.series,"se"],[x.reps||"–","r"],...x.nivel!=null?[[t("nvt")(x.nivel),"w"]]:x.peso>0?[[peso(x),"w"]]:[],...x.pausa?[[x.pausa+" s","pa"]]:[],...sigue?[]:[[pausa?mmss(pausa):"–","d"]]]){const c=el("div");c.append(el("b",v),el("span",t(k)));n.append(c)}
  d.append(el("h2",e.nombre));if(e.principales){const m=el("p",null,"mus");m.append(t("mp")+": ",el("b",e.principales));if(e.secundarios)m.append(el("br"),t("ms")+": "+e.secundarios);d.append(m)}d.append(n);if(x.nivel!=null)d.append(el("p",t("nvx")(x.nivel),"prop"));if(x.pausa)d.append(el("p",t("pax")(x.pausa),"prop"));if(x.nota)d.append(el("p",x.nota,"prop"));if(e.claves)d.append(el("p",e.claves,"clav"));
  const k=`${sem}-${dia}-${i}-${x.ej}`,marca=j=>{const b=el("button",j+1,"mar");b.setAttribute("aria-label",`${t("n")} ${j+1}`);const on=()=>(hechas[k]||[]).includes(j);b.setAttribute("aria-pressed",on());
    b.onclick=()=>{const l=hechas[k]||[],si=!on();hechas[k]=si?[...l,j]:l.filter(z=>z!==j);b.setAttribute("aria-pressed",si);mem.set(clave(),JSON.stringify({f:hoy(),h:hechas}));if(si)descansar(pausa)};return b};
  const ac=el("div",null,"fila");if(pausa){const b=el("button",t("b"),"btn alt");b.onclick=()=>descansar(pausa);ac.append(b)}else if(sigue)ac.append(el("b",t("sn"),"sn"))
  if(/^https:\/\//i.test(e.video)){const v=el("a",t("vi"),"btn");v.href=e.video;v.target="_blank";v.rel="noopener";ac.append(v)}
  d.append(el("small",t("m"),"sua"));if(ap)d.append(huecos(x,marca));else{const s=el("div",null,"ser");s.setAttribute("role","group");s.setAttribute("aria-label",t("m"));for(let j=0;j<x.series;j++)s.append(marca(j));d.append(s)}d.append(ac);a.append(imagen(e),d);return a}
function pintar(){
  document.documentElement.lang=idi;document.title=t("t");$("salir").textContent=t("s");$("salir").hidden=!datos;$("fin").textContent=t("p");
  document.querySelectorAll("[data-idioma]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.idioma===idi));
  const z=$("z");
  if(!datos){const f=el("form",null,"entrar"),l=el("label",t("c")),i=el("input"),b=el("button",t("e"),"btn"),m=el("p",aviso&&t(aviso),"msg");
    l.htmlFor=i.id="codigo";i.required=true;i.autocomplete="off";i.autocapitalize="characters";i.spellcheck=false;m.setAttribute("role","status");
    f.append(l,i,b,m,el("p",t("x"),"sua"));f.children[4].style.marginTop=0;f.onsubmit=async e=>{e.preventDefault();b.disabled=true;await entrar(i.value)};
    z.replaceChildren(el("h1",t("t")),el("p",t("i"),"sua"),f);if(previa)z.append(el("p",t("demo"),"nota"));return}
  z.replaceChildren(el("h1",`${t("h")}, ${datos.nombre}`));
  const puntos=()=>{const u=el("ul");u.append(...AVISO[idi].puntos.map(p=>el("li",p)));return u};
  if(datos.aviso!==AVISO.version){const f=el("form",null,"avi"),l=el("label",null,"ok"),i=el("input"),b=el("button",t("ab"),"btn"),m=el("p",null,"msg");i.type="checkbox";i.required=true;i.id="acepto";l.append(i,el("span",t("ac")));m.setAttribute("role","status");
    f.append(el("h2",AVISO[idi].titulo),el("p",t("av")),puntos(),l,b,m);f.onsubmit=async e=>{e.preventDefault();b.disabled=true;m.textContent="";const de=datos;try{await api({"x-codigo":codigo},{accion:"aceptar",version:AVISO.version,idioma:idi});de.aviso=AVISO.version;if(datos===de){pintar();scrollTo(0,0)}}catch{m.textContent=t("ae");b.disabled=false}};
    z.append(f);return}if(datos.nota)z.append(el("p",datos.nota,"nota"));
  const grupo=(tit,c,l,act,f)=>{const g=el("div",null,"pest "+c);g.setAttribute("role","group");g.setAttribute("aria-label",tit);l.forEach((x,i)=>{const b=el("button",x,"btn alt");b.setAttribute("aria-pressed",i===act);b.onclick=()=>{f(i);mem.set("sitio-"+datos.id,sem+"-"+dia);pintar();document.querySelector(`.${c} [aria-pressed=true]`)?.focus()};g.append(b)});return g};
  // Suplementación: el apartado solo sale si Pablo ha puesto algo.
  const sp=datos.suplementos||[];if(!sp.length)vis=0;else z.append(grupo(t("apt"),"pvis",[t("en"),t("spl")],vis,i=>{vis=i}));
  if(vis){const l=el("section",null,"ejs spl");for(const s of sp){const a=el("article",null,"dat"),n=el("div",null,"num");a.append(el("h2",s.nombre));for(const[v,k]of[[s.dosis,"do"],[s.cuando,"cu"]])if(v){const c=el("div");c.append(el("span",t(k)),el("b",v));n.append(c)}if(n.children.length)a.append(n);if(s.nota)a.append(el("p",s.nota,"prop"));l.append(a)}z.append(l,el("p",t("spa"),"sua"));return}
  if(!datos.semanas.length){z.append(el("p",t("v")));return}
  // Semana arriba y, debajo, los entrenos de esa semana. Se recuerda dónde se quedó.
  sem=Math.min(sem,datos.semanas.length-1);const en=datos.semanas[sem].entrenos;dia=Math.min(dia,en.length-1);
  const ps=grupo(t("sm"),"psem",datos.semanas.map((s,i)=>`${t("sm")} ${i+1}${s.apuntar?` (${t("apc")})`:""}`),sem,i=>{sem=i;dia=0}),l=el("section",null,"ejs");
  z.append(ps,grupo(t("en"),"pent",en.map(d=>nomDia(d.nombre)),dia,i=>{dia=i}));const ac=ps.children[sem];ps.scrollLeft=ac.offsetLeft-ps.offsetLeft-16;
  if(datos.semanas[sem].apuntar)z.append(el("p",t("ap"),"nota"));
  const xs=en[dia].ejercicios,con=xs.filter(x=>x.peso>0);if(!xs.length)z.append(el("p",t("va"),"sua"));
  if(con.length){const g=el("div",null,"idioma uni"),us=new Set(con.map(unidad));g.setAttribute("role","group");g.setAttribute("aria-label",t("un"));
    for(const u of["kg","lb"]){const b=el("button",u);b.setAttribute("aria-pressed",us.size===1&&us.has(u));b.onclick=()=>{mem.set("unidad",u);pintar();document.querySelector(`.uni button:nth-child(${u==="kg"?1:2})`)?.focus()};g.append(b)}z.append(g)}
  const dt=el("details",null,"avd");dt.append(el("summary",AVISO[idi].titulo),puntos());l.append(...bloques(xs).map(b=>{if(b.length<2)return tarjeta(xs[b[0]],b[0]);
    const g=el("section",null,"sset"),h=el("div",null,"ssh"),n=b.length;h.append(el("h2",t(n===2?"s2":n===3?"s3":"s4")),el("p",t("sx")(n)));g.append(h,...b.map((i,j)=>tarjeta(xs[i],i,j<n-1)));return g}));z.append(l,dt)}
async function entrar(c){aviso="";try{datos=await api({"x-codigo":limpiar(c)});vis=0;codigo=limpiar(c);datos.apuntes||={};mem.set("codigo-cliente",codigo);cargarMarcas();cola={};try{cola=JSON.parse(mem.get(kCola()))||{}}catch{}for(const i in cola)datos.apuntes[i]=cola[i];enviar();[sem,dia]=(mem.get("sitio-"+datos.id)||"0-0").split("-").map(Number)}
  catch(e){aviso=e.status===401?"mal":e.status===429?"mu":"err";if(e.status===401)mem.set("codigo-cliente",null)}pintar()}
$("salir").onclick=()=>{mem.set("codigo-cliente",null);datos=null;aviso="";$("fin").click();pintar()};
document.querySelectorAll("[data-idioma]").forEach(b=>b.onclick=()=>{idi=b.dataset.idioma;try{sessionStorage.idioma=idi}catch{}pintar()});
pintar();const g=mem.get("codigo-cliente");if(g)entrar(g);
}
