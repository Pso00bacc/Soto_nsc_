{
const $=i=>document.getElementById(i);let clave="";
const api=async(q,o={})=>{const r=await fetch("/api/resenas"+q,{...o,headers:{"x-admin-key":clave,"content-type":"application/json"}});const j=await r.json();if(!r.ok)throw Error(j.error);return j};
const el=(t,txt)=>{const e=document.createElement(t);if(txt)e.textContent=txt;return e};
async function cargar(){try{
 const l=await api("?todas");$("acceso").hidden=true;$("clave").value="";$("corta").hidden=clave.length>=16;$("estado").textContent=l.length?`${l.filter(r=>!r.aprobada).length} pendientes, ${l.filter(r=>r.aprobada).length} publicados`:"Todavía no hay testimonios";
 $("lista").replaceChildren(...l.map(r=>{const a=el("article");
  const act=(txt,o)=>{const b=el("button",txt);b.className="btn alt";b.onclick=async()=>{b.disabled=true;try{await api("?id="+r.id,o);await cargar()}catch(e){$("estado").textContent=e.message;b.disabled=false}};return b};
  const borrar=el("button","Borrar");borrar.className="btn alt";borrar.onclick=()=>borrar.replaceWith(act("Confirmar borrado",{method:"DELETE"}));
  a.append(el("h3",`${r.nombre}, ${r.nota}/5 (${r.tipo})`),el("p",r.texto),act(r.aprobada?"Ocultar":"Publicar",{method:"PATCH",body:JSON.stringify({aprobada:!r.aprobada})}),borrar);return a}));
}catch(e){$("estado").textContent=e.message}}
$("acceso").onsubmit=e=>{e.preventDefault();clave=$("clave").value;cargar()};
}
