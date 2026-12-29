// Biblioteca base. Los cambios que hagas desde el panel se guardan aparte y tienen prioridad.
// Animación: va de la postura a (inicio) a la b (final) y vuelve. n cuello, h cadera, m mano, p tobillo.
// Codo (e) y rodilla (r) se calculan solos si no se indican. El 2 marca el brazo o la pierna del fondo. v:-1 = mira hacia abajo.
window.EJERCICIOS=[
{id:"sentadilla-goblet",n:"Sentadilla goblet",en:"Goblet squat",g:"Pierna",c:"Mancuerna pegada al pecho.\nBaja con la espalda firme y los talones apoyados.",ce:"Dumbbell close to your chest.\nGo down with a firm back and your heels on the floor.",k:"pesa",a:{n:[46,17],h:[46,47],m:[57,26],p:[46,88]},b:{n:[46,42],h:[32,68],m:[57,50],p:[46,88]}},
{id:"peso-muerto-rumano",n:"Peso muerto rumano",en:"Romanian deadlift",g:"Pierna",c:"Lleva la cadera atrás con las rodillas algo flexionadas.\nBarra cerca de las piernas y espalda recta.",ce:"Push your hips back with knees slightly bent.\nKeep the bar close to your legs and your back straight.",k:"disco",a:{n:[46,17],h:[46,47],m:[50,43],p:[46,88]},b:{n:[60,36],h:[34,50],m:[57,62],p:[46,88]}},
{id:"zancada",n:"Zancada atrás",en:"Reverse lunge",g:"Pierna",c:"Da un paso atrás y baja en vertical.\nEmpuja con el pie de delante para subir.",ce:"Step back and lower straight down.\nPush through your front foot to come up.",k:"pesa",arco:9,a:{n:[62,17],h:[62,47],m:[62,43],p:[62,88],p2:[60,88]},b:{n:[44,32],h:[44,62],m:[44,58],p:[62,88],p2:[22,86]}},
{id:"hip-thrust",n:"Hip thrust",en:"Hip thrust",g:"Pierna",c:"Apoya la espalda alta en el banco.\nSube la cadera apretando el glúteo, sin arquear la zona lumbar.",ce:"Rest your upper back on the bench.\nRaise your hips squeezing your glutes, without arching your lower back.",k:"disco",x:[[8,64,28,64],[12,64,12,92],[24,64,24,92]],a:{n:[26,60],h:[48,78],m:[47,70],p:[76,88]},b:{n:[25,58],h:[54,60],m:[50,54],p:[76,88]}},
{id:"prensa",n:"Prensa de piernas",en:"Leg press",g:"Pierna",c:"Baja hasta donde la cadera siga apoyada.\nEmpuja sin bloquear las rodillas de golpe.",ce:"Lower as far as your hips stay on the pad.\nPush without snapping your knees straight.",x:[[10,54,34,81],[34,81,50,81]],a:{n:[18,52],h:[38,74],m:[36,72],p:[58,60],t:[-4,-6],y:[[52,50,66,68]]},b:{n:[18,52],h:[38,74],m:[36,72],p:[70,50],t:[-4,-6],y:[[64,40,78,58]]}},
{id:"press-banca",n:"Press de banca",en:"Bench press",g:"Pecho",c:"Escápulas juntas y pies firmes.\nBaja la barra al pecho con control. Usa topes o un compañero.",ce:"Shoulder blades together and feet planted.\nLower the bar to your chest under control. Use safeties or a spotter.",k:"disco",x:[[10,70,60,70],[16,70,16,92],[54,70,54,92]],a:{n:[24,63],h:[54,63],m:[26,37],p:[74,88]},b:{n:[24,63],h:[54,63],m:[29,55],p:[74,88]}},
{id:"flexiones",n:"Flexiones",en:"Push-ups",g:"Pecho",c:"Cuerpo recto de la cabeza a los talones.\nCodos a unos 45 grados del cuerpo.",ce:"Body straight from head to heels.\nElbows at about 45 degrees from your body.",v:-1,a:{n:[30,62],h:[58,72],s:1,m:[30,88],r:[77,79],p:[95,86],t:[-1,5]},b:{n:[30,78],h:[59,81],m:[30,89],r:[78,83],p:[96,86],t:[-1,5],s:1}},
{id:"remo-mancuerna",n:"Remo con mancuerna",en:"Dumbbell row",g:"Espalda",c:"Una mano apoyada y la espalda recta.\nLleva el codo hacia la cadera sin girar el tronco.",ce:"One hand supported and your back straight.\nDrive your elbow towards your hip without twisting.",k:"pesa",x:[[72,68,98,68],[77,68,77,92],[93,68,93,92]],a:{n:[66,42],h:[38,50],m:[63,68],m2:[80,65],p:[38,88]},b:{n:[66,42],h:[38,50],m:[52,54],m2:[80,65],p:[38,88]}},
{id:"jalon-pecho",n:"Jalón al pecho",en:"Lat pulldown",g:"Espalda",c:"Pecho alto y hombros lejos de las orejas.\nLleva la barra a la parte alta del pecho.",ce:"Chest up and shoulders away from your ears.\nBring the bar to your upper chest.",k:"cable",o:[54,0],x:[[32,71,56,71],[44,71,44,92]],a:{n:[44,36],h:[44,66],m:[53,12],p:[62,88]},b:{n:[44,36],h:[44,66],m:[56,35],p:[62,88]}},
{id:"dominadas",n:"Dominadas",en:"Pull-ups",g:"Espalda",c:"Empieza colgado con los hombros activos.\nSube llevando los codos hacia abajo, sin balanceo.",ce:"Start hanging with active shoulders.\nPull your elbows down to rise, without swinging.",x:[[30,9,74,9]],a:{n:[50,35],h:[50,65],m:[59,9],p:[36,87],t:[-5,3]},b:{n:[50,21],h:[50,51],m:[59,9],p:[36,73],t:[-5,3]}},
{id:"press-hombro",n:"Press de hombro sentado",en:"Seated shoulder press",g:"Hombro",c:"Espalda apoyada y abdomen firme.\nSube sin arquear la zona lumbar.",ce:"Back supported and core tight.\nPress up without arching your lower back.",k:"pesa",x:[[32,79,58,79],[37,40,37,79],[45,79,45,92]],a:{n:[45,44],h:[45,74],m:[56,39],p:[66,89]},b:{n:[45,44],h:[45,74],m:[51,18],p:[66,89]}},
{id:"elevacion-lateral",n:"Elevación lateral",en:"Lateral raise",g:"Hombro",c:"Codos algo flexionados.\nSube hasta la altura del hombro, sin impulso.",ce:"Elbows slightly bent.\nRaise to shoulder height, without swinging.",k:"pesa",f:1,giro:1,a:{n:[50,17],h:[50,47],s:1,m:[60,42],m2:[40,42],p:[56,88],p2:[44,88]},b:{n:[50,17],h:[50,47],s:1,m:[77,20],m2:[23,20],p:[56,88],p2:[44,88]}},
{id:"curl-biceps",n:"Curl de bíceps",en:"Biceps curl",g:"Brazo",c:"Codos quietos junto al cuerpo.\nBaja despacio, sin balancearte.",ce:"Elbows still at your sides.\nLower slowly, without swinging.",k:"pesa",giro:1,a:{n:[46,17],h:[46,47],m:[49,43],p:[46,88]},b:{n:[46,17],h:[46,47],m:[58,22],p:[46,88]}},
{id:"triceps-polea",n:"Extensión de tríceps en polea",en:"Cable triceps pushdown",g:"Brazo",c:"Codos pegados al cuerpo.\nExtiende del todo y vuelve con control.",ce:"Elbows close to your body.\nExtend fully and return under control.",k:"cable",o:[64,0],giro:1,a:{n:[46,17],h:[46,47],m:[59,27],p:[46,88]},b:{n:[46,17],h:[46,47],m:[52,43],p:[46,88]}},
{id:"plancha",n:"Plancha frontal",en:"Front plank",g:"Core",c:"Codos bajo los hombros.\nAprieta glúteo y abdomen, sin hundir la cadera.",ce:"Elbows under your shoulders.\nSqueeze glutes and core, without letting your hips sag.",v:-1,iso:1,a:{n:[30,72],h:[58,82],e:[30,87],m:[17,89],r:[76,89],p:[95,87],t:[-1,4]},b:{n:[30,72],h:[59,76],e:[30,87],m:[17,89],r:[77,81],p:[95,86],t:[-1,5]}},
{id:"bird-dog",n:"Bird dog",en:"Bird dog",g:"Core",c:"Estira brazo y pierna contrarios.\nCadera nivelada y espalda quieta.",ce:"Extend the opposite arm and leg.\nHips level and back still.",v:-1,giro:1,a:{n:[32,66],h:[60,68],e:[32,78],m:[32,89],r:[60,89],p:[79,89],t:[4,0],m2:[32,89],e2:[32,78],r2:[60,89],p2:[79,89]},b:{n:[32,66],h:[60,68],m:[6,61],m2:[32,89],e2:[32,78],r:[79,66],p:[97,64],t:[0,5],r2:[60,89],p2:[79,89]}}
];
window.dibujar=(()=>{
  const TAU=Math.PI*2,mas=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],mez=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>mez(x,b[i],t)):a+(b-a)*t;
  const medio=(a,b,l,s)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,D=Math.min(d,l*2-.01),y=Math.sqrt(l*l-D*D/4)*s;return[a[0]+dx/d*D/2+dy/d*y,a[1]+dy/d*D/2-dx/d*y]};
  // Todas las articulaciones de una postura
  function cuerpo(e,q){const f=e.f,o={n:q.n,h:q.h,m:q.m,p:q.p,e:q.e||medio(q.n,q.m,14,q.s||-1),r:q.r||medio(q.h,q.p,21,f?0:1),t:q.t||[7,1],y:q.y||[]};
    if(q.m2){o.m2=q.m2;o.e2=q.e2||medio(q.n,q.m2,14,-1)}if(q.p2){o.p2=q.p2;o.r2=q.r2||medio(q.h,q.p2,21,f?0:1)}return o}
  const girar=(a0,a1,b0,b1,t)=>{const A=Math.atan2(a1[1]-a0[1],a1[0]-a0[0]);let d=(Math.atan2(b1[1]-b0[1],b1[0]-b0[0])-A)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;
    const l=mez(Math.hypot(a1[0]-a0[0],a1[1]-a0[1]),Math.hypot(b1[0]-b0[0],b1[1]-b0[1]),t);return[Math.cos(A+d*t)*l,Math.sin(A+d*t)*l]};
  function entre(e,t){const a=e.a,b=e.b;
    if(e.giro){const A=cuerpo(e,a),B=cuerpo(e,b),o={y:[],t:mez(A.t,B.t,t),h:mez(A.h,B.h,t),n:mez(A.n,B.n,t)};
      for(const[x,y,z]of[["n","e","m"],["n","e2","m2"],["h","r","p"],["h","r2","p2"]]){if(!A[z])continue;o[y]=mas(o[x],girar(A[x],A[y],B[x],B[y],t));o[z]=mas(o[y],girar(A[y],A[z],B[y],B[z],t))}return o}
    const q={};for(const k in b)q[k]=k==="s"||!(k in a)?b[k]:mez(a[k],b[k],t);
    q.n=mas(q.h,girar(a.h,a.n,b.h,b.n,t));if(e.arco)q.p2=[q.p2[0],q.p2[1]-e.arco*Math.sin(Math.PI*t)];return cuerpo(e,q)}
  // Lista de piezas [clase, puntos] o [clase, centro, radio], siempre en el mismo orden
  function piezas(e,o){
    const l=[],L=(c,...p)=>l.push([c,p]),C=(c,p,r)=>l.push([c,p,r]),f=e.f,d=Math.hypot(o.n[0]-o.h[0],o.n[1]-o.h[1]),u=[(o.n[0]-o.h[0])/d,(o.n[1]-o.h[1])/d],v=e.v||1,w=[-u[1]*v,u[0]*v];
    const brazo=(x,m,s)=>{L("pi br"+s,o.n,x,m);L("ca ma"+s,o.n,mez(o.n,x,.5))},pierna=(x,p,t,s)=>{L("pi pn"+s,o.h,x,p);L("pt pa"+s,o.h,mez(o.h,x,.62));L("za"+s,p,f?mas(p,[0,2]):mas(p,t))};
    L("sue",[0,94],[100,94]);for(const x of[...(e.x||[]),...o.y])L("mat",[x[0],x[1]],[x[2],x[3]]);
    if(e.k==="cable")L("cab",e.o,o.m);
    if(o.p2)pierna(o.r2,o.p2,[5,2],f?"":" at");if(o.m2&&!f)brazo(o.e2,o.m2," at");
    pierna(o.r,o.p,o.t,"");
    const c=mas(o.n,u,12.5);L("pi cu",o.n,c);L("ca to",mas(o.n,u,-3),mas(o.h,u,1));L("pt pe",mas(o.h,u,1.5),o.h);
    C("pi cz",c,6.8);const P=(x,y)=>mas(mas(c,w,x),u,y);
    if(!f)C("pi cz",P(6.8,-.6),1.4);
    const pelo=[];for(let g=f?8:28;g<=(f?172:212);g+=f?16.4:18.4)pelo.push(P(Math.cos(g*TAU/360)*7.6,Math.sin(g*TAU/360)*7.6));
    l.push(["pl",f?[...pelo,P(-4,3.4),P(4,3.4)]:[...pelo,P(-3,-1),P(-1.5,2.6),P(3,3.4)],"g"]);
    if(f){C("oj",P(-2.4,-.3),.9);C("oj",P(2.4,-.3),.9);brazo(o.e2,o.m2,"")}else C("oj",P(4,.4),.95);
    brazo(o.e,o.m,"");
    for(const m of f?[o.m,o.m2]:[o.m]){
      if(e.k==="disco"){C("di",m,9.5);C("ce",m,2.6)}
      if(e.k==="pesa"){L("ba",mas(m,[-6,0]),mas(m,[6,0]));for(const x of[-6.5,6.5])L("pe",mas(m,[x,-3.4]),mas(m,[x,3.4]))}
      if(e.k==="cable")L("ba",mas(m,[-6,0]),mas(m,[6,0]))}
    return l}
  const num=v=>+v.toFixed(1),pts=p=>p.map(q=>q.map(num).join()).join(" ");
  const suave=t=>t*t*(3-2*t),N=28;
  // Pausa corta en cada extremo; los ejercicios de aguantar se quedan más tiempo arriba.
  const marcha=(x,iso)=>iso?(x<.12?suave(x/.12):x<.88?1:suave((1-x)/.12)):x<.08?0:x<.46?suave((x-.08)/.38):x<.56?1:x<.94?suave((.94-x)/.38):0;
  function svg(marcos,dur){return marcos[0].map((z,i)=>{
    const an=(a,g)=>{const v=marcos.map(g);return[`${a}="${v[0]}"`,v.some(x=>x!==v[0])?`<animate attributeName="${a}" values="${v.join(";")}" dur="${dur}s" repeatCount="indefinite"/>`:""]};
    if(typeof z[2]==="number"){const x=an("cx",m=>num(m[i][1][0])),y=an("cy",m=>num(m[i][1][1]));return`<circle class="${z[0]}" r="${z[2]}" ${x[0]} ${y[0]}>${x[1]}${y[1]}</circle>`}
    const t=z[2]?"polygon":"polyline",p=an("points",m=>pts(m[i][1]));return`<${t} class="${z[0]}" ${p[0]}>${p[1]}</${t}>`}).join("")}
  // Con "reducir movimiento" activado en el dispositivo se ven las dos posturas quietas.
  return(e,quieto=matchMedia("(prefers-reduced-motion:reduce)").matches)=>{
    if(quieto)return`<svg class="dib" viewBox="-6 -13 232 112" aria-hidden="true"><g>${svg([piezas(e,entre(e,0))])}</g><path class="fl" d="M105 50h9m-4-4 4 4-4 4"/><g transform="translate(120 0)">${svg([piezas(e,entre(e,1))])}</g></svg>`;
    const m=[];for(let i=0;i<=N;i++)m.push(piezas(e,entre(e,marcha(i/N,e.iso))));
    return`<svg class="dib mov" viewBox="-8 -13 118 112" aria-hidden="true">${svg(m,e.iso?6:3.4)}</svg>`}
})();
