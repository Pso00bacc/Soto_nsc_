{
const{el,api,ejercicio,imagen,previa,limpiar}=AREA,$=i=>document.getElementById(i);
const T={es:{t:"Área de clientes",i:"Escribe el código que te ha dado Pablo para ver tu rutina.",c:"Código personal",e:"Entrar",s:"Salir",h:"Hola",v:"Todavía no tienes rutina. Pablo la está preparando.",se:"series",r:"repeticiones",w:"peso",un:"Unidad de peso",d:"descanso",m:"Marca cada serie al terminarla",b:"Empezar descanso",vi:"Ver vídeo",p:"Parar",ya:"¡Vamos!",mal:"Código incorrecto. Revísalo o pídele uno nuevo a Pablo.",err:"No se ha podido cargar. Comprueba la conexión e inténtalo de nuevo.",demo:"Vista previa: entra con el código DEMO.",n:"Serie",x:"Tu código queda guardado en este dispositivo hasta que pulses Salir.",mu:"Demasiados intentos. Espera 15 minutos."},
en:{t:"Client area",i:"Enter the code Pablo gave you to see your program.",c:"Personal code",e:"Log in",s:"Log out",h:"Hi",v:"You don’t have a program yet. Pablo is preparing it.",se:"sets",r:"reps",w:"weight",un:"Weight unit",d:"rest",m:"Tick each set when you finish it",b:"Start rest",vi:"Watch video",p:"Stop",ya:"Go!",mal:"Wrong code. Check it or ask Pablo for a new one.",err:"It could not be loaded. Check your connection and try again.",demo:"Preview: log in with the code DEMO.",n:"Set",x:"Your code stays saved on this device until you log out.",mu:"Too many attempts. Wait 15 minutes."}};
const mem={get(k){try{return localStorage[k]}catch{}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage[k]=v}catch{}}};
let idi="en",datos=null,dia=0,aviso="",reloj=0,meta=0,audio;
try{idi=sessionStorage.idioma||idi}catch{}const q=new URLSearchParams(location.search).get("lang");if(T[q])idi=q;if(!T[idi])idi="en";
const t=k=>T[idi][k],hoy=()=>new Date().toLocaleDateString("sv");
const mmss=s=>s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`:`${s} s`;
const nomDia=s=>idi==="en"?s.replace(/^D[ií]a (\d+)$/i,"Day $1"):s;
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
function tarjeta(x,i){
  const e=ejercicio(x.ej,datos.ejercicios,idi==="en"),a=el("article",null,"ej"),d=el("div",null,"dat"),n=el("div",null,"num");
  for(const[v,k]of[[x.series,"se"],[x.reps||"–","r"],...x.peso>0?[[peso(x),"w"]]:[],[x.descanso?mmss(x.descanso):"–","d"]]){const c=el("div");c.append(el("b",v),el("span",t(k)));n.append(c)}
  d.append(el("h2",e.nombre),n);if(x.nota)d.append(el("p",x.nota,"prop"));if(e.claves)d.append(el("p",e.claves,"clav"));
  const s=el("div",null,"ser"),k=`${dia}-${i}-${x.ej}`;s.setAttribute("role","group");s.setAttribute("aria-label",t("m"));
  for(let j=0;j<x.series;j++){const b=el("button",j+1);b.setAttribute("aria-label",`${t("n")} ${j+1}`);const on=()=>(hechas[k]||[]).includes(j);b.setAttribute("aria-pressed",on());
    b.onclick=()=>{const l=hechas[k]||[],si=!on();hechas[k]=si?[...l,j]:l.filter(z=>z!==j);b.setAttribute("aria-pressed",si);mem.set(clave(),JSON.stringify({f:hoy(),h:hechas}));if(si)descansar(x.descanso)};s.append(b)}
  const ac=el("div",null,"fila");if(x.descanso){const b=el("button",t("b"),"btn alt");b.onclick=()=>descansar(x.descanso);ac.append(b)}
  if(/^https:\/\//i.test(e.video)){const v=el("a",t("vi"),"btn");v.href=e.video;v.target="_blank";v.rel="noopener";ac.append(v)}
  d.append(el("small",t("m"),"sua"),s,ac);a.append(imagen(e),d);return a}
function pintar(){
  document.documentElement.lang=idi;document.title=t("t");$("salir").textContent=t("s");$("salir").hidden=!datos;$("fin").textContent=t("p");
  document.querySelectorAll("[data-idioma]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.idioma===idi));
  const z=$("z");
  if(!datos){const f=el("form",null,"entrar"),l=el("label",t("c")),i=el("input"),b=el("button",t("e"),"btn"),m=el("p",aviso&&t(aviso),"msg");
    l.htmlFor=i.id="codigo";i.required=true;i.autocomplete="off";i.autocapitalize="characters";i.spellcheck=false;m.setAttribute("role","status");
    f.append(l,i,b,m,el("p",t("x"),"sua"));f.children[4].style.marginTop=0;f.onsubmit=async e=>{e.preventDefault();b.disabled=true;await entrar(i.value)};
    z.replaceChildren(el("h1",t("t")),el("p",t("i"),"sua"),f);if(previa)z.append(el("p",t("demo"),"nota"));return}
  z.replaceChildren(el("h1",`${t("h")}, ${datos.nombre}`));if(datos.nota)z.append(el("p",datos.nota,"nota"));
  if(!datos.dias.length){z.append(el("p",t("v")));return}
  dia=Math.min(dia,datos.dias.length-1);const p=el("div",null,"pest"),l=el("section",null,"ejs");
  datos.dias.forEach((d,i)=>{const b=el("button",nomDia(d.nombre),"btn alt");b.setAttribute("aria-pressed",i===dia);b.onclick=()=>{dia=i;pintar()};p.append(b)});
  const xs=datos.dias[dia].ejercicios,con=xs.filter(x=>x.peso>0);z.append(p);
  if(con.length){const g=el("div",null,"idioma uni"),us=new Set(con.map(unidad));g.setAttribute("role","group");g.setAttribute("aria-label",t("un"));
    for(const u of["kg","lb"]){const b=el("button",u);b.setAttribute("aria-pressed",us.size===1&&us.has(u));b.onclick=()=>{mem.set("unidad",u);pintar();document.querySelector(`.uni button:nth-child(${u==="kg"?1:2})`)?.focus()};g.append(b)}z.append(g)}
  l.append(...xs.map(tarjeta));z.append(l)}
async function entrar(c){aviso="";try{datos=await api({"x-codigo":limpiar(c)});mem.set("codigo-cliente",limpiar(c));cargarMarcas()}
  catch(e){aviso=e.status===401?"mal":e.status===429?"mu":"err";if(e.status===401)mem.set("codigo-cliente",null)}pintar()}
$("salir").onclick=()=>{mem.set("codigo-cliente",null);datos=null;aviso="";$("fin").click();pintar()};
document.querySelectorAll("[data-idioma]").forEach(b=>b.onclick=()=>{idi=b.dataset.idioma;try{sessionStorage.idioma=idi}catch{}pintar()});
pintar();const g=mem.get("codigo-cliente");if(g)entrar(g);
}
