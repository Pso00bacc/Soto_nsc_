{
const{el,api,ejercicio,imagen,base,grupos,previa,nuevoId,bloques}=AREA,$=i=>document.getElementById(i),z=$("z");
let clave="",D,vista="clientes",sucio=false,pendiente=null;
const decir=s=>{$("estado").textContent=s||""},pedir=d=>api({"x-admin-key":clave},d);
const intentar=async(b,f)=>{b.disabled=true;decir("");try{await f()}catch(e){decir(e.message);$("estado").scrollIntoView({block:"center"})}b.disabled=false};
const boton=(txt,f,c="btn alt")=>{const b=el("button",txt,c);b.type="button";b.onclick=()=>f(b);return b};
const confirmar=(txt,seguro,f)=>boton(txt,b=>{b.textContent=seguro;b.onclick=()=>intentar(b,f)});
const campo=(txt,i,c)=>{const l=el("label",txt,c);l.append(i);return l};
const entrada=(v,o={})=>Object.assign(el("input"),{value:v??""},o);
// Los ejercicios nuevos salen con la última unidad elegida.
let unidad="kg";try{if(localStorage.unidadPanel==="lb")unidad="lb"}catch{}
const ordenGrupo=g=>(grupos.indexOf(g)+99)%99; // los grupos que no son de la biblioteca van al final
const lista=()=>[...new Set([...Object.keys(base),...Object.keys(D.ejercicios)])].map(id=>ejercicio(id,D.ejercicios)).sort((a,b)=>ordenGrupo(a.grupo)-ordenGrupo(b.grupo)||a.grupo.localeCompare(b.grupo,"es")||a.nombre.localeCompare(b.nombre,"es"));
async function cargar(){D=await pedir()}
function ir(f){const paso=()=>{sucio=false;pendiente=null;decir("");f();scrollTo(0,0)};
  if(sucio&&pendiente!==f.name){pendiente=f.name;decir("Tienes cambios sin guardar. Pulsa otra vez para salir sin guardarlos.");$("estado").scrollIntoView({block:"center"});return}paso()}
addEventListener("beforeunload",e=>{if(sucio)e.preventDefault()});
function clientes(){vista="clientes";marcar();
  const f=el("form",null,"fila"),n=entrada("",{placeholder:"Nombre del cliente",required:true,maxLength:80,id:"nuevo"}),b=el("button","Añadir cliente","btn");n.setAttribute("aria-label","Nombre del cliente");f.append(n,b);
  f.onsubmit=e=>{e.preventDefault();intentar(b,async()=>{const r=await pedir({accion:"crear",nombre:n.value});await cargar();editar(r.id,r.codigo)})};
  const l=el("div",null,"lst");for(const c of D.clientes){const x=boton(c.nombre,()=>editar(c.id),"");x.append(el("small",`${c.semanas.length} ${c.semanas.length===1?"semana":"semanas"}${c.activo?"":", sin acceso"}${(f=>f?`, apuntó el ${dia(f)}`:"")(Object.values(c.apuntes||{}).map(a=>a.fecha).sort().at(-1))}`));l.append(x)}
  z.replaceChildren(el("h1","Clientes"),f,D.clientes.length?l:el("p","Todavía no hay clientes. Añade el primero.","sua"))}
// Progresión: todo lo que ha apuntado un cliente, por ejercicio y del más reciente al más antiguo.
const num=n=>n.toLocaleString("es-ES",{maximumFractionDigits:1}),dia=f=>new Date(f+"T12:00").toLocaleDateString("es-ES",{day:"numeric",month:"short",year:"numeric"});
const mas=(n,u)=>`${n>0?"+":"−"}${num(Math.abs(n))}\u00a0${u==="nivel"&&Math.abs(n)!==1?"niveles":u}`;
// "nivel" es el número de placa de una máquina sin kilos: no se puede comparar con kg ni con lb.
const otra=(a,b)=>!!a.peso&&!!b.peso&&(a.unidad==="nivel")!==(b.unidad==="nivel"),kg=(p,u)=>u==="nivel"?`nivel\u00a0${num(p)}`:`${num(p)}\u00a0${u}`;
const NIV=[[1,"+1"],[2,"+2"],[0,"Igual"],[-1,"−1"]],nivel=n=>n==null?"":n?mas(n,"nivel"):"mismo nivel";
function cambio(a,b){if(!b)return"Primer registro";if(otra(a,b))return"Otra unidad";const l=[],u=a.unidad,x=leerReps(a.reps),y=leerReps(b.reps),rd=n=>Math.round(n*10)/10,q=x.s?"s":"rep.",misma=x.s===y.s,p=a.peso&&b.peso?rd(a.peso-enUnidad(b,u)):0,r=x.y&&y.y&&misma?rd(x.y-y.y):0;if(p)l.push(mas(p,u));if(r)l.push(mas(r,q));
  // La mejor serie es igual: mira si han cambiado las demás.
  if(!l.length){const n=Math.min(a.series,b.series),s=(v,f)=>v.sets.filter(z=>z.reps||z.peso).slice(0,n).reduce((t,z)=>t+f(z,v.unidad),0),tr=misma?rd(s(a,z=>leerReps(z.reps).y)-s(b,z=>leerReps(z.reps).y)):0,tp=rd(s(a,(z,w)=>enUnidad({peso:z.peso,unidad:w},u))-s(b,(z,w)=>enUnidad({peso:z.peso,unidad:w},u)));if(tr)l.push(mas(tr,q)+" en total");if(Math.abs(tp)>=.5)l.push(mas(tp,u)+" en total")}
  const s=a.series-b.series;if(s)l.push(mas(s,Math.abs(s)===1?"serie":"series"));return l.join(", ")||"Igual"}
function descargar(c,h){const q=v=>{let s=String(v??"");if(/^[=+\-@\t]/.test(s))s="'"+s;return`"${s.replace(/"/g,'""')}"`},d=v=>v?String(v).replace(".",","):"";
  const filas=[["Fecha","Ejercicio","Serie","Repeticiones","Peso","Unidad","Series pautadas","Repeticiones pautadas","Peso pautado","Unidad pautada"],...h.flatMap(x=>x.sets.map((s,i)=>[s,i]).filter(([s])=>s.reps||s.peso).map(([s,i])=>[x.fecha,ejercicio(x.ej,D.ejercicios).nombre,i+1,s.reps,d(s.peso),s.peso?x.unidad:"",x.pauta.series,x.pauta.reps,x.pauta.nivel!=null?nivel(x.pauta.nivel).replace("\u00a0"," ").replace("+","sube ").replace("−","baja "):d(x.pauta.peso),x.pauta.peso?x.pauta.unidad:""]))];
  const a=el("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+filas.map(f=>f.map(q).join(";")).join("\r\n")],{type:"text/csv"}));a.download=`Progresion ${c.nombre.replace(/[^\p{L}\p{N} ]/gu,"")}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
// Lee lo que escribe el cliente: "10", "10,10,8" o "8-10" (la media), "12 por lado" o "40 s". Devuelve cuánto y si son segundos.
function leerReps(t){t=String(t).toLowerCase();const n=(t.match(/\d+/g)||[]).map(Number);if(!n.length||/\d\s*(min|')/.test(t))return{y:0,s:false};return{y:Math.round(n.reduce((a,b)=>a+b)/n.length*10)/10,s:/\d\s*(s\b|seg|")/.test(t)}}
const enUnidad=(x,u)=>x.unidad===u?x.peso:x.unidad==="nivel"||u==="nivel"?0:x.peso*(u==="lb"?2.20462:.453592);
// Gráfica de un ejercicio con las dos líneas: peso en el eje izquierdo y repeticiones (o segundos) en el derecho; abajo, las fechas.
// El peso ocupa la mitad de arriba y las repeticiones la de abajo: así no se cruzan, porque un cruce entre escalas distintas no significaría nada.
function grafica(v,nombre){const l=[...v].reverse(),u=v[0].unidad,sg=leerReps(v[0].reps).s,n=l.length;
  const fr=[[u==="nivel"?"Nivel (placa)":"Peso ("+u+")",l.map(x=>enUnidad(x,u)),"kg"],[sg?"Segundos":"Repeticiones",l.map(x=>{const r=leerReps(x.reps);return r.s===sg?r.y:0}),"re"]].filter(f=>f[1].some(y=>y>0));if(!fr.length)return null;
  const S=(t,a,txt)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",t);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e};
  const W=360,x0=42,x1=fr.length>1?W-42:W-14,y0=192,y1=32,alto=y0-y1,X=i=>n<2?(x0+x1)/2:x0+30+(x1-x0-60)*i/(n-1),ver=i=>n<=4||i===0||i===n-1;
  const g=S("svg",{viewBox:`0 0 ${W} 220`,class:"gra",role:"img","aria-label":`${nombre}. `+fr.map(([t,ys])=>`${t}: ${ys.map((y,i)=>`${dia(l[i].fecha)}, ${y?num(y):"sin dato"}`).join("; ")}`).join(". ")}),pts=[];
  fr.forEach(([t,ys,c],b)=>{const p=ys.map((y,i)=>({y,i})).filter(o=>o.y>0),mx=Math.max(...p.map(o=>o.y)),mn=Math.min(...p.map(o=>o.y)),r=Math.max(mx-mn,mx*.2),m=(mx+mn)/2; // margen mínimo del 20 %: un cambio pequeño no parece enorme
    const[ba,ar]=fr.length<2?[.22,.8]:b?[.21,.48]:[.59,.86],esc=r/(ar-ba),lo=m-r/2-ba*esc,Y=y=>y0-alto*(y-lo)/esc;
    const paso=(c==="kg"&&u!=="nivel"?[1,2.5,5,10,25,50,100,250,500]:[1,2,5,10,20,50,100]).find(k=>esc/k<=4.5)||1000,dcha=b>0;
    for(let k=Math.max(0,Math.ceil(lo/paso))*paso;Y(k)>=y1-1;k+=paso){if(!dcha&&Y(k)<y0-4)g.append(S("line",{x1:x0,x2:x1,y1:Y(k),y2:Y(k),class:"rej-g"}));g.append(S("text",{x:dcha?x1+7:x0-7,y:Y(k)+4.5,class:"num-g "+(dcha?"d":"i")},num(k)))}
    g.append(S("circle",{cx:dcha?W-9:9,cy:11,r:5,class:"pt "+c}),S("text",{x:dcha?W-20:20,y:16,class:"num-g "+(dcha?"i":"d")+" tit"},t));
    if(p.length>1)pts.push(S("polyline",{points:p.map(o=>`${X(o.i)},${Y(o.y)}`).join(" "),class:"lin-g "+c}));
    for(const o of p){const ult=o.i===n-1,x=l[o.i],k=S("circle",{cx:X(o.i),cy:Y(o.y),r:ult?6.5:4.5,class:"pt "+c});k.append(S("title",{},`${dia(x.fecha)}, mejor serie: ${unaSerie(x,x.unidad)}`));pts.push(k);if(ver(o.i))pts.push(S("text",{x:X(o.i),y:Y(o.y)+(dcha?ult?25:21:-13),class:ult?"val ult":"val"},num(o.y)))}});
  g.append(S("path",{d:`M${x0},${y1-6}V${y0}H${x1}${fr.length>1?`V${y1-6}`:""}`,class:"eje"}),...pts);
  l.forEach((x,i)=>{if(ver(i))g.append(S("text",{x:X(i),y:211,class:"pie-g"},new Date(x.fecha+"T12:00").toLocaleDateString("es-ES",{day:"numeric",month:"short"})))});
  return g}
// Junta peso y repeticiones de una serie en una sola cifra, la fuerza máxima estimada (Epley: peso × (1 + repeticiones / 30)). Sin peso, lo que haya hecho.
const valor=(s,de,u)=>{const r=leerReps(s.reps),p=s.peso?enUnidad({peso:s.peso,unidad:de},u):0;return p?p*(1+(r.s?0:r.y/30)):r.y};
// Lo apuntado va serie a serie. Para la gráfica y la comparación se usa la mejor serie, y "series" es cuántas hizo.
function resumir(x){if(!x.sets)return{...x,sets:Array.from({length:x.series||1},()=>({reps:x.reps,peso:x.peso}))};
  const l=x.sets.filter(s=>s.reps||s.peso),m=l.reduce((a,b)=>!!b.peso-!!a.peso>0||!!b.peso===!!a.peso&&(valor(b,"kg","kg")-valor(a,"kg","kg")||leerReps(b.reps).y-leerReps(a.reps).y)>0?b:a);return{...x,series:l.length,reps:m.reps,peso:m.peso}}
const unaSerie=(s,u)=>`${s.reps||"–"}${s.peso?`\u00a0×\u00a0${kg(s.peso,u)}`:""}`;
// 1 mejora, -1 baja, 0 igual, null sin comparación. Manda la mejor serie; si es igual, cuentan todas, comparando el mismo número de series.
const sentido=v=>{if(v.length<2)return null;const[a,b]=v,x=leerReps(a.reps),y=leerReps(b.reps),u=a.unidad,ig=(p,q,t)=>Math.abs(p-q)<=q*t?0:Math.sign(p-q);if(otra(a,b)||!!a.peso!==!!b.peso||x.s!==y.s)return null;
  const n=Math.min(a.series,b.series),s=w=>w.sets.filter(z=>z.reps||z.peso).slice(0,n).reduce((t,z)=>t+valor(z,w.unidad,u),0);
  return ig(valor(a,u,u),valor(b,b.unidad,u),.01)||(a.peso&&x.s?ig(x.y,y.y,.01):0)||ig(s(a),s(b),.001)||(a.pauta.series===b.pauta.series?Math.sign(a.series-b.series):0)};
async function progresion(id){const c=D.clientes.find(x=>x.id===id),h=(await pedir({accion:"historial",id})).h.map(resumir).reverse();h.sort((a,b)=>b.fecha.localeCompare(a.fecha));
  const g=new Map();for(const x of h)g.has(x.ej)?g.get(x.ej).push(x):g.set(x.ej,[x]);const dato=x=>`${x.series||"–"}\u00a0×\u00a0${x.reps||"–"}${x.nivel!=null?", "+nivel(x.nivel):x.peso?`, ${kg(x.peso,x.unidad)}`:""}`;
  const hizo=x=>{const s=x.sets.map(s=>s.reps||s.peso?unaSerie(s,x.unidad):"–");return s.length>1&&s.every(y=>y===s[0])?dato(x):s.map((y,i)=>`${i+1}.\u00a0\u00a0${y}`).join("\n")};
  // Primero los ejercicios del último ciclo; los que ya no hace, al final.
  const viejo=v=>Date.parse(h[0].fecha)-Date.parse(v[0].fecha)>12096e5?1:0,l=[...g].map(([ej,v])=>({n:ejercicio(ej,D.ejercicios).nombre,v,d:sentido(v)})).sort((a,b)=>viejo(a.v)-viejo(b.v)||a.n.localeCompare(b.n,"es"));
  const cajas=l.map(({n,v,d})=>{const s=el("section",null,"dia pro"),cb=el("div",null,"cab-g"),t=el("table"),tb=el("tbody"),hr=el("tr"),hd=el("thead"),dt=el("details");
    cb.append(el("h2",n),el("b",(d===1?"▲ ":d===-1?"▼ ":d===0?"= ":"")+cambio(v[0],v[1])));
    for(const k of["Fecha","Hizo","Pautado","Cambio"]){const x=el("th",k);x.scope="col";hr.append(x)}hd.append(hr);
    v.forEach((x,i)=>{const r=el("tr");r.append(el("td",dia(x.fecha)),el("td",hizo(x),"hizo"),el("td",dato(x.pauta)),el("td",cambio(x,v[i+1])));tb.append(r)});t.append(hd,tb);dt.append(el("summary","Ver los datos"),t);const gr=grafica(v,n);if(!gr)dt.open=true;s.append(cb,...gr?[gr]:[],dt);return s});
  const act=l.filter(x=>!viejo(x.v)),cu=k=>act.filter(x=>x.d===k).length,res=el("div",null,"res");for(const[k,i,t]of[[1,"▲",["mejora","mejoran"]],[0,"=",["igual","igual"]],[-1,"▼",["baja","bajan"]]]){const x=el("div"),m=cu(k);x.append(el("b",`${i} ${m}`),el("span",t[m===1?0:1]));res.append(x)}
  const f=el("div",null,"fila"),re=el("div",null,"rej");re.append(...cajas);if(h.length)f.append(boton("Descargar para Excel",()=>descargar(c,h)));
  z.replaceChildren(boton("← "+c.nombre,()=>editar(id)),el("h1","Progresión"),el("p",h.length?`${c.nombre}. Último registro: ${dia(h[0].fecha)}, comparado con el anterior. La gráfica muestra la mejor serie de cada registro; en "Ver los datos" están todas.`:`${c.nombre} todavía no ha apuntado nada. Marca "El cliente apunta esta semana" en su rutina y aquí se irá guardando.`,"sua"),...act.some(x=>x.d!==null)?[res]:[],re,f);scrollTo(0,0)}
function editar(id,codigo){
  const c=structuredClone(D.clientes.find(x=>x.id===id)),ops=lista();
  // Cada ejercicio lleva un identificador que lo une con lo que apunta el cliente. Las copias empiezan sin apuntes.
  for(const s of c.semanas)for(const d of s.entrenos)for(const e of d.ejercicios)e.id||=nuevoId();
  const copia=s=>{const n=structuredClone(s);n.apuntar=false;for(const d of n.entrenos)for(const e of d.ejercicios)e.id=nuevoId();return n};
  const fecha=f=>new Date(f+"T12:00").toLocaleDateString("es-ES",{day:"numeric",month:"short"});
  const nom=entrada(c.nombre,{maxLength:80}),act=entrada("",{type:"checkbox",checked:c.activo}),nota=Object.assign(el("textarea"),{value:c.nota,maxLength:1000}),dd=el("div",null,"ejs"),cod=el("div");
  nom.oninput=()=>{c.nombre=nom.value;sucio=true};act.onchange=()=>{c.activo=act.checked;sucio=true};nota.oninput=()=>{c.nota=nota.value;sucio=true};
  const verCod=k=>{const d=el("div",null,"cod");d.append(el("span","Código de acceso. Cópialo ahora: no se vuelve a mostrar."),el("b",k));cod.replaceChildren(d)};if(codigo)verCod(codigo);
  const tocar=()=>{sucio=true;pintar()},mover=(a,i,d)=>{const j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];tocar()};
  const mini=(s,t,f)=>{const b=boton(s,f,"mini");b.setAttribute("aria-label",t);b.title=t;return b};
  // Al mover un ejercicio, la superserie se queda en su sitio: cambian los ejercicios, no la unión.
  const moverEj=(a,i,s)=>{const j=i+s;if(j<0||j>=a.length)return;const u=!!a[i].sup,v=!!a[j].sup;[a[i],a[j]]=[a[j],a[i]];a[i].sup=u;a[j].sup=v;tocar()};
  // Botón entre dos ejercicios para unirlos o separarlos.
  function union(d,i){const x=d.ejercicios[i],b=boton(x.sup?"Unidos en superserie. Separar":"Unir en superserie",()=>{x.sup=!x.sup;if(x.sup)x.series=d.ejercicios[i-1].series;const k=[...document.querySelectorAll(".dia")].indexOf(b.closest(".dia"));tocar();document.querySelectorAll(".dia")[k]?.querySelectorAll(".une")[i-1]?.focus()},"une"+(x.sup?" si":""));b.setAttribute("aria-pressed",!!x.sup);return b}
  function linea(d,x,i){const sigue=!!d.ejercicios[i+1]?.sup,r=el("div",null,"lin"+(x.sup||sigue?" sup":"")),s=el("select");let g,o;
    if(!ops.some(e=>e.id===x.ej))s.append(new Option("(ejercicio borrado)",x.ej));
    for(const e of ops){if(e.grupo!==g){g=e.grupo;o=el("optgroup");o.label=g;s.append(o)}o.append(new Option(e.nombre,e.id))}s.value=x.ej;
    s.onchange=()=>{x.ej=s.value;sucio=true};const inp=(k,o)=>{const e=entrada(x[k],o);e.oninput=()=>{x[k]=o?.type==="number"?+e.value:e.value;sucio=true};return e};
    const bt=el("div",null,"bot");bt.append(mini("↑","Subir",()=>moverEj(d.ejercicios,i,-1)),mini("↓","Bajar",()=>moverEj(d.ejercicios,i,1)),mini("×","Quitar ejercicio",()=>{const s=d.ejercicios[i+1];if(s&&!x.sup)s.sup=false;d.ejercicios.splice(i,1);tocar()}));
    const pe=el("div",null,"pe"),ps=entrada(x.peso||"",{type:"number",min:0,max:2000,step:"any",placeholder:"–"}),un=el("select");ps.inputMode="decimal";ps.oninput=()=>{x.peso=+ps.value||0;sucio=true};
    // "nivel": para máquinas de las que no se sabe el peso. Se dice cuántas placas sube o baja respecto a la última vez.
    const nv=el("select"),lp=campo("Peso",ps),ln=campo("Peso",nv);for(const[v,t]of NIV)nv.append(new Option(t,v));nv.value=x.nivel??1;nv.onchange=()=>{x.nivel=+nv.value;sucio=true};
    un.append(new Option("kg"),new Option("lb"),new Option("nivel"));x.unidad||="kg";un.value=x.nivel!=null?"nivel":x.unidad;un.title="Elige nivel si no sabes cuánto pesa cada placa de la máquina";un.setAttribute("aria-label","Unidad de peso");
    un.onchange=()=>{const n=un.value==="nivel";x.nivel=n?+nv.value:null;x.peso=n?0:+ps.value||0;if(!n){x.unidad=unidad=un.value;try{localStorage.unidadPanel=unidad}catch{}}pe.firstChild.replaceWith(n?ln:lp);sucio=true};pe.append(x.nivel!=null?ln:lp,un);
    // Pausa: segundos que aguanta la contracción al final de la fase concéntrica, en cada repetición.
    const pa=el("select");for(const[v,t]of[[0,"Sin"],[1,"1 s"],[2,"2 s"]])pa.append(new Option(t,v));pa.value=x.pausa||0;pa.title="Segundos que aguanta apretando al final de la fase concéntrica, en cada repetición";pa.onchange=()=>{x.pausa=+pa.value;sucio=true};
    r.append(campo("Ejercicio",s,"ancho"),campo("Series",inp("series",{type:"number",min:1,max:20})),campo("Repeticiones",inp("reps",{maxLength:40})),pe,campo("Pausa",pa),sigue?campo("Descanso (s)",entrada("",{disabled:true,placeholder:"Sin",title:"En una superserie se descansa después del último ejercicio"})):campo("Descanso (s)",inp("descanso",{type:"number",min:0,max:900,step:15})),campo("Nota para el cliente",inp("nota",{maxLength:300}),"an"),bt);
    const a=c.apuntes?.[x.id];if(a)r.append(el("p",`Apuntado por el cliente (${fecha(a.fecha)}): ${resumir(a).sets.map(s=>s.reps||s.peso?unaSerie(s,a.unidad):"–").join("  /  ")}`,"apu"));return r}
  // Rutina por semanas: se ve una semana cada vez, con 2, 3 o 4 entrenos.
  let sem=0;const nuevo=i=>({nombre:"Entreno "+(i+1),ejercicios:[]}),vacia=n=>({entrenos:Array.from({length:n},(_,i)=>nuevo(i))});
  const poner=(i,s)=>{if(c.semanas.length>=24){decir("Como máximo, 24 semanas.");return}c.semanas.splice(i,0,s);sem=i;tocar()};
  function cuantos(s){const g=el("div",null,"idioma"),f=el("div",null,"cuan");g.setAttribute("role","group");g.setAttribute("aria-label","Entrenos por semana");
    for(const n of[2,3,4]){const b=el("button",n);b.type="button";b.setAttribute("aria-pressed",s.entrenos.length===n);
      b.onclick=()=>{const sobran=s.entrenos.slice(n).some(d=>d.ejercicios.length);
        if(sobran&&b.dataset.seguro!=="1"){g.querySelectorAll("button").forEach(x=>delete x.dataset.seguro);b.dataset.seguro=1;av.textContent=`Se borrará lo que hay ${s.entrenos.length-n>1?"en los últimos "+(s.entrenos.length-n)+" entrenos":"en el último entreno"}. Pulsa ${n} otra vez para confirmar.`;return}
        s.entrenos.length=Math.min(s.entrenos.length,n);while(s.entrenos.length<n)s.entrenos.push(nuevo(s.entrenos.length));tocar()};g.append(b)}
    const av=el("p",null,"sua");av.setAttribute("role","status");f.append(el("span","Entrenos por semana"),g,av);return f}
  // Semana para apuntar: el cliente ve una fila por serie para sus repeticiones y su peso. En las demás, solo entrena.
  function deberes(s){const l=el("label",null,"ok deb"),i=entrada("",{type:"checkbox",checked:!!s.apuntar}),t=el("span"),xs=s.entrenos.flatMap(d=>d.ejercicios),n=xs.filter(e=>c.apuntes?.[e.id]).length;
    t.append(el("b","El cliente apunta esta semana"),el("small",s.apuntar||n?`Ha apuntado ${n} de ${xs.length} ejercicios.`:"Desactivado: solo ve la rutina y entrena. Si lo activas, apunta las repeticiones y el peso de cada serie."));i.onchange=()=>{s.apuntar=i.checked;/* Ciclo nuevo sobre la misma semana: los huecos empiezan vacíos y lo anterior queda en la progresión. */if(i.checked)for(const e of xs)if(c.apuntes?.[e.id]&&Date.now()-Date.parse(c.apuntes[e.id].fecha)>12096e5)e.id=nuevoId();tocar();document.querySelector(".deb input")?.focus()};l.append(i,t);return l}
  function pintar(){sem=Math.max(0,Math.min(sem,c.semanas.length-1));const s=c.semanas[sem],p=el("div",null,"pest");
    c.semanas.forEach((_,i)=>{const b=boton("Semana "+(i+1)+(_.apuntar?" ✎":""),()=>{sem=i;pintar()});b.setAttribute("aria-pressed",i===sem);p.append(b)});
    if(!s){dd.replaceChildren(el("h2","Rutina"),el("p","Todavía no hay semanas.","sua"),boton("Crear la primera semana",()=>poner(0,vacia(3)),"btn"));return}
    const h=el("div",null,"fila");h.append(boton("Duplicar semana",()=>poner(sem+1,copia(s))),boton("Añadir semana vacía",()=>poner(c.semanas.length,vacia(s.entrenos.length))),
      confirmar("Quitar semana "+(sem+1),"Pulsa otra vez para quitarla",async()=>{c.semanas.splice(sem,1);tocar()}));
    dd.replaceChildren(el("h2","Rutina"),p,h,cuantos(s),deberes(s),...s.entrenos.map((d,i)=>{const x=el("section",null,"dia"),f=el("div",null,"fila"),n=entrada(d.nombre,{maxLength:60});n.setAttribute("aria-label","Nombre del entreno");n.oninput=()=>{d.nombre=n.value;sucio=true};
      f.append(n,mini("↑","Subir entreno",()=>mover(s.entrenos,i,-1)),mini("↓","Bajar entreno",()=>mover(s.entrenos,i,1)));
      x.append(f,...d.ejercicios.flatMap((e,j)=>j?[union(d,j),linea(d,e,j)]:[linea(d,e,j)]),boton("Añadir ejercicio",()=>{d.ejercicios.push({ej:ops[0].id,series:3,reps:"10",peso:0,unidad,descanso:90,nota:""});tocar()}));return x}));
    p.children[sem].scrollIntoView({block:"nearest",inline:"nearest"})}
  pintar();
  const de=el("select");de.append(new Option("Elige un cliente",""));for(const o of D.clientes)if(o.id!==id&&o.semanas.length)de.append(new Option(o.nombre,o.id));
  de.onchange=()=>{const o=D.clientes.find(x=>x.id===de.value);de.value="";if(!o)return;if(c.semanas.length+o.semanas.length>24){decir("Como máximo, 24 semanas.");return}sem=c.semanas.length;c.semanas.push(...o.semanas.map(copia));tocar()};
  // Suplementación: lo que ve el cliente en su apartado. Vacía, el apartado no le sale.
  c.suplementos||=[];const su=el("section",null,"ejs"),MOM=["Con el desayuno","Con la comida","Con la cena","Antes de entrenar","Después de entrenar","Antes de dormir"];
  function suple(){const l=c.suplementos,dl=el("datalist"),otra=()=>{sucio=true;suple()},pasa=(i,d)=>{const j=i+d;if(j<0||j>=l.length)return;[l[i],l[j]]=[l[j],l[i]];otra()};dl.id="momentos";for(const m of MOM)dl.append(new Option(m,m));
    su.replaceChildren(el("h2","Suplementación"),el("p",l.length?"El cliente lo ve en un apartado propio, al lado de sus entrenos.":"Vacía: al cliente no le sale este apartado.","sua"),dl,...l.map((s,i)=>{const r=el("div",null,"dia lin-s"),inp=(k,o)=>{const e=entrada(s[k],o);e.oninput=()=>{s[k]=e.value;sucio=true};return e},m=inp("cuando",{maxLength:60}),bt=el("div",null,"bot");m.setAttribute("list","momentos");
      bt.append(mini("↑","Subir suplemento",()=>pasa(i,-1)),mini("↓","Bajar suplemento",()=>pasa(i,1)),mini("×","Quitar suplemento",()=>{l.splice(i,1);otra()}));
      r.append(campo("Suplemento",inp("nombre",{maxLength:60})),campo("Dosis",inp("dosis",{maxLength:40,placeholder:"5 g"})),campo("Cuándo",m),campo("Nota para el cliente",inp("nota",{maxLength:300}),"an"),bt);return r}),
      ...l.length<20?[boton("Añadir suplemento",()=>{l.push({nombre:"",dosis:"",cuando:"",nota:""});otra();su.querySelector(".lin-s:last-of-type input")?.focus()})]:[])}
  suple();
  const okl=el("label",null,"ok");okl.append(act,el("span","Puede entrar con su código"));
  const bar=el("div",null,"barra fila"),ok=boton("Guardar cambios",b=>intentar(b,async()=>{if(c.suplementos.some(s=>!s.nombre.trim()))throw Error("Hay un suplemento sin nombre. Escríbelo o quítalo.");const{apuntes:_,aviso:__,...env}=c;await pedir({accion:"guardar",...env});await cargar();sucio=false;pendiente=null;b.textContent="Guardado";setTimeout(()=>{b.textContent="Guardar cambios"},1800)}),"btn");bar.append(ok);
  const ac=el("div",null,"fila");ac.append(confirmar("Crear código nuevo","El anterior dejará de valer. ¿Seguro?",async()=>{const r=await pedir({accion:"codigo",id});verCod(r.codigo);cod.scrollIntoView({block:"center"})}),confirmar("Borrar cliente","Confirmar borrado",async()=>{await pedir({accion:"borrar",id});await cargar();sucio=false;clientes()}));
  z.replaceChildren(boton("← Clientes",()=>ir(clientes)),el("h1",c.nombre),(b=>{b.style.justifySelf="start";return b})(boton("Ver progresión",b=>{const f=()=>intentar(b,()=>progresion(id));ir(f)})),cod,campo("Nombre",nom),okl,el("p",c.aviso?`Aceptó el aviso de salud el ${new Date(c.aviso.fecha).toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"})} (texto del ${c.aviso.version.split("-").reverse().join("/")}).`:"Todavía no ha aceptado el aviso de salud. Se le pide al entrar, antes de ver la rutina.","sua"),campo("Mensaje general para el cliente",nota),dd,
    campo("Añadir las semanas de otro cliente",de),su,ac,bar);scrollTo(0,0)}
function ejercicios(){vista="ejercicios";marcar();const l=el("div",null,"gms");let g,s;
  for(const e of lista()){if(e.grupo!==g){g=e.grupo;s=el("section",null,"lst mm");s.append(el("h2",g));l.append(s)}const x=boton("",()=>ficha(e),""),t=el("span");t.append(e.nombre);if(e.principales)t.append(el("small",e.principales));x.append(t);if(e.video)x.append(el("small","con vídeo"));s.append(x)}
  z.replaceChildren(el("h1","Ejercicios"),boton("Crear ejercicio",()=>ficha({id:"",nombre:"",grupo:"",principales:"",secundarios:"",claves:"",video:"",foto:""}),"btn"),l)}
// Reduce la foto a 900 px antes de guardarla.
async function reducir(f){const b=await createImageBitmap(f),k=Math.min(1,900/Math.max(b.width,b.height)),c=el("canvas");c.width=b.width*k;c.height=b.height*k;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(b,0,0,c.width,c.height);
  for(const q of[.8,.6,.4]){const s=c.toDataURL("image/jpeg",q);if(s.length<6e5)return s}throw Error("La foto pesa demasiado")}
function ficha(e){e={...e};
  const f=el("form"),n=entrada(e.nombre,{maxLength:80,required:true}),g=entrada(e.grupo,{maxLength:40,placeholder:"Espalda, Glúteo, Core..."}),gl=el("datalist"),mp=entrada(e.principales,{maxLength:200,placeholder:"Glúteo mayor, Isquiotibiales"}),ms=entrada(e.secundarios,{maxLength:200}),c=Object.assign(el("textarea"),{value:e.claves,maxLength:600}),v=entrada(e.video,{type:"url",maxLength:300,placeholder:"https://youtu.be/..."}),a=entrada("",{type:"file",accept:"image/*"}),im=el("div"),b=el("button","Guardar ejercicio","btn");
  const ver=()=>{const i=imagen(e);i.classList.add("peq");im.replaceChildren(i);if(e.foto)im.append(boton("Quitar foto",()=>{e.foto="";sucio=true;ver()}))};if(e.id)ver();
  gl.id="grupos";for(const x of grupos)gl.append(new Option(x,x));g.setAttribute("list","grupos");f.oninput=()=>{sucio=true};a.onchange=async()=>{if(!a.files[0])return;try{e.foto=await reducir(a.files[0]);ver()}catch{decir("No se ha podido leer esa foto. Prueba con un JPG o PNG.")}};
  f.append(campo("Nombre",n),campo("Grupo muscular",g),campo("Músculos principales, separados por comas",mp),campo("Músculos que ayudan",ms),gl,campo("Claves técnicas",c),campo("Enlace al vídeo",v),campo("Foto (sustituye al dibujo)",a),im,b);
  f.onsubmit=x=>{x.preventDefault();intentar(b,async()=>{
    const id=e.id||(n.value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,48)||"ejercicio")+"-"+Date.now().toString(36);
    await pedir({accion:"ejercicio",ejercicio:{id,nombre:n.value.trim(),grupo:g.value.trim(),principales:mp.value.trim(),secundarios:ms.value.trim(),claves:c.value.trim(),video:v.value.trim(),foto:e.foto}});await cargar();sucio=false;ejercicios();scrollTo(0,0)})};
  z.replaceChildren(boton("← Ejercicios",()=>ir(ejercicios)),el("h1",e.nombre||"Ejercicio nuevo"),f);
  if(D.ejercicios[e.id])z.append(confirmar(e.base?"Volver a la ficha original":"Borrar ejercicio","Confirmar",async()=>{await pedir({accion:"borrar-ejercicio",id:e.id});await cargar();sucio=false;ejercicios()}));scrollTo(0,0)}
const marcar=()=>document.querySelectorAll("#pest button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===vista));
document.querySelectorAll("#pest button").forEach(b=>b.onclick=()=>ir(b.dataset.v==="clientes"?clientes:ejercicios));
async function abrir(){await cargar();$("acceso").hidden=true;$("pest").hidden=false;clientes()}
$("acceso").onsubmit=e=>{e.preventDefault();clave=$("clave").value;intentar(e.submitter||$("acceso").querySelector("button"),abrir)};
if(previa)abrir().then(()=>decir("Vista previa con datos de ejemplo. Los cambios se quedan en este navegador."));
}
