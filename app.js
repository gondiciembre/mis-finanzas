const MES=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const MESL=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const SEC={in:'Ingresos',cr:'Créditos',gv:'Gastos varios',sm:'Casa',ef:'Efectivo',tc:'Tarjetas',iv:'Inversiones',ot:'Otros gastos'};
const SAC={in:'var(--up)',cr:'var(--c12)',gv:'var(--c1)',sm:'var(--c3)',ef:'var(--c6)',tc:'var(--c2)',iv:'var(--c8)',ot:'var(--c4)'};
const $=s=>document.querySelector(s);
const nf=new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0});
/* moneda para mostrar: 'nat' (cada cosa en la suya), 'usd' (todo en dólares al MEP) o 'ars' (todo en pesos) */
let CURM=(()=>{try{return localStorage.getItem('fin-cur')||'nat'}catch(e){return'nat'}})();
const curMep=()=>{try{return mepE()}catch(e){return 1}};
const money=n=>HIDE?(CURM=='usd'?'US$ •••••':'$ •••••'):CURM=='usd'?'US$ '+nfu.format(Math.round(n/curMep())):nf.format(Math.round(n));
const short=n=>{if(HIDE)return '•••';const a=Math.abs(n);return a>=1e6?(n/1e6).toFixed(1).replace('.',',')+'M':a>=1e3?Math.round(n/1e3)+'k':String(Math.round(n))};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='gastos-v1',QK='gastos-q';
const now=new Date();
let S=null,yr=now.getFullYear(),mo=now.getMonth(),tab='mes',dbDoc=null,tm=null,sh=null,mfn=null;
let sec='i',cy=0,cm='all',cr=0,xp={},Q=null,SYNC='wait';
try{const v=localStorage.getItem('gastos-sec');if(v)sec=v=='y'?'c':v;if(!sessionStorage.getItem('fin-opened')){sec='h';sessionStorage.setItem('fin-opened','1')}}catch(e){sec='h'}
const R=()=>S.y[yr];
const TODAY=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})();
const fd=s=>s.slice(8)+'/'+s.slice(5,7)+'/'+s.slice(0,4);
const fds=s=>s.slice(8)+'/'+s.slice(5,7)+'/'+s.slice(2,4);
const nfu=new Intl.NumberFormat('es-AR',{maximumFractionDigits:0});
let HIDE=false;try{HIDE=localStorage.getItem('fin-hide')=='1'}catch(e){}
const MASK='•••••',HV=s=>HIDE?MASK:s;
const usd=n=>!isFinite(n)?'—':CURM=='ars'?(HIDE?'$ '+MASK:nf.format(Math.round(n*curMep()))):'US$ '+(HIDE?MASK:nfu.format(Math.round(n)));
const usd2=n=>HIDE?'US$ '+MASK:'US$ '+n.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2});
const usdS=n=>{if(CURM=='ars'){if(HIDE)return '$ '+MASK;return (n<0?'−':'')+'$ '+short(Math.abs(n)*curMep())}if(HIDE)return 'US$ '+MASK;const a=Math.abs(n);return (n<0?'−':'')+(a>=1e6?'US$ '+(a/1e6).toFixed(2).replace('.',',')+'M':a>=1e4?'US$ '+(a/1e3).toFixed(1).replace('.',',')+'k':'US$ '+nfu.format(Math.round(a)))};
const pct=(n,d=1)=>!isFinite(n)?'—':(n>0?'+':n<0?'−':'')+Math.abs(n).toFixed(d).replace('.',',')+'%';
const pc0=n=>!isFinite(n)?'—':n.toFixed(1).replace('.',',')+'%';
const sgn=n=>n>0.0001?'up':n<-0.0001?'dn':'nt';
const none=m=>'<div class="empty">'+m+'</div>';
const hhmm=ms=>{const d=new Date(ms);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
function parse(t){t=String(t).replace(/[\s$]/g,'').replace(/^US/,'');if(!t)return 0;if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');const n=parseFloat(t);return isFinite(n)?n:0}

/* ---------- gastos ---------- */
function tot(m,y=yr){let i=0,id=0,e=0,ed=0,pend=0,n=0;for(const x of S.y[y]){const a=x.a[m]||0,d=x.p[m];if(a>0){n++;if(!d)pend++}if(x.s=='in'){i+=a;if(d)id+=a}else{e+=a;if(d)ed+=a}}return{i,id,e,ed,pend,n}}
function oReal(y){const o=S.o[y]||0;if(!S.y[y-1]||(S.oman&&S.oman[y])||(typeof bilCfg=='function'&&bilCfg().on))return o;return Math.round(bal(11,y-1).real)}
function bal(m,y=yr){let o=S.o[y]||0,real=oReal(y),est=o;for(let k=0;k<=m;k++){const t=tot(k,y);est+=t.i-t.e;real+=t.id-t.ed}return{real,est}}
function ensure(y){if(S.y[y])return;const ks=Object.keys(S.y).map(Number).sort();const pk=S.y[y-1]?y-1:ks[ks.length-1];S.y[y]=(S.y[pk]||[]).filter(x=>x.end==null&&x.rep!==false).map(x=>({s:x.s,n:x.n,a:x.rep?Array(12).fill([...x.a].reverse().find(v=>v)||0):x.a.slice(),p:Array(12).fill(0),...(x.rep?{rep:true}:{})}));S.o[y]=S.y[y-1]?Math.round(bal(11,y-1).est):0}


/* ---------- categorías de gastos e ingresos ---------- */
const CAT_DEF=[{id:'cre',n:'Créditos',t:'g'},{id:'sm352',n:'Casa y servicios',t:'g'},{id:'auto',n:'Auto',t:'g'},{id:'chicos',n:'Chicos: colegio y actividades',t:'g'},{id:'salud',n:'Salud y familia',t:'g'},{id:'tc',n:'Tarjetas',t:'g'},{id:'efe',n:'Efectivo y gastos personales',t:'g'},{id:'aho',n:'Ahorro e inversión',t:'a'},
 {id:'sue',n:'Sueldo',t:'i'},{id:'ren',n:'Renta',t:'i'},{id:'ext',n:'Extraordinarios',t:'i'},{id:'uso',n:'Uso de ahorros',t:'u'}];
const CAT_T={g:'Gasto',a:'Ahorro',i:'Ingreso',u:'Uso de ahorros'};
/* el mapeo nombre → categoría vive en tus datos (x.c de cada fila); acá solo los conceptos que crea la app */
const CAT_NAME={'SAC':'sue'};
const CAT_SEC={in:'ext',cr:'cre',gv:'efe',sm:'sm352',ef:'efe',tc:'tc',iv:'aho',ot:'efe'};
const cats=()=>{if(!S.cats)S.cats=JSON.parse(JSON.stringify(CAT_DEF));return S.cats};
const catById=id=>cats().find(c=>c.id==id);
function catOf(x){const c=(x.c&&catById(x.c))||catById(CAT_NAME[x.n])||catById(CAT_SEC[x.s]);return c||{id:'_',n:'Sin categoría',t:x.s=='in'?'i':'g'}}
const catOk=(c,isIn)=>isIn?(c.t=='i'||c.t=='u'):(c.t=='g'||c.t=='a');
function catColor(c){if(c.t=='a')return'var(--lq)';if(c.t=='u')return'var(--dim)';const L=cats().filter(z=>z.t==c.t);const i=L.findIndex(z=>z.id==c.id);return i<0?'var(--lq)':SER[i%SER.length]}
function catSelect(x,isIn){const cur=x?catOf(x).id:catById(CAT_SEC[sh.k])?CAT_SEC[sh.k]:'';const L=cats().filter(c=>catOk(c,isIn));
 return `<label for="scat">Categoría</label><select class="inp" id="scat">${L.map(c=>`<option value="${c.id}"${c.id==cur?' selected':''}>${esc(c.n)}</option>`).join('')}<option value="__new">+ Nueva categoría…</option></select><input type="text" id="scatn" placeholder="Nombre de la nueva categoría" hidden style="margin-top:8px">`}
document.addEventListener('change',e=>{if(e.target&&e.target.id=='scat'){const n=$('#scatn');if(n){n.hidden=e.target.value!='__new';if(!n.hidden)n.focus()}if(sh){sh.pick=null;sh.ct=1;conDraw();updPrev()}}});
function applyCat(x,isIn){const sel=$('#scat');if(!sel)return;let id=sel.value;
 if(id=='__new'){const nm=($('#scatn').value||'').trim();if(!nm)return;id='c'+Date.now().toString(36);cats().push({id,n:nm,t:isIn?'i':'g'})}
 x.c=id;Object.keys(S.y).forEach(y=>S.y[y].forEach(r=>{if(r!==x&&r.s==x.s&&r.n==x.n)r.c=id}))}
function openCats(){const L=cats();
 const row=c=>`<div class="catr"><input class="inp" type="text" data-cid="${c.id}" value="${esc(c.n)}" aria-label="Nombre"><span class="pill nt">${CAT_T[c.t]}</span><button class="btn" data-catdel="${c.id}" aria-label="Eliminar ${esc(c.n)}">✕</button></div>`;
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('tag')}<div><h2>Categorías</h2><div class="m">Renombrá, eliminá o agregá. Al eliminar una, sus conceptos vuelven a la categoría sugerida.</div></div></div>
 <div class="lab">Gastos y ahorro</div>${L.filter(c=>c.t=='g'||c.t=='a').map(row).join('')}
 <div class="lab">Ingresos</div>${L.filter(c=>c.t=='i'||c.t=='u').map(row).join('')}
 <div class="lab">Nueva categoría</div><div class="catr"><input class="inp" type="text" id="catnn" placeholder="Nombre"><select class="inp" id="catnt" style="max-width:150px"><option value="g">Gasto</option><option value="a">Ahorro</option><option value="i">Ingreso</option><option value="u">Uso de ahorros</option></select></div>
 <div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-catsave="1">Guardar</button></div></div></div>`}
function saveCats(){const L=cats();document.querySelectorAll('#ov [data-cid]').forEach(i=>{const c=L.find(z=>z.id==i.dataset.cid);if(c&&i.value.trim())c.n=i.value.trim()});
 const nn=($('#catnn').value||'').trim();if(nn)L.push({id:'c'+Date.now().toString(36),n:nn,t:$('#catnt').value});closeSheet();save();render()}
function delCat(id,btn){if(!btn.dataset.arm){btn.dataset.arm=1;btn.textContent='¿Seguro?';return}
 S.cats=cats().filter(c=>c.id!=id);Object.keys(S.y).forEach(y=>S.y[y].forEach(r=>{if(r.c==id)delete r.c}));save();openCats()}

/* ---------- análisis de gastos ---------- */
let gaY=null;
function yearStats(y){const rows=S.y[y]||[],o={byCat:{},byRow:[],inc:0,incG:0,cons:0,aho:0,uso:0,paid:0,tot:0,m:Array.from({length:12},()=>({cons:0,incG:0,aho:0,byCat:{}}))};
 rows.forEach(x=>{const c=catOf(x),s=x.a.reduce((a,b)=>a+(b||0),0),pd=x.a.reduce((a,b,i)=>a+(x.p[i]?(b||0):0),0);if(!s)return;
  o.byCat[c.id]=(o.byCat[c.id]||0)+s;o.byRow.push({x,c,s});o.tot+=s;o.paid+=pd;
  x.a.forEach((v,i)=>{v=v||0;const M=o.m[i];if(c.t=='g'){M.cons+=v;M.byCat[c.id]=(M.byCat[c.id]||0)+v}else if(c.t=='i')M.incG+=v;else if(c.t=='a')M.aho+=v});
  if(c.t=='g')o.cons+=s;else if(c.t=='a')o.aho+=s;else if(c.t=='i'){o.inc+=s;o.incG+=s}else if(c.t=='u'){o.inc+=s;o.uso+=s}});
 return o}
const ms=n=>{if(HIDE)return '$ •••';const a=Math.abs(n);return (n<0?'−':'')+'$ '+(a>=1e6?(a/1e6).toFixed(1).replace('.',',')+' M':a>=1e3?Math.round(a/1e3)+' k':Math.round(a))};
function vsPrev(cur,prev){if(!prev)return'';const d=(cur/prev-1)*100;return `<span class="${d>0?'dn':'up'}" title="vs. año anterior">${pct(d)}</span>`}
/* ---------- crédito UVA ---------- */
/* los datos del crédito se cargan en la app y viven en tus datos; esto es solo una plantilla vacía */
const LOAN_DEF={name:'Crédito UVA',uva0:0,cap0:0,tna:0,n:360,fee:0,feeY:0,f0:'',first:'',rent:'',costs:[]};
const loan=()=>{if(!S.loan)S.loan=JSON.parse(JSON.stringify(LOAN_DEF));if(S.loan.fee===undefined){S.loan.fee=4;S.loan.feeY=7}return S.loan};
let LD=null;try{LD=JSON.parse(localStorage.getItem('fin-loan')||'null')}catch(e){}
let LDrun=false;
async function loanFetch(force){if(LDrun)return;if(!force&&LD&&LD.v==2&&Date.now()-LD.ts<20*60e3)return;LDrun=true;
 try{const AD='https://api.argentinadatos.com/v1/',g=u=>fetch(AD+u,{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()});
  const [u,m,bl]=await Promise.all([g('finanzas/indices/uva'),g('cotizaciones/dolares/bolsa'),g('cotizaciones/dolares/blue')]);
  const um={},bm={};u.forEach(x=>um[x.fecha]=x.valor);bl.forEach(x=>bm[x.fecha]=x.compra||x.venta);const past=u.filter(x=>x.fecha<=TODAY);const uh=past[past.length-1];
  const from=addY(TODAY,-5),ser=[];let k=0,lb=null;m.forEach((x,i)=>{if(bm[x.fecha])lb=bm[x.fecha];if(x.fecha<from||!um[x.fecha]||!x.venta)return;if(k++%3==0||i==m.length-1)ser.push([x.fecha,um[x.fecha],x.compra||x.venta,bm[x.fecha]||lb])});
  const lm=m[m.length-1],lbx=bl[bl.length-1];
  LD={v:2,ts:Date.now(),uva:uh.valor,uvaF:uh.fecha,mepC:lm.compra||lm.venta,mepF:lm.fecha,blueC:lbx.compra||lbx.venta,ser};try{localStorage.setItem('fin-loan',JSON.stringify(LD))}catch(e){}
  if(loanAuto()&&S&&sec=='g'&&tab!='uva')render()}
 catch(e){if(sec=='g'&&tab=='uva')if(sec=='g'&&tab=='uva')toast(netMsg(e,'UVA y dólar'))}
 LDrun=false;if(S&&sec=='g'&&tab=='uva')render()}
let LRATE='mep',loanTimer=null,loanSig='';
function loanLoop(){clearInterval(loanTimer);loanTimer=setInterval(async()=>{if(document.visibilityState!='visible'||!S||(sec!='o'&&(sec!='g'||(tab!='uva'&&tab!='auto')))||$('#ov').innerHTML)return;if(sec=='o'){const b=ONS&&ONS.ts;await onsFetch(true);if(ONS&&ONS.ts!=b)render();return}
 const before=JSON.stringify([DOL&&DOL.t&&DOL.t.bolsa,DOL&&DOL.t&&DOL.t.blue,LD&&LD.uva]);await dolFetch();await loanFetch(false);
 if(JSON.stringify([DOL&&DOL.t&&DOL.t.bolsa,DOL&&DOL.t&&DOL.t.blue,LD&&LD.uva])!=before)render()},60000)}
/* cuota del hipotecario calculada con la UVA en vivo (meses no pagados desde autoFrom) */
const f2u=n=>n.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2});
/* ---------- proyección: inflación estimada, contratos de alquiler ---------- */
const ymK=(y,m)=>y+'-'+String(m+1).padStart(2,'0');
const mAdd=(k,n)=>{const y=+k.slice(0,4),m=+k.slice(5,7)-1+n;return ymK(y+Math.floor(m/12),((m%12)+12)%12)};
/* mes escrito a mano → 'AAAA-MM'. Safari en la Mac (y otros) muestra los campos de mes como texto común: acepta 2026-03, 03/2026, 3-26, mar 2026, marzo de 2026 o una fecha completa */
const YMMES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function ymIn(t){t=String(t||'').trim().toLowerCase();if(!t)return'';let m,y,mm;
 if(m=/^(\d{4})[-\/.](\d{1,2})(?:[-\/.]\d{1,2})?$/.exec(t)){y=+m[1];mm=+m[2]}
 else if(m=/^(?:\d{1,2}[-\/.])?(\d{1,2})[-\/.](\d{4}|\d{2})$/.exec(t)){mm=+m[1];y=+m[2]}
 else if(m=/^([a-záéíóú]{3,})\.?\s*(?:de\s+|[-\/]\s*)?(\d{4}|\d{2})$/.exec(t)){const k=YMMES.indexOf(m[1].normalize('NFD').replace(/[\u0300-\u036f]/g,'').slice(0,3).replace('set','sep'));if(k<0)return'';mm=k+1;y=+m[2]}
 else return'';if(y<100)y+=2000;return mm>=1&&mm<=12&&y>=1990&&y<=2100?ymK(y,mm-1):''}
/* donde el navegador no tiene selector de mes, el campo queda como texto: lo paso a AAAA-MM antes de guardar y muestro un ejemplo */
document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('button,[role=button]'))return;document.querySelectorAll('input[type=month]').forEach(el=>{if(el.type!='month'){const k=ymIn(el.value);if(k)el.value=k}})},true);
new MutationObserver(()=>{document.querySelectorAll('#ov input[type=month]:not([placeholder])').forEach(el=>{if(el.type!='month')el.placeholder='mm/aaaa'})}).observe(document.getElementById('ov')||document.body,{childList:true,subtree:true});
const mDiff=(a,b)=>(+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5,7)-+a.slice(5,7));
const mLab2=(k,i)=>i==0||k.slice(5,7)=='01'?MES[+k.slice(5,7)-1]+" '"+k.slice(2,4):MES[+k.slice(5,7)-1];
const mLab=k=>MES[+k.slice(5,7)-1]+" '"+k.slice(2,4),mFull=k=>MESL[+k.slice(5,7)-1]+' '+k.slice(0,4);
const NOWK=TODAY.slice(0,7);
const infl=()=>(S&&S.infl!=null?S.infl:2)/100;
const grow=k=>Math.pow(1+infl(),Math.max(0,mDiff(NOWK,k)));
const pcs=n=>String(Math.round(n*10)/10).replace('.',',')+'%';
function rentAt(C,k){if(k<C.start||(C.end&&k>C.end))return 0;const ev=C.every||3;let b=C.amt,b0=C.start;if(C.cur&&C.curF&&C.curF<=k&&C.curF>=C.start){b=C.cur;b0=C.curF}
 return b*Math.pow(1+infl(),ev*Math.floor(mDiff(b0,k)/ev))}
const contractFor=(name,k)=>(S.rents||[]).find(C=>C.name==name&&k>=C.start&&(!C.end||k<=C.end));
function rowIn(y,name,tplDef){let x=S.y[y].find(z=>z.n==name);if(x)return[x,false];const tpl=Object.values(S.y).map(R=>R.find(z=>z.n==name)).find(Boolean)||tplDef;if(!tpl)return[null,false];
 x={s:tpl.s,n:name,a:Array(12).fill(0),p:Array(12).fill(false)};if(tpl.c)x.c=tpl.c;S.y[y].push(x);return[x,true]}
function rentAuto(){let ch=false;(S.rents||[]).forEach(C=>{if(!C.name||!C.start||!C.amt)return;Object.keys(S.y).forEach(y=>{for(let m=0;m<12;m++){const k=ymK(+y,m);if(k<NOWK||k<C.start||(C.end&&k>C.end))continue;
  const [x,nw]=rowIn(y,C.name,{s:'in',c:'ren'});if(!x)return;if(nw)ch=true;x.alq=1;if(x.p[m])continue;const v=Math.round(rentAt(C,k));if((x.a[m]||0)!=v){x.a[m]=v;ch=true}}})});
 /* meses sin contrato vigente (antes del inicio o después del fin): la fila de ese alquiler queda en 0, salvo lo cobrado o fijado a mano */
 const nms=[...new Set((S.rents||[]).filter(C=>C.name&&C.start&&C.amt).map(C=>C.name))];
 nms.forEach(n=>Object.keys(S.y).forEach(y=>{const x=S.y[y].find(z=>z.n==n);if(!x)return;for(let m=0;m<12;m++){const k=ymK(+y,m);if(k<NOWK||x.p[m]||isMan(x,m)||contractFor(n,k))continue;if(x.a[m]){x.a[m]=0;ch=true}}}));
 return ch}
function loanAutoQ(){if(!LD||!LD.uva)return false;const L=loan();if(!L.uva0||!L.first)return false;if(L.auto===false)return false;const from=L.autoFrom||'2027-01',name=L.costs[0];if(!name)return false;
 const r=L.tna/1200,c=L.uva0*r/(1-Math.pow(1+r,-L.n)),d0=new Date(L.first+'T12:00:00'),last=new Date(d0);last.setMonth(d0.getMonth()+L.n-1);
 const lastK=ymK(last.getFullYear(),last.getMonth()),firstK=L.first.slice(0,7);let ch=false;
 Object.keys(S.y).forEach(y=>{if(+y<+from.slice(0,4))return;const [x,nw]=rowIn(y,name);if(!x)return;if(nw)ch=true;
  for(let m=0;m<12;m++){const k=ymK(+y,m);if(k<from||x.p[m])continue;const v=k<firstK||k>lastK?0:Math.round(c*LD.uva*grow(k));if((x.a[m]||0)!=v){x.a[m]=v;ch=true}}
  x.uva=1});return ch}
/* Saldo inicial: cada año arranca con el cierre proyectado del anterior (salvo que se haya editado a mano) */
function oAuto(){if(bilCfg().on)return false;let ch=false;const ys=Object.keys(S.y).map(Number).sort((a,b)=>a-b),man=S.oman||{};
 for(let i=1;i<ys.length;i++){const y=ys[i];if(!S.y[y-1]||man[y])continue;const v=Math.round(bal(11,y-1).est);if((S.o[y]||0)!=v){S.o[y]=v;ch=true}}
 return ch}
/* Billetera: desde BIL.from, se lleva todo lo que queda disponible al cierre de cada mes (proyectado) */
const BIL_DEF={on:false,name:'',from:''};
const bilCfg=()=>({...BIL_DEF,...(S.bil||{})});
function bilAuto(){const B=bilCfg();if(!B.on||!B.name)return false;let ch=false;const ys=Object.keys(S.y).map(Number).sort((a,b)=>a-b),fy=+B.from.slice(0,4);let carry=null;
 for(const y of ys){if(y<fy){continue}
  if(y>fy&&carry!=null){const o=Math.round(carry);if((S.o[y]||0)!=o){S.o[y]=o;ch=true}}
  let run=S.o[y]||0;const rows=S.y[y];let bx=rows.find(x=>x.n==B.name);
  for(let m=0;m<12;m++){let net=0;for(const x of rows){if(x===bx)continue;const a=x.a[m]||0;net+=x.s=='in'?a:-a}run+=net;
   if(bx&&!(bx.end!=null&&m>=bx.end)){const k=ymK(y,m);if(k>=B.from&&!bx.p[m]){const v=Math.max(0,Math.round(run));if((bx.a[m]||0)!=v){bx.a[m]=v;ch=true}bx.bil=1}run-=bx.a[m]||0}}
  carry=run}
 return ch}
/* Inversión automática: todo lo que sobra de cada mes (ingresos − egresos + lo que venía) va a la fila de Cocos, como estimado.
   Al revés, si un mes no alcanza, lo que falta se rescata de Cocos (fila de ingresos "Rescate Cocos").
   Lo pagado o cobrado, lo puesto a mano y lo armado con "Sumar ingresos" se respeta */
const isResc=x=>x.s=='in'&&!x.falt&&/rescate/i.test(x.n)&&/cocos/i.test(x.n);
const rescRow=()=>{for(const R0 of Object.values(S.y)){const x=R0.find(isResc);if(x)return x.n}return'Rescate Cocos'};
/* Lo que falta sacar después de un rescate ya cobrado: fila aparte, pendiente. Al marcarla se suma al rescate del mes y queda una sola */
const faltRow=()=>rescRow()+' (falta sacar)',noMan=(x,m)=>{if(x.man){delete x.man[m];if(!Object.keys(x.man).length)delete x.man}};
function cocMerge(){let ch=false;Object.keys(S.y||{}).forEach(y=>{const f=S.y[y].find(x=>x.falt);if(!f)return;f.a.forEach((a,m)=>{if(!f.p[m])return;if(a){const z=rowIn(+y,rescRow(),{s:'in',c:'uso'})[0];z.a[m]=(z.p[m]?z.a[m]||0:0)+a;z.p[m]=1;if(z.man&&z.man[m]!=null)z.man[m]=z.a[m]}f.a[m]=0;f.p[m]=0;noMan(f,m);ch=true})});return ch}
/* al terminar el mes, lo que no llegaste a sacar o a devolver deja de estar pendiente y pasa al mes siguiente */
function cocPast(row){let ch=false;Object.keys(S.y).forEach(y=>{const f=S.y[y].find(x=>x.falt),z=S.y[y].find(isResc),x=S.y[y].find(q=>q.n==row);for(let m=0;m<12;m++){const k=ymK(+y,m);if(k<'2027-01'||k>=NOWK)continue;
 if(f&&f.a[m]&&!f.p[m]){f.a[m]=0;noMan(f,m);ch=true}if(x&&z&&z.p[m]&&z.a[m]&&x.a[m]&&!x.p[m]&&!isMan(x,m)){x.a[m]=0;ch=true}}});return ch}
function cocCfg(){if(!S.coc){for(const y of Object.keys(S.y).sort().reverse()){const x=S.y[y].find(z=>/cocos/i.test(z.n)&&z.s!='in'&&catOf(z).t=='a');if(x){S.coc={on:1,row:x.n};break}}}return S.coc||{on:0}}
function cocAuto(){if(bilCfg().on)return false;const had=!!S.coc,C=cocCfg();if(!C.on||!C.row)return!had&&!!S.coc;let ch=!had,carry=null;const man=S.oman||{};ch=cocMerge()||ch;ch=cocPast(C.row)||ch;
 for(const y of Object.keys(S.y).map(Number).sort((a,b)=>a-b)){let run=man[y]||carry==null?S.o[y]||0:carry;
  if(y<+NOWK.slice(0,4)){for(let m=0;m<12;m++){const t=tot(m,y);run+=t.i-t.e}carry=run;continue}
  const [x,nw]=rowIn(y,C.row);if(!x)return ch;if(nw)ch=true;if(!x.coc){x.coc=1;ch=true}
  const rn=rescRow(),fn=faltRow();let fr=S.y[y].find(q=>q.falt);let z=S.y[y].find(q=>q.n==rn);if(z&&!z.resc){z.resc=1;ch=true}
  const fix=(q,m)=>!!q&&((q.p[m]&&q.a[m])||isMan(q,m)||(q.src&&q.src[m])||(q.end!=null&&m>=q.end));
  for(let m=0;m<12;m++){const t=tot(m,y),k=ymK(y,m);if(k<NOWK){run+=t.i-t.e;continue}
   const cv=x.a[m]||0,rv=z?z.a[m]||0:0,cf=fix(x,m)||!!x.p[m],rf=fix(z,m);
   /* lo que queda sin contar lo que calcula esta función */
   const fv=fr?fr.a[m]||0:0,fm=!!fr&&fv&&isMan(fr,m);let q=run+t.i-t.e+(cf?0:cv)-(rf?0:rv)-(fm?0:fv);const need=!rf&&q<=-1000?Math.round(-q):0;
   if(!rf&&need!=rv){if(!z){z=rowIn(y,rn,{s:'in',c:'uso'})[0];z.resc=1}z.a[m]=need;if(need)z.p[m]=0;ch=true}
   if(!rf)q+=need;
   if(!fm){const w=z&&z.p[m]&&z.a[m]&&q<=-1000?Math.round(-q):0;if(w!=fv){if(!fr){fr={s:'in',n:fn,a:Array(12).fill(0),p:Array(12).fill(0),c:z.c||'uso',falt:1};S.y[y].push(fr)}fr.a[m]=w;fr.p[m]=0;ch=true}q+=w}
   if(!cf){const v=Math.max(0,Math.round(q));if(cv!=v){x.a[m]=v;ch=true}q-=v}
   run=q}
  carry=run}
 return ch}
/* RSU: vestings y dividendos netos (35%) en pesos al CCL (cobran en el exterior), desde el mes actual. Entran como ingreso en Gastos → suman al dinero en cuenta, no a la cartera */
const cclE=()=>(Q&&Q.ccl)||(S&&S.inv&&S.inv.cable)||mepE();
const RSU_ROWS={get d(){return{n:'Dividendo RSU '+RTK(),c:'ren'}},get v(){return{n:'Vesting RSU '+RTK(),c:'ext'}}},RSUV=()=>['Vesting RSU '+RTK()+' (1)','Vesting RSU '+RTK()+' (2)'];
const isVest=x=>x.n==RSU_ROWS.v.n||RSUV().includes(x.n);
function rsuAuto(){const I=S.inv;if(!RTK())return false;if(!I||!I.rsu||!I.rsu.g||!I.rsu.g.length)return false;let ch0=false;try{const px=rsuPx();if(px)I.rsu.g.forEach(g=>{if(g.pxv==null&&g.vd<=TODAY&&g.vd>=addDays0(TODAY,-3)){g.pxv=Math.round(px*100)/100;ch0=true}})}catch(e){}let F;try{F=rsuFlows(NOWK+'-01')}catch(e){return false}/* desde el 1° del mes: un vesting de ayer sigue siendo de este mes */
 const m=cclE();if(!m)return false;let ch=false;
 // quitar la fila única anterior (la reemplazan las dos cuotas)
 Object.keys(S.y).forEach(y=>{const i=S.y[y].findIndex(z=>z.n==RSU_ROWS.v.n&&z.rsu&&!z.a.some((v,k)=>v&&z.p[k]&&ymK(+y,k)<NOWK));if(i>=0){S.y[y].splice(i,1);ch=true}});
 const want={};[RSU_ROWS.d.n,...RSUV()].forEach(n=>want[n]={});const dates={};
 F.filter(f=>f.ty=='d').forEach(f=>{const k=f.d.slice(0,7);want[RSU_ROWS.d.n][k]=(want[RSU_ROWS.d.n][k]||0)+f.x*m;(dates[RSU_ROWS.d.n]=dates[RSU_ROWS.d.n]||{})[k]=f.d});
 const vm={};F.filter(f=>f.ty=='v').forEach(f=>{(vm[f.d.slice(0,7)]=vm[f.d.slice(0,7)]||[]).push(f)});
 Object.entries(vm).forEach(([k,L])=>{L.sort((a,b)=>a.d<b.d?-1:1).forEach((f,i)=>{const n=RSUV()[Math.min(i,RSUV().length-1)];want[n][k]=(want[n][k]||0)+f.x*m;(dates[n]=dates[n]||{})[k]=f.d})});
 Object.keys(want).forEach(n=>{const c=n==RSU_ROWS.d.n?RSU_ROWS.d.c:RSU_ROWS.v.c;Object.keys(S.y).forEach(y=>{let x=S.y[y].find(z=>z.n==n);
  const any=Object.keys(want[n]).some(k=>k.startsWith(y+'-'));if(!x&&!any)return;
  if(!x){x={s:'in',n,a:Array(12).fill(0),p:Array(12).fill(0),c};S.y[y].push(x);ch=true}
  x.rsu=1;x.vd=dates[n]||{};
  for(let mm=0;mm<12;mm++){const k=ymK(+y,mm),cur=x.a[mm]||0;
   if(k<NOWK){if(!cur&&!x.p[mm]){x.p[mm]=1;ch=true}continue}
   if(x.p[mm]&&cur)continue;const v=Math.round(want[n][k]||0),pz=v?0:1;
   /* ya vesteó / se pagó el dividendo: queda cobrado (suma al banco) con el CCL de ese día */
   const dd=x.vd&&x.vd[k];x.ap=x.ap||{};if(v&&dd&&dd<=TODAY&&!x.ap[k]){x.a[mm]=v;x.p[mm]=1;x.ap[k]=1;ch=true;continue}if(x.ap[k])continue;
   /* tolerancia 0,5%: el MEP y la acción en vivo varían entre dispositivos; sin esto se pisan entre sí */
   if((!!cur!=!!v||Math.abs(cur-v)>Math.max(1,Math.abs(v)*.005))||(x.p[mm]?1:0)!=pz){x.a[mm]=v;x.p[mm]=pz;ch=true}}})});
 return ch||ch0}
/* SAC (Ley 23.041): 50% de la mejor remuneración mensual de cada semestre. 1ª cuota (ene–jun) en julio, 2ª (jul–dic) en diciembre. */
const SAC_CFG={row:'SAC',get base(){return(S&&S.prf&&S.prf.sal)||'Sueldo'}};
/* datos personales de la UI (nombre, empresa de las RSU, ticker): viven en tus datos, no en el código */
const RTK=()=>(S&&S.inv&&S.inv.rsu&&S.inv.rsu.tk)||'',RCO=()=>(S&&S.inv&&S.inv.rsu&&S.inv.rsu.co)||'tu empresa';
function prfApply(){try{const P=(S&&S.prf)||{};SEC.sm=P.sm||'Casa';TT.h[1]=P.nm?'Hola, '+P.nm:'Hola';TT.r[1]='RSU'+(RTK()?' '+RCO():'')}catch(e){}}
function sacAuto(){let ch=false;Object.keys(S.y).forEach(y=>{const R0=S.y[y],b=R0.find(z=>z.n==SAC_CFG.base);if(!b)return;const [x,nw]=rowIn(y,SAC_CFG.row,{s:'in',c:'sue'});if(!x)return;if(nw)ch=true;x.sac=1;
  const v=sueOn()?{6:sueSac(ymK(+y,6)),11:sueSac(ymK(+y,11))}:{6:Math.round(Math.max(...b.a.slice(0,6).map(q=>q||0))/2),11:Math.round(Math.max(...b.a.slice(6,12).map(q=>q||0))/2)};
  for(let m=0;m<12;m++){const k=ymK(+y,m),cur=x.a[m]||0;if(x.p[m]&&cur)continue;const rc=sacRec(k);if(rc){const w=Math.round(rc.neto);if(cur!=w){x.a[m]=w;ch=true}if(x.p[m]&&!cur){x.p[m]=0;ch=true}continue}const w=v[m]||0;
   if(!w){if(cur&&k<NOWK)continue;if(cur||!x.p[m]){x.a[m]=0;x.p[m]=1;ch=true}continue}
   if(k<NOWK&&x.p[m])continue;if(cur!=w){x.a[m]=w;ch=true}if(x.p[m]&&!cur){x.p[m]=0;ch=true}}});
 return ch}
function bilFix(){return false}
function srcAuto(){let ch=false;Object.keys(S.y).forEach(y=>S.y[y].forEach(x=>{if(!x.src)return;Object.entries(x.src).forEach(([m,s])=>{m=+m;if(x.p[m])return;const v=Math.round(s.r.reduce((a,n)=>{const z=S.y[y].find(q=>q.n==n&&q.s=='in');return a+(z?z.a[m]||0:0)},0)+(s.x||0));if((x.a[m]||0)!=v){x.a[m]=v;ch=true}})}));return ch}
/* cierre de cada mes para el resumen del día 1 (lo lee el servidor de avisos) */
function msumOf(y,m){const rows=S.y&&S.y[y];if(!rows)return null;const B=bilCfg(),by={i:0,u:0,g:0,a:0},dn={i:0,u:0,g:0,a:0},pd={i:0,g:0};
 rows.forEach(x=>{if(x.end!=null&&m>=x.end)return;if(x.bil&&B.on&&ymK(y,m)>=B.from)return;const v=x.a[m]||0,ty=catOf(x).t;if(!(ty in by))return;by[ty]+=v;if(x.p[m])dn[ty]+=v;else if(v&&ty in pd)pd[ty]++});
 const r=n=>Math.round(n);return{i:r(by.i),g:r(by.g),a:r(by.a),aD:r(dn.a),est:r(by.i-by.g),real:r(dn.i-dn.g),pend:pd.i+pd.g,mep:Math.round(mepE()*100)/100}}
function msumAuto(){const nm=NOWM();let ch=false;S.msum=S.msum||{};
 for(const k of [-1,0]){let y=nm.y,m=nm.m+k;if(m<0){m+=12;y--}const v=msumOf(y,m);if(!v)continue;const key=ymK(y,m),old=S.msum[key];
  if(k==-1&&old&&old.fin)continue; // un mes cerrado y ya resumido no se recalcula
  if(k==-1&&+TODAY.slice(8,10)>=3)v.fin=1;
  const sk=o=>o?JSON.stringify(Object.keys(o).filter(k=>k!='mep').sort().map(k=>[k,o[k]])):'';if(sk(old)!=sk(v)){S.msum[key]=v;ch=true}}
 return ch}
/* ---------- valores editados a mano: valen hasta que llega el dato nuevo de su fuente (recibo, resumen, factura, índice…) ---------- */
function autoRow(x){try{return!!(x.ipc||x.tc||x.bl||x.uva||x.alq||x.dom||x.pat||x.bil||x.src||x.coc||x.resc||x.falt||x.fxo||x.rsu||x.sac||x.n==payRow()||x.n==SAC_CFG.row||x.n==aguaRow()||RSUV().includes(x.n)||x.n==RSU_ROWS.d.n)}catch(e){return false}}
const isMan=(x,m)=>!!(x&&x.man&&x.man[m]!=null);
function setMan(x,m,v){if(!autoRow(x)&&!(x.man&&x.man[m]!=null))return;x.man=x.man||{};x.man[m]=v}
function manRestore(){let ch=false;Object.values(S.y).forEach(R=>R.forEach(x=>{if(!x.man)return;for(const k in x.man){const m=+k,v=x.man[k];if(v==null)continue;if((x.a[m]||0)!=v){x.a[m]=v;ch=true}}}));return ch}
/* llegó un dato nuevo para la fila n en el mes k: ese mes vuelve al automático.
   run: también los meses siguientes que tenían ese mismo monto a mano (un monto distinto más adelante es otro cambio previsto: espera su propio dato).
   all: todos los meses desde k. force: aunque ya figure cobrado o pagado. */
function relMan(n,k,o={}){let ch=false,v0=null;const srcs=(y,m)=>S.y[y].forEach(z=>{if(z.src&&z.src[m]&&z.src[m].r.includes(n)&&!z.p[m]&&isMan(z,m)){unMan(z,m);ch=true}});
 for(let q=k;S.y[q.slice(0,4)];q=mAdd(q,1)){const y=q.slice(0,4),m=+q.slice(5,7)-1,x=S.y[y].find(z=>z.n==n),man=isMan(x,m);
  if(q==k){srcs(y,m);if(man&&(o.force||!x.p[m])){v0=x.man[m];unMan(x,m);ch=true}if(!o.all&&(!o.run||v0==null))break;continue}
  if(x&&x.p[m])continue;if(!man){if(o.all)continue;break}if(!o.all&&x.man[m]!=v0)break;unMan(x,m);srcs(y,m);ch=true}
 return ch}
function unMan(x,m){delete x.man[m];if(!Object.keys(x.man).length)delete x.man}
const manAt=(n,k)=>{const x=(S.y[k.slice(0,4)]||[]).find(z=>z.n==n),m=+k.slice(5,7)-1;return isMan(x,m)?x.man[m]:null};
/* fuentes que llegan solas: vesting o dividendo cobrado, UVA del mes en curso y cada IPC nuevo del INDEC. La marca se guarda en los datos para que cada novedad cuente una sola vez entre dispositivos */
function manTick(){let ch=false;const T=S.manT=S.manT||{};
 if(!T.d){T.d=TODAY;ch=true}else if(T.d<TODAY){const d0=T.d,m=+NOWK.slice(5,7)-1;T.d=TODAY;ch=true;
  (S.y[NOWK.slice(0,4)]||[]).forEach(x=>{if(!isMan(x,m)||x.p[m])return;const vd=x.rsu&&x.vd&&x.vd[NOWK];if(x.rsu?vd&&vd>d0&&vd<=TODAY:x.uva&&d0.slice(0,7)<NOWK)relMan(x.n,NOWK)})}
 const li=INFM&&INFM.m?Object.keys(INFM.m).sort().pop():null;
 if(li&&!T.i){T.i=li;ch=true}else if(li&&T.i<li){const i0=T.i;T.i=li;ch=true;
  /* el primer mes puesto a mano queda como base del ajuste; los que lo repiten se recalculan con el índice publicado */
  (S.ipc||[]).forEach(c=>{for(let r=mAdd(i0,1);r<=li;r=mAdd(r,1)){const k=mAdd(r,IPCLAG),v=manAt(c.n,k);if(k>=c.from&&k>=NOWK&&v!=null&&manAt(c.n,mAdd(k,-1))==v)relMan(c.n,k,{run:1})}})}
 return ch}
/* de dónde sale el próximo dato, para decirlo en la fila */
function manSrc(x){return x.n==payRow()?'tu próximo recibo':x.sac||x.n==SAC_CFG.row?'tu próximo recibo':x.tc?'el próximo resumen':x.bl?'la próxima factura':x.rsu?'el cobro real':x.uva?'la UVA de ese mes':x.ipc?'el próximo IPC':x.alq?'un cambio en el contrato':x.dom?'un aumento cargado':x.fxo?'la próxima operación':x.n==aguaRow()?'la próxima lectura':''}
const manTx=x=>{const t=manSrc(x);return t?'A mano · hasta '+t:'Fijado a mano · tocá para volver al automático'};
function loanAuto(){if(!S||!S.y)return false;let ch=false;try{ch=cuoFix()}catch(e){}try{ch=hoySlim()||ch}catch(e){}try{ch=manTick()||ch}catch(e){}try{if(S.bills){const o=JSON.stringify(S.bills.cfg);billS();if(JSON.stringify(S.bills.cfg)!=o)ch=true}}catch(e){}try{ch=billRen()||ch}catch(e){}try{ch=bilFix()||ch}catch(e){}try{ch=rentAuto()||ch}catch(e){}try{ch=loanAutoQ()||ch}catch(e){}try{ch=rsuAuto()||ch}catch(e){}try{ch=sueAuto()||ch}catch(e){}try{ch=sacAuto()||ch}catch(e){}try{ch=patAuto()||ch}catch(e){}try{ch=srcAuto()||ch}catch(e){}try{ch=bilAuto()||ch}catch(e){}try{ch=domAuto()||ch}catch(e){}try{ch=ipcAuto()||ch}catch(e){}try{ch=aguaAuto()||ch}catch(e){}try{ch=payAuto()||ch}catch(e){}try{ch=tcAuto()||ch}catch(e){}try{ch=rcAuto()||ch}catch(e){}try{ch=fxAuto()||ch}catch(e){}try{ch=billAuto()||ch}catch(e){}try{ch=manRestore()||ch}catch(e){}try{ch=cocAuto()||ch}catch(e){}try{ch=msumAuto()||ch}catch(e){}try{ch=oAuto()||ch}catch(e){}if(ch)save();return ch}
function loanMath(L,uva){const r=L.tna/1200,n=L.n,P=L.uva0,c=P*r/(1-Math.pow(1+r,-n));
 let k=0;const d0=new Date(L.first+'T12:00:00');for(let i=0;i<n;i++){const d=new Date(d0);d.setMonth(d0.getMonth()+i);if(d.toISOString().slice(0,10)<=TODAY)k++;else break}
 const g=Math.pow(1+r,k),bal=P*g-c*(g-1)/r,intRest=c*(n-k)-bal;
 return{r,c,k,bal,intRest,cA:c*uva,balA:bal*uva}}
function loanRowQ(L,k){const x=(S.y[k.slice(0,4)]||[]).find(z=>z.n==L.costs[0]),m=+k.slice(5,7)-1;if(!x||!x.a[m])return 0;return x.p[m]||k<(L.autoFrom||'2027-01')||k==L.first.slice(0,7)?x.a[m]:0}
const rowVals=(y,name)=>{const x=(S.y[y]||[]).find(z=>z.n==name);return x?x.a.map(v=>v||0):Array(12).fill(0)};
function vLoan(){const L=loan();if(!L.uva0||!L.first)return emptyS(EIC.doc,'No hay un crédito cargado','Los datos de tu crédito se guardan en tu cuenta, no en el código de la app.');loanFetch(false);if(!loanTimer)loanLoop();if((!DOL||Date.now()-DOL.ts>60e3)&&Date.now()-(window.__dolTry||0)>60e3){window.__dolTry=Date.now();setTimeout(()=>dolFetch().then(()=>{if(tab=='uva'&&!$('#ov').innerHTML)render()}),0)}const uva=LD?LD.uva:L.cap0/L.uva0,M=loanMath(L,uva);
 const mepC=(DOL&&DOL.t&&DOL.t.bolsa&&DOL.t.bolsa.c)||(LD&&LD.mepC)||mepE(),f2=n=>n.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2});
 const val=(y,m,n)=>{const x=(S.y[y]||[]).find(z=>z.n==n);return x&&x.a[m]||0};
 const lastOf=n=>{let past=0,fut=0;Object.keys(S.y).sort().forEach(y=>{for(let m=0;m<12;m++){const v=val(y,m,n);if(!v)continue;if(y+'-'+String(m+1).padStart(2,'0')<=TODAY.slice(0,7))past=v;else if(!fut)fut=v}});return past||fut};
 const lastR=lastOf(L.rent),lastI=L.costs[1]?lastOf(L.costs[1]):0;
 const s0=(L.first>TODAY?L.first:TODAY).slice(0,7),HZ=S.lh||24,P=[],CON=(S.rents||[]).filter(C=>C.name==L.rent);
 const paid=(k,n)=>{const x=(S.y[k.slice(0,4)]||[]).find(z=>z.n==n),m=+k.slice(5,7)-1;return x&&x.p[m]&&x.a[m]?x.a[m]:0};
 for(let i=0;i<HZ;i++){const k=mAdd(s0,i),C=contractFor(L.rent,k),rp=paid(k,L.rent),cp_=paid(k,L.costs[0]),ip=L.costs[1]?paid(k,L.costs[1]):0;
  const r=rp||(C?rentAt(C,k):CON.length?0:(val(+k.slice(0,4),+k.slice(5,7)-1,L.rent)||lastR)),cu=cp_||loanRowQ(L,k)||M.c*uva*grow(k),se=ip||lastI*grow(k);
  P.push({k,lab:mLab(k),full:mFull(k),r,re:!rp,cu,se,c:cu+se,ce:!cp_,C,cm:!cp_&&!!loanRowQ(L,k)})}
 const rent=P.map(p=>p.r),cost=P.map(p=>p.c),rT=rent.reduce((a,b)=>a+b,0),cT=cost.reduce((a,b)=>a+b,0);
 const rentM=P[0].r,ins=P[0].se,q1=P[0].k==L.first.slice(0,7)&&P[0].cm,cuotaN=q1?P[0].cu:M.cA,cuotaHoy=cuotaN+lastI,cov=cuotaHoy?(rentM||lastR)/cuotaHoy*100:0,dif=(rentM||lastR)-cuotaHoy;
 let h=`<div class="hrow2" style="margin-top:0;margin-bottom:12px"><span class="pill ${LD?'up':'nt'}">${LD?'UVA '+f2(LD.uva)+' · '+fds(LD.uvaF):'Cargando UVA…'}</span><button class="btn" data-loanref="1">↻ Actualizar</button><button class="btn" data-loancfg="1">Datos del crédito</button></div>`;
 h+=`<div class="hero"><div class="k">Con la UVA de hoy · ${esc(L.name)}</div><div class="big ${dif<0?'neg':'pos'}">${dif>=0?'+':'−'}${money(Math.abs(dif)).replace('-','')}</div><div class="s">te ${dif>=0?'sobran':'faltan'} por mes · el alquiler cubre <b style="color:var(--fg)">${pc0(cov)}</b></div>
  <div class="stat" style="margin-top:14px"><span>${esc(L.rent)}</span><b>${money(rentM||lastR)}</b></div>
  <div class="stat"><span>${q1?'1ª cuota (proporcional, de Gastos)':'Cuota '+f2(M.c)+' UVA × '+f2(uva)}</span><b>${money(cuotaN)}</b></div>${q1?`<div class="stat"><span>Cuota ${f2(M.c)} UVA × ${f2(uva)} desde la 2ª</span><b>${money(M.cA)}</b></div>`:''}
  <div class="stat"><span>Seguro</span><b>${money(lastI)}</b></div></div>`;
 h+=inflCard(true);
 const dT=rT-cT,minCov=Math.min(...P.map(p=>p.c?p.r/p.c*100:999));
 h+=`<div class="grid g3" style="margin-top:12px">
  <div class="card kpi"><div class="k">Cobertura ${HZ} meses</div><div class="v">${cT?pc0(rT/cT*100):'—'}</div><div class="s">peor mes ${minCov<999?pc0(minCov):'—'}</div></div>
  <div class="card kpi"><div class="k">${dT>=0?'Sobrante':'Faltante'} ${HZ} meses</div><div class="v ${dT<0?'neg':'pos'}">${ms(dT)}</div><div class="s">${P[0].lab} a ${P[HZ-1].lab} · ${money(dT)}</div></div>
  <div class="card kpi"><div class="k">Cuota + seguro ${HZ} meses</div><div class="v">${ms(cT)}</div><div class="s">alquiler ${ms(rT)}</div></div></div>`;
 const opR=P.map(p=>p.re?.45:1),opC=P.map(p=>p.ce?.45:1);
 h+=`<div class="chart" style="margin-top:12px"><h3>Alquiler contra cuota + seguro</h3><div class="cs">${HZ} meses · ARS nominales · inflación ${pcs(infl()*100)} mensual · tenue = proyectado</div>${barChart({cats:P.map((p,i)=>mLab2(p.k,i)),series:[{n:'Alquiler',col:'var(--c3)',vals:rent,opi:opR},{n:'Cuota + seguro',col:'var(--c2)',vals:cost,opi:opC}],fy:short,H:180,minW:HZ>12?30:0,aria:'Alquiler contra cuota y seguro',
  tip:i=>({t:P[i].full,r:[['var(--c3)','Alquiler'+(P[i].re?' (proy.)':''),money(rent[i])],['var(--c2)','Cuota'+(P[i].ce?' (proy.)':''),money(P[i].cu)],['','Seguro',money(P[i].se)],['',rent[i]-cost[i]>=0?'Sobra':'Falta',money(Math.abs(rent[i]-cost[i]))],['','Cobertura',cost[i]?pc0(rent[i]/cost[i]*100):'—']]})})}${legend([['var(--c3)','Alquiler'],['var(--c2)','Cuota + seguro']])}</div>`;
 const cv=P.map(p=>p.c?p.r/p.c*100:0);
 h+=`<div class="chart" style="margin-top:12px"><h3>Cobertura mes a mes</h3><div class="cs">alquiler ÷ (cuota + seguro) · sube con cada ajuste del alquiler y baja con la UVA</div>${lineChart({vals:cv,col:'var(--c3)',H:150,fy:q=>Math.round(q)+'%',xl:[[0,P[0].lab],[Math.floor((HZ-1)/2),P[Math.floor((HZ-1)/2)].lab],[HZ-1,P[HZ-1].lab]],aria:'Cobertura mensual',tips:i=>({t:P[i].full,r:[['var(--c3)','Cobertura',pc0(cv[i])],['','Sobra / falta',money(rent[i]-cost[i])]]})})}
  <p class="note">${CON.length?`El alquiler sale de tus contratos: se ajusta cada ${CON[0].every||3} meses por la inflación estimada.`:'No cargaste el contrato de este alquiler: se usa el último monto de Gastos sin ajustes. Cargalo en <b>Contratos de alquiler</b>.'} La cuota es ${f2(M.c)} UVA (UVA + ${String(L.tna).replace('.',',')}%) y la UVA sube con la misma inflación. El seguro sube con la inflación. Los meses ya marcados como pagados o cobrados usan el monto real.</p></div>`;
 // saldo y cancelación
 const blueC=(DOL&&DOL.t&&DOL.t.blue&&DOL.t.blue.c)||(LD&&LD.blueC)||0,feeEnd=addY(L.f0,L.feeY||0),feeOn=(L.fee||0)>0&&TODAY<feeEnd,feeK=1+(feeOn?L.fee/100:0),payA=M.balA*feeK;
 const tm=DOL&&DOL.t&&DOL.t.bolsa&&DOL.t.bolsa.f?new Date(DOL.t.bolsa.f).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',hour12:false}):'';
 h+=`<div class="sec"><div class="sh"><h2>¿Conviene cancelar?</h2><span class="m">UVA ${f2(uva)} · MEP ${f2(mepC)} · Blue ${blueC?f2(blueC):'—'}${tm?' · '+tm:''}</span></div>
 <div class="grid g3"><div class="card kpi"><div class="k">Saldo en UVA</div><div class="v">${nfu.format(Math.round(M.bal))}</div><div class="s">${M.k} de ${L.n} cuotas pagadas</div></div>
  <div class="card kpi"><div class="k">Para cancelar en pesos</div><div class="v">${ms(payA)}</div><div class="s">${feeOn?'incluye '+String(L.fee).replace('.',',')+'% de comisión':'sin comisión'}</div></div>
  <div class="card kpi"><div class="k">Comisión</div><div class="v">${feeOn?ms(payA-M.balA):'$ 0'}</div><div class="s">${feeOn?'hasta el '+fd(feeEnd):'ya no aplica'}</div></div></div>`;
 const S5=LD&&LD.ser&&LD.ser.length>20?LD.ser:null,R={mep:{n:'MEP',c:mepC,j:2},blue:{n:'Blue',c:blueC,j:3}};
 h+=`<div class="card" style="margin-top:12px"><div class="k" style="font:600 14px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--mut)">Indicador de cancelación · dólares que necesitás</div>`;
 const st={};Object.entries(R).forEach(([key,r])=>{if(!r.c){h+=`<p class="note">Sin cotización ${r.n}.</p>`;return}
  const cur=payA/r.c;let row=`<div style="margin-top:16px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font:700 16px var(--mono)">${r.n} <span class="mutc" style="font-weight:500;font-size:14px">compra ${f2(r.c)}</span></b>`;
  if(S5){const vU=S5.filter(x=>x[r.j]).map(x=>M.bal*x[1]/x[r.j]),so=[...vU].sort((a,b)=>a-b),pctl=so.filter(v=>v<=cur).length/so.length*100,q33=so[Math.floor(so.length*.33)],avg=vU.reduce((a,b)=>a+b,0)/vU.length,fx=payA/q33;
   const lv=pctl<=33?['up','Favorable']:pctl>=67?['dn','Desfavorable']:['nt','Neutro'];st[key]={pctl,fx,lv};
   row+=`<span class="pill ${lv[0]}">${lv[1]}</span></div><div style="font:700 22px var(--mono);margin-top:6px">${usd(cur)}</div>
   <div class="gauge"><i style="left:${Math.min(98,Math.max(2,pctl))}%"></i></div><div class="gl3"><span>Barato<br><b>${usd(so[0])}</b></span><span>Promedio<br><b>${usd(avg)}</b></span><span>Caro<br><b>${usd(so[so.length-1])}</b></span></div>
   <div class="stat" style="margin-top:8px"><span>Más caro que el</span><b>${pc0(pctl)} de los días</b></div><div class="stat"><span>Zona favorable con ${r.n} desde</span><b>${money(fx)}</b></div></div>`}
  else row+=`</div><div style="font:700 22px var(--mono);margin-top:6px">${usd(cur)}</div></div>`;
  h+=row});
 const best=mepC&&blueC?(mepC>=blueC?'MEP':'Blue'):'';
 h+=`<p class="note">Compara cuántos dólares necesitás hoy para cancelar ${feeOn?'(saldo + '+String(L.fee).replace('.',',')+'% de comisión) ':''}contra lo que costaba tu saldo sin comisión cada día de los últimos 5 años. ${feeOn?'Por la comisión, el dólar tiene que estar un '+String(L.fee).replace('.',',')+'% más caro para que convenga lo mismo; desde el '+fd(feeEnd)+' se cancela sin comisión. ':''}${best?'Hoy te conviene vender tus dólares por '+best+' (pagan más pesos). ':''}Favorable = dentro del tercio más barato de esos 5 años.</p></div>`;
 if(S5){const r=R[LRATE]||R.mep,s=S5.filter(x=>x[r.j]),vU=s.map(x=>M.bal*feeK*x[1]/x[r.j]),step=Math.max(1,Math.floor(s.length/120)),idx=s.map((_,i)=>i).filter(i=>i%step==0||i==s.length-1),vv=idx.map(i=>vU[i]);
  if(r.c){vv.push(payA/r.c);idx.push(-1)}
  h+=`<div class="chart" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><h3>Costo de cancelar en dólares</h3><div class="cs">tu saldo actual${feeOn?' + comisión':''} en cada fecha · 5 años</div></div><div class="seg" style="flex:none;width:120px"><button data-lrate="mep" class="${LRATE=='mep'?'on':''}">MEP</button><button data-lrate="blue" class="${LRATE=='blue'?'on':''}">Blue</button></div></div>
  ${lineChart({vals:vv,col:LRATE=='blue'?'var(--c2)':'var(--c1)',H:170,fy:q=>usdS(q).replace('US$ ',''),xl:[[0,fds(s[idx[0]][0])],[vv.length-1,'hoy']],aria:'Costo de cancelar en dólares',tips:i=>{const x=idx[i]<0?[TODAY,uva,r.c]:s[idx[i]];return{t:idx[i]<0?'Hoy':fd(x[0]),r:[[LRATE=='blue'?'var(--c2)':'var(--c1)','Cancelar costaría',usd(vv[i])],['','UVA',f2(x[1])],['',r.n,f2(x[r.j]||x[2])]]}}})}</div>`}
 const intA=M.intRest*uva;
 h+=`<div class="card" style="margin-top:12px"><div class="stat"><span>Intereses que faltan pagar</span><b>${nfu.format(Math.round(M.intRest))} UVA · ${ms(intA)}</b></div><div class="stat"><span>Costo del crédito</span><b>UVA + ${String(L.tna).replace('.',',')}% anual</b></div><div class="stat"><span>Renta de tu renta fija en USD</span><b>${(()=>{try{const F=flows(),i12=F.filter(f=>f.ty=='r'&&f.d<=addY(TODAY,1)).reduce((a,f)=>a+f.x,0),rf=port().by.rf.v;return rf?pc0(i12/rf*100):'—'}catch(e){return'—'}})()} anual</b></div>
  <p class="note">Cancelar ahorra el ${String(L.tna).replace('.',',')}% real anual del crédito. Invertir esos dólares conviene solo si rinden más que eso y si el dólar acompaña la inflación. El indicador compara la deuda en dólares con su historia, no predice el futuro.</p></div></div>`;
 return h}
function loanCfg(){const L=loan(),rows=(S.y[yr]||[]).map(x=>x.n);const opt=(v,ins)=>`<option value=""${!v?' selected':''}>—</option>`+rows.map(n=>`<option${n==v?' selected':''}>${esc(n)}</option>`).join('');
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('bank')}<div><h2>Datos del crédito</h2><div class="m">Según el detalle del préstamo del banco</div></div></div>
 <label for="ln0">Nombre</label><input class="inp" type="text" id="ln0" value="${esc(L.name)}">
 <div class="grid g2" style="gap:10px"><div><label for="ln1">Monto original en UVA</label><input class="inp" type="text" inputmode="decimal" id="ln1" value="${L.uva0}"></div><div><label for="ln2">TNA %</label><input class="inp" type="text" inputmode="decimal" id="ln2" value="${L.tna}"></div>
 <div><label for="ln3">Cantidad de cuotas</label><input class="inp" type="text" inputmode="numeric" id="ln3" value="${L.n}"></div><div><label for="ln8">Comisión cancelación %</label><input class="inp" type="text" inputmode="decimal" id="ln8" value="${L.fee||0}"></div><div><label for="ln9">Comisión hasta el año</label><input class="inp" type="text" inputmode="numeric" id="ln9" value="${L.feeY||0}"></div>
 <div><label for="ln4">Primera cuota</label><input class="inp" type="date" id="ln4" value="${L.first}"></div></div>
 <label class="opck lnau"><input type="checkbox" id="lnA" ${L.auto===false?'':'checked'}><span>Calcular la cuota en Gastos con la UVA en vivo desde</span> <input class="inp" type="month" id="lnF" value="${L.autoFrom||'2027-01'}" style="width:auto;margin:0"></label>
 <label for="ln5">Ingreso que lo paga (de tus gastos)</label><select class="inp" id="ln5">${opt(L.rent)}</select>
 <label for="ln6">Cuota del crédito</label><select class="inp" id="ln6">${opt(L.costs[0])}</select>
 <label for="ln7">Seguro</label><select class="inp" id="ln7">${opt(L.costs[1])}</select>
 <div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-loansave="1">Guardar</button></div></div></div>`}
function loanSave(){const L=loan(),v=id=>$(id).value;L.name=v('#ln0').trim()||L.name;L.uva0=parse(v('#ln1'))||L.uva0;L.tna=parse(v('#ln2'))||L.tna;L.n=Math.round(parse(v('#ln3')))||L.n;L.fee=parse(v('#ln8'));L.auto=$('#lnA').checked;if(/^\d{4}-\d{2}$/.test(v('#lnF')))L.autoFrom=v('#lnF');L.feeY=Math.round(parse(v('#ln9')));if(/^\d{4}-\d{2}-\d{2}$/.test(v('#ln4')))L.first=v('#ln4');L.rent=v('#ln5');L.costs=[v('#ln6'),v('#ln7')].filter(Boolean);if(L.costs[0])relMan(L.costs[0],NOWK,{all:1});closeSheet();loanAuto();save();render()}

function inflCard(hz){const i=infl()*100,an=(Math.pow(1+infl(),12)-1)*100;
 return `<div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><label for="infl" style="font:500 14px var(--mono);color:var(--mut)">Inflación mensual estimada</label><b id="inflv" style="font:700 22px var(--mono)">${pcs(i)}</b></div>
 <input type="range" id="infl" min="0" max="10" step="0.1" value="${i}" style="width:100%;margin:12px 0 4px;accent-color:var(--acc)" aria-describedby="infla"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><span class="mutc" id="infla" style="font:500 14px var(--mono)">≈ ${pcs(an)} anual · escenario para cuota, UVA y alquileres</span>
 ${hz?`<div class="seg" style="flex:none;width:170px">${[12,24,36].map(n=>`<button data-lh="${n}" class="${(S.lh||24)==n?'on':''}">${n} m</button>`).join('')}</div>`:''}</div></div>`}
document.addEventListener('input',e=>{if(e.target&&e.target.id=='infl'){const v=+e.target.value;$('#inflv').textContent=pcs(v);$('#infla').firstChild&&($('#infla').textContent='≈ '+pcs((Math.pow(1+v/100,12)-1)*100)+' anual · escenario para cuota, UVA y alquileres')}});
document.addEventListener('change',e=>{if(e.target&&e.target.id=='infl'&&S){S.infl=+e.target.value;loanAuto();save();const y=scrollY;render();scrollTo(0,y)}});
/* dólar oficial por mes (argentinadatos, venta). Meses futuros: el oficial de hoy */
let OFI=null;try{OFI=JSON.parse(localStorage.getItem('fin-ofi')||'null')}catch(e){}
let ofiRun=false;async function ofiFetch(){if(ofiRun||(OFI&&Date.now()-OFI.ts<12*36e5))return;ofiRun=true;try{const a=await fetch('https://api.argentinadatos.com/v1/cotizaciones/dolares/oficial',{cache:'no-store'}).then(r=>r.json());const m={};a.forEach(x=>{if(x.venta)m[x.fecha.slice(0,7)]=x.venta});OFI={ts:Date.now(),m};try{localStorage.setItem('fin-ofi',JSON.stringify(OFI))}catch(e){}if(sec=='g'&&tab=='alq')render()}catch(e){}ofiRun=false}
const ofiNow=()=>(DOL&&DOL.t&&DOL.t.oficial&&DOL.t.oficial.v)||(Q&&Q.ofi)||0;
const ofiAt=k=>k<NOWK&&OFI&&OFI.m[k]?OFI.m[k]:ofiNow();
function vRent(){const R=S.rents||[];let h='';ofiFetch();
 if(!R.length)return`<div class="card">${emptyS(EIC.doc,'Todavía no cargaste alquileres','Cargá un contrato con su índice y cada cuántos meses ajusta: la app calcula el próximo monto, te avisa antes del ajuste y lo suma a tus ingresos.','<button class="btn pr" data-rented="-1">+ Agregar contrato</button>')}</div>`;
 {const V=R.filter(C=>C.start<=NOWK&&(!C.end||C.end>=NOWK)),mt=V.reduce((a,C)=>a+(rentAt(C,NOWK)||0),0);let nx=null;
  V.forEach(C=>{const ev=C.every||3,base=C.cur&&C.curF&&C.curF<=NOWK?C.curF:C.start,j=mDiff(base,NOWK),k=mAdd(base,ev*(Math.floor(j/ev)+1));if((!C.end||k<=C.end)&&(!nx||k<nx.k))nx={k,C}});
  if(R.length)h+=sumHero({k:'Alquileres · este mes',big:HV('$ '+short(mt)),sub:`${V.length} ${V.length==1?'contrato vigente':'contratos vigentes'} · ${money(mt)}`,st:[['Próximo ajuste',nx?mLab(nx.k):'—'],['Monto estimado',nx?'$ '+short(rentAt(nx.C,nx.k)||0):'—'],['Por año','$ '+short(mt*12)]]})}
 h+=inflCard(false);
 h+=`<div class="sec"><div class="sh"><h2>Contratos de alquiler</h2><span class="m">estiman el ingreso mensual en Gastos</span></div>`;
 if(!R.length)h+=`<div class="card"><p class="note" style="margin-top:0">Cargá el inicio, el fin y el monto inicial de cada contrato. Desde el mes actual, la fila de ese alquiler en Gastos se completa sola con el monto ajustado cada 3 meses por la inflación estimada.</p></div>`;
 R.forEach((C,i)=>{const cur=rentAt(C,NOWK)||0,ev=C.every||3,base=C.cur&&C.curF&&C.curF<=NOWK?C.curF:C.start;let nx=null;
  if(C.start<=NOWK){const j=mDiff(base,NOWK),k=mAdd(base,ev*(Math.floor(j/ev)+1));if(!C.end||k<=C.end)nx=k}else nx=mAdd(C.start,ev);if(nx&&C.end&&nx>C.end)nx=null;
  const left=C.end?Math.max(0,mDiff(C.start>NOWK?C.start:NOWK,C.end)+1):0,ks=[];if(C.end){for(let k=C.start;k<=C.end;k=mAdd(k,1))ks.push(k)}
  const st=C.start>NOWK?['nt','Empieza '+mLab(C.start)]:C.end&&C.end<NOWK?['nt','Terminado']:['up','Vigente'];
  h+=`<div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:16px">${esc(C.name)}</b><span class="pill ${st[0]}">${st[1]}</span></div>
   <div class="mutc" style="font:500 14px var(--mono);margin-top:4px">${mFull(C.start)} → ${C.end?mFull(C.end):'sin fin'} · ajusta cada ${ev} meses</div>
   <div class="stat" style="margin-top:10px"><span>Monto inicial</span><b>${money(C.amt)}</b></div><div class="stat"><span>Hoy (estimado)</span><b>${cur?money(cur):'—'}</b></div><div class="stat"><span>${C.start>NOWK?'Primer ajuste':'Próximo ajuste'}${nx?' · '+mLab(nx):''}</span><b>${nx?money(rentAt(C,nx))+' <span class="pos">+'+pc0((Math.pow(1+infl(),ev)-1)*100)+'</span>':'—'}</b></div>
   ${ks.length>1?barChart({cats:ks.map(mLab2),series:[{n:'Alquiler',col:'var(--c3)',vals:ks.map(k=>rentAt(C,k)),opi:ks.map(k=>k<NOWK?.45:1)}],fy:short,H:140,minW:ks.length>12?30:0,aria:'Alquiler proyectado',tip:j=>({t:mFull(ks[j]),r:[['var(--c3)','Alquiler',money(rentAt(C,ks[j]))],['','En US$ oficial',ofiAt(ks[j])?usd(rentAt(C,ks[j])/ofiAt(ks[j])):'—'],['','vs. inicial','+'+pc0((rentAt(C,ks[j])/C.amt-1)*100)]]})}):''}
   ${ks.length>1&&ofiNow()?(()=>{const u=ks.map(k=>rentAt(C,k)/ofiAt(k)),u0=u[0],uc=u[ks.indexOf(NOWK)]??u[u.length-1];return`<div class="hoyt" style="margin-top:10px"><b style="font-size:14px">En dólares al oficial</b><span class="mutc" style="font:600 14px var(--mono)">hoy ${usd(rentAt(C,NOWK)/ofiNow())}${u0?' · '+(uc>=u0?'+':'−')+pc0(Math.abs(uc/u0-1)*100)+' vs. inicio':''}</span></div>`+barChart({cats:ks.map(mLab2),series:[{n:'US$',col:'var(--c1)',vals:u,opi:ks.map(k=>k<NOWK?.45:1)}],fy:q=>usdS(q).replace('US$ ',''),H:110,minW:ks.length>12?30:0,aria:'Alquiler en dólares al oficial',tip:j=>({t:mFull(ks[j]),r:[['var(--c1)','En US$',usd(u[j])],['','Oficial',ofiAt(ks[j])?'$ '+f2u(ofiAt(ks[j])):'—']]})})})():''}
   ${C.end?`<div class="stat"><span>Quedan ${left} meses · cobro total estimado</span><b>${ms(ks.filter(k=>k>=NOWK).reduce((a,k)=>a+rentAt(C,k),0))}</b></div>`:''}
   <div class="hrow2"><button class="btn" data-rented="${i}">Editar</button></div></div>`});
 h+=`<button class="add" data-rented="-1" style="margin-top:12px">+ Agregar contrato</button>
 <p class="note">Los meses ya cobrados (en verde) en Gastos no se tocan. Si un ajuste real difiere, cargá el monto vigente y desde cuándo en el contrato: la proyección sigue desde ahí.</p></div>`;
 return h}
function rentEdit(i){const C=i>=0?S.rents[i]:{name:'',start:NOWK,end:mAdd(NOWK,23),amt:0,every:3},rows=[...new Set(Object.values(S.y).flat().filter(x=>x.s=='in').map(x=>x.n))];
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('home')}<div><h2>${i>=0?'Editar contrato':'Nuevo contrato'}</h2><div class="m">El monto se ajusta por la inflación estimada</div></div></div>
 <label for="rc0">Ingreso en Gastos</label><input class="inp" type="text" id="rc0" list="rcl" value="${esc(C.name)}" placeholder="Alquiler Depto…"><datalist id="rcl">${rows.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
 <div class="grid g2" style="gap:10px"><div><label for="rc1">Inicio</label><input class="inp" type="month" id="rc1" value="${C.start}"></div><div><label for="rc2">Fin</label><input class="inp" type="month" id="rc2" value="${C.end||''}"></div>
 <div><label for="rc3">Monto inicial</label><input class="inp" type="text" inputmode="decimal" id="rc3" value="${C.amt||''}"></div><div><label for="rc4">Ajusta cada (meses)</label><input class="inp" type="text" inputmode="numeric" id="rc4" value="${C.every||3}"></div>
 <div><label for="rc5">Monto vigente (opcional)</label><input class="inp" type="text" inputmode="decimal" id="rc5" value="${C.cur||''}"></div><div><label for="rc6">Vigente desde</label><input class="inp" type="month" id="rc6" value="${C.curF||''}"></div></div>
 ${i>=0?`<button class="dl2" data-rentdel="${i}">Eliminar</button>`:''}
 <div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-rentsave="${i}">Guardar</button></div></div></div>`}
function rentSave(i){const v=id=>$(id).value.trim(),C={name:v('#rc0'),start:ymIn(v('#rc1')),end:ymIn(v('#rc2')),amt:parse(v('#rc3')),every:Math.max(1,Math.round(parse(v('#rc4')))||3)};
 const cur=parse(v('#rc5')),cf=ymIn(v('#rc6'));if(cur&&cf){C.cur=cur;C.curF=cf}
 /* cada campo con su aviso: antes un solo mensaje para los tres no decía cuál fallaba */
 const bad=(id,msg)=>{const el=$(id);if(el){el.classList.add('inpbad');el.setAttribute('aria-invalid','true');el.addEventListener('input',()=>{el.classList.remove('inpbad');el.removeAttribute('aria-invalid')},{once:true});try{el.focus()}catch(e){}}toast(msg,{type:'warn'})};
 if(!C.name)return bad('#rc0','Falta el nombre del ingreso en Gastos.');
 if(!C.start)return bad('#rc1','No entiendo el inicio: usá mes y año, por ejemplo 03/2026.');
 if(v('#rc2')&&!C.end)return bad('#rc2','No entiendo el fin: usá mes y año, por ejemplo 02/2028.');
 if(!C.amt)return bad('#rc3','Falta el monto inicial.');
 if(C.end&&C.end<C.start)return bad('#rc2','El fin tiene que ser posterior al inicio.');
 S.rents=S.rents||[];if(i>=0)S.rents[i]=C;else S.rents.push(C);relMan(C.name,C.start>NOWK?C.start:NOWK,{all:1});closeSheet();loanAuto();save();render();toast('Contrato guardado · Gastos actualizado')}
function rentDel(i){S.rents.splice(i,1);closeSheet();save();render()}
/* ---------- Autos: cambio de auto (venta del actual + compra del nuevo) ---------- */
const carOps=()=>S.cars||(S.cars=[]);
const fxq=k=>{const x=DOL&&DOL.t&&DOL.t[k=='mep'?'bolsa':'blue'];return x&&x.c&&x.v?{c:x.c,v:x.v}:k=='mep'?{c:mepE(),v:mepE()}:null};
const usdA=n=>HIDE?'US$ •••••':'US$ '+n.toLocaleString('es-AR',{minimumFractionDigits:0,maximumFractionDigits:0});
/* Patentamiento 0km en PBA: arancel DNRPA (2% importado extra Mercosur / 1,5% nacional o Mercosur) + sellos PBA 2,5% + formularios.
   El fijo está calibrado con un alta real de un 0-km importado. Patente PBA 2026: 5 tramos (Ley Impositiva 2026). */
const PAT={arI:2,arN:1.5,sel:2.5,fix:30000};
const PBA26=[[0,0,.01],[14100000,141000,.02],[18700000,233000,.03],[26100000,455000,.04],[53900000,1567000,.045]];
const patBase=o=>o.mkt||o.buyA||0;
function altaPat(o){const b=patBase(o);if(!b)return 0;const ar=o.orig=='nac'?PAT.arN:PAT.arI;return Math.round(b*(ar+PAT.sel)/100+PAT.fix)}
function patAnual(v){if(!v)return 0;let r=PBA26[0];for(const x of PBA26)if(v>x[0])r=x;return Math.round(r[1]+(v-r[0])*r[2])}
const isPatCost=c=>/patent/i.test(c.n||'');
function patAuto(){let ch=false;const L=carOps().filter(o=>o.patG&&(o.val||patBase(o))).sort((a,b)=>a.date<b.date?-1:1);if(!L.length)return false;
 Object.keys(S.y).forEach(y=>{for(let m=2;m<12;m++){const k=ymK(+y,m);if(k<NOWK)continue;let cur=null;for(const o of L)if(mAdd(o.date,1)<=k)cur=o;if(!cur)continue;
  const [x,nw]=rowIn(y,'Patente Auto',{s:'gv',c:'auto'});if(!x)continue;if(nw)ch=true;x.pat=1;if(x.p[m]&&x.a[m])continue;const v=Math.round(patAnual(cur.val||patBase(cur))/10);if((x.a[m]||0)!=v){x.a[m]=v;ch=true}}});
 return ch}
function carCalc(o){const M=fxq('mep'),B=fxq('blue'),fxV=M.v;
 const autoP=o.autoPat!==false,alta=autoP?altaPat(o):0,cu1=o.pat1!==false&&(o.val||patBase(o))?Math.round(patAnual(o.val||patBase(o))/10):0,costs=alta+cu1+(o.costs||[]).filter(c=>!((autoP||cu1)&&isPatCost(c))).reduce((a,c)=>a+(c.cur=='USD'?(+c.amt||0)*fxV:(+c.amt||0)),0),tot=(o.buyA||0)+costs,sc=[];
 const add=(k,l,got,note)=>sc.push({k,l,got,put:tot-got,note});
 if(o.sellA)add('pp','Vendés en pesos',o.sellA,'cobrás '+money(o.sellA));
 if(o.sellU){add('up_mep','Vendés en dólares · los vendés al MEP',o.sellU*M.c,`${usdA(o.sellU)} × ${f2u(M.c)} (MEP compra)`);
  if(B)add('up_blue','Vendés en dólares · los vendés al blue',o.sellU*B.c,`${usdA(o.sellU)} × ${f2u(B.c)} (blue compra)`)}
 const best=sc.reduce((a,b)=>!a||b.put<a.put?b:a,null),pick=sc.find(s=>s.k==o.sc)||best;
 return{costs,alta,cu1,autoP,tot,sc,best,pick,fxV,M,B,impl:o.sellA&&o.sellU?o.sellA/o.sellU:null,empl:o.mkt&&o.buyA?o.mkt-o.buyA:null}}
document.addEventListener('change',e=>{const el=e.target;if(el&&el.dataset&&el.dataset.patg!=null){const o=carOps()[+el.dataset.patg];o.patG=el.checked;if(o.patG)relMan('Patente Auto',mAdd(o.date,1)>NOWK?mAdd(o.date,1):NOWK,{all:1});loanAuto();save();const y=scrollY;render();scrollTo(0,y);toast(o.patG?'Patente Auto se completa sola en Gastos':'Patente Auto vuelve a ser manual');return}
 if(!el||!el.dataset||el.dataset.csim==null)return;const o=carOps()[+el.dataset.csim],v=parse(el.value);if(!o||!(v>0))return;o.sellU=v;o.sc=null;if(o.led)carLedger(o,true);save();const y=scrollY;render();scrollTo(0,y);toast('Oferta en dólares guardada en el cambio')});
function carReco(o,C){const M=C.M,B=C.B,top=B&&B.c>M.c?['blue',B.c]:['MEP',M.c],pct=(a,b)=>(a>=b?'+':'')+pc0((a/b-1)*100);
 if(o.sellA&&o.sellU){const pes=C.sc.find(s=>s.k=='pp'),bu=C.sc.filter(s=>s.k!='pp').sort((a,b)=>a.put-b.put)[0],gain=bu.got-pes.got,win=gain>0;
  return `<div class="creco ${win?'up':'nt'}"><div class="k">Recomendación · cotización en vivo</div><b>${win?`Vendé en dólares y vendelos al ${top[0]}`:'Vendé en pesos'}</b>
   <p>${win?`Ganás <b>${money(gain)}</b> (${usdA(gain/C.fxV)}) contra cobrar en pesos.`:`Cobrar en pesos te deja <b>${money(-gain)}</b> más que vender los dólares hoy.`}</p>
   <div class="cgrid"><div><small>Tu oferta implica</small><b>$ ${f2u(C.impl)}</b><span>por dólar</span></div><div><small>MEP compra</small><b>$ ${f2u(M.c)}</b><span class="${M.c>C.impl?'pos':'neg'}">${pct(M.c,C.impl)}</span></div>${B?`<div><small>Blue compra</small><b>$ ${f2u(B.c)}</b><span class="${B.c>C.impl?'pos':'neg'}">${pct(B.c,C.impl)}</span></div>`:''}</div>
   <label class="csim"><span>Oferta en dólares</span><input class="inp" type="text" inputmode="decimal" data-csim="${carOps().indexOf(o)}" value="${o.sellU}"></label><p class="note" style="margin:8px 0 0">Vender en dólares conviene mientras el dólar se pueda vender arriba de <b>$ ${f2u(C.impl)}</b>. ${win?`Si el comprador te paga en pesos, pedí al menos ${money(bu.got)} para que dé lo mismo.`:`Para que convenga en dólares, la oferta tendría que ser de al menos ${usdA(o.sellA/top[1])}.`}</p></div>`}
 if(o.sellA)return `<div class="creco nt"><div class="k">¿Y si vendés en dólares? · cotización en vivo</div><b>Pedí al menos ${usdA(o.sellA/top[1])}</b>
   <p>Con eso igualás los ${money(o.sellA)} vendiendo los dólares al ${top[0]} ($ ${f2u(top[1])}). Cualquier oferta en dólares por encima te deja más plata.</p>
   <div class="cgrid"><div><small>Equivale al MEP</small><b>${usdA(o.sellA/M.c)}</b><span>$ ${f2u(M.c)}</span></div>${B?`<div><small>Equivale al blue</small><b>${usdA(o.sellA/B.c)}</b><span>$ ${f2u(B.c)}</span></div>`:''}</div>
   <label class="csim"><span>Probá una oferta en dólares</span><input class="inp" type="text" inputmode="decimal" data-csim="${carOps().indexOf(o)}" placeholder="US$ ${nfu.format(Math.ceil(o.sellA/top[1]/100)*100)}"></label></div>`;
 if(o.sellU)return `<div class="creco nt"><div class="k">¿Y si vendés en pesos? · cotización en vivo</div><b>Aceptá pesos solo por encima de ${money(o.sellU*top[1])}</b>
   <p>Es lo que obtenés vendiendo tus ${usdA(o.sellU)} al ${top[0]} ($ ${f2u(top[1])}).</p></div>`;
 return ''}
const putTxt=p=>p>=0?'Ponés '+money(p):'Te quedan '+money(-p);
function vCars(){if(!loanTimer)loanLoop();if((!DOL||Date.now()-DOL.ts>60e3)&&Date.now()-(window.__dolTry||0)>60e3){window.__dolTry=Date.now();setTimeout(()=>dolFetch().then(()=>{if(tab=='auto'&&!$('#ov').innerHTML)render()}),0)}
 const L=carOps(),M=fxq('mep'),B=fxq('blue');
 let h=`<div class="hrow2" style="margin-top:0;margin-bottom:12px"><span class="pill up">● en vivo</span><span class="pill nt">MEP ${f2u(M.c)} / ${f2u(M.v)}</span>${B?`<span class="pill nt">Blue ${f2u(B.c)} / ${f2u(B.v)}</span>`:''}<button class="btn" data-loanref="1">↻ Cotizaciones</button></div>`;
 if(!L.length)return h+`<div class="card"><h3 style="margin:0 0 6px">Cambio de auto</h3><p class="note" style="margin-top:0">Cargá la venta de tu auto actual, la compra del nuevo y todos los gastos (patente, verificación, polarizado…). Vas a ver cuánta plata tenés que poner o cuánto te queda, y si te conviene vender en dólares y comprar en pesos al MEP o al blue.</p>
  <div class="hrow2"><button class="btn" data-car="new" style="background:var(--accb);color:#fff">+ Nuevo cambio</button></div></div>`;
 const ord=L.map((o,i)=>[o,i]).sort((a,b)=>a[0].date<b[0].date?1:-1),nx=L.filter(o=>o.st!='done').sort((a,b)=>a.date<b.date?-1:1)[0];
 if(nx){const C=carCalc(nx);if(C.pick)h+=`<div class="hero"><div class="k">Próximo cambio · ${mFull(nx.date)} · ${esc(nx.n)}</div><div class="big ${C.pick.put>0?'':'pos'}">${C.pick.put>=0?'':'+'}${money(Math.abs(C.pick.put))}</div>
  <div class="s">${C.pick.put>=0?'tenés que poner':'te quedan en mano'} · ≈ ${usdA(Math.abs(C.pick.put)/C.fxV)} al MEP<br>${esc(C.pick.l)}${C.best&&C.pick.k==C.best.k&&C.sc.length>1?' · la mejor opción':''}</div></div>`}
 for(const [o,i] of ord){const C=carCalc(o),done=o.st=='done';
  h+=`<div class="card car" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="min-width:0"><b style="font-size:17px">${esc(o.n||'Cambio de auto')}</b><div class="mutc" style="font:500 14px var(--mono);margin-top:2px">${mFull(o.date)}</div></div><span class="pill ${done?'up':'nt'}">${done?'Hecho':'Planificado'}</span></div>
   <div class="cflow"><div><small>Vendés</small><b>${esc(o.sellD||'Auto actual')}</b><span>${o.sellA?money(o.sellA):''}${o.sellA&&o.sellU?' · ':''}${o.sellU?usdA(o.sellU):''}</span></div><i aria-hidden="true">→</i><div><small>Comprás</small><b>${esc(o.buyD||'Auto nuevo')}</b><span>${o.buyA?money(o.buyA):''}</span></div></div>
   <details class="cdet"><summary><span>Gastos del auto nuevo</span><b>${money(C.costs)}</b></summary>${C.autoP?`<div class="stat"><span>Alta de patente <em class="ctag">automático</em><br><small class="mutc">${o.orig=='nac'?'1,5% nacional/Mercosur':'2% importado'} + 2,5% sellos PBA + formularios · sobre ${money(patBase(o))}</small></span><b>${money(C.alta)}</b></div>`:''}${C.cu1?`<div class="stat"><span>1 cuota de patente <em class="ctag">automático</em><br><small class="mutc">1 de 10 cuotas de la patente PBA estimada</small></span><b>${money(C.cu1)}</b></div>`:''}${(o.costs||[]).map(c=>{const off=(C.autoP||C.cu1)&&isPatCost(c);return `<div class="stat${off?' coff':''}"><span>${esc(c.n)}${off?' <small class="mutc">· reemplazado por el cálculo</small>':''}</span><b>${c.cur=='USD'?usdA(+c.amt)+' · '+money(c.amt*C.fxV):money(+c.amt)}</b></div>`}).join('')}${!C.autoP&&!(o.costs||[]).length?'<p class="note">Sin gastos cargados.</p>':''}</details>
   <div class="stat"><span>Total con gastos</span><b>${money(C.tot)}</b></div>
   ${(o.val||patBase(o))?(()=>{const an=patAnual(o.val||patBase(o));return `<div class="stat"><span>Patente PBA estimada<br><small class="mutc">valuación ${money(o.val||patBase(o))} · ${o.val?'cargada':'precio'} · 10 cuotas mar–dic</small></span><b>${money(Math.round(an/10))}<small class="mutc" style="display:block;text-align:right;font-weight:500">${money(an)} al año</small></b></div>
   <label class="csim" style="margin-top:6px"><span>Usar esta patente en Gastos desde ${mFull(mAdd(o.date,1)).toLowerCase()}</span><input type="checkbox" data-patg="${i}" ${o.patG?'checked':''} style="width:20px;height:20px;accent-color:var(--acc)"></label>`})():''}
   ${C.empl?`<div class="stat"><span>Ahorro por precio empleado (vs. ${money(o.mkt)})</span><b class="${C.empl>=0?'pos':'neg'}">${money(C.empl)}</b></div>`:''}
   ${carReco(o,C)}${C.sc.length?`<div class="csc">${C.sc.slice().sort((a,b)=>a.put-b.put).map(s=>`<button class="cs1${C.pick&&s.k==C.pick.k?' on':''}" data-carsc="${i}:${s.k}"><span><b>${esc(s.l)}</b><small>${esc(s.note)}</small></span><span class="r"><b class="${s.put>0?'':'pos'}">${putTxt(s.put)}</b><small>≈ ${usdA(Math.abs(s.put)/C.fxV)}${C.sc.length<2?'':s.k==C.best.k?' · mejor':' · +'+money(s.put-C.best.put)}</small></span></button>`).join('')}</div>`:'<p class="note">Cargá el precio de venta y de compra para ver el resultado.</p>'}
   <div class="hrow2" style="margin-top:12px"><button class="btn" data-car="ed:${i}">Editar</button><button class="btn" data-car="next:${i}">Repetir en 6 meses</button><button class="btn" data-car="led:${i}">${o.led?'✓ En Gastos · '+MES[o.led.m]+' '+o.led.y:'Llevar a Gastos'}</button></div></div>`}
 h+=`<button class="add" data-car="new" style="margin-top:12px;border-radius:16px">+ Nuevo cambio de auto</button><p class="note">Las opciones en dólares usan el MEP y el blue de compra en vivo. Elegí con la que vas a operar tocándola: es la que se lleva a Gastos, en la categoría Auto (o como ingreso si te queda plata). Los gastos en US$ y los equivalentes en dólares usan el MEP de venta.</p>`;
 return h}
/* gastos habituales del auto nuevo: siempre a mano en la hoja; los que quedan sin monto no se guardan */
const CARX=[['Verificación y grabado',/verific|grabado/i],['Tuercas de seguridad',/tuerca/i],['Polarizado',/polariz/i],['Tratamiento cerámico',/cer[aá]mic/i]];
/* el alta de patente se calcula sola: no se muestra como gasto a cargar */
function carCosts(o){const L=(o.costs||[]).filter(c=>o.autoPat===false||!isPatCost(c));return o.st=='done'?L:L.concat(CARX.filter(([,re])=>!L.some(c=>re.test(c.n||''))).map(([n])=>({n,amt:'',cur:'ARS'})))}
function carEdit(i,base){const o=i>=0?carOps()[i]:base||{n:'',date:NOWK,st:'plan',costs:[]};
 const cr=c=>`<div class="crow"><input class="inp" type="text" value="${esc(c.n||'')}" placeholder="Concepto" aria-label="Concepto"><input class="inp" type="text" inputmode="decimal" value="${c.amt||''}" placeholder="Monto" aria-label="Monto"><select class="inp" aria-label="Moneda"><option${c.cur!='USD'?' selected':''}>ARS</option><option${c.cur=='USD'?' selected':''}>USD</option></select><button type="button" class="crx" data-crx="1" aria-label="Quitar">×</button></div>`;
 const f=(id,l,v,ph,im='decimal')=>`<div><label for="${id}">${l}</label><input class="inp" type="text" inputmode="${im}" id="${id}" value="${v||''}" placeholder="${ph||''}"></div>`;
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('car')}<div><h2>${i>=0?'Editar cambio':'Nuevo cambio de auto'}</h2><div class="m">Cargá las ofertas y compará</div></div></div>
 <div class="grid g2" style="gap:10px"><div><label for="cn">Nombre</label><input class="inp" id="cn" value="${esc(o.n||'')}" placeholder="Auto nuevo 2027"></div><div><label for="cdt">Mes</label><input class="inp" type="month" id="cdt" value="${o.date}"></div></div>
 <label for="cst">Estado</label><select class="inp" id="cst"><option value="plan"${o.st!='done'?' selected':''}>Planificado</option><option value="done"${o.st=='done'?' selected':''}>Hecho</option></select>
 <h3 class="csh">Venta del auto actual</h3><label for="csd">Auto</label><input class="inp" id="csd" value="${esc(o.sellD||'')}" placeholder="Camioneta actual">
 <div class="grid g2" style="gap:10px">${f('csa','Oferta en pesos',o.sellA,'$')}${f('csu','Oferta en dólares',o.sellU,'US$')}</div>
 <h3 class="csh">Compra del auto nuevo</h3><label for="cbd">Auto</label><input class="inp" id="cbd" value="${esc(o.buyD||'')}" placeholder="Modelo · precio">
 <div class="grid g2" style="gap:10px">${f('cba','Precio en pesos',o.buyA,'$')}${f('cmk','Precio de mercado (opcional)',o.mkt,'$')}</div>
 <div class="grid g2" style="gap:10px"><div><label for="cor">Origen</label><select class="inp" id="cor"><option value="imp"${o.orig!='nac'?' selected':''}>Importado</option><option value="nac"${o.orig=='nac'?' selected':''}>Nacional</option></select></div>${f('cval','Valuación fiscal ARBA (opcional)',o.val,'para la patente')}</div>
 <label class="nck" style="margin-top:8px"><input type="checkbox" id="cap" ${o.autoPat!==false?'checked':''}><span><b>Calcular el alta de patente</b><small>arancel DNRPA + 2,5% sellos PBA + formularios, sobre el precio de mercado (o de compra)</small></span></label>
 <label class="nck"><input type="checkbox" id="cp1" ${o.pat1!==false?'checked':''}><span><b>Sumar 1 cuota de patente</b><small>según el mes, al patentar te pueden cobrar una de las 10 cuotas</small></span></label>${o.adj?`<p class="note">Los gastos fijos en pesos se ajustaron por la inflación estimada (${pcs(infl()*100)} mensual) desde el cambio anterior. Revisalos si ya tenés el valor real.</p>`:''}
 <h3 class="csh">Otros gastos del auto nuevo</h3><div id="crows">${carCosts(o).map(cr).join('')}</div><button type="button" class="btn" data-cradd="1" style="margin-top:8px">+ Agregar gasto</button>
 ${i>=0?`<button class="dl2" data-car="del:${i}">Eliminar</button>`:''}
 <div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-car="save:${i}">Guardar</button></div></div></div>`;
 carEdit.row=cr}
function carSave(i){const v=id=>$(id).value.trim(),num=id=>parse(v(id))||0,L=carOps();
 const o={...(i>=0?L[i]:{}),adj:undefined,n:v('#cn')||'Cambio de auto',date:/^\d{4}-\d{2}$/.test(v('#cdt'))?v('#cdt'):NOWK,st:v('#cst'),sellD:v('#csd'),sellA:num('#csa'),sellU:num('#csu'),buyD:v('#cbd'),buyA:num('#cba'),buyU:0,orig:v('#cor'),val:num('#cval'),autoPat:$('#cap').checked,pat1:$('#cp1').checked,mkt:num('#cmk'),
  costs:[...document.querySelectorAll('#crows .crow')].map(r=>{const e=r.querySelectorAll('input,select');return{n:e[0].value.trim(),amt:parse(e[1].value)||0,cur:e[2].value}}).filter(c=>c.amt||c.n&&!CARX.some(x=>x[0]==c.n))};
 if(i>=0)L[i]=o;else L.push(o);if(o.led)carLedger(o,true);closeSheet();save();render();toast('Cambio guardado')}
function carLedger(o,quiet){const C=carCalc(o);if(!C.pick){toast('Falta el precio de venta o de compra.');return}const y=+o.date.slice(0,4),m=+o.date.slice(5,7)-1;ensure(y);
 const nE='Cambio de auto · '+o.n,put=Math.round(C.pick.put);
 if(o.led&&(o.led.y!=y||o.led.n!=nE)){const R0=S.y[o.led.y];if(R0)R0.forEach(x=>{if(x.n==o.led.n&&x.car){x.a[o.led.m]=0}})}
 let x=S.y[y].find(z=>z.n==nE&&z.car);const s=put>=0?'gv':'in',c=put>=0?'auto':'ext';
 if(x&&x.s!=s){x.s=s;x.c=c}if(!x){x={s,n:nE,a:Array(12).fill(0),p:Array(12).fill(0),c,car:1,rep:false};S.y[y].push(x)}
 x.a.fill(0);x.a[m]=Math.abs(put);x.p[m]=o.st=='done'?1:x.p[m];o.led={y,m,n:nE};if(!quiet){save();render();toast('Cargado en Gastos · '+MESL[m]+' '+y)}}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-cradd],[data-crx]');if(!a)return;e.preventDefault();e.stopPropagation();
 if(a.dataset.crx)a.closest('.crow').remove();else{const w=document.createElement('div');w.innerHTML=carEdit.row({n:'',amt:'',cur:'ARS'});$('#crows').appendChild(w.firstChild)}},true);
function carAct(k){const [a,b]=String(k).split(':'),L=carOps(),i=+b;
 const adjC=(cs,from,to)=>{const f=Math.pow(1+infl(),Math.max(0,mDiff(from,to)));return(cs||[]).filter(c=>!isPatCost(c)).map(c=>({...c,amt:c.cur=='USD'?c.amt:Math.round((+c.amt||0)*f/100)*100}))};
 if(a=='new'){if(!L.length)return carEdit(-1,null);const last=L.slice().sort((x,y)=>x.date<y.date?1:-1)[0],nd=mAdd(last.date,6);return carEdit(-1,{n:'',date:nd,st:'plan',orig:last.orig,costs:adjC(last.costs,last.date,nd),adj:1})}
 if(a=='ed')return carEdit(i);if(a=='save')return carSave(i);
 if(a=='del'){if(carAct.arm!==i){carAct.arm=i;toast('Tocá Eliminar de nuevo para confirmar');return}carAct.arm=null;const o=L[i];if(o.led){const R0=S.y[o.led.y];if(R0){const j=R0.findIndex(x=>x.n==o.led.n&&x.car);if(j>=0)R0.splice(j,1)}}L.splice(i,1);closeSheet();save();return render()}
 if(a=='next'){const o=L[i],nd=mAdd(o.date,6);return carEdit(-1,{n:'',date:nd,st:'plan',orig:o.orig,sellD:o.buyD,sellA:o.buyA,buyD:o.buyD,buyA:o.buyA,mkt:o.mkt,costs:adjC(o.costs,o.date,nd),adj:1})}
 if(a=='led')return carLedger(L[i])}
/* al final de Año: lo que no está en la lista de rubros */
function yearMore(){const st=yearStats(yr),tc=st.cons||1,sue=st.byCat.sue||0,def=st.m.map((M,i)=>({i,d:M.incG-M.cons})).filter(z=>z.d<0).sort((a,b)=>a.d-b.d),top=st.byRow.filter(r=>r.c.t=='g').sort((a,b)=>b.s-a.s).slice(0,10);
 return` ${top.length?`<details class="chart ytop" style="margin-top:12px"><summary><h3>Los conceptos que más pesan</h3><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div class="hb2">${top.map(r=>`<div class="hb2r"><div class="hb2t"><span>${esc(r.x.n)}</span><b>${pc0(r.s/tc*100)} · ${ms(r.s)}</b></div><div class="tr"><i style="width:${Math.max(1,r.s/top[0].s*100)}%;background:${catColor(r.c)}"></i></div></div>`).join('')}</div></details>`:''}
 <div style="text-align:center;margin-top:14px"><button class="btn" data-cats="1">Editar categorías</button></div>`}
function gCol(){try{return JSON.parse(localStorage.getItem('fin-gcol')||'[]')}catch(e){return[]}}
function gColSet(a){try{localStorage.setItem('fin-gcol',JSON.stringify(a))}catch(e){}const y=scrollY;render();scrollTo(0,y)}
function secFor(c,rs){const n={};rs.forEach(([x])=>n[x.s]=(n[x.s]||0)+1);const top=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];if(top)return top[0];const k=Object.keys(CAT_SEC).find(k=>CAT_SEC[k]==c.id);return k||(c.t=='i'||c.t=='u'?'in':'gv')}
function mchDraw(){let dn=0,nn=0,full=0;const pc=MES.map((_,i)=>{const T=tot(i);dn+=T.n-T.pend;nn+=T.n;const v=T.n?(T.n-T.pend)/T.n:0;if(T.n&&!T.pend)full++;return v});
 $('#mch').innerHTML=`<span class="mchy"><button data-yr="-1" aria-label="Año anterior"${S.y[yr-1]?'':' disabled'}>‹</button><b>${yr}</b><button data-yr="1" aria-label="Año siguiente">›</button></span>`+MES.map((x,i)=>{const v=pc[i],c=v>=1;return `<button class="chip${i==mo?' on':''}${i==now.getMonth()&&yr==now.getFullYear()?' cur':''}${c?' done':''}" style="--p:${Math.round(v*100)}%" data-mo="${i}" aria-label="${MESL[i]}: ${Math.round(v*100)}% completo">${c?'<svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>':''}${x}</button>`}).join('');
 const yp=nn?dn/nn*100:0,yb=$('#ypr');if(yb)yb.innerHTML=`<div class="yprl"><span>${yr} · <b>${Math.round(yp)}%</b> completado</span><span>${full} de 12 meses cerrados</span></div><div class="yprb" role="progressbar" aria-valuenow="${Math.round(yp)}" aria-valuemin="0" aria-valuemax="100" aria-label="Año completado"><i style="width:${yp}%"></i></div>`}
let MFIL=(()=>{try{return localStorage.getItem('fin-mfil')||'pend'}catch(e){return'pend'}})(),MQ=null;
/* las listas arrancan siempre contraídas: lo abierto vale solo mientras seguís en esa pantalla y ese mes */
let GOPS=[],LCTX='';
function gOpn(){return GOPS}
let TCOK=0;function lstCtx(){const c=[sec,tab,MVIEW,yr,mo].join('|');if(c!=LCTX){LCTX=c;FACV='fac';SUEY=null;SUEV='net';SUET='cob';AUMV='est';GOPS=[];AOPEN=[];if(!TCOK)TCO=null;TCOK=0}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lst]');if(!b||!S)return;e.stopPropagation();const k=b.dataset.lst;haptic();GOPS=GOPS.includes(k)?GOPS.filter(z=>z!=k):[...GOPS,k];const y=scrollY;render();scrollTo(0,y)});
const gOk=id=>id+'@'+ymK(yr,mo);
function gOpnSet(a){GOPS=a}
function rowLogo(x,cc){const k=ymK(yr,mo);try{if(x.tc){const C=tcCfg().cards.find(c=>c.row==x.n);if(C){const B=tcBrand(C);return`<span class="rlg rlc">${ccArt(B,'cc-xs')}</span>`}}
 if(x.bl){const b=billS().list.find(z=>z.id==(x.bl[k]||Object.values(x.bl).pop()));const pv=b&&BILLP[b.prov];if(pv)return`<span class="rlg" style="--b:${pv.lg.bg}">${pv.lg.t}</span>`}}catch(e){}
 const ic=x.dom?'<path d="M12 12a4 4 0 100-8 4 4 0 000 8zM5 20a7 7 0 0114 0"/>':x.rsu?'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>':isLoanRow(x)?'<path d="M4 11l8-6 8 6v9H4z"/><path d="M10 20v-5h4v5"/>':x.alq?'<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2"/>':x.fxo?'<path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.8 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.5 0-2.6-.6-3.1-1.6M12 6.5V8M12 16.9v1.6"/>':x.pat?'<path d="M5 17H3v-4.5L5.5 7H15l3.5 5 2.5 1v4h-2M9 17h6M3.5 12h15M10.5 7v5"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>':null;
 if(ic)return`<span class="rlg ri"><svg viewBox="0 0 24 24">${ic}</svg></span>`;
 return`<span class="rlg rn" style="--b:${cc}">${esc((x.n.match(/[A-Za-zÁÉÍÓÚÑáéíóúñ]/)||['·'])[0].toUpperCase())}</span>`}
/* ¿el monto de esta fila en el mes salió de un documento subido (factura, resumen de tarjeta o recibo)? Lo puesto a mano no cuenta, ni un pagado con otro monto. Un resumen o factura en $ 0 también confirma el mes */
function rowDoc(x,m){try{const a=Math.round(x.a[m]||0),k=ymK(yr,m),eq=v=>v!=null&&Math.abs(Math.round(v)-a)<=1;if(isMan(x,m)||(x.src&&x.src[m]))return'';
 if(x.bl&&x.bl[k]){const b=billS().list.find(z=>z.id==x.bl[k]);return b&&eq(billPay(b).a)?'factura':''}
 if(x.tc){const C=S.tc.cards.find(c=>c.id==x.tc),R=C&&((S.tc.res&&S.tc.res[C.id])||[]).find(r=>r.vto&&r.vto.slice(0,7)==k);return R&&R.ars!=null&&(tcUsdIn(C)&&R.usd?!!a:eq(R.ars-(tcUsdIn(C)?0:R.perc||0)))?'resumen':''}
 const L=x.n==SAC_CFG.row?S.sacs:x.n==payRow()?S.pays:null;return(L||[]).some(q=>q.fp&&q.fp.slice(0,7)==k&&eq(q.neto))?'recibo':''}catch(e){return''}}
const DOCI=t=>`<svg class="rdi" viewBox="0 0 24 24" role="img" aria-label="Monto confirmado por ${t}"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M9 14.2l2.2 2.2 4-4.4"/></svg>`;
function rowChg(x,isIn){if(x.coc||x.resc)return'';const a=x.a[mo]||0;let p=null;if(mo>0)p=x.a[mo-1];else{const py=S.y[yr-1]&&S.y[yr-1].find(z=>z.n==x.n);p=py?py.a[11]:null}
 if(!a||!p)return'';const c=(a/p-1)*100;if(Math.abs(c)<5)return'';const bad=isIn?c<0:c>0;return`<span class="${bad?'neg':'pos'}" style="text-transform:none">${c>0?'▲':'▼'} ${Math.abs(Math.round(c))}%</span> · `}
function inlineEd(i){const b=document.querySelector(`[data-ied="${i}"]`);if(!b)return;const x=R()[i],v=x.a[mo]||0;const inp=document.createElement('input');inp.className='inp amin';inp.inputMode='decimal';inp.value=v?String(Math.round(v*100)/100).replace('.',','):'';b.replaceWith(inp);inp.focus();inp.select();
 let done=false;const fin=ok=>{if(done)return;done=true;if(ok){const n=retNum(inp.value);if(n!=null&&n!==v){UNDO={s:JSON.stringify(S),at:Date.now()};x.a[mo]=n;setMan(x,mo,n);loanAuto();save();render();toast(isMan(x,mo)?manTx(x):'Monto actualizado');return}}render()};
 inp.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();fin(true)}else if(e.key=='Escape')fin(false)});inp.addEventListener('blur',()=>fin(true))}
function mfabSheet(){yrBack();sh=null;const L=cats();mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('plus')}<div><h2>${SHT?'Agregar en '+MESL[SHT.m]+' '+SHT.y:'Agregar en '+MESL[mo]}</h2><div class="m">Elegí la categoría</div></div></div>${[['in','Ingresos','Plata que entra',c=>c.t=='i'||c.t=='u'],['eg','Egresos','Gastos e inversiones',c=>c.t=='g'||c.t=='a']].map(([k,t,sub,f])=>`<section class="mfs ${k}"><h3>${t}<small>${sub}</small></h3><div class="mfg">${L.filter(f).map(c=>`<button data-add="${secFor(c,R().map((x,i)=>[x,i]).filter(([x])=>catOf(x).id==c.id))}" data-addc="${esc(c.id)}"><span class="mfi">${catIco(c)}</span><span>${esc(c.n)}</span></button>`).join('')}</div><button class="mfn" data-add="${k=='in'?'in':'gv'}" data-addc="__new">+ Nueva categoría</button></section>`).join('')}<div class="btns"><button data-close="1">Cancelar</button></div></div></div>`}
/* deslizar una fila a la derecha la marca pagada */
(()=>{let r=null,x0=0,y0=0,dx=0,lock=null;document.addEventListener('touchstart',e=>{const row=e.target.closest&&e.target.closest('#app .row[data-sw]');if(!row||e.target.closest('input'))return;r=row;x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;lock=null;r.style.transition='none'},{passive:true});
 document.addEventListener('touchmove',e=>{if(!r)return;const X=e.touches[0].clientX-x0,Y=e.touches[0].clientY-y0;if(lock==null&&(Math.abs(X)>8||Math.abs(Y)>8))lock=Math.abs(X)>Math.abs(Y)*1.3&&X>0?'x':'y';if(lock!='x'){return}dx=Math.max(0,Math.min(120,X));r.style.transform=`translateX(${dx}px)`;r.classList.toggle('swk',dx>70)},{passive:true});
 document.addEventListener('touchend',()=>{if(!r)return;const row=r;r=null;row.style.transition='transform .2s';row.style.transform='';row.classList.remove('swk');if(lock=='x'&&dx>70){const b=row.querySelector('[data-chk]');if(b)b.click()}},{passive:true})})();
/* ---------- Gastos → Gestión: tarjetas, facturas, personal, crédito, alquiler y autos ---------- */
/* ---------- 2. En qué gastás con las tarjetas: rubros por comercio ---------- */
const TCAT=[['super','Súper y almacén','#2e7d5b',/CARREFOUR|COTO|JUMBO|DISCO\b|\bDIA\b|VEA\b|CHANGOMAS|HIPERMERCADO|FOODBOX|SUPERMERCADO|LUCHADOR|ALMACEN|VERDULER|CARNICER|FIAMBRER|DIETETICA|MAXICONSUMO|NINI/i],
 ['auto','Nafta, peajes y auto','#e87722',/SHELL|YPF|AXION|PUMA|AUSOL|AUTOPISTA|TELEPASE|PEAJE|ASPEN|MOTORS|LION PLACE|ESTACIONAM|LAVADERO|GOMERIA|CAMINOS/i],
 ['resto','Restaurantes y café','#d4537e',/PARMEGIANO|STARBUCKS|SBUX|MCDONALD|BURGER|KANSAS|PIZZA|BODEGON|RESTAURANT|DELIOFFICE|ACAI|KALUA|TURIN|ICARO|CAFE|BAR\b|HELADER|GRIDO|FREDDO|RAPPI|PEDIDOSYA|GUITARRITA|LASLIEBRES|FUEGOSAGRADO|FUEGO SAGRADO|ZANOTEPA|SUSHI|PARRILLA|LOUNGE|CREPS|SLAINTE|CATERING|ICELAND|CERVECER|BRUNCH|PANADER|CONFITER/i],
 ['ropa','Ropa y calzado','#7f77dd',/CHEEKY|GRIMOLDI|ADIDAS|NIKE|BENSIMON|CALVIN|KEVINGSTON|SKECHERS|CROCS|DX SHOP|ONDA ?SHOP|\bVER\b|TEXTIL|ZARA|LACOSTE|MIMO|RAPSODIA|PUMA STORE|DEXTER|OPEN SPORTS|TASCANI|CUESTABLANCA/i],
 ['chicos','Chicos, juguetes y librería','#1d9e75',/KINDERLAND|PANALERA|COTILLON|JUGUET|LIBRERI|SOMOS GEEK|DIDACTIC|NORTHFIELD|JARDIN|CUMPLE/i],
 ['salud','Salud y belleza','#378add',/FARMACIA|FARMACITY|DERM|COLORISTA|PELUQ|2DIVAS|ATOMIK|ODONTO|OPTICA|LABORATORIO|CLINICA|SPA\b|ESTETICA/i],
 ['hogar','Hogar y compras online','#ba7517',/EASY|FRAVEGA|PINTURER|FERRE|PUNTOCLEAN|BIDCOM|MERCADOLIBRE|MERPAGO\*MELI|SODIMAC|GARBARINO|MUSIMUNDO|AMAZON|TEMU|SHEIN|ROPA BLANCA|BAZAR|VIVERO/i],
 ['serv','Seguros, servicios y suscripciones','#5f5e5a',/SEG|MERCANT|STARLINK|APPLE|NETFLIX|SPOTIFY|DISNEY|HBO|GOOGLE|MICROSOFT|YOUTUBE|MUNICIPALIDAD|FEDERACION PAT|UNICEF|PERSONAL\b|CLARO|MOVISTAR|FLOW|DIRECTV|PAMI|OSDE|SWISS|ANTHROPIC|OPENAI|CHATGPT|AFIP|ARCA\b|\bVEP\b|ARBA|AGIP/i]];
const TCATX={id:'otros',n:'Otros',c:'#888780'};
const tcKey=t=>String(t||'').toUpperCase().replace(/^MERPAGO\*|^MP \*|^DLO\*|^PAYU\*/,'').replace(/[^A-Z0-9 ]/g,' ').replace(/\s+/g,' ').trim().split(' ').slice(0,2).join(' ');
function tcCatOf(it){const k=tcKey(it.t),o=S.tcat&&S.tcat[k];if(o)return TCAT.find(c=>c[0]==o)?{id:o,n:TCAT.find(c=>c[0]==o)[1],c:TCAT.find(c=>c[0]==o)[2]}:TCATX;const m=TCAT.find(c=>c[3].test(it.t));return m?{id:m[0],n:m[1],c:m[2]}:TCATX}
/* Detalle de consumos: se guarda para siempre. Los 2 últimos resúmenes de cada tarjeta lo llevan adentro; el de los anteriores
   va a un registro propio en Supabase (docs id "tcd:tarjeta:vencimiento") para que el archivo principal no crezca.
   Se saca del principal SOLO después de releer el registro y ver que está completo; si algo falla queda donde estaba y se reintenta. */
const TCD={},tcdId=(c,v)=>'tcd:'+c+':'+v;let tcArchBusy=false;
async function tcArch(){if(tcArchBusy||!SB||!SESSION||SESSION.offline||!S||!S.tc||!S.tc.res)return;tcArchBusy=true;let ch=false;
 try{const J=[];Object.keys(S.tc.res).forEach(c=>{const L=S.tc.res[c]||[];L.forEach((x,i)=>{if(i<L.length-2&&x.vto&&(x.items||[]).length)J.push([c,x.vto,cp(x.items)])})});
  for(const [c,v,items] of J){const id=tcdId(c,v),w=await SB.from('docs').upsert({user_id:SESSION.user.id,id,data:{vto:v,items},updated_at:new Date().toISOString()},{onConflict:'user_id,id'});if(w.error)throw w.error;
   const d=await getDoc(id);if(!d||!sEq(d.items,items))throw new Error('detalle incompleto');
   const x=((S.tc.res||{})[c]||[]).find(z=>z.vto==v);if(!x||!sEq(x.items,items))continue;
   let rec=new Set();try{rec=new Set(subsDetect(true).map(g=>g.mk))}catch(e){}
   TCD[id]=items;x.sub=items.filter(it=>!it.c&&(it.fijo||rec.has(subKey(it.t))));x.items=[];x.ar=1;ch=true}
 }catch(e){logErr&&logErr('tcArch: '+(e.message||e))}
 tcArchBusy=false;if(ch){save();if(sec=='g'&&tab=='tc'&&!$('#ov .sheet')){const y=scrollY;render();scrollTo(0,y)}}}
/* consumos de un resumen, estén donde estén. Si hay que traerlos, los pide y vuelve a dibujar */
function tcItems(C,R){if(!R)return[];if((R.items||[]).length||!R.ar)return R.items||[];const id=tcdId(C.id,R.vto),v=TCD[id];if(Array.isArray(v))return v;
 if(!v&&SB&&SESSION&&!SESSION.offline){TCD[id]='wait';getDoc(id).then(d=>{TCD[id]=(d&&d.items)||'err'}).catch(()=>{TCD[id]='err';setTimeout(()=>{if(TCD[id]=='err')delete TCD[id]},15000)}).then(()=>{if(sec=='g'&&tab=='tc'&&!$('#ov .sheet')){const y=scrollY;render();scrollTo(0,y)}})}
 return[]}
const tcWait=(C,R)=>!!(R&&R.ar&&!(R.items||[]).length&&!Array.isArray(TCD[tcdId(C.id,R.vto)]));
const tcWaitM=k=>{try{return tcCfg().cards.some(C=>tcWait(C,((S.tc.res&&S.tc.res[C.id])||[]).find(r=>r.vto&&r.vto.slice(0,7)==k)))}catch(e){return false}};
async function tcdAll(){const o={};if(!SB||!SESSION||SESSION.offline)return o;for(let a=0;;a+=100){const {data,error}=await SB.from('docs').select('id,data').like('id','tcd:%').order('id').range(a,a+99);if(error)throw error;(data||[]).forEach(z=>{o[z.id]=z.data});if(!data||data.length<100)return o}}
function tcSpend(k){const out=[];try{tcCfg().cards.forEach(C=>{const L=(S.tc.res&&S.tc.res[C.id])||[],R=L.find(r=>r.vto&&r.vto.slice(0,7)==k);const IT=tcItems(C,R);if(!IT.length)return;const m=R.mep||mepE();
 IT.forEach(it=>{const a=(it.ars||0)+(it.usd||0)*m;if(!a)return;out.push({t:it.t,a,card:C.n,c:tcCatOf(it),cu:it.c})})})}catch(e){}return out}
/* ---------- En qué gastaste: rubros y comercios, juntando el mismo lugar aunque cada tarjeta lo escriba distinto ---------- */
const COMB=[['SHELL','Shell',/\bSHELL/],['CARREFOUR','Carrefour',/CARREFOUR/],['COTO','Coto',/\bCOTO\b/],['JUMBO','Jumbo',/\bJUMBO/],['STARBUCKS','Starbucks',/STARBUCKS|SBUX/],['LUCHADOR','El Luchador',/\bEL ?LUCHADOR/],['REX','Pinturerías Rex',/PINTURERIAS? ?REX/],['MCDONALDS','McDonald’s',/MC ?DONALD/],['YPF','YPF',/\bYPF/],['PEDIDOSYA','PedidosYa',/PEDIDOS ?YA/],['RAPPI','Rappi',/\bRAPPI/],['UBER','Uber',/\bUBER/],['CABIFY','Cabify',/CABIFY/],['MELI','Mercado Libre',/MERCADO ?LIBRE/],['STARLINK','Starlink',/STARLINK/],['NETFLIX','Netflix',/NETFLIX/],['CHEEKY','Cheeky',/\bCHEEKY/],['SKECHERS','Skechers',/SKECHERS/],['FARMACITY','Farmacity',/FARMACITY/],['AXION','Axion',/\bAXION/]];
const comRaw=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/^(MERPAGO|MP|DLO|PAYU|RSI|PAYPAL)\s*\*\s*/,'').replace(/\*.*$/,'').replace(/WWW\.|\.COM(\.AR)?\b(\/\w+)?/g,'').trim();
const comSq=t=>comRaw(t).replace(/[^A-Z0-9]/g,'').replace(/\d{4,}$/,'')||comRaw(t);
/* todos los consumos con la clave de su comercio. Dos nombres son el mismo lugar si uno empieza igual que el otro ("Havanna" y "Havannamadero") */
function comAll(){const L=[];try{tcCfg().cards.forEach(C=>((S.tc.res&&S.tc.res[C.id])||[]).forEach(R=>{if(!R.vto)return;const v=TCD[tcdId(C.id,R.vto)],m=R.mep||mepE();((R.items||[]).length?R.items:Array.isArray(v)?v:[]).forEach(it=>{const a=(it.ars||0)+(it.usd||0)*m;if(a)L.push({t:it.t,a,usd:it.usd&&!it.ars?it.usd:0,cu:it.c,d:it.d||null,vto:R.vto,k:R.vto.slice(0,7),card:C.n})})}))}catch(e){}
 const GEN=/^(RESTAURANT|FARMACIA|SUPERMERCADO|LIBRERIA|LIBRERIAS|AUTOPISTAS?|HELADERIA|PANADERIA|MUNICIPALIDAD|PARRILLA|CAFETERIA|ESTACION)$/,KN={};
 L.forEach(x=>{const w=comRaw(x.t),b=COMB.find(z=>z[2].test(w));x.q=b?'='+b[0]:comSq(x.t);if(b)KN[x.q]=b[1]});
 const mp={};let root=null;[...new Set(L.map(x=>x.q))].filter(q=>q[0]!='=').sort().forEach(q=>{if(root&&root.length>=6&&q.startsWith(root)&&!GEN.test(root))mp[q]=root;else root=q});
 L.forEach(x=>{x.q=mp[x.q]||x.q;x.n=KN[x.q]||''});return L}
function comGroup(L){const G={};L.forEach(x=>{const g=G[x.q]=G[x.q]||{q:x.q,n:x.n,L:[],a:0,buy:0,cards:new Set()};g.L.push(x);g.a+=x.a;if(x.a>0&&!(x.cu&&x.cu[0]>1))g.buy++;g.cards.add(x.card)});
 return Object.values(G).map(g=>{if(!g.n){const w=g.L.map(x=>comRaw(x.t).replace(/\(.*$/,'').replace(/[\s-]+(\d{3,}|SA|SRL|SAS)?$/,'').trim()||x.t).sort((a,b)=>(b.includes(' ')-a.includes(' '))||a.length-b.length)[0];g.n=w.toLowerCase().replace(/(^|[\s.-])\S/g,c=>c.toUpperCase())}g.c=tcCatOf(g.L.reduce((a,x)=>x.a>a.a?x:a));return g}).sort((a,b)=>b.a-a.a)}
let COMV='mes',COMT=0;
function comLoad(cb){if(!tcxMiss()||Date.now()-COMT<15e3)return;COMT=Date.now();tcxLoad(cb)}
function vCom2(){comLoad(()=>{if(sec=='g'&&tab=='con'&&!$('#ov .sheet')){const y=scrollY;render();scrollTo(0,y)}});
 const k=ymK(yr,mo),A=comAll(),all=COMV=='all',L=A.filter(x=>all?x.k.slice(0,4)==yr:x.k==k),ks=new Set(L.map(x=>x.k)).size;
 let h=(all?yBar(A.map(x=>+x.k.slice(0,4))):mBar())+`<div class="seg cmsg"><button class="${all?'':'on'}" data-comv="mes">Mensual</button><button class="${all?'on':''}" data-comv="all">Anual</button></div>`;
 if(!L.length)return h+`<div class="card">${emptyS(EIC.card,tcWaitM(k)?'Buscando el detalle…':all?'Sin consumos de '+yr:'Sin consumos de '+MESL[mo].toLowerCase(),all?'Aparecen cuando subís los resúmenes que vencen ese año.':'Subí los resúmenes que vencen ese mes para ver en qué gastaste.')}</div>`;
 const t=L.reduce((a,x)=>a+x.a,0),R={};L.forEach(x=>{const c=tcCatOf(x),g=R[c.id]=R[c.id]||{c,a:0};g.a+=x.a});const rs=Object.values(R).filter(g=>g.a>0).sort((a,b)=>b.a-a.a),mx=(rs[0]||{a:1}).a,G=comGroup(L);
 h+=sumHero({k:all?'Gastado en '+yr:'Gastado en '+MESL[mo].toLowerCase(),big:HIDE?'•••':money(t),sub:all?`${ks>1?`${HV(money(t/ks))} por mes, en ${ks} meses`:'en 1 mes'} · ${G.length} comercios`:`${G.length} comercios · resúmenes que vencen este mes`});
 h+=`<div class="sec"><div class="sh"><h2>Comercios</h2><span class="m">${G.length}</span></div><input class="inp cmq" id="cmq" type="search" placeholder="Buscar un comercio" autocomplete="off" aria-label="Buscar un comercio"><div class="card fxl" id="cml">${G.map((g,i)=>`<button class="fxr"${i>7&&G.length>10?' hidden data-mor="1"':''} data-com="${esc(g.q)}" data-s="${esc(srN(g.n+' '+[...new Set(g.L.map(x=>x.t))].join(' ')))}"><i class="sba" style="background:color-mix(in srgb,${g.c.c} 16%,transparent);color:${g.c.c}">${esc(g.n[0]||'?')}</i><span><b>${esc(g.n)}</b><small>${[g.L.length+(g.L.length==1?' cargo':' cargos'),g.cards.size>1?g.cards.size+' tarjetas':esc([...g.cards][0])].join(' · ')}</small></span><em>${money(g.a)}</em></button>`).join('')}</div>${G.length>10?`<button class="btn sbadd" id="cmm" data-commor="1">Ver los ${G.length} comercios</button>`:''}</div>`;
 h+=`<div class="sec"><div class="sh"><h2>Por rubro</h2></div><div class="card cmr">${rs.map(g=>`<div class="tsr"><span class="tsn"><i style="background:${g.c.c}"></i>${esc(g.c.n)}</span><span class="tsb"><i style="width:${g.a/mx*100}%;background:${g.c.c}"></i></span><b>${HV('$ '+short(g.a))}</b><small>${pc0(g.a/t*100)}</small></div>`).join('')}</div></div>`;
 return h}
/* ventana de un comercio: cuánto por mes y cada compra, de todas las tarjetas */
function comSheet(q){const A=comAll(),g=comGroup(A.filter(x=>x.q==q))[0];if(!g)return;mfn=null;const M={};g.L.forEach(x=>(M[x.k]=M[x.k]||[]).push(x));
 const ks=Object.keys(M).sort(),av=[...new Set(A.map(x=>x.k))].filter(k=>k>=ks[0]).sort(),sm=k=>(M[k]||[]).reduce((a,x)=>a+x.a,0),B=av.slice(-8),mx=Math.max(1,...B.map(sm)),pos=g.L.filter(x=>x.a>0&&!x.cu),st=(l,v)=>`<div class="stat"><span>${l}</span><b>${v}</b></div>`;
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet cmsh" data-q="${esc(q)}" role="dialog" aria-modal="true"><div class="shhd">${shI('card')}<div><h2>${esc(g.n)}</h2><div class="m">${esc(g.c.n)} · ${esc([...g.cards].join(', '))}</div></div></div>
 ${B.length>1?`<div class="fxb sbhs" role="img" aria-label="Gasto por mes">${B.map(k=>`<span><em>${HIDE?'•••':short(sm(k))}</em><i style="height:calc((100% - 38px)*${sm(k)>0?Math.max(.04,sm(k)/mx).toFixed(3):0})"></i><small>${MES[+k.slice(5,7)-1]}</small></span>`).join('')}</div>`:''}
 ${st('Total',money(g.a))}${av.length>1?st('Promedio por mes',money(g.a/av.length)):''}${pos.length>1?st('Promedio por compra',money(pos.reduce((a,x)=>a+x.a,0)/pos.length)):''}
 <div class="sph"><b>${g.L.length==1?'1 cargo':g.L.length+' cargos'}</b><span>según el mes en que vence el resumen</span></div>
 <div class="spl">${ks.slice().reverse().map((k,i)=>`<details class="cmm"${i<2?' open':''}><summary><span>${MESL[+k.slice(5,7)-1]} ${k.slice(0,4)} <small>· ${M[k].length}</small></span><b>${money(sm(k))}</b></summary>${M[k].slice().sort((a,b)=>(a.d||'')<(b.d||'')?1:(a.d||'')>(b.d||'')?-1:b.a-a.a).map(x=>`<div><span>${x.d?fd(x.d).slice(0,5)+' · ':''}${esc(x.card)}${x.cu?` <i>cuota ${x.cu[0]} de ${x.cu[1]}</i>`:''}${x.a<0?' <i>devolución</i>':''}</span><b class="${x.a<0?'pos':''}">${x.a<0?'−':''}${x.usd?(HIDE?'•••':'US$ '+f2u(Math.abs(x.usd))):money(Math.abs(x.a))}</b></div>`).join('')}</details>`).join('')}</div>
 <button class="btn" style="width:100%;margin-top:14px;justify-content:center" data-comcat="${esc(q)}">Cambiar rubro</button><div class="btns"><button data-close="1">Cerrar</button></div></div></div>`;
 comLoad(()=>{const w=$('#ov .cmsh');if(w&&w.dataset.q==q)comSheet(q)})}
document.addEventListener('input',e=>{if(!e.target||e.target.id!='cmq')return;const w=srW(e.target.value);const mr=$('#cmm'),cut=!w.length&&mr&&!mr.dataset.op;if(mr)mr.hidden=!cut;document.querySelectorAll('#cml .fxr').forEach(b=>{b.hidden=w.length?!w.every(t=>b.dataset.s.includes(t)):!!(cut&&b.dataset.mor)})});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-com],[data-comv],[data-comcat],[data-commor]');if(!b||!S)return;e.stopPropagation();const d=b.dataset;if(d.com)return comSheet(d.com);if(d.commor){b.dataset.op=1;b.hidden=true;document.querySelectorAll('#cml .fxr').forEach(z=>{z.hidden=false});return}if(d.comv){COMV=d.comv;return render()}COMC=d.comcat;const g=comGroup(comAll().filter(x=>x.q==COMC))[0];tcCatSheet(g?g.n:COMC)});
let COMC=null;
/* ---------- Cuotas: cuánto falta, cuánto baja cada mes y qué termina ---------- */
/* UNICEF informa "10/18" todos los meses: es una donación fija, no una cuota */
function cuoFix(){if(S.tcf1||!S.tc||!S.tc.res)return false;S.tcf1=1;Object.values(S.tc.res).forEach(L=>L.forEach(R=>(R.items||[]).forEach(i=>{if(i.c&&/UNICEF/i.test(i.t)){i.c=null;i.fijo=true;if(R.cnow)R.cnow=Math.max(0,R.cnow-Math.round(i.ars||0))}})));return true}
function cuoData(){const M={},P=[];tcCfg().cards.forEach(C=>{const L=(S.tc.res&&S.tc.res[C.id])||[],R=tcLast(C.id);if(!R||!R.vto)return;const k0=R.vto.slice(0,7),I=(R.items||[]).filter(i=>i.c&&i.c[1]>1&&i.ars>0),cv=R.cv||{},lk=Object.keys(cv).sort().pop()||k0;
  L.forEach(r=>{if(r.vto&&r.vto>=TODAY){const k=r.vto.slice(0,7);M[k]=(M[k]||0)+(r.cnow||0)}});
  Object.entries(cv).forEach(([k,v])=>{if(k>k0&&k>=NOWK)M[k]=(M[k]||0)+v});
  I.forEach(i=>{const n=i.c[0],N=i.c[1],end=mAdd(k0,N-n);for(let j=1;j<=N-n;j++){const k=mAdd(k0,j);if(k>lk&&k>=NOWK)M[k]=(M[k]||0)+i.ars}
   if(end<NOWK||(end==k0&&R.vto<TODAY))return;const g=comGroup(comAll().filter(x=>x.t==i.t))[0];P.push({t:i.t,n:g?g.n:i.t,q:g?g.q:'',c:g?g.c:TCATX,card:C.n,a:i.ars,i:n,N,end,left:i.ars*(N-n+(R.vto>=TODAY?1:0)),pd:n-(R.vto>=TODAY?1:0)})})});
 const ks=Object.keys(M).filter(k=>M[k]>=1).sort(),all=[];if(ks.length)for(let k=ks[0];k<=ks[ks.length-1];k=mAdd(k,1))all.push({k,v:M[k]||0});
 return{M:all,P:P.sort((a,b)=>a.end<b.end?-1:a.end>b.end?1:b.a-a.a)}}
function vCuo(){const D=cuoData(),mL=k=>MESL[+k.slice(5,7)-1].toLowerCase()+(k.slice(0,4)!=NOWK.slice(0,4)?' '+k.slice(0,4):'');
 if(!D.P.length)return`<div class="card">${emptyS(EIC.card,'Sin cuotas pendientes','Aparecen cuando subís un resumen con compras en cuotas.')}</div>`;
 const F=D.M.filter(z=>z.k>NOWK),t=D.P.reduce((a,p)=>a+p.left,0),nx=F[0],lib=F.slice(1).map((z,i)=>({k:z.k,d:F[i].v-z.v})).sort((a,b)=>b.d-a.d)[0],B=D.M.slice(0,8),mx=Math.max(1,...B.map(z=>z.v)),lst=D.P[D.P.length-1].end;
 let h=sumHero({k:'Te falta pagar en cuotas',big:HIDE?'•••':money(t),sub:`${D.P.length} ${D.P.length==1?'compra':'compras'} · la última termina en ${mL(lst)}`,st:[nx?['En '+mL(nx.k).split(' ')[0],'$ '+short(nx.v)]:null,lib&&lib.d>=1000?['En '+mL(lib.k).split(' ')[0]+' bajan','$ '+short(lib.d),'pos']:null].filter(Boolean)});
 h+=`<div class="card" style="margin-top:12px"><div class="fxb sbhs cuob" role="img" aria-label="Cuotas por mes">${B.map(z=>`<span><em>${HIDE?'•••':short(z.v)}</em><i style="height:calc((100% - 38px)*${Math.max(.03,z.v/mx).toFixed(3)})"></i><small>${MES[+z.k.slice(5,7)-1]}</small></span>`).join('')}</div><p class="note" style="margin:10px 0 0">Compras ya hechas, según tus últimos resúmenes.</p></div>`;
 const G={};D.P.forEach(p=>(G[p.end]=G[p.end]||[]).push(p));
 Object.keys(G).sort().forEach(k=>{const L=G[k];h+=`<div class="sec"><div class="sh"><h2>${k==NOWK?'Terminan este mes':'Terminan en '+mL(k)}</h2><span class="m">liberan ${money(L.reduce((a,p)=>a+p.a,0))} por mes</span></div><div class="card fxl">${L.map(p=>`<button class="fxr cuor" ${p.q?`data-com="${esc(p.q)}"`:''}><i class="sba" style="background:color-mix(in srgb,${p.c.c} 16%,transparent);color:${p.c.c}">${esc(p.n[0]||'?')}</i><span><b>${esc(p.n)}</b><small>${p.pd} de ${p.N} pagadas · ${esc(p.card)}</small><u><i style="width:${p.pd/p.N*100}%"></i></u></span><em>${money(p.a)}<small>faltan ${HIDE?'•••':'$ '+short(p.left)}</small></em></button>`).join('')}</div></div>`});
 return h}
/* suscripciones y cargos que se repiten todos los meses (seguros). De cada uno podés guardar un nombre y si lo usás:
   S.subUse = [{mk,usd,a,n,s:'si'|'no',v}] · v = vencimiento del último resumen cuando la marcaste
   S.subPick = {clave del comercio:{n,k}}: cargos del resumen que elegiste vos · S.subMan = [{id,n,a,usd,k}]: agregadas a mano.
   Con varios cargos iguales (ej. 3 pólizas de la misma aseguradora) cada marca va al de monto más parecido, sin repetir */
function subMarks(L){(S.subUse||[]).forEach(z=>{if(!/^man\|/.test(z.mk)){const k=subKey(z.mk);if(k&&k!=z.mk)z.mk=k}});const M=S.subUse||[],P=[],ug=new Set(),um=new Set(),by={};
 /* mismo comercio con tantos cargos como marcas: van en orden de monto (dos pólizas casi iguales no se cruzan cuando suben) */
 L.forEach((g,i)=>{if(g.multi)(by[g.mk+'|'+(g.usd?1:0)]=by[g.mk+'|'+(g.usd?1:0)]||[]).push(i)});
 Object.keys(by).forEach(k=>{const zs=M.map((z,i)=>i).filter(i=>M[i].mk+'|'+(M[i].usd?1:0)==k);if(zs.length!=by[k].length)return;zs.sort((a,b)=>M[a].a-M[b].a);by[k].sort((a,b)=>L[a].amt-L[b].amt).forEach((gi,n)=>{const zi=zs[n];ug.add(gi);um.add(zi);L[gi].mark=M[zi];M[zi].a=L[gi].amt})});
 L.forEach((g,gi)=>M.forEach((z,zi)=>{if(z.mk!=g.mk||!!z.usd!=!!g.usd)return;const d=Math.abs(z.a/g.amt-1);if(!g.multi||d<.4)P.push([d,gi,zi])}));
 P.sort((a,b)=>a[0]-b[0]).forEach(([d,gi,zi])=>{if(ug.has(gi)||um.has(zi))return;ug.add(gi);um.add(zi);L[gi].mark=M[zi];M[zi].a=L[gi].amt})}
function subSet(g,o){S.subUse=S.subUse||[];let z=g.mark;
 if(g.multi)subsDetect(true).filter(q=>q.mk==g.mk&&!!q.usd==!!g.usd&&!q.mark).forEach(q=>{const w={mk:q.mk,usd:q.usd?1:0,a:q.amt};S.subUse.push(w);if(q.k==g.k)z=w});
 if(!z){z={mk:g.mk,usd:g.usd?1:0,a:g.amt};S.subUse.push(z)}Object.assign(z,o);if(!g.multi&&!z.s&&!z.n)S.subUse=S.subUse.filter(q=>q!==z)}
function subAll(){let L=[];try{L=subsDetect(true).filter(g=>!g.hid&&subKind(g)!='imp')}catch(e){}const A=L.filter(g=>!g.gone),sg=A.filter(g=>subKind(g)=='seg'),su=A.filter(g=>subKind(g)!='seg'),no=su.filter(g=>g.mark&&g.mark.s=='no'),sum=X=>X.reduce((a,g)=>a+g.mon,0);return{A,sg,su,no,ok:su.filter(g=>!no.includes(g)),gone:L.filter(g=>g.gone&&g.last.m>=mAdd(NOWK,-4)),t:sum(A),ts:sum(sg),tn:sum(no)}}
const subAr=c=>(c>=0?'+':'−')+Math.abs(Math.round(c))+'%';
const subUp=g=>{const h=g.h||[];return h.length>1&&h[0].a>0?(g.amt/h[0].a-1)*100:null};
const subBtns=g=>{const m=g.mark&&g.mark.s;return`<div class="sbu"><button class="opt${m=='si'?' on':''}" data-subuse="si|${esc(g.k)}">La uso</button><button class="opt no${m=='no'?' on':''}" data-subuse="no|${esc(g.k)}">No la uso</button></div>`};
/* ingreso promedio por mes de este año, hasta el mes actual */
function subInc(){const n=NOWM();if(!S.y[n.y])return 0;const L=[];for(let m=0;m<=n.m;m++){const v=tot(m,n.y).i;if(v>0)L.push(v)}return L.length?L.reduce((a,b)=>a+b,0)/L.length:0}
/* Suscripciones y seguros: cuánto cuestan, cuáles usás y cuánto ahorrás dando de baja las que no */
function vSubs(){const U=subAll(),{A,sg,su,no,gone,t,ts,tn}=U,sh=v=>HIDE?'•••':'$ '+short(v);
 const add='<button class="btn sbadd" data-subadd="1">+ Agregar una que falta</button>';
 if(!A.length&&!gone.length)return`<div class="card">${emptyS(EIC.card,'Todavía no hay suscripciones','Aparecen solas cuando subís el PDF de tus tarjetas. También podés cargarlas a mano.')}</div>`+add;
 const inc=subInc(),us=A.filter(g=>g.usd).reduce((a,g)=>a+g.amt,0),nd=su.filter(g=>!(g.mark&&g.mark.s)),si=su.filter(g=>g.mark&&g.mark.s=='si');
 let h=sumHero({k:'Por mes',big:sh(t),sub:`${sh(t*12)} por año${inc?' · '+pc0(t/inc*100)+' de tu ingreso promedio':''}`,st:[['Suscripciones',sh(t-ts)],['Seguros',sh(ts)],us?['En dólares',HIDE?'•••':'US$ '+f2u(us)]:null].filter(Boolean)});
 if(no.length)h+=`<div class="card sbsv"><small>Podés ahorrar por año</small><b>${money(tn*12)}</b><span>dando de baja ${no.length==1?'la que no usás':'las '+no.length+' que no usás'}. Pagarías ${money(t-tn)} por mes.</span></div>`;
 const row=(g,ask)=>{const still=g.mark&&g.mark.s=='no'&&g.last.vto>g.mark.v,up=subUp(g),inf=[still?'<span class="neg">Te la siguen cobrando</span>':g.dup?'<span class="neg">Posible cobro doble</span>':g.nw?'<span class="sbnw">Primer cargo</span>':'',g.usd?(HIDE?'•••':'US$ '+f2u(g.amt)):'',up!=null&&Math.abs(up)>=2?`<span class="${up>0?'neg':'pos'}">${up>0?'▲':'▼'} ${Math.abs(Math.round(up))}%</span>`:'',esc(g.card)].filter(Boolean).join(' · ');
  return`<div class="sbx${ask?'':' nb'}"><button class="fxr" data-fixd="g:${esc(g.k)}"><i class="sba">${esc(g.name.trim()[0]||'?').toUpperCase()}</i><span><b>${esc(g.name)}</b><small>${inf}</small></span><em>${money(g.mon)}<small>${sh(g.mon*12)} por año</small></em></button>${ask?subBtns(g):''}</div>`};
 const sec=(ti,L,x,ask)=>L.length?`<div class="sec"><div class="sh"><h2>${ti}</h2><span class="m">${x}</span></div><div class="card fxl">${L.map(g=>row(g,ask)).join('')}</div></div>`:'',sm=L=>money(L.reduce((a,g)=>a+g.mon,0))+' por mes';
 h+=sec('¿Las usás?',nd,nd.length+' sin marcar',1)+sec('Para dar de baja',no,sm(no))+sec('Las que usás',si,sm(si))+sec('Seguros',sg,sm(sg))+add;
 if(gone.length)h+=`<div class="sec"><div class="sh"><h2>Ya no se cobran</h2></div><div class="card fxl">${gone.map(g=>`<button class="fxr" data-fixd="g:${esc(g.k)}"><i class="sba">✓</i><span><b>${esc(g.name)}</b><small>Último cargo: ${mLab(g.last.m)}</small></span><em class="mutc">${money(g.mon)}</em></button>`).join('')}</div></div>`;
 {const H=subsDetect(true).filter(g=>g.hid);if(H.length)h+=`<details class="card gmore" style="margin-top:14px"><summary><span>Ocultos <small class="mutc">· ${H.length}</small></span><b></b></summary><div class="list" style="margin-top:8px">${H.map(g=>`<div class="li"><div class="l1"><b>${esc(g.name)}</b><small>${esc(g.card)}</small></div><button class="btn" data-subun="${esc(g.k)}">Mostrar</button></div>`).join('')}</div></details>`;}
 return h+`<p class="note">Salen de los resúmenes de tus tarjetas: suscripciones conocidas, seguros y cargos que se repiten todos los meses por un monto parecido. Los que son en dólares se pasan a pesos con el MEP del resumen. Tocá una para ver su historial, cambiarle el nombre o corregir si la usás. La baja la hacés vos en cada servicio; si te la siguen cobrando, lo vas a ver acá.</p>`}
function subUse(v){const i=v.indexOf('|'),s=v.slice(0,i),k=v.slice(i+1),g=subAll().A.find(z=>z.k==k);if(!g)return;const was=g.mark&&g.mark.s;subSet(g,was==s?{s:null}:{s,v:g.last.vto||''});save();haptic();const y=scrollY,op=!!$('#ov .sheet');render();scrollTo(0,y);if(op)fixSheet('g:'+k);else if(was!=s)toast(s=='no'?g.name+': ahorrás '+money(g.mon*12)+' por año':g.name+': la usás')}
/* agregar una que falta: a mano, o eligiendo el cargo del resumen aunque figure con otro nombre */
let SBA=null;
function subAddSheet(){const have=new Set(subsDetect(true).map(g=>g.mk)),M=new Map();mfn=null;SBA={k:'sus',usd:0,pick:null};
 tcCfg().cards.forEach(C=>((S.tc&&S.tc.res&&S.tc.res[C.id])||[]).forEach(R=>(R.items||[]).forEach(it=>{if(it.c&&it.c[1]>1||!(+it.ars>0||+it.usd>0))return;const k=subKey(it.t);if(k.length<3||have.has(k))return;const o=M.get(k);if(!o||R.vto>=o.v)M.set(k,{k,n:subName(it.t),v:R.vto||'',a:it.usd&&!it.ars?it.usd:it.ars,usd:it.usd&&!it.ars?1:0,c:C.n})})));
 SBA.L=[...M.values()].sort((a,b)=>a.n.localeCompare(b.n));
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd"><button type="button" class="shbk" data-close="1" aria-label="Volver"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><div><h2>Agregar una que falta</h2><div class="m">Se suma a tus gastos de todos los meses</div></div></div>
 <div class="seg" id="sbk"><button data-sbak="sus" class="on">Suscripción</button><button data-sbak="seg">Seguro</button></div>
 <label for="sbn">Nombre</label><input type="text" id="sbn" autocomplete="off" placeholder="Ej. Netflix">
 <label for="sba">Monto por mes</label><div class="sbm"><input type="text" id="sba" inputmode="decimal" autocomplete="off" placeholder="0"><div class="seg" id="sbc"><button data-sbac="0" class="on">$</button><button data-sbac="1">US$</button></div></div>
 ${SBA.L.length?`<div class="sth">¿Es alguno de estos cargos?</div><p class="note" style="margin:0 0 4px">Si está en tus tarjetas con otro nombre, elegilo: así el monto se actualiza solo con cada resumen.</p><div class="sbl">${SBA.L.map((z,j)=>`<button class="fxr" data-sbap="${j}"><span><b>${esc(z.n)}</b><small>${esc(z.c)}</small></span><em>${z.usd?(HIDE?'•••':'US$ '+f2u(z.a)):money(z.a)}</em></button>`).join('')}</div>`:''}
 <div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-sbas="1">Guardar</button></div></div></div>`}
function subAddSave(){const p=SBA.pick,n=$('#sbn').value.trim()||(p?p.n:''),a=retNum($('#sba').value);if(!n)return toast('Poné el nombre');
 if(p){S.subPick=S.subPick||{};S.subPick[p.k]={n,k:SBA.k}}else{if(!(a>0))return toast('Poné el monto por mes');S.subMan=S.subMan||[];S.subMan.push({id:Date.now().toString(36),n,a,usd:SBA.usd?1:0,k:SBA.k})}
 save();closeSheet();render();toast(n+' agregada')}
function subRename(k){const g=subsDetect(true).find(z=>z.k==k);if(!g)return;mod('Cambiar nombre',esc(g.card)+' · '+(g.usd?'US$ '+f2u(g.amt):money(g.amt)),[['f0','Nombre',g.name,'text']],v=>{const n=String(v[0]).trim();if(!n){toast('Poné el nombre');return false}if(g.man){const z=S.subMan.find(q=>q.id==g.man);if(z)z.n=n}else subSet(g,{n})})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-subadd],[data-sbak],[data-sbac],[data-sbap],[data-sbas],[data-subrn],[data-subdel]');if(!b||!S)return;e.preventDefault();e.stopPropagation();const d=b.dataset;
 if(d.subadd)return subAddSheet();if(d.subrn)return subRename(d.subrn);if(d.sbas)return subAddSave();
 if(d.subdel){const g=subsDetect(true).find(z=>z.k==d.subdel);if(!g)return;if(g.man)S.subMan=S.subMan.filter(z=>z.id!=g.man);else Object.keys(S.subPick||{}).forEach(k=>{if((subKey(k)||k)==g.mk)delete S.subPick[k]});if(g.mark)S.subUse=S.subUse.filter(z=>z!==g.mark);save();closeSheet();render();return toast('Quitada de la lista')}
 const on=(q,x)=>document.querySelectorAll(q).forEach(z=>z.classList.toggle('on',z===x));
 if(d.sbak){SBA.k=d.sbak;on('#sbk button',b)}else if(d.sbac){if(SBA.pick)return;SBA.usd=+d.sbac;on('#sbc button',b)}
 else if(d.sbap){const p=SBA.L[+d.sbap],same=SBA.pick===p,i=$('#sba');SBA.pick=same?null:p;on('.sbl .fxr',same?null:b);i.disabled=!same;i.value=same?'':String(p.a).replace('.',',');SBA.usd=same?0:p.usd;document.querySelectorAll('#sbc button').forEach(z=>z.classList.toggle('on',+z.dataset.sbac==SBA.usd));const n=$('#sbn');if(!same&&!n.value.trim())n.value=p.n}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tcwin],[data-subuse]');if(!b||!S)return;e.stopPropagation();if(b.dataset.subuse)return subUse(b.dataset.subuse);if(b.dataset.tcwin=='sub'||b.dataset.tcwin=='cuo'){tab=b.dataset.tcwin=='sub'?'subs':'cuo';render();scrollTo(0,0)}else{tab='con';COMV='mes';render();scrollTo(0,0)}});
function tcCatSheet(k){mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('tag')}<div><h2>${esc(k)}</h2><div class="m">¿En qué rubro va? Se aplica a todas las compras de este comercio.</div></div></div><div class="mfg">${TCAT.concat([[TCATX.id,TCATX.n,TCATX.c]]).map(c=>`<button data-tcatset="${esc(k)}|${c[0]}"><i style="background:${c[2]}"></i>${esc(c[1])}</button>`).join('')}</div><div class="btns"><button data-close="1">Cancelar</button></div></div></div>`}
/* ---------- 3. Fijos y suscripciones ---------- */
function fixedList(){const out=[],k12=mAdd(NOWK,-12),inf=(()=>{try{return infAcc(k12,NOWK).f}catch(e){return null}})();
 /* conceptos de Gastos que se repiten (≥8 de los últimos 12 meses), sin ingresos ni ahorro */
 const val=(n,k)=>{const x=(S.y[k.slice(0,4)]||[]).find(z=>z.n==n);return x?x.a[+k.slice(5,7)-1]||0:0};
 (S.y[NOWK.slice(0,4)]||[]).forEach(x=>{const c=catOf(x);if(c.t!='g'||x.tc||/^Tarjeta/i.test(x.n))return;let n=0;for(let k=mAdd(NOWK,-11);k<=NOWK;k=mAdd(k,1))if(val(x.n,k)>0)n++;if(n<8)return;
  const now=val(x.n,NOWK)||val(x.n,mAdd(NOWK,-1)),old=val(x.n,k12)||val(x.n,mAdd(k12,1));out.push({n:x.n,a:now,old,src:'Gastos',cat:c.n,c})});
 /* débitos automáticos en las tarjetas (los que marcaste fijos) */
 try{tcCfg().cards.forEach(C=>{const R=tcLast(C.id);if(!R||!R.items)return;const m=R.mep||mepE();R.items.filter(i=>i.fijo).forEach(i=>out.push({n:i.t,a:(i.ars||0)+(i.usd||0)*m,usd:i.usd||0,old:null,src:C.n,cat:'Tarjeta'}))})}catch(e){}
 out.forEach(o=>{o.ch=o.old?(o.a/o.old-1)*100:null;o.hot=o.ch!=null&&inf?o.a/o.old>inf*1.05:false});return{L:out.sort((a,b)=>b.a-a.a),inf}}
/* Fijos y suscripciones (una sola pantalla): fijos de Gastos + cargos que se repiten en las tarjetas, separando seguros e impuestos */
const subKind=g=>{if(g.kind)return g.kind;const t=(g.name+' '+((g.last&&g.last.raw)||'')).toUpperCase();return/AFIP|ARCA\b|\bVEP\b|ARBA|AGIP|RENTAS|MUNICIP|IMPUEST|PATENTE/.test(t)?'imp':/SEG(URO|\b|\.)|ASEGUR|MERCANT|SANCOR|ALLIANZ|ZURICH|MAPFRE|FEDERACION PAT|LA CAJA|RIVADAVIA|PROVINCIA SEG|LA SEGUNDA|MERIDIONAL|SWISS MEDICAL SEG/.test(t)?'seg':'sus'};
function fixAll(){const {L:F0,inf}=fixedList(),F=F0.filter(x=>x.src=='Gastos'&&x.a>0);let S0=[];try{S0=subsDetect(true)}catch(e){}/* suscripciones y seguros viven en su pantalla */const SB=S0.filter(g=>!g.hid&&!g.gone&&subKind(g)=='imp'),H=S0.filter(g=>g.hid);
 const tf=F.reduce((a,x)=>a+x.a,0),ts=SB.reduce((a,g)=>a+g.mon,0);return{F,SB,H,inf,tf,ts,tot:tf+ts}}
/* inflación personal: cuánto subió la canasta de tus fijos de Gastos en 12 meses (misma canasta, pesada por lo que pagás) contra el IPC del INDEC */
function infPers(){const {L}=fixedList(),F=L.filter(x=>x.src=='Gastos'&&x.a>0&&x.old>0);if(F.length<3)return null;
 const now=F.reduce((a,x)=>a+x.a,0),old=F.reduce((a,x)=>a+x.old,0),A=infAcc(mAdd(NOWK,-12),NOWK);
 return{n:F.length,now,old,p:(now/old-1)*100,ipc:(A.f-1)*100,est:A.est,extra:now-old*A.f}}
function infPersCard(){const I=infPers();if(!I)return'';const mx=Math.max(I.p,I.ipc,1),w=v=>Math.max(2,Math.min(100,v/mx*100)),d=I.p-I.ipc,up=d>0.5,dn=d<-0.5;
 return`<div class="card ipers" style="margin-top:12px"><div class="hoyt"><b>Tu inflación</b><span class="mutc" style="font:500 14px var(--mono)">últimos 12 meses</span></div>
 <div class="ipr"><span>Tus fijos</span><div class="ipb"><i class="${up?'hi':'me'}" style="width:${w(I.p)}%"></i></div><b class="${up?'neg':dn?'pos':''}">${I.p>=0?'+':'−'}${pc0(Math.abs(I.p))}</b></div>
 <div class="ipr"><span>IPC INDEC</span><div class="ipb"><i class="ipc" style="width:${w(I.ipc)}%"></i></div><b>+${pc0(I.ipc)}</b></div>
 <p class="ips">${up?`Subieron <b class="neg">${d.toFixed(1).replace('.',',')} puntos más</b> que la inflación: pagás ${money(I.extra)} más por mes que si hubieran seguido al IPC.`:dn?`Subieron <b class="pos">${(-d).toFixed(1).replace('.',',')} puntos menos</b> que la inflación: pagás ${money(-I.extra)} menos por mes que si hubieran seguido al IPC.`:'Subieron igual que la inflación.'}</p>
 <p class="note" style="margin:8px 0 0">Mismos ${I.n} conceptos, hoy contra hace un año.${I.est?` El IPC incluye ${I.est==1?'1 mes estimado':I.est+' meses estimados'} porque el INDEC todavía no lo publicó.`:''}</p></div>`}
/* "para revisar": solo lo que subió más que la inflación y todavía no viste, o que subió otro 10% desde que lo viste. Entrar a la pantalla lo da por visto */
const fixNew=F=>F.filter(x=>x.hot&&!((S.fixSeen||{})[x.n]>=x.a/1.1));
function fixMark(F){const o=S.fixSeen||{};let ch=false;F.filter(x=>x.hot).forEach(x=>{if(!o[x.n]||Math.abs(o[x.n]/x.a-1)>.005){o[x.n]=x.a;ch=true}});if(ch){S.fixSeen=o;setTimeout(save,0)}}
let FIXV='all';
const FIXK={sus:['Suscripciones','#7c5cd6','<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>'],seg:['Seguros','#2a6fdb','<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'],imp:['Impuestos','#b4632a','<path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6"/>']};
const fixSvg=p=>`<svg class="cico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function vFix(){const {F,SB,H,tot}=fixAll(),hot=F.filter(x=>x.hot).sort((a,b)=>b.ch-a.ch),sh=v=>HIDE?'•••':'$ '+short(v),n=F.length+SB.length;
 if(fixNew(F).length)FIXV='inf';fixMark(F);
 let h=sumHero({k:'Por mes',big:sh(tot),sub:`${n} ${n==1?'concepto':'conceptos'} · ${sh(tot*12)} por año`});
 if(!n)return h+`<div class="card" style="margin-top:12px">${emptyS(EIC.cal,'Todavía no hay fijos','Aparecen los gastos que se repiten casi todos los meses y los cargos que se repiten en tus resúmenes de tarjeta.')}</div>`;
 h+=`<div class="seg fxseg"><button data-fixv="all" class="${FIXV=='all'?'on':''}">Todos</button><button data-fixv="inf" class="${FIXV=='inf'?'on':''}">Contra la inflación${hot.length?' · '+hot.length:''}</button></div>`;
 const pct=x=>x.ch!=null&&Math.abs(x.ch)>=1?`<span class="${x.hot?'neg':''}">${x.ch>=0?'▲':'▼'} ${Math.abs(Math.round(x.ch))}% ${x.g?'vs. el anterior':'en 12 meses'}</span>`:'',
  row=x=>`<button class="fxr" data-fixd="${esc(x.g?'g:'+x.g.k:'f:'+x.n)}"><span><b>${esc(x.n)}</b><small>${[x.g?esc(x.g.card):'',pct(x)].filter(Boolean).join(' · ')||'Gastos'}</small></span><em>${x.g&&x.g.usd?(HIDE?'•••':'US$ '+f2u(x.g.amt)):money(x.a)}</em></button>`;
 if(FIXV=='inf'){h+=infPersCard();
  return h+(hot.length?`<div class="sec"><div class="sh"><h2>Subieron más que la inflación</h2></div><div class="card fxl">${hot.map(row).join('')}</div></div>`:`<div class="card" style="margin-top:12px"><b class="pos">✓ Ninguno subió más que la inflación</b></div>`)}
 const G={};F.forEach(x=>{const g=G['c'+x.c.id]=G['c'+x.c.id]||{id:'fx-c'+x.c.id,n:x.cat,col:catColor(x.c),ic:catIco(x.c),L:[]};g.L.push(x)});
 SB.forEach(g=>{const k=subKind(g),K=FIXK[k];(G[k]=G[k]||{id:'fx-'+k,n:K[0],s:'en tarjetas',col:K[1],ic:fixSvg(K[2]),L:[]}).L.push({n:g.name,a:g.mon,ch:g.ch,g})});
 const gs=Object.values(G).map(g=>({...g,t:g.L.reduce((a,x)=>a+x.a,0)})).sort((a,b)=>b.t-a.t);
 h+=`<div class="ycs" style="margin-top:12px">${gs.map(g=>{const op=AOPEN.includes(g.id);return`<div class="card fxg${op?' open':''}"><button class="gsh" data-aopen="${esc(g.id)}" aria-expanded="${op}"><span class="gcic" style="--cc:${g.col}" aria-hidden="true">${g.ic}</span><span class="gn2"><b>${esc(g.n)}</b><small>${g.L.length} ${g.L.length==1?'concepto':'conceptos'}${g.s?' '+g.s:''}</small></span><span class="gv2"><b>${sh(g.t)}</b><small>${pc0(g.t/tot*100)}</small></span><svg class="gch" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${op?`<div class="fxl">${g.L.sort((a,b)=>b.a-a.a).map(row).join('')}</div>`:''}</div>`}).join('')}</div>`;
 return h+`<p class="note">Gastos que se repiten casi todos los meses. Tocá uno para ver el detalle.</p><button class="btn sbadd" data-tcwin="sub">Ver suscripciones y seguros</button>`}
/* todos los pagos de una suscripción, resumen por resumen (también los que no la traen, para controlar) */
function subPays(g){const H=g.h||[];if(!H.length)return'';const cs=new Set(H.map(z=>z.card)),f0=H.map(z=>z.vto).sort()[0],RS=[];let nR=0,wait=false;const CS=tcCfg().cards;
 CS.forEach(C=>((S.tc&&S.tc.res&&S.tc.res[C.id])||[]).forEach(R=>{if(!R.vto)return;nR++;if(tcWait(C,R))wait=true;if(cs.has(C.n))RS.push({c:C.n,v:R.vto,ok:(R.items||[]).length||R.ar,L:H.filter(z=>z.card==C.n&&z.vto==R.vto)})}));
 RS.sort((a,b)=>a.v<b.v?1:-1);const pv=RS.find(r=>r.v<f0),SH=RS.filter(r=>r.v>=f0||r===pv),nd=H.some(z=>!z.d),am=z=>HIDE?'•••':g.usd?'US$ '+f2u(z.a):money(z.a);
 return`<div class="sph"><b>${H.length==1?'1 pago':H.length+' pagos'}</b><span>${money(H.reduce((a,z)=>a+z.p,0))} en total</span></div><div class="spl">${SH.map(r=>`<div class="spr"><small>${cs.size>1?esc(r.c)+' · ':''}Resumen que vence ${fd(r.v)}${r.L.length>1?' · '+r.L.length+' pagos':''}</small>${r.L.length?r.L.slice().reverse().map(z=>`<div><span>${z.d?fd(z.d):MESL[+z.m.slice(5,7)-1]+' '+z.m.slice(0,4)+' <i>aprox.</i>'}</span><b>${am(z)}</b></div>`).join(''):`<div class="no"><span>${r.ok?'Sin cobros':'Sin detalle de consumos'}</span></div>`}</div>`).join('')}</div>
 <p class="note" style="margin:8px 0 0">${wait?'Buscando en tus resúmenes anteriores…':`Busqué en ${nR==1?'tu resumen':'tus '+nR+' resúmenes'}${CS.length>1?', de todas tus tarjetas':''}.`}${nd?' Donde dice “aprox.” falta el día: volvé a subir ese resumen y se completa.':''}</p>`}
/* detalle de un fijo: por mes, por año, contra la inflación y los últimos 12 meses */
function fixSheet(id){const {F,SB,inf}=fixAll(),t=id.slice(0,2),k=id.slice(2),x=t=='f:'?F.find(z=>z.n==k):null,g=t=='g:'?SB.find(z=>z.k==k)||(()=>{try{return subsDetect(true).find(z=>z.k==k)}catch(e){return null}})():null;if(!x&&!g)return;mfn=null;
 const st=(l,v,c)=>`<div class="stat"><span>${l}</span><b class="${c||''}">${v}</b></div>`,ar=c=>(c>=0?'+':'−')+Math.abs(Math.round(c))+'%';let b='',sub='',btn='';
 if(x){sub=esc(x.cat);const L=[];for(let q=mAdd(NOWK,-11);q<=NOWK;q=mAdd(q,1)){const z=(S.y[q.slice(0,4)]||[]).find(w=>w.n==x.n);L.push([q,z?z.a[+q.slice(5,7)-1]||0:0])}const mx=Math.max(1,...L.map(z=>z[1]));
  b=`<div class="fxb" role="img" aria-label="Últimos 12 meses">${L.map(([q,v])=>`<span title="${mLab(q)}: ${money(v)}"><i style="height:calc((100% - 20px)*${v?Math.max(.04,v/mx).toFixed(3):0})"></i><small>${MES[+q.slice(5,7)-1][0]}</small></span>`).join('')}</div>`+st('Por mes',money(x.a))+st('Por año',money(x.a*12))+(x.old?st('Hace un año',money(x.old))+st('Subió en 12 meses',ar(x.ch),x.hot?'neg':''):'')+(x.old&&inf?st('Inflación en 12 meses',ar((inf-1)*100)):'')}
 else{sub=FIXK[subKind(g)][0]+' · '+esc(g.card);const H=(g.h||[]).slice(-12),mx=Math.max(1,...H.map(z=>z.a)),up=subUp(g);b=(subKind(g)=='sus'?`<div class="sbq">${subBtns(g)}</div>`:'')+(H.length>1?`<div class="fxb sbhs" role="img" aria-label="Cargos por mes">${H.map(z=>`<span><em>${HIDE?'•••':g.usd?f2u(z.a):short(z.a)}</em><i style="height:calc((100% - 38px)*${Math.max(.04,z.a/mx).toFixed(3)})"></i><small>${MES[+z.m.slice(5,7)-1]}</small></span>`).join('')}</div>`:'')+(g.usd?st('Por mes en dólares',HIDE?'•••':'US$ '+f2u(g.amt)):'')+st(g.usd?'Por mes en pesos':'Por mes',money(g.mon))+st('Por año',money(g.mon*12))+(up!=null&&Math.abs(up)>=1?st('Cambió desde '+mLab(H[0].m),subAr(up),up>0?'neg':'pos'):'')+subPays(g);btn=`<button class="btn" style="width:100%;margin-top:14px" data-subrn="${esc(g.k)}">Cambiar nombre</button>`+(g.man||Object.keys(S.subPick||{}).some(k=>(subKey(k)||k)==g.mk)?`<button class="dl2" data-subdel="${esc(g.k)}">Quitar de la lista</button>`:`<button class="dl2" data-subx="${esc(g.k)}" data-fixclose="1">No es un cargo fijo: ocultarlo</button>`)}
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('doc')}<div><h2>${esc(x?x.n:g.name)}</h2><div class="m">${sub}</div></div></div>${b}${btn}<div class="btns"><button data-close="1">Cerrar</button></div></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fixv],[data-fixd]');if(!b||!S)return;e.stopPropagation();if(b.dataset.fixd){const id=b.dataset.fixd;fixSheet(id);if(id.startsWith('g:')&&tcxMiss())tcxLoad(()=>{const q=$('#ov .spl');if(q)fixSheet(id)});return}FIXV=b.dataset.fixv;const y=scrollY;render();scrollTo(0,y)});
/* ---------- 5. Cierre de mes guiado ---------- */
function closeInfo(){const pk=mAdd(NOWK,-1),y=+pk.slice(0,4),m=+pk.slice(5,7)-1;if(!S.y[y])return null;/* mismo ahorro que Gastos y el aviso del día 1: lo invertido no es gasto y los rescates no son ingreso */const q=msumOf(y,m);const rows=S.y[y].filter(x=>!(x.end!=null&&m>=x.end)&&x.a[m]&&!x.p[m]);
 const miss=[];try{tcCfg().cards.forEach(C=>{const W=tcRow(C,pk),L=((S.tc.res&&S.tc.res[C.id])||[]).filter(r=>r.vto),f0=L.map(r=>r.vto.slice(0,7)).sort()[0];if(W.v>0&&f0&&pk>=f0&&!L.some(r=>r.vto.slice(0,7)==pk))miss.push(C.n)})}catch(e){}
 const bills=((S.bills&&S.bills.list)||[]).filter(b=>{const P=billPay(b);if(!P.d||P.d.slice(0,7)!=pk)return false;const c=billCfg(b.prov),x=S.y[y].find(z=>z.n==c.row);return!(x&&x.p[m])});
 return{pk,y,m,rows,miss,bills,i:q.i,g:q.g,sv:q.est,sr:q.i?q.est/q.i*100:0}}
const closeTx=I=>Math.abs(I.sv)<1000?'Cerraste justo':I.sv>0?'Ahorraste '+money(I.sv):'Usaste '+money(-I.sv)+' de tus ahorros';
/* recordatorio: una vez por mes, bajar una copia al teléfono (por si algún día pasa algo con Supabase) */
function expCard(){let last=0,sn=0;try{last=+localStorage.getItem('fin-exp')||0;sn=+localStorage.getItem('fin-exps')||0}catch(e){}const now=Date.now();if(now-last<30*864e5||now<sn)return'';
 return`<div class="card" style="margin-top:12px"><div class="hoyt"><b>Bajá una copia de tus datos</b></div><div class="mutc" style="font-size:14px;margin-top:2px">${last?'Hace '+Math.floor((now-last)/864e5)+' días que no descargás una.':'Nunca descargaste una.'} Tus copias diarias están en Supabase; esta queda en tu teléfono, por las dudas.</div><div class="hrow2" style="margin-top:10px"><button class="btn" data-export="1" style="background:var(--accb);color:#fff">Descargar copia</button><button class="btn" data-expsn="1">Ahora no</button></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-expsn]');if(!b)return;try{localStorage.setItem('fin-exps',String(Date.now()+7*864e5))}catch(x){}const y=scrollY;render();scrollTo(0,y)});
function closeCard(){const d=+TODAY.slice(8,10);if(d>10)return'';const I=closeInfo();if(!I)return'';let dn=false;try{dn=localStorage.getItem('fin-cierre')==I.pk}catch(e){}if(dn)return'';
 const todo=I.rows.length+I.miss.length+I.bills.length;
 return`<button class="card cierre" data-cierre="1"><div class="hoyt"><b>Cierre de ${MESL[I.m].toLowerCase()}</b><span class="pill ${todo?'wr':'up'}">${todo?todo+' por revisar':'listo para cerrar'}</span></div><div class="mutc" style="font-size:14px">${todo?'Tocá para ver qué falta y cerrar el mes.':closeTx(I)+(I.sv>=1000&&I.i?' ('+pc0(I.sr)+' del ingreso)':'')+'. Tocá para cerrarlo.'}</div></button>`}
function closeSheet2(){const I=closeInfo();if(!I)return;const ok=(b,t,x)=>`<div class="stat"><span>${b?'<b class="pos">✓</b>':'<b class="neg">!</b>'} ${t}</span>${x?`<b class="mutc" style="font-weight:500">${x}</b>`:''}</div>`;
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd"><span class="shlg" style="--b:#3b5bdb">✓</span><div><h2>Cierre de ${MESL[I.m].toLowerCase()} ${I.y}</h2><div class="m" style="margin:0">Revisá esto y cerrá el mes</div></div></div>
 <div class="shbig"><small>${I.sv>=0?'Ahorraste':'Usaste de tus ahorros'}</small><b class="${I.sv<0?'neg':'pos'}">${money(Math.abs(I.sv))}</b><span>${I.sv>=0&&I.i?pc0(I.sr)+' del ingreso · ':''}ingresos ${'$ '+short(I.i)} · gastos ${'$ '+short(I.g)}</span></div>
 <h3 class="sth">Por revisar</h3>
 ${ok(!I.rows.length,'Conceptos sin confirmar',I.rows.length?I.rows.length+'':'')}${I.rows.slice(0,6).map(x=>`<div class="stat" style="padding-left:24px"><span class="mutc">${esc(x.n)}</span><b>${money(x.a[I.m])}</b></div>`).join('')}
 ${ok(!I.miss.length,'Resúmenes de tarjeta subidos',I.miss.length?'faltan: '+esc(I.miss.join(', ')):'')}
 ${ok(!I.bills.length,'Facturas pagadas',I.bills.length?I.bills.length+' sin marcar':'')}
 <div class="btns">${I.rows.length?`<button data-cierrego="1">Ir a ${MESL[I.m]}</button>`:''}<button class="pr" data-cierreok="1">${I.rows.length+I.miss.length+I.bills.length?'Cerrar igual':'Cerrar el mes'}</button></div></div></div>`}
const GSUB=['tc','fac','sue','com','dom','uva','alq','auto','fij','sus','aho','subs','con','cuo'];
const GSUBL=[['aho','Invertido'],['fij','Fijos'],['tc','Tarjetas'],['subs','Suscripciones'],['con','En qué gastaste'],['cuo','Cuotas'],['fac','Facturas'],['sue','Sueldo'],['com','Comitente'],['dom','Personal'],['uva','Crédito'],['alq','Alquiler y crédito'],['auto','Autos']];
/* el nombre de la pantalla va al lado de volver: en el teléfono no hay encabezado fuera de Inicio */
const gBack=t=>`<div class="gbr"><button class="gbk" data-tab="gest">‹ Gestión</button><h1>${t||gName()}</h1></div>`;
const gName=()=>((GSUBL.find(x=>x[0]==(tab=='sus'?'fij':['subs','con','cuo'].includes(tab)?'tc':tab=='uva'?'alq':tab))||[0,'Gestión'])[1]).replace('Fijos y suscripciones','Fijos');
/* Alquiler y crédito: el alquiler paga la cuota, van juntos */
const alqSeg=()=>`<div class="seg mvw">${[['alq','Alquiler'],['uva','Crédito']].map(([k,l])=>`<button class="${tab==k?'on':''}" data-tab="${k}">${l}</button>`).join('')}</div>`;
/* Tarjetas: sus cuatro pantallas son solapas */
const tcSeg=()=>`<div class="seg mvw tcsg">${[['tc','Resumen'],['con','Consumos'],['cuo','Cuotas'],['subs','Suscripciones']].map(([k,l])=>`<button class="${tab==k?'on':''}" data-tab="${k}">${l}</button>`).join('')}</div>`;
/* vencimientos sin pagar de los próximos 7 días. Entrar a Tarjetas o Facturas los da por vistos; vuelven a avisar desde el día antes hasta que se marcan como pagados */
function dueAll(){const lim=addDays0(TODAY,7),o=[];try{tcCfg().cards.forEach(C=>{const R=tcLast(C.id);if(R&&R.vto&&R.vto>=TODAY&&R.vto<=lim&&!tcRow(C,R.vto.slice(0,7)).paid)o.push({t:'tc',k:'tc:'+C.id+':'+R.vto,d:R.vto})})}catch(e){}
 try{(S.bills&&S.bills.list||[]).forEach(b=>{const P=billPay(b),c=billCfg(b.prov);if(!P.d||P.d<TODAY||P.d>lim)return;const x=S.y[P.d.slice(0,4)]&&S.y[P.d.slice(0,4)].find(z=>z.n==c.row);if(!(x&&x.p[+P.d.slice(5,7)-1]))o.push({t:'fac',k:'fac:'+b.id+':'+P.d,d:P.d})})}catch(e){}return o}
function gDue(){const v=(S&&S.dueSeen)||{},near=addDays0(TODAY,1);return dueAll().filter(x=>x.d<=near||!v[x.k]).map(x=>x.t)}
function dueMark(t){const o={...(S.dueSeen||{})},L=dueAll().filter(x=>x.t==t&&!o[x.k]);if(!L.length)return;Object.keys(o).forEach(k=>{if(k.slice(-10)<TODAY)delete o[k]});L.forEach(x=>o[x.k]=1);S.dueSeen=o;setTimeout(save,0)}
/* ---------- Gastos · Resumen · Documentos del mes: qué resúmenes y facturas ya subiste y cuáles faltan ---------- */
/* cada documento cuenta en el mes en que llega o vence: el resumen de tarjeta por su vencimiento, la factura por su 1º vencimiento, el recibo por la fecha de cobro y el resumen de la comitente por su fecha */
let DOCM=null;
function docItems(){const S_=[],day=d=>+String(d).slice(8,10);
 const add=(key,n,sub,tab,dates)=>{const ks=dates.filter(Boolean).map(d=>d.slice(0,7)).sort();if(!ks.length)return;S_.push({key,n,sub,tab,ks:new Set(ks),f0:ks[0],last:dates.filter(Boolean).sort().pop()})};
 try{tcCfg().cards.forEach(C=>add('tc:'+C.id,C.n,'Resumen de tarjeta','tc',((S.tc.res&&S.tc.res[C.id])||[]).map(r=>r.vto)))}catch(e){}
 try{const G={};((S.bills&&S.bills.list)||[]).forEach(b=>{if(!b.prov||!b.v1)return;const k=b.prov;(G[k]=G[k]||{b,d:[]}).d.push(b.v1)});
  Object.entries(G).forEach(([k,g])=>add('fac:'+k,billNm(g.b.prov),'Factura','fac',g.d))}catch(e){}
 try{add('sue','Recibo de sueldo','Lo que cobrás en el mes','sue',(S.pays||[]).map(x=>x.fp||(x.per?mAdd(x.per,1)+'-01':null)))}catch(e){}
 try{add('com','Resumen de la comitente','Cocos','com',(S.ccs||[]).map(x=>x.d))}catch(e){}
 S_.forEach(x=>x.day=day(x.last));return S_}
/* esperado en el mes k: desde el primero que subiste, y si es una factura, que haya venido en alguno de los 2 meses anteriores (las bimestrales o que se cortaron no quedan en rojo para siempre) */
function docMonth(k,I){const sk=((S.docskip||{})[k])||[];I=I||docItems();
 /* meses futuros: se espera lo mismo que está activo este mes (lo que venís subiendo), en gris */
 if(k>NOWK){const B=docMonth(NOWK,I);return B.concat(I.filter(x=>x.ks.has(k)&&!B.some(b=>b.key==x.key))).map(x=>({...x,ok:x.ks.has(k),fut:true,skip:!x.ks.has(k)&&sk.includes(x.key)}))}
 return I.filter(x=>x.f0<=k&&(x.ks.has(k)||!x.key.startsWith('fac:')||x.ks.has(mAdd(k,-1))||x.ks.has(mAdd(k,-2)))).map(x=>({...x,ok:x.ks.has(k),skip:!x.ks.has(k)&&sk.includes(x.key)}))}
/* en el resumen del mes, una sola fila: un segmento por documento (rojo falta, gris por llegar, verde subido) y qué sigue. La lista completa se abre al tocar */
function docSt(k){const hoy=+TODAY.slice(8,10),late=x=>k<NOWK||(k==NOWK&&hoy>=x.day),G=[[],[],[],[]];docMonth(k).sort((a,b)=>a.day-b.day).forEach(x=>G[x.ok?2:x.skip?3:late(x)?0:1].push(x));return G}
function docCard(k){const [mi,we,ok,sk]=docSt(k);DOCM=k;const n=mi.length+we.length+ok.length;if(!n&&!sk.length)return'';
 const more=L=>esc(L[0].n)+(L.length>1?' y '+(L.length-1)+' más':''),t=mi.length?['no',(mi.length==1?'Falta ':'Faltan ')+more(mi)]:we.length?['fu',(we.length==1?'Llega ':'Llegan ')+more(we)+(we.length==1?' cerca del '+we[0].day:'')]:n?['ok','Todo subido']:['fu','Este mes no van'];
 return`<button class="card dcard" id="docs" data-docsh="1"><span class="dct"><b>Documentos</b><span>${ok.length} de ${n}</span><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>${n?`<span class="dcbar" aria-hidden="true">${ok.map(()=>'<i class="ok"></i>').join('')}${mi.map(()=>'<i class="no"></i>').join('')}${we.map(()=>'<i></i>').join('')}</span>`:''}<small class="${t[0]}">${t[1]}</small></button>`}
function docSheet(){const k=DOCM||NOWK,[mi,we,ok,sk]=docSt(k),row=(x,c,ic,t)=>`<button class="dcr" data-docit="${esc(x.key)}|${x.tab}|${x.ok?1:x.fut?2:0}"><span class="dcs ${c}">${ic}</span><b>${esc(x.n)}</b><small class="${c=='sk'?'':c}">${t}</small></button>`;
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true" aria-label="Documentos del mes"><div class="shhd">${shI('doc')}<div><h2>Documentos</h2><div class="m">${MESL[+k.slice(5,7)-1]} ${k.slice(0,4)} · ${ok.length} de ${mi.length+we.length+ok.length} subidos</div></div></div><div class="dcl">${mi.map(x=>row(x,'no','!','falta')).join('')}${we.map(x=>row(x,'fu','',`cerca del ${x.day}`)).join('')}${ok.map(x=>row(x,'ok','✓','subido')).join('')}${sk.map(x=>row(x,'sk','–','este mes no va')).join('')}</div><div class="btns"><button data-close="1">Cerrar</button><button class="pr" data-docup="bk">Subir PDF</button></div></div></div>`}
/* si subís el PDF desde el resumen, al guardarlo volvés al resumen */
let DOCBK=false;
const docBk=(t,inb)=>{const b=DOCBK&&!inb;DOCBK=false;if(b)MVIEW='res';return b?'mes':t};
function docTap(v){const [key,tab,ok]=v.split('|');if(ok=='1'){closeSheet();return docGo(tab)}const k=DOCM||NOWK,sk=((S.docskip||{})[k])||[],on=sk.includes(key),x=docItems().find(z=>z.key==key);
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('doc')}<div><h2>${esc(x?x.n:'Documento')}</h2><div class="m">${MESL[+k.slice(5,7)-1]} ${k.slice(0,4)}</div></div></div><div class="btns" style="flex-direction:column">${on?'':'<button class="pr" data-docup="bk">Subir PDF</button>'}<button data-docskip="${esc(key)}">${on?'Sí va este mes (volver a marcarlo como faltante)':'Este mes no va'}</button><button data-close="1">Cancelar</button></div></div></div>`}
function docGo(t){sec='g';if(t=='docs'){tab='mes';MVIEW='res';yr=+NOWK.slice(0,4);mo=+NOWK.slice(5,7)-1}else tab=t;try{localStorage.setItem('gastos-sec','g')}catch(e){}render();window.scrollTo(0,0)}
function docSkip(key){const k=DOCM||NOWK;S.docskip=S.docskip||{};const a=S.docskip[k]=S.docskip[k]||[],i=a.indexOf(key);if(i>=0)a.splice(i,1);else a.push(key);if(!a.length)delete S.docskip[k];save();closeSheet();render()}
const acctRefresh=()=>{const ov=$('#ov');if(ov&&ov.innerHTML&&ov.querySelector('[data-theme],[data-ahide]'))openAccount()};
/* ================= tanda visual ================= */
/* íconos fijos por rubro y por proveedor */
const ICP={home:'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',car:'M5 17h14M6 17l1.5-6h9L18 17M7 17v2M17 17v2M8 14h.01M16 14h.01',bag:'M6 8h12l-1 12H7L6 8zM9 8V6a3 3 0 0 1 6 0v2',heart:'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',cart:'M3 4h2l2.5 11h10L20 7H6.5M9 20h.01M17 20h.01',card:'M3 6h18v12H3zM3 10h18M7 15h3',plane:'M3 14l18-7-7 18-2-8-9-3z',up:'M4 17l6-6 4 4 6-7M14 8h6v6',brief:'M4 8h16v11H4zM9 8V5h6v3M4 13h16',bld:'M5 21V5l7-2v18M12 9h7v12M8 8h.01M8 12h.01M8 16h.01M15 13h.01M15 17h.01',paw:'M8 13c-2 1-3 3-3 4.5S6.5 20 8 20c1.5 0 2.5-1 4-1s2.5 1 4 1 3-.5 3-2.5S18 14 16 13s-2-2-4-2-2 1-4 2zM7 8.5h.01M10 6h.01M14 6h.01M17 8.5h.01',spark:'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',pig:'M5 11a6 5 0 0 1 11-2h2l1 3-2 1v3h-2v2h-3v-2h-3v2H6v-3a5 5 0 0 1-1-4zM14 10h.01',school:'M3 9l9-5 9 5-9 5-9-5zM7 11v5c3 2 7 2 10 0v-5',dot:'M12 12h.01',pie:'M12 3v9l7.8 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0'};
const CICO={cre:'bld',sm352:'home',auto:'car',chicos:'school',salud:'heart',tc:'card',efe:'bag',aho:'up',sue:'brief',ren:'bld',ext:'spark',uso:'pig',otros:'dot'};
function catKey(c){if(!c)return'dot';if(CICO[c.id])return CICO[c.id];const n=String(c.n||'').toLowerCase();return /casa|hogar|servic|expens/.test(n)?'home':/auto|nafta/.test(n)?'car':/chic|coleg|escuel/.test(n)?'school':/salud|médic|medic|prepaga/.test(n)?'heart':/super|comida|aliment/.test(n)?'cart':/tarjet/.test(n)?'card':/viaj|vacac/.test(n)?'plane':/ahorr|invers/.test(n)?'up':/sueldo|ingres|trabaj/.test(n)?'brief':/alquil|renta|crédit|credit|hipot/.test(n)?'bld':/mascot/.test(n)?'paw':/ocio|salid|entreten|extra/.test(n)?'spark':'dot'}
function catIco(c){const k=catKey(c);return`<svg class="cico" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICP[k]}"/></svg>`}
/* logo de un ticker de tu cartera (para Cobros, Pasivos, ONs) */
function lgT(t){try{const h=(S.inv&&S.inv.pos||[]).find(z=>dtk(z)==t||z.t==t);return logoHTML(h?{t:h.t,u:h.u,c:FIK.includes(h.k)?'rf':h.k=='fci'?'lq':'rv'}:{t,c:'rf'})}catch(e){return''}}
/* anillo de progreso */
const ring=(f,lab,sub,col)=>{const r=30,c=2*Math.PI*r,v=Math.max(0,Math.min(1,f||0));return`<svg class="ring" viewBox="0 0 76 76" width="76" height="76" aria-label="${esc(lab)}"><circle cx="38" cy="38" r="${r}" class="rbg"/><circle cx="38" cy="38" r="${r}" class="rfg" style="stroke:${col||'var(--acc)'}" stroke-dasharray="${(v*c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 38 38)"/><text x="38" y="38" text-anchor="middle" class="rv1">${esc(lab)}</text><text x="38" y="51" text-anchor="middle" class="rv2">${esc(sub||'')}</text></svg>`};
/* patrimonio: 12 meses, apilado por tipo cuando hay detalle */
const PGC={Inversiones:'var(--c1)',Liquidez:'var(--c3)',Bienes:'var(--c4)',Total:'var(--c1)'};
function patChart(){const E=Object.entries(S.nwh||{}).sort((a,b)=>a[0]<b[0]?-1:1);if(E.length<2)return'';const lim=mAdd(NOWK,-11),M={};E.forEach(([d,v])=>{if(d.slice(0,7)>=lim)M[d.slice(0,7)]=[d,v]});const L=Object.values(M);if(L.length<2)return'';
 const keys=['Inversiones','Liquidez','Bienes'],has=L.every(([,v])=>v[3]),rows=L.map(([d,v])=>{const g=v[3]||{};const o={d,net:v[0],debt:v[2]||0};if(has&&v[3])keys.forEach(k=>o[k]=Math.max(0,g[k]||0));else o.Total=Math.max(0,v[1]||v[0]);return o});
 const KS=has?keys.concat(['Total']):['Total'],W=370,H=150,Lp=44,R=8,T=10,B=20,tops=rows.map(r=>KS.reduce((a,k)=>a+(r[k]||0),0)),tk=ticks(0,Math.max(...tops)*1.05),mx=tk[tk.length-1],n=rows.length,X=i=>Lp+i*(W-Lp-R)/(n-1),Y=q=>T+(1-q/mx)*(H-T-B);
 let g='';tk.forEach(q=>{g+=`<line class="gl" x1="${Lp}" x2="${W-R}" y1="${Y(q)}" y2="${Y(q)}"/><text class="ax" x="${Lp-6}" y="${Y(q)+3}" text-anchor="end">${usdS(q).replace('US$ ','').replace('$ ','')}</text>`});
 const acc=rows.map(()=>0);KS.forEach(k=>{if(!rows.some(r=>r[k]))return;const lo=acc.slice(),hi=rows.map((r,i)=>acc[i]+=(r[k]||0));const up=hi.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`),dn=lo.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).reverse();g+=`<path d="M${up.join('L')}L${dn.join('L')}Z" style="fill:${PGC[k]}" opacity="${k=='Total'?.35:.55}"/><path d="M${up.join('L')}" fill="none" style="stroke:${PGC[k]}" stroke-width="1.6"/>`});
 const sw=(W-Lp-R)/(n-1);rows.forEach((r,i)=>{g+=`<rect x="${X(i)-sw/2}" y="${T}" width="${sw}" height="${H-T-B}" fill="transparent" data-tip="${tipA({t:mLab(r.d.slice(0,7)),r:KS.filter(k=>r[k]).map(k=>[PGC[k],k=='Total'?'Activos':k,usd(r[k])]).concat([['','Neto',usd(r.net)]])})}"/>`});
 [0,n-1].forEach(i=>{g+=`<text class="ax" x="${X(i)}" y="${H-5}" text-anchor="${i?'end':'start'}">${mLab(rows[i].d.slice(0,7))}</text>`});
 const d0=rows[0].net,d1=rows[n-1].net,dd=d0?(d1/d0-1)*100:null;
 return`<div class="card" style="margin-top:12px"><div class="hoyt"><b>Patrimonio</b><span class="mutc" style="font:600 14px var(--mono)">${usd(d1)}${dd!=null?` · <span class="${sgn(dd)}">${pct(dd)}</span>`:''} en ${n} meses</span></div><svg viewBox="0 0 ${W} ${H}" class="pch" role="img" aria-label="Patrimonio últimos meses">${g}</svg>${has?`<div class="calk" style="justify-content:flex-start">${keys.map(k=>`<span><i style="background:${PGC[k]}"></i>${k}</span>`).join('')}</div>`:'<p class="note" style="margin:4px 0 0">El detalle por tipo (inversiones, liquidez, bienes) se va armando desde hoy.</p>'}</div>`}
/* estado de "A pagar": vencido, vence esta semana o al día */
function payState(){let st='up';try{const E=calEvents(NOWK).filter(e=>e.c=='dn'&&!e.done),w=addDays0(TODAY,7);if(E.some(e=>e.d<TODAY))st='dn';else if(E.some(e=>e.d<=w))st='wr'}catch(e){}return st}
/* mapa de calor del año: rubros × meses */
function yearHeat(){const G={};R().forEach(x=>{if(x.s=='in')return;const c=catOf(x);if(!c||c.t=='a'||c.t=='in')return;const g=G[c.id]=G[c.id]||{c,v:Array(12).fill(0)};for(let m=0;m<12;m++)if(!(x.end!=null&&m>=x.end))g.v[m]+=x.a[m]||0});const rows=Object.values(G).filter(g=>g.v.some(Boolean)).sort((a,b)=>b.v.reduce((s,q)=>s+q,0)-a.v.reduce((s,q)=>s+q,0));if(!rows.length)return'';
 return`<div class="chart" style="margin-top:12px"><h3>Mapa de calor del año</h3><div class="cs">Más intenso = más gasto en ese rubro · tocá un mes para verlo</div><div class="hmw"><div class="hm" style="grid-template-columns:minmax(96px,1.3fr) repeat(12,1fr)"><span></span>${MES.map((m,i)=>`<button class="hmh" data-mo="${i}" data-go="mes">${m[0]}</button>`).join('')}
 ${rows.map(({c,v})=>{const mx=Math.max(...v)||1;return`<span class="hmn">${catIco(c)} ${esc(c.n)}</span>`+v.map((q,i)=>`<button class="hmc" data-mo="${i}" data-go="mes" style="--a:${q?(.12+.88*q/mx).toFixed(2):0}" data-tip="${tipA({t:c.n+' · '+MESL[i],r:[['','Total',money(q)]]})}"></button>`).join('')}).join('')}</div></div></div>`}
/* cartera: mapa por peso y variación */
function treemap(items){let L=items.filter(x=>x.v>0&&!x.cash&&!noMkt(x))/* sin contratos ni fondos */.sort((a,b)=>b.v-a.v);if(L.length<2)return'';
 /* las tenencias de menos del 2,5% van juntas en "Otros" */
 {const t0=L.reduce((a,x)=>a+x.v,0),sm=L.filter(x=>x.v/t0<.025);if(sm.length>=2){const v=sm.reduce((a,x)=>a+x.v,0),wc=sm.filter(x=>x.ch!=null),wv=wc.reduce((a,x)=>a+x.v,0);L=L.filter(x=>!sm.includes(x)).concat({oth:1,i:-1,t:'Otros',u:'Otros',v,ch:wv?wc.reduce((a,x)=>a+x.v*x.ch,0)/wv:null,n:sm.length,lst:sm.map(x=>x.u||x.t).join(', ')}).sort((a,b)=>b.v-a.v)}}const W=360,H=170,tot=L.reduce((a,x)=>a+x.v,0),out=[];
 (function sq(list,x,y,w,h){if(!list.length)return;if(list.length==1){out.push({it:list[0],x,y,w,h});return}const s=list.reduce((a,z)=>a+z.v,0);let acc=0,k=0;for(;k<list.length-2;k++){acc+=list[k].v;if(acc>=s/2)break}/* siempre parte en dos: nunca se repite la misma lista */const A=list.slice(0,k+1),Bl=list.slice(k+1),fa=A.reduce((a,z)=>a+z.v,0)/s;
  if(w>=h){sq(A,x,y,w*fa,h);sq(Bl,x+w*fa,y,w*(1-fa),h)}else{sq(A,x,y,w,h*fa);sq(Bl,x,y+h*fa,w,h*(1-fa))}})(L,0,0,W,H);
 const col=heatCol;
 return`<div class="card" style="margin-top:12px"><div class="hoyt"><b>Mapa de calor</b><span class="mutc" style="font-size:14px">tamaño = peso · color = variación</span></div><div class="tmap" style="aspect-ratio:${W}/${H}">${out.map(({it,x,y,w,h})=>{const a=w*h,sz=a>9000&&w>70?' xl':a>3500&&w>50?' lg':w>30&&h>18?'':w<20&&h>w*1.6?' xs vt':' xs',nr=!/xs/.test(sz)&&w<String(it.u||it.t).length*(a>9000?12:a>3500?10.5:9)+6?' nr':'',pc=it.ch!=null?(it.ch>=0?'+':'−')+String(Math.abs(it.ch).toFixed(1)).replace('.',',')+'%':'';return`<button class="tmc${sz}${nr}${it.oth?' oth':''}" ${it.oth?'data-sec="i"':`data-hp="${it.i}"`} style="left:${x/W*100}%;top:${y/H*100}%;width:${w/W*100}%;height:${h/H*100}%;background:${col(it.ch)}" title="${esc(it.oth?it.n+' tenencias chicas: '+it.lst:it.t)} · ${pc0(it.v/tot*100)} de la cartera${pc?' · '+pc+' hoy':''}"><b>${esc(it.u||it.t)}</b>${w>36&&h>32&&pc?`<small>${pc}</small>`:''}</button>`}).join('')}</div></div>`}
/* escalera de cobros: próximos 24 meses */
function ladder(){try{const ks=[];for(let i=0;i<24;i++)ks.push(mAdd(NOWK,i));const F=flows(TODAY),Rf=S.inv.rsu?rsuFlows(TODAY).filter(f=>f.ty=='d'):[],sum=(L,k,fn)=>L.filter(f=>f.d.slice(0,7)==k&&fn(f)).reduce((a,f)=>a+f.x,0);
 const r=ks.map(k=>sum(F,k,f=>f.ty=='r'||f.ty=='p')),a=ks.map(k=>sum(F,k,f=>f.ty=='k'||f.ty=='q')),d=ks.map(k=>sum(Rf,k,()=>1));if(![...r,...a,...d].some(Boolean))return'';
 const tt=ks.map((_,i)=>r[i]+a[i]+d[i]),best=tt.indexOf(Math.max(...tt));
 return`<div class="chart" style="margin-top:12px"><h3>Escalera de cobros</h3><div class="cs">Próximos 24 meses · US$ · el más fuerte: ${mLab(ks[best])} (${usd(tt[best])})</div><div class="hsc">${barChart({cats:ks.map(k=>MES[+k.slice(5,7)-1][0]+(k.slice(5,7)=='01'?"'"+k.slice(2,4):'')),stacked:true,minW:20,H:160,fy:q=>usdS(q).replace('US$ ',''),aria:'Cobros próximos 24 meses',series:[{n:'Renta',col:'var(--c3)',vals:r},{n:'Capital',col:'var(--c1)',vals:a},{n:'Dividendos RSU',col:'var(--c2)',vals:d}],tip:i=>({t:mLab(ks[i]),r:[['var(--c3)','Renta',usd(r[i])],['var(--c1)','Capital',usd(a[i])],['var(--c2)','Dividendos RSU',usd(d[i])]]})})}</div><div class="calk" style="justify-content:flex-start"><span><i style="background:var(--c3)"></i>Renta</span><span><i style="background:var(--c1)"></i>Capital</span><span><i style="background:var(--c2)"></i>Dividendos RSU</span></div></div>`}catch(e){return''}}
/* ONs: curva de TIR contra plazo */
function tirCurve(rows){const P=rows.map(r=>{const t=onTir(r),y=r.vto?(Date.parse(r.vto)-Date.parse(TODAY))/(365.25*864e5):null;return t!=null&&y>0&&t>-5&&t<40?{r,t,y}:null}).filter(Boolean);if(P.length<4)return'';
 const W=370,H=190,Lp=36,R=10,T=10,B=24,xm=Math.ceil(Math.max(...P.map(p=>p.y))),tk=ticks(Math.min(0,...P.map(p=>p.t)),Math.max(...P.map(p=>p.t))),y0=tk[0],y1=tk[tk.length-1],X=v=>Lp+v/xm*(W-Lp-R),Y=v=>T+(1-(v-y0)/(y1-y0||1))*(H-T-B);
 const n=P.length,sx=P.reduce((a,p)=>a+Math.log(1+p.y),0),sy=P.reduce((a,p)=>a+p.t,0),sxx=P.reduce((a,p)=>a+Math.log(1+p.y)**2,0),sxy=P.reduce((a,p)=>a+Math.log(1+p.y)*p.t,0),bb=(n*sxy-sx*sy)/((n*sxx-sx*sx)||1),aa=(sy-bb*sx)/n,fit=x=>aa+bb*Math.log(1+x);
 let g='';tk.forEach(q=>{g+=`<line class="gl" x1="${Lp}" x2="${W-R}" y1="${Y(q)}" y2="${Y(q)}"/><text class="ax" x="${Lp-5}" y="${Y(q)+3}" text-anchor="end">${q}%</text>`});
 for(let x=0;x<=xm;x+=Math.max(1,Math.ceil(xm/6)))g+=`<text class="ax" x="${X(x)}" y="${H-6}" text-anchor="middle">${x}a</text>`;
 g+=`<path d="M${Array.from({length:30},(_,i)=>{const x=.1+i*(xm-.1)/29;return`${X(x).toFixed(1)},${Y(fit(x)).toFixed(1)}`}).join('L')}" fill="none" style="stroke:var(--mut)" stroke-width="1.4" stroke-dasharray="4 4"/>`;
 P.sort((a,b)=>a.r.mine-b.r.mine).forEach(p=>{const ab=p.t-fit(p.y);g+=`<circle cx="${X(p.y).toFixed(1)}" cy="${Y(p.t).toFixed(1)}" r="${p.r.mine?6:4}" class="tcd${p.r.mine?' mine':''}" style="fill:${p.r.mine?'var(--acc)':ab>0?'var(--up)':'var(--c4)'}" data-on="${p.r.k}" data-tip="${tipA({t:p.r.sym+' · '+(p.r.emi||''),r:[['','TIR',pcs(p.t)],['','Ley',p.r.ley||'s/d'],['','Vence',p.r.vto?fd(p.r.vto):'—'],['',ab>=0?'Sobre la curva':'Bajo la curva',(ab>=0?'+':'−')+Math.abs(ab).toFixed(2).replace('.',',')+' pp']]})}"/>`});
 return`<div class="chart" style="margin-top:12px"><h3>Curva de rendimientos</h3><div class="cs">TIR contra años al vencimiento, con la curva promedio · <span style="color:var(--up)">●</span> rinde más que la curva para su plazo · <span style="color:var(--acc)">●</span> las tuyas · tocá un punto</div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Curva de TIR">${g}</svg></div>`}
/* misma escala de color para todos los mapas de variación */
const heatCol=c=>c==null?'rgba(127,140,170,.35)':`color-mix(in srgb,var(${c>=0?'--hup':'--hdn'}) ${Math.min(92,22+Math.abs(c)*26)}%,var(--panel2))`;
/* notas largas: plegadas detrás de un ⓘ para que la pantalla quede limpia */
function noteFold(){const app=$('#app');if(!app)return;lgtSet();
 const L=[...app.querySelectorAll('.note')].filter(n=>!n.closest('.sheet')&&(n.closest('.ntd')||n.textContent.trim().length>=110));L.forEach(n=>n.classList.add('nfd'));
 document.querySelectorAll('.nfi').forEach(b=>b.remove());if(!L.length)return;
 const b=document.createElement('button');b.type='button';b.className='nfi';b.dataset.nfi='1';b.setAttribute('aria-label',nfiT());b.title=nfiT();b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>';
 /* con encabezado: al lado del título. Sin encabezado: junto a volver, en la tarjeta principal o al final */
 if(getComputedStyle($('header .hrow')).display!='none')return void document.querySelector('header .ttl').appendChild(b);
 const p=app.querySelector('.gbr')||app.querySelector('.hero .k,.ihero .k');if(p&&!p.closest('button'))return void p.appendChild(b);
 b.classList.add('end');b.insertAdjacentText('beforeend',nfiT());app.appendChild(b)}
/* una sola ⓘ por pantalla: todas las explicaciones juntas en una hoja */
const nfiT=()=>{const n=$('#app .ntd');return n?n.dataset.nt:'Cómo se calcula'};
function nfiSheet(){mfn=null;const L=[...$('#app').querySelectorAll('.note.nfd')];let last='';
 const ttl=n=>{const c=n.closest('.chart,.card,details,.list,.grp,.gsec,.hero');const h=c&&c.querySelector('h3,h2,summary,.k,.hoyt b');return h?h.textContent.replace(/\s+/g,' ').trim():''};
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('info')}<div><h2>${nfiT()}</h2></div></div><div class="nfil">${L.map(n=>{let t=ttl(n);if(t==last)t='';else last=t;return`<div class="nfit">${t?`<b>${esc(t)}</b>`:''}<div class="note">${n.innerHTML}</div></div>`}).join('')}</div><div class="btns"><button class="pr" data-close="1">Listo</button></div></div></div>`}
/* título grande estilo iOS: arriba de la pantalla; al bajar se achica y queda en el encabezado */
function lgtSet(){const app=$('#app'),hd=document.querySelector('header');if(!app||!hd)return;const old=app.querySelector(':scope>.lgt');if(old)old.remove();hd.classList.remove('lgv');return;
 /* con pestañas en el encabezado el título grande quedaría debajo de ellas: ahí no va */if(!S||!SESSION||sec=='h'||!$('#tabs').hidden||!$('#sub').hidden){if(old)old.remove();hd.classList.remove('lgv');return}
 let el=old;if(!el){el=document.createElement('div');el.className='lgt';const bk=app.querySelector(':scope>.gbk');bk?bk.after(el):app.prepend(el)}
 el.innerHTML=`<h2>${esc($('#ht').textContent)}</h2>`;lgtScroll()}
function lgtScroll(){const hd=document.querySelector('header'),el=document.querySelector('#app>.lgt');if(!hd)return;if(!el){hd.classList.remove('lgv');return}
 const hb=hd.getBoundingClientRect().bottom,r=el.querySelector('h2').getBoundingClientRect();hd.classList.toggle('lgv',r.bottom>hb+2)}
addEventListener('scroll',lgtScroll,{passive:true});
/* números que se cuentan al cambiar */
let CNTP={};
function cntRun(){if(HIDE)return;document.querySelectorAll('[data-cnt]').forEach(el=>{const k=el.dataset.cnt,v=+el.dataset.v,f=el.dataset.f,pv=CNTP[k];CNTP[k]=v;if(pv==null||!isFinite(v)||Math.abs(pv-v)<.5||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const fm=f=='usd0'?(q=>'<small>US$</small>'+nfu.format(Math.round(q))):f=='sm'?(q=>(q<0?'−':'')+(CURM=='usd'?'US$ '+short(Math.abs(q)/mepE()):'$ '+short(Math.abs(q)))):(q=>nfu.format(Math.round(q)));const t0=performance.now(),fin=el.innerHTML;
 const st=now=>{const p=Math.min(1,(now-t0)/550),e=1-Math.pow(1-p,3);if(!el.isConnected)return;if(p<1){el.innerHTML=fm(pv+(v-pv)*e);requestAnimationFrame(st)}else el.innerHTML=fin};requestAnimationFrame(st)})}
/* ---------- interruptor de moneda ---------- */
const curSeg=()=>`<div class="curseg" role="group" aria-label="Moneda"><span>Ver montos</span>${[['nat','Como vienen'],['ars','En $'],['usd','En US$']].map(([k,l])=>`<button class="${CURM==k?'on':''}" data-curm="${k}">${l}</button>`).join('')}</div>`;
/* compartir un tile como imagen: se arma en el teléfono y abre la hoja de compartir del iPhone (WhatsApp, Mensajes, etc.) */
function shareImg(o){const cs=getComputedStyle(document.documentElement),cv=(k,f)=>(cs.getPropertyValue(k)||'').trim()||f,F='-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Arial,sans-serif';
 const bg=cv('--bg','#0a0f1a'),pan=cv('--panel','#0f1726'),fg=cv('--fg','#e6ebf4'),mut=cv('--mut','#97a3b8'),col=o.col?cv(o.col,fg):null;
 const W=1080,H=1080,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
 const fit=(t,font,max)=>{let sz=parseInt(font.match(/(\d+)px/)[1]);g.font=font;while(g.measureText(t).width>max&&sz>20){sz-=4;g.font=font.replace(/\d+px/,sz+'px')}};
 g.fillStyle=bg;g.fillRect(0,0,W,H);rr(80,150,W-160,H-300,64);g.fillStyle=pan;g.fill();
 if(col){g.save();g.clip();g.globalAlpha=.13;g.fillStyle=col;g.fillRect(0,0,W,H);g.restore();rr(80,150,W-160,H-300,64);g.lineWidth=3;g.strokeStyle=col;g.globalAlpha=.45;g.stroke();g.globalAlpha=1}
 const X=150,MW=W-2*X;g.textBaseline='alphabetic';
 g.fillStyle=mut;fit(o.t,'600 44px '+F,MW);g.fillText(o.t,X,280);if(o.meta){g.font='500 34px '+F;fit(o.meta,'500 34px '+F,MW);g.fillText(o.meta,X,336)}
 g.fillStyle=fg;fit(o.big,'700 120px '+F,MW);g.fillText(o.big,X,520);
 if(o.line){g.fillStyle=col||mut;fit(o.line,'700 60px '+F,MW);g.fillText(o.line,X,628)}
 if(o.ctx){g.fillStyle=mut;fit(o.ctx,'500 40px '+F,MW);g.fillText(o.ctx,X,708)}
 g.fillStyle=mut;g.font='600 34px '+F;g.globalAlpha=.8;g.fillText('Finanzas Gonzo',X,H-200);g.globalAlpha=1;
 const u=c.toDataURL('image/png'),b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new File([a],(o.fn||'finanzas')+'-'+TODAY+'.png',{type:'image/png'})}
function shareGo(file,txt){if(file&&navigator.canShare&&navigator.canShare({files:[file]}))return navigator.share({files:[file]}).catch(e=>{if(e&&e.name!='AbortError')window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank')});
 window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank')}
const diaLargo=()=>{const d=new Date(TODAY+'T12:00:00').toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'});return d.charAt(0).toUpperCase()+d.slice(1)};
const unesc=h=>{const t=document.createElement('textarea');t.innerHTML=h||'';return t.value};
function cartShare(){let P=null;try{P=S.inv?port():null}catch(e){}if(!P||!P.T)return toast('Todavía no hay datos de la cartera para compartir',{undo:false});
 const dP=P.D/(P.T-P.D)*100,up=dP>=0,pc=(up?'+':'−')+String(Math.abs(dP).toFixed(2)).replace('.',',')+'%',m=mepE();
 const tot=CURM=='ars'?nf.format(Math.round(P.T*m)):'US$ '+nfu.format(Math.round(P.T)),dif=(up?'+':'−')+(CURM=='ars'?nf.format(Math.round(Math.abs(P.D)*m)):'US$ '+nfu.format(Math.round(Math.abs(P.D))));
 const ctx=unesc(dayCtx(P,dP)),txt='Mi cartera hoy: '+(HIDE?'':tot+' · '+dif+' · ')+pc+(ctx?' ('+ctx+')':'');let f=null;
 try{f=shareImg({t:'Mi cartera',meta:diaLargo()+' · '+pxStamp(),big:HIDE?'•••':tot,line:(HIDE?'':dif+' · ')+pc+' hoy',ctx,col:up?'--up':'--dn',fn:'cartera'})}catch(e){}shareGo(f,txt)}
/* datos visibles de un tile, para compartir o copiar */
function tileData(el){const q=s=>{const n=el.querySelector(s);return n?n.textContent.replace(/\s+/g,' ').trim():''},sm=el.querySelector('small'),st=sm&&sm.querySelector('.stamp');
 let t=sm?sm.textContent:'';if(st)t=t.replace(st.textContent,'');t=t.replace('›','').replace(/\s+/g,' ').trim().replace(/·\s*$/,'').trim();
 const big=q('b'),line=q(':scope>span'),ctx=q('.dctx'),cl=el.classList,col=cl.contains('dn')?'--dn':cl.contains('up')?'--up':cl.contains('wr')?'--warn':null;
 return{t,big,line,ctx,col,txt:t+': '+big+(line?' · '+line:'')+(ctx?' ('+ctx+')':'')}}
/* mantener apretado un tile: menú con Ver detalle · Compartir · Copiar (como en iOS) */
let LPX=0,LPEL=null,LPHOLD=0;const LPSEL='#app .hyt,#app .hyrsu,#app .hero.hy1';
function lpOpen(el){LPEL=el;LPX=Date.now();LPHOLD=1;mfn=null;el.classList.remove('lpp');try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}
 const pv=el.cloneNode(true);pv.removeAttribute('data-sec');pv.removeAttribute('data-grp');pv.removeAttribute('data-mview');pv.removeAttribute('data-shr');pv.querySelectorAll('[data-sec],[data-grp],[data-cnt]').forEach(n=>{n.removeAttribute('data-sec');n.removeAttribute('data-grp');n.removeAttribute('data-cnt')});
 const ic={go:'<path d="M9 6l6 6-6 6"/>',sh:'<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',cp:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'};
 const it=[['go','Ver detalle'],['sh','Compartir'],['cp','Copiar']];
 $('#ov').innerHTML=`<div class="ov lpov" data-close="1"><div class="lpw" role="dialog" aria-modal="true" aria-label="Opciones"><div class="lppv" aria-hidden="true">${pv.outerHTML.replace(/^<button/,'<div').replace(/<\/button>$/,'</div>')}</div><div class="lpm">${it.map(([k,l])=>`<button data-lpa="${k}"><span>${l}</span><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ic[k]}</svg></button>`).join('')}</div></div></div>`}
function lpAct(k){const el=LPEL;closeSheet();if(!el||!el.isConnected)return;LPX=0;
 if(k=='go')return el.click();
 if(k=='sh'){if(el.dataset.shr=='cart')return cartShare();const D=tileData(el);let f=null;try{f=shareImg({t:D.t,meta:diaLargo(),big:D.big,line:D.line,ctx:D.ctx,col:D.col})}catch(e){}return shareGo(f,D.txt)}
 if(k=='cp'){const D=tileData(el),old=()=>{const t=document.createElement('textarea');t.value=D.txt;t.setAttribute('readonly','');t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}t.remove();toast(ok?'Copiado':'No se pudo copiar',{undo:false})};
  try{navigator.clipboard.writeText(D.txt).then(()=>toast('Copiado',{undo:false}),old)}catch(e){old()}}}
(()=>{let tm=null,el=null,x0=0,y0=0,pt=null;const stop=()=>{clearTimeout(tm);clearTimeout(pt);if(el)el.classList.remove('lpp');el=null};
 document.addEventListener('pointerdown',e=>{if(e.button||!S)return;const t=e.target.closest&&e.target.closest(LPSEL);if(!t)return;el=t;x0=e.clientX;y0=e.clientY;pt=setTimeout(()=>el&&el.classList.add('lpp'),120);tm=setTimeout(()=>{const t2=el;stop();if(t2)lpOpen(t2)},480)},{passive:true});
 document.addEventListener('pointermove',e=>{if(el&&Math.hypot(e.clientX-x0,e.clientY-y0)>9)stop()},{passive:true});
 ['pointerup','pointercancel','scroll'].forEach(ev=>addEventListener(ev,stop,{passive:true,capture:true}));
 addEventListener('pointerup',()=>{if(LPHOLD){LPHOLD=0;LPX=Date.now()}},{passive:true,capture:true});
 document.addEventListener('contextmenu',e=>{const t=e.target.closest&&e.target.closest(LPSEL);if(!t)return;e.preventDefault();if(Date.now()-LPX>800){stop();lpOpen(t)}});
 document.addEventListener('click',e=>{if(Date.now()-LPX<700&&!(e.target.closest&&e.target.closest('.lpw'))){e.stopPropagation();e.preventDefault()}},true)})();
/* contexto de la variación del día: si es el mejor/peor del mes y qué la explica */
function dayCtx(P,dp){if(dp==null||!P||!P.items)return'';const o=[];
 try{const ks=Object.keys((HIST&&HIST.pts)||{}).filter(k=>k.slice(0,7)==NOWK&&k<TODAY).sort(),ch=[];for(let i=1;i<ks.length;i++){const a=HIST.pts[ks[i-1]][0],b=HIST.pts[ks[i]][0];if(a&&b)ch.push((b/a-1)*100)}
  if(ch.length>=3){if(dp>0&&dp>Math.max(...ch))o.push('mejor día del mes');else if(dp<0&&dp<Math.min(...ch))o.push('peor día del mes')}}catch(e){}
 try{const L=P.items.filter(x=>x.ch!=null&&x.v&&!x.cash&&!noMkt(x))/* contratos y fondos: sin mercado secundario, no cuentan */.map(x=>({x,c:x.v-x.v/(1+x.ch/100)})).filter(z=>dp>=0?z.c>0:z.c<0).sort((a,b)=>Math.abs(b.c)-Math.abs(a.c));
  if(L.length){const z=L[0];o.push((dp>=0?'empujó ':'pesó ')+(z.x.u||z.x.t)+' '+(z.x.ch>=0?'+':'−')+String(Math.abs(z.x.ch).toFixed(1)).replace('.',',')+'%')}}catch(e){}
 return esc(o.join(' · '))}
/* tema y modo privado automático */
const themeGet=()=>{try{return localStorage.getItem('fin-theme')||'auto'}catch(e){return'auto'}};
function themeApply(){const t=themeGet(),r=document.documentElement;if(t=='auto')delete r.dataset.theme;else r.dataset.theme=t;const light=t=='light'||t=='auto'&&matchMedia('(prefers-color-scheme: light)').matches,mt=document.querySelector('meta[name=theme-color]');if(mt)mt.content=light?'#f3f5f9':'#0a0f1a'}
themeApply();try{matchMedia('(prefers-color-scheme: light)').addEventListener('change',themeApply)}catch(e){}
const ahGet=()=>{try{return localStorage.getItem('fin-ahide')||'off'}catch(e){return'off'}};
(()=>{let idle=null,hid=0;const arm=()=>{clearTimeout(idle);if(ahGet()=='idle'&&!HIDE)idle=setTimeout(()=>{if(!HIDE&&S){HIDE=true;drawEye();render();toast('Montos ocultos por inactividad · tocá el ojo para verlos',{undo:false})}},120e3)};
 ['pointerdown','keydown','scroll'].forEach(ev=>addEventListener(ev,arm,{passive:true}));
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden'){hid=Date.now();return}if(ahGet()=='open'&&Date.now()-hid>60e3&&!HIDE&&S){HIDE=true;drawEye();render()}arm()});
 if(ahGet()=='open')HIDE=true;arm()})();
/* gráficos: arrastrar el dedo para recorrer los valores */
(()=>{let sx=0,sy=0,on=false,scrub=false;
 document.addEventListener('touchstart',e=>{const g=e.target.closest&&e.target.closest('[data-tip]');on=!!(g&&g.closest('svg'));scrub=false;if(!on)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 document.addEventListener('touchmove',e=>{if(!on)return;const t=e.touches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(!scrub){if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.2)scrub=true;else if(Math.abs(dy)>10){on=false;return}else return}
  e.preventDefault();const el=document.elementFromPoint(t.clientX,t.clientY),g=el&&el.closest&&el.closest('[data-tip]');if(g)showTip(g,t.clientX,t.clientY)},{passive:false});
 document.addEventListener('touchend',()=>{on=false;scrub=false},{passive:true})})();
/* ---------- Botón + global ---------- */
function fabSheet(){mfn=null;const it=[['docup','⇪','Subir PDF o Excel','Tarjeta, factura, recibo o Cocos'],['add','＋','Gasto o ingreso','Agregar un concepto en Gastos'],['pend','✓','Marcar pagos','Lo pendiente de este mes'],['cal','▦','Calendario del mes','Vencimientos y cobros día por día'],['tk','◎','Agregar a la cartera','CEDEAR, ON, bono o fondo']];if(sec=='d')it.unshift(['fx','$','Compra o venta de dólares','Se suma sola en Gastos']);
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('plus')}<div><h2>¿Qué querés hacer?</h2></div></div><div class="fabg">${it.map(([k,ic,t,sub])=>`<button data-fabgo="${k}"><span class="fic">${ic}</span><b>${t}</b><small>${sub}</small></button>`).join('')}</div><div class="btns"><button data-close="1">Cancelar</button></div></div></div>`}
function fabGo(k){closeSheet();if(k=='fx')return fxEdit(null);if(k=='docup'){DOCBK=false;return docUpload()}if(k=='srch')return srchOpen();
 if(k=='tk'){sec='i';render();return openSearch()}
 const nm=NOWM();sec='g';tab='mes';if(yr!=nm.y){yr=nm.y;if(!S.y[yr])ensure(yr)}mo=nm.m;
 if(k=='pend'){MVIEW='eg';MFIL='pend';try{localStorage.setItem('fin-mfil','pend')}catch(e){}}
 if(k=='cal')MVIEW='cal';if(k=='add')MVIEW='eg';try{localStorage.setItem('fin-mview',MVIEW)}catch(e){}
 render();scrollTo(0,0);if(k=='add')mfabSheet()}
/* cobro del día: entrar a Cobros lo da por visto; vuelve recién el próximo día que cobres algo */
const cashToday=()=>!!S.inv&&(flows(TODAY).some(f=>f.d==TODAY)||(S.inv.rsu?rsuFlows(TODAY).some(f=>f.d==TODAY):false));
function cashMark(){if(S.cashSeen==TODAY||!cashToday())return;S.cashSeen=TODAY;setTimeout(save,0)}
/* puntitos en la barra de abajo */
function navDots(){if(!S||!SESSION)return;let g=false,i=false,dc=false;try{dc=docMonth(NOWK).some(x=>!x.ok&&!x.skip&&+TODAY.slice(8,10)>=x.day)}catch(e){}try{g=gDue().length>0||TCIN.length>0}catch(e){}
 try{i=S.cashSeen!=TODAY&&cashToday()}catch(e){}
 const set=(k,on)=>{const b=document.querySelector('#nav>button[data-grp="'+k+'"]');if(b)b.classList.toggle('ndot',!!on)};set('x',g);set('g',dc);set('i',false);/* cobro del día: el punto va en el submenú Cobros, no en Cartera */document.querySelectorAll('#sub [data-sec="c"],#nav [data-nv="c|"]').forEach(b=>b.classList.toggle('dot',!!i))}
/* ---------- Gastos · Mes: por rubro, por día o calendario ---------- */
let MVIEW=(()=>{try{const v=localStorage.getItem('fin-mview')||'res';return v=='cat'?'res':v}catch(e){return'res'}})(),CALD=null;
function calEvents(k){const E=[],inM=d=>d&&d.slice(0,7)==k,k0=k+'-01';
 try{if(S.inv){flows(k0).filter(f=>inM(f.d)).forEach(f=>E.push({d:f.d,t:({r:'Renta',k:'Amortización',p:'Cupón nota',q:'Vence nota'})[f.ty]+' · '+f.t,v:usd(f.x),c:'up',done:f.d<TODAY}));if(S.inv.rsu)rsuFlows(k0).filter(f=>inM(f.d)).forEach(f=>E.push({d:f.d,t:(f.ty=='v'?'Vesting':'Dividendo')+' RSU '+RTK(),v:usd(f.x),c:'up',done:f.d<TODAY}))}}catch(e){}
 try{tcCfg().cards.forEach(C=>((S.tc.res&&S.tc.res[C.id])||[]).forEach(R=>{if(!inM(R.vto))return;let a=null;try{a=tcParts(R).pay}catch(e){}E.push({d:R.vto,t:'Tarjeta '+C.n,v:a!=null?money(a)+(R.usd?' + US$ '+f2u(R.usd):''):'',c:'dn',done:!!tcRow(C,k).paid,go:'tc'})}))}catch(e){}
 try{((S.bills&&S.bills.list)||[]).forEach(b=>{const P=billPay(b),c=billCfg(b.prov);if(!inM(P.d))return;const x=S.y[k.slice(0,4)]&&S.y[k.slice(0,4)].find(z=>z.n==c.row);E.push({d:P.d,t:billNm(b.prov),v:money(P.a),c:'dn',done:!!(x&&x.p[+k.slice(5,7)-1]),go:'fac'})})}catch(e){}
 try{const L=loan(),d0=new Date(L.first+'T12:00:00');for(let i=0;i<L.n;i++){const d=new Date(d0);d.setMonth(d0.getMonth()+i);const s=d.toISOString().slice(0,10);if(inM(s)){const q=loanRowQ(L,k);E.push({d:s,t:'Cuota hipotecario',v:q?money(q):'',c:'dn',done:s<TODAY,go:'uva'});break}}}catch(e){}
 try{(S.pays||[]).forEach(x=>{if(inM(x.fp))E.push({d:x.fp,t:'Sueldo'+(x.per?' de '+MESL[+x.per.slice(5,7)-1].toLowerCase():''),v:money(x.neto||0),c:'up',done:x.fp<=TODAY,go:'sue'})})}catch(e){}
 try{if(k>=NOWK)docMonth(k).filter(x=>!x.ok&&!x.skip).forEach(x=>{const dd=Math.min(x.day||1,28);E.push({d:k+'-'+String(dd).padStart(2,'0'),t:'Llega '+x.n,v:'',c:'nt',doc:1,go:'docs'})})}catch(e){}
 return E.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)}
const mDayV=()=>{try{return localStorage.getItem('fin-mday')=='dia'?'dia':'cal'}catch(e){return'cal'}};
/* un solo botón para las fechas del mes; adentro se elige calendario o lista */
const mviewSeg=()=>{const dy=MVIEW=='dia'||MVIEW=='cal';return`<div class="mvw2"><div class="seg mvw">${[['res','Resumen'],['in','Ingresos'],['eg','Egresos']].map(([k,l])=>`<button class="${MVIEW==k?'on':''}" data-mview="${k}">${l}</button>`).join('')}</div><button class="mvi${dy?' on':''}" data-mview="${dy?MVIEW:mDayV()}" aria-label="Fechas del mes" aria-pressed="${dy}" title="Fechas del mes"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></button></div>${dy?`<div class="seg mvd">${[['cal','Calendario'],['dia','Lista por día']].map(([k,l])=>`<button class="${MVIEW==k?'on':''}" data-mview="${k}">${l}</button>`).join('')}</div>`:''}`};
/* encabezado del mes en grande (Resumen, Ingresos y Egresos) */
function mrSt(){const k=ymK(yr,mo),cur=k==NOWK,ld=new Date(yr,mo+1,0).getDate(),left=cur?ld-(+TODAY.slice(8,10)):0;return cur?(left?`faltan ${left} ${left==1?'día':'días'}`:'último día'):k<NOWK?'mes pasado':'por venir'}
/* mes en grande con flechas (reemplaza la fila de meses): tocá el nombre para elegir otro mes, deslizá para pasar */
function mMonthPc(y,m){const rs=(S.y[y]||[]).filter(x=>!(x.end!=null&&m>=x.end)&&x.a[m]);return{n:rs.length,c:rs.filter(x=>x.p[m]).length}}
/* cambiar de año: un año sin datos no se crea solo; se pide confirmación */
let YRM=null;
function yrGo(y,m){if(S.y[y]){yr=y;if(m!=null)mo=m;render();const a=$('#app');a.classList.remove('sw-l','sw-r');void a.offsetWidth;a.classList.add(m===0||y>yr?'sw-l':'sw-r');return true}
 const ks=Object.keys(S.y).map(Number),mx=Math.max(...ks);if(y<Math.min(...ks)){toast('No hay datos de '+y);return false}if(y>mx+1){toast('Primero empezá '+(mx+1));return false}
 YRM=m!=null?m:null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('cal')}<div><h2>${y}</h2><div class="m">Todavía sin datos</div></div></div><p class="note" style="margin:6px 0 16px">Lo empiezo con tus gastos fijos e ingresos que se repiten de ${y-1}, como hacía hasta ahora. Después podés editar cualquier monto.</p><div class="btns"><button data-close="1">Ahora no</button><button class="pr" data-yrnew="${y}">Empezar ${y}</button></div></div></div>`;return false}
/* Mes o Año, en el mismo renglón que las flechas */
const gTog=()=>`<div class="seg gtog">${[['mes','Mes'],['anio','Año']].map(([k,l])=>`<button class="${tab==k?'on':''}" data-tab="${k}" aria-pressed="${tab==k}">${l}</button>`).join('')}</div>`;
function yNav(){let full=0,any=0;for(let i=0;i<12;i++){const T=tot(i);if(T.n){any++;if(!T.pend)full++}}const cy=now.getFullYear(),st=yr==cy?'en curso':yr<cy?(full>=12?'año cerrado ✓':'por cerrar'):'por venir';
 const ch='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
 return`<div class="mnav"><div class="mnbx"><div class="mnt"><small>${st}</small><b>${yr}</b></div><div class="mnp keep"><b>${full} de 12</b><small>meses cerrados</small></div><div class="mncp"><button class="mnb" data-yr="-1" aria-label="Año anterior"${S.y[yr-1]?'':' disabled'}>${ch}</button><button class="mnb nx" data-yr="1" aria-label="Año siguiente">${ch}</button></div></div>${gTog()}</div>`}
function mBar(){const ch='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
 return`<div class="mbar"><button class="mnb" data-mstep="-1" aria-label="Mes anterior">${ch}</button><button class="mbt" data-mpick="1" aria-label="Elegir mes"><b>${MESL[mo]} ${yr}</b><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button><button class="mnb nx" data-mstep="1" aria-label="Mes siguiente">${ch}</button></div>`}
/* el mismo selector, por año: ys son los años con datos; las flechas no pasan de ahí ni del año en curso */
function yBar(ys,y=yr,at='data-yr'){const L=ys.concat(now.getFullYear()),ch='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
 return`<div class="mbar"><button class="mnb" ${at}="-1" aria-label="Año anterior"${y<=Math.min(...L)?' disabled':''}>${ch}</button><span class="mbt"><b>${y}</b></span><button class="mnb nx" ${at}="1" aria-label="Año siguiente"${y>=Math.max(...L)?' disabled':''}>${ch}</button></div>`}
/* avance de un mes para la hoja de meses: en Tarjetas, cuántas están pagas; en el resto, lo confirmado en Gastos */
function mDone(y,i){if(sec=='g'&&(tab=='tc'||tab=='con')){try{const k=ymK(y,i),L=tcCfg().cards.map(C=>tcMonth(C,k)).filter(M=>M.paid||M.a||M.u);return{n:L.length,c:L.filter(M=>M.paid).length}}catch(e){}}return mMonthPc(y,i)}
function mNav(){const k=ymK(yr,mo),P=mMonthPc(yr,mo),pc=P.n?Math.round(P.c/P.n*100):0,st=k==NOWK?mrSt():k<NOWK?(P.n&&P.c>=P.n?'mes cerrado ✓':'por cerrar'):'por venir';
 const ch='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
 return`<div class="mnav"><div class="mnbx"><button class="mnt" data-mpick="1" aria-label="Elegir mes"><small>${yr} · ${st}${P.n&&pc<100?`<i> · ${pc}%</i>`:''}</small><b>${MESL[mo]}<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></b></button><div class="mnp"><b>${pc}%</b><small>${P.c} de ${P.n} confirmados</small></div><div class="mncp"><button class="mnb" data-mstep="-1" aria-label="Mes anterior">${ch}</button><button class="mnb nx" data-mstep="1" aria-label="Mes siguiente">${ch}</button></div></div>${gTog()}</div>`}
function mStep(d){let m=mo+d,y=yr;if(m>11){m=0;y++}if(m<0){m=11;y--}if(y!=yr)return yrGo(y,m);mo=m;render();const a=$('#app');a.classList.remove('sw-l','sw-r');void a.offsetWidth;a.classList.add(d>0?'sw-l':'sw-r');return true}
/* hoja de meses: el año de un vistazo. Mirar otro año no mueve la pantalla hasta que elegís un mes */
let MPY=null;
function mPick(y){MPY=y||yr;const cm=now.getMonth(),cy=now.getFullYear(),tc=sec=='g'&&(tab=='tc'||tab=='con'),sv=sec=='g'&&tab=='mes',here=yr==cy&&mo==cm;
 const ch='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
 const cell=(n,i)=>{const P=mDone(MPY,i),v=P.n?P.c/P.n:0,dn=P.n&&P.c>=P.n,k=ymK(MPY,i),q=sv?msumOf(MPY,i):null,c=q&&(q.i||q.g)?q.est:null,on=i==mo&&MPY==yr,cur=k==NOWK;
  const t=sv?(c==null?'<span>sin datos</span>':`<span class="${Math.abs(c)<1000?'':c>0?'up':'us'}">${c>0?'+':c<0?'−':''}${short(Math.abs(c))}</span>`):`<span>${P.n?P.c+' de '+P.n:'—'}</span>`;
  return`<button class="mpn${on?' on':''}${cur?' cur':''}${k>NOWK?' fut':''}" data-mpk="${i}" aria-label="${n} ${MPY}"${on?' aria-current="true"':''}><b>${n}${dn&&k<=NOWK?'<i>✓</i>':''}</b>${t}${k<=NOWK&&P.n&&!dn?`<em><i style="width:${Math.round(v*100)}%"></i></em>`:''}</button>`};
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet mpsh" role="dialog" aria-modal="true" aria-label="Elegir mes"><div class="mphd"><div><h2>${MPY}</h2><small>${tc?'tarjetas pagas por mes':sv?'lo que ahorrás o usás cada mes':'confirmado por mes'}</small></div><div class="mncp"><button class="mnb" data-mpy="-1" aria-label="Año anterior"${S.y[MPY-1]?'':' disabled'}>${ch}</button><button class="mnb nx" data-mpy="1" aria-label="Año siguiente">${ch}</button></div></div><div class="mpg2">${MESL.map(cell).join('')}</div><div class="btns"><button data-close="1">Cerrar</button>${here?'':`<button class="pr" data-mpnow="1">Ir al mes actual</button>`}</div></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ygo]');if(!b||!S)return;e.stopPropagation();mo=+b.dataset.ygo;tab='mes';MVIEW='res';render();scrollTo(0,0)},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mstep],[data-mpick],[data-mpk],[data-mpy],[data-mpnow],[data-yrnew]');if(!b||!S)return;e.stopPropagation();const d=b.dataset;
 if(d.mstep)return mStep(+d.mstep);if(d.mpy){const y=MPY+(+d.mpy);if(S.y[y])return mPick(y);closeSheet();return yrGo(y)}if(d.mpnow){yr=now.getFullYear();mo=now.getMonth();closeSheet();render();return scrollTo(0,0)}if(d.yrnew){const y=+d.yrnew;ensure(y);save();yr=y;if(YRM!=null)mo=YRM;YRM=null;closeSheet();toast('Empezaste '+y+' con tus gastos fijos');return render()}if(d.mpick)return mPick();if(d.mpk!=null){mo=+d.mpk;if(MPY)yr=MPY;closeSheet();render();scrollTo(0,0)}},true);
function mrHead(st,rb,rs){return`<div class="mrhd"><div class="mrmo"><small>${rb?yr+' · ':''}${st}</small><b>${MESL[mo]}</b></div>${rb?`<div class="mrpc"><b>${rb}</b><small>${rs}</small></div>`:''}</div>`}
/* recuadro de color con una frase corta: título, dato en grande y una aclaración. ic: up, dn, eq, cal */
const SVI={up:'M4 17l6-6 4 4 6-8M15 7h5v5',dn:'M4 7l6 6 4-4 6 8M15 17h5v-5',eq:'M5 9h14M5 15h14',cal:'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4',ok:'M5 12.5l4.5 4.5L19 7'};
const svm=(cls,ic,t,b,u,em)=>`<div class="svm ${cls}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SVI[ic]}"/></svg></i><span><small>${t}</small>${b?`<b>${b}${u?` <u>${u}</u>`:''}</b>`:''}${em?`<em>${em}</em>`:''}</span></div>`;
/* cabecera de lo que se paga: lo que falta en grande y cuánto va pago */
const payHero=(k0,k1,tot,dn,extra,box)=>{const rs=tot-dn;return`<div class="hero hy1 mrhero"><div class="k">${rs>0?k0:k1}</div><div class="hyb">${HIDE?'•••':money(rs>0?rs:tot)}</div><div class="hyx">${rs>0?(dn?`pagaste ${money(dn)} de ${money(tot)}`:'todavía no pagaste nada'):tot?'✓ todo pagado':'sin montos'}${extra||''}</div>${rs>0&&dn?`<div class="iopb"><i style="width:${dn/tot*100}%;background:var(--acc)"></i></div>`:''}${box||''}</div>`};
const dLab=d=>{const n=subDd(TODAY,d),x=new Date(d+'T12:00:00').toLocaleDateString('es-AR',{weekday:'long',day:'numeric'});return n==0?'hoy':n==1?'mañana':n<7&&n>0?'el '+x:'el '+fd(d).slice(0,5)};
/* grupo contraíble dentro de una tarjeta de lista (.iol): título, aclaración, monto y detalle */
const lstG=(key,t,sm,v,body,cls)=>{const op=GOPS.includes(key);return`<div class="gsec${op?'':' closed'}${cls?' '+cls:''}" data-lk="${esc(key)}"><button class="gsh" data-lst="${esc(key)}" aria-expanded="${op}"><span class="gn2"><b>${t}</b>${sm?`<small>${sm}</small>`:''}</span><span class="gv2"><b>${v}</b></span><svg class="gch" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${op?`<div class="list lsd">${body()}</div>`:''}</div>`};
const lstX=()=>`<span class="mfil lsx"><span class="mfx"><button data-gcol="all" aria-label="Contraer todo" title="Contraer todo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l5 5 5-5M7 20l5-5 5 5"/></svg></button><button data-gcol="none" aria-label="Expandir todo" title="Expandir todo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9l5-5 5 5M7 15l5 5 5-5"/></svg></button></span></span>`;
/* contra el mes anterior, en una frase */
const vsMes=(a,b,verb,pn,em)=>{if(!a||!b)return'';const p=(a/b-1)*100;return Math.abs(p)<3?svm('z','eq','Casi igual que en '+pn):svm(p>0?'us':'up',p>0?'up':'dn',verb,Math.round(Math.abs(p))+'% '+(p>0?'más':'menos'),'que en '+pn,em)};
/* la frase del mes: cuánto vas a ahorrar o cuánto vas a necesitar de tus ahorros (los rescates y ventas de dólares ya cargados se descuentan aparte) */
/* MEP del mes: los pasados usan el del cierre de ese mes; el actual y los que vienen, el de hoy */
function mepMes(y,m){const k=ymK(y,m);if(k>=NOWK)return mepE();const e=k+'-'+String(new Date(y,m+1,0).getDate()).padStart(2,'0'),L=(LD&&LD.ser)||[],q=S.msum&&S.msum[k];if(L.length&&L[0][0]<=e)return mepAt(e);return q&&q.mep||null}
function savMsg(by,cap,rate,done,same){if(!by.i&&!by.g)return'';const past=ymK(yr,mo)<NOWK,en=past||done?'En '+MESL[mo].toLowerCase():'Este mes',c=Math.round(cap),u=Math.round(by.u||0),mm=mepMes(yr,mo),ud=mm?'US$ '+nfu.format(Math.round(Math.abs(c)/mm)):'';let cls,t,sub='',ic;
 if(Math.abs(c)<1000){cls='z';t=en+(done?' cerraste justo':past?' estimo que cerraste justo':' estimo que llegás justo');sub='ingresos y gastos iguales';ic='<path d="M5 9h14M5 15h14"/>'}
 else if(c>0){cls='up';t=en+(done?' ahorraste':past?' estimo que ahorraste':' estimo que vas a ahorrar');sub=by.i?'el '+Math.round(rate)+'% de tus ingresos':'';ic='<path d="M4 17l6-6 4 4 6-8M15 7h5v5"/>'}
 else{cls='us';t=en+(done?' usaste':past?' estimo que usaste':' vas a necesitar usar');sub='de tus ahorros'+(u>0?(-c-u>=1000?' · ya cargaste '+money(u):' · ya lo cargaste'):'');ic='<path d="M4 7l6 6 4-4 6 8M15 17h5v-5"/>'}
 if(same&&cls=='us'&&by.i){const pc=Math.round(-rate);return`<div class="svm us"><i><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg></i><span><small>${en}${done||past?' gastaste':' vas a gastar'}</small><b>${pc<1?'un poco más':pc+'% más'} <u>de lo que ingresa</u></b></span></div>`}
 if(same&&cls=='up'&&by.i)return`<div class="svm up"><i><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg></i><span><small>${t}</small><b>${Math.round(rate)}% <u>de tus ingresos</u></b></span></div>`;
 return`<div class="svm ${cls}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg></i><span><small>${t}</small>${cls=='z'?'':`<b>${CURM=='usd'&&!HIDE&&mm?ud:money(Math.abs(c))}${CURM!='usd'&&!HIDE&&mm?` <u>≈ ${ud}</u>`:''}</b>`}${sub?`<em>${sub}</em>`:''}</span></div>`}
/* Ingresos y Egresos: contra el mes anterior y qué rubro explica la diferencia. Sin inversiones ni rescates, que se mueven solos */
function ioMsg(isI){const py=mo?yr:yr-1,pm=mo?mo-1:11,T=isI?'i':'g',by=(y,m)=>{const o={};(S.y[y]||[]).forEach(x=>{if(x.end!=null&&m>=x.end)return;const c=catOf(x),v=x.a[m]||0;if(c.t==T&&v)(o[c.id]=o[c.id]||{c,v:0}).v+=v});return o},sum=o=>Object.values(o).reduce((a,g)=>a+g.v,0);
 if(!S.y[py])return'';const A=by(yr,mo),B=by(py,pm),a=sum(A),b=sum(B);if(!a||!b)return'';const p=(a/b-1)*100,past=ymK(yr,mo)<NOWK,pn=MESL[pm].toLowerCase(),mn=MESL[mo].toLowerCase();
 if(Math.abs(p)<3)return`<div class="svm z"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14M5 15h14"/></svg></i><span><small>${isI?'Ingresos':'Gastos'} casi iguales a los de ${pn}</small></span></div>`;
 const up=p>0,good=isI?up:!up,dl=[...new Set([...Object.keys(A),...Object.keys(B)])].map(k=>({c:(A[k]||B[k]).c,d:(A[k]?A[k].v:0)-(B[k]?B[k].v:0)})).filter(q=>up?q.d>0:q.d<0).sort((x,y)=>Math.abs(y.d)-Math.abs(x.d))[0];
 const pt=p>=200?`${(a/b).toFixed(1).replace('.',',')} veces`:Math.round(Math.abs(p))+'% '+(up?'más':'menos');
 return`<div class="svm ${good?'up':'us'}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${up?'M4 17l6-6 4 4 6-8M15 7h5v5':'M4 7l6 6 4-4 6 8M15 17h5v-5'}"/></svg></i><span><small>${past?'En '+mn+(isI?' te entró':' gastaste'):isI?'Este mes te entra':'Este mes gastás'}</small><b>${pt} <u>${p>=200?'lo de':'que en'} ${pn}</u></b>${dl?`<em>sobre todo por ${esc(dl.c.n)}: ${money(Math.abs(dl.d))} ${up?'más':'menos'}</em>`:''}</span></div>`}
/* Lo ya sacado de Cocos (o ya enviado) es un movimiento real y no se recalcula. Si después cambia la estimación del mes, acá sale la diferencia:
   need = lo que el mes necesita hoy (− sacar, + invertir), did = lo ya hecho, d = need − did (+ sobra, − falta). null si todavía no marcaste nada o el mes ya pasó */
function cocDif(y,m){const C=cocCfg();if(bilCfg().on||!C.on||!C.row||!S.y[y]||ymK(y,m)<NOWK)return null;const R0=S.y[y],cx=R0.find(x=>x.n==C.row),rx=R0.find(isResc),fx=R0.find(x=>x.falt),v=x=>x&&x.a[m]||0,pv=x=>x&&x.p[m]?v(x):0;
 if(!pv(cx)&&!pv(rx))return null;const t=tot(m,y),need=(m?bal(m-1,y).est:S.o[y]||0)+t.i-v(rx)-v(fx)-t.e+v(cx),did=pv(cx)-pv(rx);return{need,did,d:Math.round(need-did),out:pv(rx),inn:pv(cx)}}
/* “Ya lo saqué” / “Ya lo mandé”: suma la diferencia a lo ya hecho */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cocdif]');if(!b||!S)return;e.stopPropagation();const D=cocDif(yr,mo);if(!D||Math.abs(D.d)<1000)return;
 UNDO={s:JSON.stringify(S),at:Date.now()};const up=D.d>0,x=up?rowIn(yr,cocCfg().row)[0]:rowIn(yr,rescRow(),{s:'in',c:'uso'})[0];if(!x)return;
 x.a[mo]=(x.p[mo]?x.a[mo]||0:0)+Math.abs(D.d);x.p[mo]=1;if(x.man&&x.man[mo]!=null)x.man[mo]=x.a[mo];const f=R().find(z=>z.falt);if(f&&!up){f.a[mo]=0;f.p[mo]=0;noMan(f,mo)}loanAuto();save();const y=scrollY;render();scrollTo(0,y);toast(up?'Listo: sumado a lo que mandaste a Cocos':'Listo: sumado a lo que sacaste de Cocos')},true);
/* Mes · Resumen: el mes en grande, el disponible en cuenta y cuánto falta cobrar y pagar (mismo lenguaje que Inicio) */
function mesRes(by,dn,cap,inv,rate,done,b){const live=x=>!(x.end!=null&&mo>=x.end),rs=R().filter(live),sum=(f)=>rs.filter(f).reduce((a,x)=>a+(x.a[mo]||0),0);
 const iT=sum(x=>x.s=='in'),iD=sum(x=>x.s=='in'&&x.p[mo]),eT=sum(x=>x.s!='in'),eD=sum(x=>x.s!='in'&&x.p[mo]),pi=iT-iD,pe=eT-eD;
 const nR=rs.filter(x=>x.a[mo]).length,nC=rs.filter(x=>x.a[mo]&&x.p[mo]).length,k=ymK(yr,mo),cur=k==NOWK,ld=new Date(yr,mo+1,0).getDate(),left=cur?ld-(+TODAY.slice(8,10)):0;
 const st=cur?(left?`faltan ${left} ${left==1?'día':'días'}`:'último día'):k<NOWK?(nC>=nR&&nR?'mes cerrado ✓':'por cerrar'):'por venir',pc=nR?Math.round(nC/nR*100):0;
 const pdR=eT?eD/eT:1,sg=n=>HIDE?'•••':(n<0?'−':'')+money(Math.abs(n)),ss=n=>HIDE?'•••':(n<0?'−':'')+'$ '+short(Math.abs(n));
 const tile=(kk,l,p,d,t,c)=>`<button class="hyt mrt${p?'':' ok'}" data-mview="${kk}"><small>${l} ›</small><b class="${p?'':'pos'}">${p?ss(p):'✓'}</b><span>${t?(p?'de $ '+short(t)+' en total':(kk=='in'?'todo cobrado':'todo pagado')):'sin montos'}</span><i class="mrbb"><i style="width:${t?Math.min(100,d/t*100):0}%;background:var(${c})"></i></i></button>`;
 /* lo que sobra cada mes (ni gastado ni invertido) se suma al anterior; lo pendiente cuenta como hecho. Lo confirmado hasta hoy está en Inicio */
 const p0=mo?bal(mo-1).est:S.o[yr]||0;
 /* con la inversión automática el disponible da casi siempre 0: en grande va lo que se invierte */
 const cc=cocCfg(),cx=cc.on&&cc.row?R().find(x=>x.n==cc.row):null,ca=cx&&cx.a[mo]||0,cg=ca>=1000&&cap>0,rx=cc.on?R().find(isResc):null,ra=rx&&rx.a[mo]||0,rg=!cg&&ra>=1000&&cap<0,ha=cg?ca:ra;
 /* ya moviste plata con Cocos este mes: en grande lo hecho (neto) y, si la estimación cambió, cuánto sobra o falta */
 const D=cocDif(yr,mo),tl2=`<div class="hyg">${tile('in','Falta cobrar',pi,iD,iT,'--acc')}${tile('eg','Falta pagar',pe,eD,eT,'--acc')}</div>`;
 if(D&&Math.abs(D.did)>=1000&&(Math.abs(D.d)>=1000||D.out&&D.inn)){const f=Math.abs(D.d)>=1000,up=D.d>0,out=D.did<0,mm=mepMes(yr,mo),us=n=>CURM!='usd'&&!HIDE&&mm?`≈ US$ ${nfu.format(Math.round(Math.abs(n)/mm))}`:'',ne=Math.abs(D.need)<1000?(out?'ahora no necesitás sacar nada':'ahora no te sobra nada'):D.need<0?'ahora necesitás '+(out?'':'sacar ')+sg(-D.need):'ahora te '+(out?'sobran ':'alcanza para ')+sg(D.need);
  return`
 <div class="hero hy1 mrhero" data-mview="dia" role="button" tabindex="0"><div class="k">${out?'Rescataste de Cocos':'Fue a Cocos'} en ${MESL[mo].toLowerCase()}</div><div class="hyb">${sg(Math.abs(D.did))}${us(D.did)?`<u>${us(D.did)}</u>`:''}</div><div class="hyx">${f?ne:`sacaste ${sg(D.out)} y mandaste ${sg(D.inn)}`}</div>
 ${f?svm(up?'up':'us',up?'up':'dn',up?(out?'Sacaste de más, te sobran':'Te sobran para mandar'):(out?'Te falta sacar':'Mandaste de más, te faltan'),sg(Math.abs(D.d)),us(D.d))+`<button class="btn cdfb" data-cocdif="1">${up?(out?'Ya los devolví a Cocos':'Ya los mandé a Cocos'):'Ya los saqué de Cocos'}</button>`:savMsg(by,cap,rate,done,true)}</div>
 `+tl2}
 return `
 <button class="hero hy1 mrhero" data-mview="dia">${cg||rg?`<div class="k">${cg?(cx.p[mo]||k<NOWK?'Fue':'Va')+' a Cocos':(rx.p[mo]||k<NOWK?'Rescataste':'Rescatás')+' de Cocos'} en ${MESL[mo].toLowerCase()}</div><div class="hyb">${sg(ha)}${CURM!='usd'&&!HIDE&&mepMes(yr,mo)?`<u>≈ US$ ${nfu.format(Math.round(ha/mepMes(yr,mo)))}</u>`:''}</div><div class="hyx">disponible en cuenta a fin de mes: ${sg(b.est)}</div>`:`<div class="k">Disponible en cuenta${k<NOWK?'':' a fin de '+MESL[mo].toLowerCase()}</div><div class="hyb ${b.est<0?'neg':''}">${sg(b.est)}</div><div class="hyx">venías con ${sg(p0)} de ${MESL[(mo+11)%12].toLowerCase()}${inv>=1000?` · ${sg(inv)} ${k<NOWK?'fueron':'van'} a inversión`:''}</div>`}
 ${savMsg(by,cap,rate,done,(cg||rg)&&Math.abs(Math.abs(cap)-ha)<Math.max(1000,Math.abs(cap)*(rg?.03:.01)))}</button>
 `+tl2}
function evRow(e){const late=e.c=='dn'&&!e.done&&e.d<TODAY;return`<button class="evr${e.done?' done':''}${e.c=='nt'?' nt':''}${late?' late':''}"${e.go?` data-docgo="${e.go}"`:''}><i class="evd ${late?'late':e.c}"></i><span class="evt">${esc(e.t)}${e.done?` <small>${e.c=='up'?'cobrado':'pagado'}</small>`:late?' <small class="neg">vencido</small>':''}</span><b class="${e.c=='up'?'pos':late?'neg':e.c=='nt'?'mutc':''}">${e.v?(e.c=='up'?'+':e.c=='dn'?'−':'')+e.v:''}</b></button>`}
function vMesDia(){mchDraw();const k=ymK(yr,mo),E=calEvents(k).filter(e=>!(e.done&&/^(US)?\$\s*0(,0+)?$/.test(String(e.v||'').trim()))),G={};E.forEach(e=>(G[e.d]=G[e.d]||[]).push(e));
 const pend=[];(S.y[yr]||[]).forEach(x=>{if(x.end!=null&&mo>=x.end)return;const a=x.a[mo]||0;if(a&&!x.p[mo]&&!E.some(e=>e.t.includes(x.n)))pend.push(x)});
 let h=mviewSeg();if(!E.length&&!pend.length)return h+`<div class="card">${emptyS(EIC.cal,'Nada con fecha en '+MESL[mo].toLowerCase(),'Acá aparecen tarjetas, facturas, cobros de renta y RSU, sueldo y documentos esperados.')}</div>`;
 h+=`<div class="tml">${Object.keys(G).sort().map(d=>{const dd=new Date(d+'T12:00:00'),past=d<TODAY,today=d==TODAY;return`<div class="tmd${past?' past':''}${today?' today':''}"><div class="tmh"><b>${d.slice(8,10)}</b><small>${today?'hoy':dd.toLocaleDateString('es-AR',{weekday:'short'}).replace('.','')}</small></div><div class="tmb">${G[d].map(evRow).join('')}</div></div>`}).join('')}</div>`;
 if(pend.length)h+=`<div class="card" style="margin-top:12px"><div class="hoyt"><b>Sin fecha · pendientes</b><span class="mutc" style="font-size:14px">${pend.length}</span></div>${pend.map(x=>`<div class="stat"><span>${esc(x.n)}</span><b class="${x.s=='in'?'pos':''}">${money(x.a[mo])}</b></div>`).join('')}</div>`;
 return h}
function vMesCal(){mchDraw();const k=ymK(yr,mo),E=calEvents(k).filter(e=>!(e.done&&/^(US)?\$\s*0(,0+)?$/.test(String(e.v||'').trim()))),G={};E.forEach(e=>(G[+e.d.slice(8,10)]=G[+e.d.slice(8,10)]||[]).push(e));
 const first=new Date(yr,mo,1),nd=new Date(yr,mo+1,0).getDate(),off=(first.getDay()+6)%7,td=TODAY.slice(0,7)==k?+TODAY.slice(8,10):0;
 if(!CALD||CALD.k!=k)CALD={k,d:td||(Object.keys(G).map(Number).sort((a,b)=>a-b)[0]||1)};
 let g='';for(let i=0;i<off;i++)g+='<span></span>';for(let d=1;d<=nd;d++){const L=G[d]||[],cs=[...new Set(L.map(e=>e.c))];g+=`<button class="cd${d==td?' td':''}${d==CALD.d?' on':''}${L.length&&L.every(e=>e.done)?' dn':''}" data-cald="${d}"><b>${d}</b><span>${cs.map(c=>`<i class="${c}"></i>`).join('')}</span></button>`}
 const sel=G[CALD.d]||[],dd=new Date(yr,mo,CALD.d);
 return mviewSeg()+`<div class="card calc"><div class="calw">${['L','M','M','J','V','S','D'].map(x=>`<span>${x}</span>`).join('')}</div><div class="calg">${g}</div>
 <div class="calk"><span><i class="dn"></i>vence</span><span><i class="up"></i>cobro</span><span><i class="nt"></i>llega un documento</span></div></div>
 <div class="card" style="margin-top:12px"><div class="hoyt"><b>${dd.toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase())}</b></div>${sel.length?sel.map(evRow).join(''):'<p class="note" style="margin:4px 0">Nada este día.</p>'}</div>`}
/* ---------- Cartera: anillo por clase ---------- */
function cDonut(cls,by,T){const R=54,r=36,C=70;let a0=-Math.PI/2,s='';const arc=(a1,a2,R1,R2)=>{const p=(a,rr)=>[C+rr*Math.cos(a),C+rr*Math.sin(a)],l=a2-a1>Math.PI?1:0,[x1,y1]=p(a1,R1),[x2,y2]=p(a2,R1),[x3,y3]=p(a2,R2),[x4,y4]=p(a1,R2);return`M${x1.toFixed(2)},${y1.toFixed(2)}A${R1},${R1} 0 ${l} 1 ${x2.toFixed(2)},${y2.toFixed(2)}L${x3.toFixed(2)},${y3.toFixed(2)}A${R2},${R2} 0 ${l} 0 ${x4.toFixed(2)},${y4.toFixed(2)}Z`};
 cls.forEach(k=>{const f=by[k].v/T,a1=a0+Math.max(f*2*Math.PI-.02,.005),on=IFIL==k,dim=IFIL!='all'&&!on;s+=`<path d="${arc(a0,a1,on?R+5:R,r)}" style="fill:${CL[k][1]}" opacity="${dim?.28:1}" data-ifil="${on?'all':k}" class="dnseg"><title>${CL[k][0]} ${pc0(f*100)}</title></path>`;a0+=f*2*Math.PI});
 const sel=IFIL!='all'&&by[IFIL]?by[IFIL]:null;
 return`<div class="card dnut"><svg viewBox="0 0 140 140" width="140" height="140" role="img" aria-label="Composición de la cartera">${s}<text x="70" y="64" text-anchor="middle" class="dnk">${sel?CL[IFIL][0]:'Total'}</text><text x="70" y="82" text-anchor="middle" class="dnv">${HIDE?'•••':usdS(sel?sel.v:T).replace('US$ ','US$')}</text></svg>
 <div class="dnl">${cls.map(k=>`<button class="${IFIL==k?'on':''}" data-ifil="${IFIL==k?'all':k}"><i style="background:${CL[k][1]}"></i><span>${CL[k][0]}</span><b>${pc0(by[k].v/T*100)}</b></button>`).join('')}</div></div>`}
/* ---------- ficha de una tenencia (acciones, CEDEARs, fondos) ---------- */
let PXH={};try{PXH=JSON.parse(localStorage.getItem('fin-pxh')||'{}')}catch(e){}
function pxhRec(items){let ch=0;items.forEach(x=>{if(!x.live||x.cash||!x.px)return;const L=PXH[x.t]=PXH[x.t]||[],l=L[L.length-1];if(l&&l[0]==TODAY){if(l[1]!=x.px){l[1]=x.px;ch=1}}else{L.push([TODAY,x.px]);ch=1;if(L.length>120)L.splice(0,L.length-120)}});if(ch)try{localStorage.setItem('fin-pxh',JSON.stringify(PXH))}catch(e){}}
function hDetail(i){const h=S.inv.pos[i];if(!h)return;let P=null;try{P=port()}catch(e){}const x=P&&P.items.find(z=>z.i==i)||{},e=pq(h),m=mepE(),c=costOf(h),T=P?P.T:0;
 let sp=(PXH[h.t]||[]).map(z=>z[1]);if(sp.length<3&&MON&&MON.w){const w=MON.w.find(z=>String(z.id||'').toUpperCase()==String(h.u||h.t).toUpperCase()||String(z.n||'').toUpperCase()==String(h.t).toUpperCase());if(w&&w.sp)sp=w.sp}
 const fl=(()=>{try{return flows(TODAY).filter(f=>f.t==dtk(h)||f.t==h.t).slice(0,4)}catch(e){return[]}})(),mv=((S.inv.mlog)||[]).filter(z=>ccKey(z.t)==ccKey(h.t)).slice(-6).reverse();
 const val=x.v!=null?x.v:(e.pu!=null?h.q*e.pu/(h.per||1):null),f2=n=>n.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2});
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet hdet" role="dialog" aria-modal="true"><div class="shhd">${logoHTML(x.t?x:{t:h.t})}<div><h2>${esc(h.t)}</h2><div class="m" style="margin:0">${esc(h.n||'')}</div></div></div>
 <div class="shbig"><small>Precio${h.per>1?' cada 100 VN':''} · ${e.fd?(e.live?'BYMA · ':'cuotaparte del ')+fd(e.fd).slice(0,5):e.live?pxStamp():e.man?'cargado a mano':'último conocido'}</small><b>${e.pu!=null?'US$ '+f2(e.pu):'—'}</b><span class="${x.ch==null?'mutc':sgn(x.ch)}">${x.ch!=null?(x.ch>=0?'+':'−')+String(Math.abs(x.ch).toFixed(2)).replace('.',',')+'% hoy':'sin variación del día'}</span></div>
 ${sp&&sp.length>2?`<div class="hdsp">${spark(sp,320,56,sp[sp.length-1]>=sp[0]?'var(--up)':'var(--dn)')}<small class="mutc">${PXH[h.t]&&PXH[h.t].length>2?'desde '+fd(PXH[h.t][0][0]).slice(0,5)+' · se completa cada día que abrís la app':'últimas semanas'}</small></div>`:''}
 <div class="hdg"><div><small>Cantidad</small><b>${h.q.toLocaleString('es-AR')}</b></div><div><small>Valor</small><b>${val!=null?usd(val):'—'}</b><span>${val!=null?money(val*m):''}</span></div>
 <div><small>Precio promedio</small><b>${c?'US$ '+f2(c.avg*(h.per||1)):'—'}</b><span>${c?(c.full?'de todo lo que tenés':'de una parte'):'se completa con tus compras'}</span></div>
 <div><small>Resultado</small><b class="${c&&c.res!=null?sgn(c.res):''}">${c&&c.res!=null?(c.res>=0?'+':'−')+usd(Math.abs(c.res)):'—'}</b><span class="${c&&c.pct!=null?sgn(c.pct):''}">${c&&c.pct!=null?pct(c.pct):''}</span></div>
 <div><small>Peso en la cartera</small><b>${val!=null&&T?pc0(val/T*100):'—'}</b></div><div><small>Tipo</small><b>${esc(({ced:'CEDEAR',acc:'Acción',fci:'Fondo',on:'ON',bono:'Bono',est:'Nota',cash:'Liquidez'})[h.k]||h.k||'—')}</b></div></div>
 ${fl.length?`<div class="hoyt" style="margin-top:12px"><b>Próximos cobros</b></div>${fl.map(f=>`<div class="stat"><span>${fd(f.d)} · ${({r:'Renta',k:'Amortización',p:'Cupón',q:'Vencimiento'})[f.ty]||''}</span><b class="pos">+${usd(f.x)}</b></div>`).join('')}`:''}
 ${mv.length?`<div class="hoyt" style="margin-top:12px"><b>Movimientos</b></div>${mv.map(z=>`<div class="stat"><span>${fd(z.d)} · ${z.ty=='buy'?'Compra':'Venta'} ${z.q.toLocaleString('es-AR')}</span><b>${usd(z.u)}</b></div>`).join('')}`:''}
 <button class="oplk" data-hpe="${i}">Corregir datos</button>
 <div class="btns opbt"><button data-close="1">Cerrar</button><button class="v" data-op="v:${i}">Vender</button><button class="c" data-op="c:${i}">Comprar</button></div></div></div>`}
/* de dónde y de qué hora es el precio */
function pxStamp(){return iolLive()?'IOL '+hhmm(IOLst.at).slice(-5):LIVE.st=='ok'?'en vivo '+hhmm(LIVE.at).slice(-5):Q&&Q.ts?'precios '+hhmm(Q.ts).slice(-5):'sin precio en vivo'}
/* ---------- Subir PDF: un solo botón, la app se da cuenta sola de qué documento es ---------- */
function docUpload(){let f=$('#docfile');if(!f){f=document.createElement('input');f.type='file';f.id='docfile';f.accept=CCACC;f.hidden=true;document.body.appendChild(f);
 f.addEventListener('change',async()=>{const file=f.files&&f.files[0];f.value='';if(!file)return;toast('Leyendo el archivo…');let L=null;
  try{const buf=await file.arrayBuffer();if(await ccSheetFile(file,buf))return;L=await pdfLines(buf)}catch(e){return toast('No pude leer el PDF: '+(e.message||e))}
  try{if(payDetect(L))return payConfirm(payParse(L),null);
   if(ccDetect(L))return ccConfirm(ccParse(L),null);
   const bp=billDetect(L);if(bp){const B=billParse(L,bp);B.file=file.name;return billConfirm(B,null)}
   const R=tcParse(L,TODAY);if(R.vto||R.iss&&R.iss!='gen'){if(R.vto)tcNorm(R);R.file=file.name;if(!tcCfg().cards.length)return toast('Primero agregá la tarjeta en Gestión → Tarjetas');return tcConfirm(tcGuess(R),R)}
   toast('No reconozco este PDF. Sirven resúmenes de tarjeta, facturas, recibos de sueldo y el resumen de Cocos.')}catch(e){toast('No pude leer el PDF: '+(e.message||e))}})}
 f.click()}
const upBtn=(l)=>`<button class="btn pr upb" data-docup="1"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg>${l||'Subir PDF'}</button>`;
/* ---------- Búsqueda global: secciones, tenencias, conceptos de gastos, tarjetas, facturas y ONs ---------- */
let SRI=[],TCX=[];
const srN=x=>String(x||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase(),srW=q=>srN(q).trim().split(/\s+/).filter(Boolean);
/* todos los consumos de tarjeta guardados, incluidos los archivados (los trae una vez al abrir el buscador) */
function tcxBuild(){const o=[];try{tcCfg().cards.forEach(C=>((S.tc.res&&S.tc.res[C.id])||[]).forEach(R=>{if(!R.vto)return;const v=TCD[tcdId(C.id,R.vto)],IT=(R.items||[]).length?R.items:Array.isArray(v)?v:[],m=R.mep||mepE();IT.forEach(it=>{const a=(it.ars||0)+(it.usd||0)*m;if(a)o.push({t:String(it.t).replace(/^(MERPAGO|DLO|PAYU)\*/i,''),q:srN(it.t+' '+(tcCatOf(it).n||'')),qt:srN(it.t),a,usd:it.usd||0,c:it.c,k:R.vto.slice(0,7),card:C.n})})}))}catch(e){}return o.sort((x,y)=>x.k<y.k?1:x.k>y.k?-1:y.a-x.a)}
const tcxMiss=()=>{try{return tcCfg().cards.some(C=>((S.tc.res&&S.tc.res[C.id])||[]).some(R=>R.ar&&!(R.items||[]).length&&!Array.isArray(TCD[tcdId(C.id,R.vto)])))}catch(e){return false}};
async function tcxLoad(cb){TCX=tcxBuild();if(!tcxMiss())return;try{Object.entries(await tcdAll()).forEach(([k,d])=>{if(d&&Array.isArray(d.items))TCD[k]=d.items});TCX=tcxBuild();cb&&cb()}catch(e){}}
const tcxFind=q=>{const w=srW(q);return w.length&&w.join('').length>=3?TCX.filter(x=>w.every(t=>x.qt.includes(t))):[]};
/* resultado: cuánto gastaste en un comercio, por mes, y cada consumo */
function tcxSheet(q){const L=tcxFind(q);if(!L.length)return toast('No encontré consumos de “'+q+'”');mfn=null;const tot=L.reduce((a,x)=>a+x.a,0),buy=L.filter(x=>x.a>0),ks=[...new Set(L.map(x=>x.k))].sort(),G={};L.forEach(x=>G[x.k]=(G[x.k]||0)+x.a);
 const B=[];for(let k=ks[0];k<=ks[ks.length-1];k=mAdd(k,1))B.push([k,G[k]||0]);const H=B.slice(-12),mx=Math.max(1,...H.map(z=>z[1])),st=(l,v)=>`<div class="stat"><span>${l}</span><b>${v}</b></div>`;let g='',rows='';
 L.slice(0,150).forEach(x=>{if(x.k!=g){g=x.k;rows+=`<div class="sth sbh"><span>${MESL[+g.slice(5,7)-1]} ${g.slice(0,4)}</span><small>${money(G[g])}</small></div>`}rows+=`<div class="fxr"><span><b>${esc(x.t)}</b><small>${esc(x.card)}${x.c?' · cuota '+x.c[0]+' de '+x.c[1]:''}</small></span><em>${x.usd?(HIDE?'•••':'US$ '+f2u(x.usd)):money(x.a)}</em></div>`});
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd"><button type="button" class="shbk" data-tcxb="${esc(q)}" aria-label="Volver a buscar"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><div><h2>${esc(q.trim().replace(/^./,c=>c.toUpperCase()))}</h2><div class="m">${money(tot)} · ${L.length} ${L.length==1?'consumo':'consumos'}</div></div></div>
 ${H.length>1?`<div class="fxb sbhs" role="img" aria-label="Gasto por mes">${H.map(([k,v])=>`<span><em>${v>0?(HIDE?'•••':short(v)):''}</em><i style="height:calc((100% - 38px)*${v>0?Math.max(.04,v/mx).toFixed(3):0})"></i><small>${MES[+k.slice(5,7)-1]}</small></span>`).join('')}</div>`:''}
 ${B.length>1?st('Promedio por mes',money(tot/B.length)):''}${buy.length?st('Promedio por compra',money(buy.reduce((a,x)=>a+x.a,0)/buy.length)):''}${rows}${L.length>150?`<p class="note">Se muestran los 150 más recientes; el total incluye los ${L.length}.</p>`:''}
 <p class="note">Meses según el vencimiento del resumen. Los consumos en dólares suman en pesos al MEP de ese resumen.</p><div class="btns"><button data-close="1">Cerrar</button></div></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tcxb],[data-tcxo]');if(!b||!S)return;e.preventDefault();e.stopPropagation();srchOpen(b.dataset.tcxb||'')});
function srchIdx(){const I=[],nrm=x=>String(x||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase(),add=(n,sub,go,ex)=>I.push({n,sub,go,q:nrm(n+' '+(ex||'')+' '+sub)});
 Object.entries(SUBL).forEach(([k,l])=>add(TT[k]?TT[k][1]:l,'Sección · '+TT[k][0],{sec:k},l));
 [['mes','Gastos del mes'],['anio','Gastos del año'],['gest','Gestión']].concat(GSUBL).forEach(([t,l])=>add(l,'Gastos',{sec:'g',tab:t}));
 try{(S.inv&&S.inv.pos||[]).forEach((h,i)=>add(h.t,(h.n&&h.n!=h.t?h.n+' · ':'')+'Cartera',{hp:i},h.n))}catch(e){}
 try{const seen=new Set();(S.y[yr]||[]).forEach((x,i)=>{if(seen.has(x.n))return;seen.add(x.n);add(x.n,(x.s=='in'?'Ingreso':'Gasto')+' · '+yr,{row:i})})}catch(e){}
 try{tcCfg().cards.forEach(C=>add(C.n,'Tarjeta',{sec:'g',tab:'tc'}))}catch(e){}
 try{const seen=new Set();((S.bills&&S.bills.list)||[]).forEach(b=>{if(seen.has(b.prov))return;seen.add(b.prov);add(billNm(b.prov),'Factura',{sec:'g',tab:'fac'})})}catch(e){}
 try{onRows().forEach(r=>{if(!I.some(x=>x.n==r.sym))add(r.sym,(r.emi||'')+' · '+(r.tipo||'ON'),{on:r.sym})})}catch(e){}
 return I}
function srchOpen(q0){q0=typeof q0=='string'?q0:'';onsFetch(false);SRI=srchIdx();tcxLoad(()=>{if($('#srq'))srchDraw()});mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet srsh" role="dialog" aria-modal="true"><div class="srin"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="srq" class="inp" type="search" value="${esc(q0)}" placeholder="Carrefour, Naturgy, MELI, RSU…" autocomplete="off" enterkeyhint="search"></div><div id="srr"></div></div></div>`;
 const q=$('#srq');q.addEventListener('input',srchDraw);q.addEventListener('keydown',e=>{if(e.key=='Enter'){const b=$('#srr [data-sgo]');if(b)b.click()}});srchDraw();setTimeout(()=>q.focus(),60)}
function srchDraw(){const q=($('#srq')||{}).value||'',w=q.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim().split(/\s+/).filter(Boolean);
 const L=w.length?SRI.filter(x=>w.every(t=>x.q.includes(t))).sort((a,b)=>(b.q.startsWith(w[0])-a.q.startsWith(w[0]))||a.n.length-b.n.length).slice(0,30):SRI.filter(x=>x.go.sec&&!x.go.tab).slice(0,13);
 const CX=tcxFind(q),cx=CX.length?`<button class="stat srcx" data-sgo='${esc(JSON.stringify({con:q.trim()}))}'><span><b>“${esc(q.trim())}” en tus tarjetas</b><small>${CX.length} ${CX.length==1?'consumo':'consumos'} · ${esc([...new Set(CX.map(x=>x.t))].slice(0,3).join(', '))}</small></span><b>${money(CX.reduce((a,x)=>a+x.a,0))} ›</b></button>`:'';
 $('#srr').innerHTML=(w.length?'':'<div class="mutc" style="font-size:14px;margin:8px 2px">Secciones</div>')+cx+(L.map(x=>`<button class="stat" data-sgo='${esc(JSON.stringify(x.go))}' style="width:100%;text-align:left"><span style="flex:1;min-width:0"><span style="display:block">${esc(x.n)}</span><small class="mutc">${esc(x.sub)}</small></span><span class="mutc">›</span></button>`).join('')||(cx?'':`<p class="note">No encontré “${esc(q)}”.</p>`))}
function srchGo(g){closeSheet();if(g.con)return tcxSheet(g.con);if(g.hp!=null){sec='i';render();const p=S.inv.pos[g.hp];return p&&FIK.includes(p.k)?fiDetail(g.hp):hDetail(g.hp)}
 if(g.on){sec='o';ONF.q=g.on;try{localStorage.setItem('fin-onf',JSON.stringify(ONF))}catch(e){}render();return scrollTo(0,0)}
 if(g.row!=null){sec='g';tab='mes';const rw=(S.y[yr]||[])[g.row];MVIEW=rw&&rw.s=='in'?'in':'eg';MFIL='all';lstCtx();if(rw)GOPS=[gOk(catOf(rw).id)];render();setTimeout(()=>{const r=document.querySelector('#app [data-ed="'+g.row+'"]');if(r){const row=r.closest('.row')||r;const ms=row.closest('.msec');if(ms&&ms.classList.contains('closed')){const h=ms.querySelector('[data-gtg],.msh');if(h)h.click()}const rr=document.querySelector('#app [data-ed="'+g.row+'"]');const R=rr&&(rr.closest('.row')||rr);if(R){R.scrollIntoView({block:'center',behavior:'smooth'});R.classList.add('flash');setTimeout(()=>R.classList.remove('flash'),1800)}}else toast('Está en Gastos de '+yr+', pero no tiene monto este mes')},60);return}
 sec=g.sec;if(g.tab)tab=g.tab;lastSub[grpOf(sec)]=sec;try{localStorage.setItem('fin-sub',JSON.stringify(lastSub));localStorage.setItem('gastos-sec',sec)}catch(e){}render();scrollTo(0,0)}
/* ahorro del mes: lo invertido (categoría Ahorro e inversión) contra una meta en % del ingreso */
const ahoGoal=()=>(S.aho&&S.aho.pct)||20;
function ahoM(y,m){const Rw=(S.y&&S.y[y])||[];let inv=0,plan=0,inc=0;Rw.forEach(x=>{if(x.end!=null&&m>=x.end)return;const a=x.a[m]||0;if(x.s=='in'){inc+=a;return}if(catOf(x).id!='aho')return;plan+=a;if(x.p[m])inv+=a});return{inv,plan,inc,goal:inc*ahoGoal()/100}}
/* suscripciones: cargos sin cuotas que se repiten en tus resúmenes de tarjeta, o que son de servicios conocidos */
const SUBKW=/NETFLIX|SPOTIFY|APPLE\.COM\/BILL|ICLOUD|GOOGLE ?(ONE|PLAY|STORAGE|WORKSPACE)|YOUTUBE|DISNEY|HBO|\bMAX\b|PARAMOUNT|AMAZON PRIME|PRIME VIDEO|STAR\+|CRUNCHYROLL|DEEZER|TIDAL|OPENAI|CHATGPT|ANTHROPIC|MICROSOFT|ADOBE|DROPBOX|CANVA|NOTION|LINKEDIN|DUOLINGO|PATREON|XBOX|PLAYSTATION|NINTENDO|DIRECTV|TELECENTRO|STARLINK|MELI ?\+|NIVEL ?\d|SMART ?FIT|MEGATLON|SPORTCLUB|GYMPASS|WELLHUB/i;
const subClean=t=>String(t||'').toUpperCase().replace(/^(MERPAGO|MP|DLO|PAYU|PAYPAL)\s*\*\s*/,'').replace(/\*.*$/,'').replace(/WWW\.|\.COM(\/\w+)?|\.AR|HTTPS?:\/\//g,'').replace(/[0-9]+/g,'').replace(/[^A-ZÑ+ ]/g,' ').replace(/\s+/g,' ').trim();
/* el mismo servicio puede venir escrito distinto según el mes ("Q NETFLIX.COM 7240…" y "Netflix com") */
const SUBBR=/\b(NETFLIX|SPOTIFY|DISNEY|HBO|PARAMOUNT|CRUNCHYROLL|DEEZER|TIDAL|DUOLINGO)\b/;
const subKey=t=>{const c=subClean(t).replace(/^[A-Z] (?=\S{3})/,''),b=SUBBR.exec(c);return b?b[1]:c.split(' ').slice(0,2).join(' ')};
/* comercios que cobran varias cosas distintas: no se juntan sin ver las fechas */
const SUBAG=/APPLE|GOOGLE|MICROSOFT|AMAZON(?! PRIME)|PAYPAL/i,SUBSEG=/SEG(URO|\b|\.)|ASEGUR|MERCANT|SANCOR|ALLIANZ|ZURICH|MAPFRE|FEDERACION PAT|LA CAJA|RIVADAVIA|AFIP|ARCA\b|\bVEP\b|ARBA|AGIP|RENTAS|MUNICIP|IMPUEST|PATENTE/i;
const subDd=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
/* cobros de una suscripción en orden. Dos en el mismo resumen son dos meses seguidos si los separan 20 días o más; sin fecha guardada, también, salvo que se repitan de a dos en todos los resúmenes */
function subRuns(oc,amt){const by={};oc.forEach((o,i)=>{o.i=i;(by[o.card+'|'+o.vto]=by[o.card+'|'+o.vto]||[]).push(o)});const Gs=Object.values(by),dbl=(Gs.length>1&&Gs.every(L=>L.length>1))||Gs.some(L=>L.length>2);
 const O=oc.slice().sort((a,b)=>(a.d&&b.d?(a.d<b.d?-1:a.d>b.d?1:0):0)||(a.vto<b.vto?-1:a.vto>b.vto?1:0)||a.i-b.i),SR=[];
 O.forEach(o=>{let bs=null;SR.forEach(sr=>{const l=sr.oc[sr.oc.length-1],same=l.vto==o.vto&&l.card==o.card;if(!!l.usd!=!!o.usd)return;const ag=SUBAG.test(o.raw),d=Math.abs(amt(o)/amt(l)-1);
   if(l.d&&o.d?subDd(l.d,o.d)<20:same&&(ag||dbl))return;if((ag||dbl)&&d>=.2)return;if(!bs||d<bs.d)bs={sr,d}});if(bs)bs.sr.oc.push(o);else SR.push({oc:[o]})});
 /* mes de cada cobro: el de su fecha; si no la tengo, desde el cierre del resumen hacia atrás */
 SR.forEach(sr=>{let nx=null;for(let j=sr.oc.length-1;j>=0;j--){const o=sr.oc[j];if(o.d)o.pm=o.d.slice(0,7);else{const c=(o.cie||o.vto).slice(0,7);o.pm=nx&&c>=nx?mAdd(nx,-1):c}nx=o.pm}});return SR}
const subName=t=>(b=>b?b[1]:subClean(t))(SUBBR.exec(subClean(t))).toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase());
/* rubros de compras comunes: aunque se repitan por un monto parecido, no son un cargo fijo */
const SUBNO=['super','auto','resto','ropa'];
function subsDetect(all){const T=S.tc;if((!T||!T.res)&&!(S.subMan||[]).length)return[];const ign=(S.subsIgn||[]),pick=Object.fromEntries(Object.entries(S.subPick||{}).map(([k,v])=>[subKey(k)||k,v])),G={},m0=mepE();
 const TR=(T&&T.res)||{};tcCfg().cards.forEach(C=>((TR[C.id])||[]).forEach(R=>((R.items||[]).length?R.items:Array.isArray(TCD[tcdId(C.id,R.vto)])?TCD[tcdId(C.id,R.vto)]:R.sub||[]).forEach(it=>{if(it.c&&it.c[1]>1)return;const k=subKey(it.t);if(!k||k.length<3||!(+it.ars>0||+it.usd>0))return;
  (G[k]=G[k]||{k,oc:[]}).oc.push({d:it.d||null,cie:R.cierre||'',vto:R.vto||'',m:(R.vto||'').slice(0,7),ars:+it.ars||0,usd:+it.usd||0,mep:R.mep||m0,card:C.n,raw:it.t,fijo:!!it.fijo||!!pick[k]})})));
 /* último resumen con detalle de cada tarjeta: lo que no aparece ahí, dejó de cobrarse */
 const LV={},FV={};tcCfg().cards.forEach(C=>(TR[C.id]||[]).forEach(R=>{if(R.vto&&(R.items||[]).length&&!(LV[C.n]>=R.vto))LV[C.n]=R.vto;if(R.vto&&((R.items||[]).length||R.ar)&&!(FV[C.n]<=R.vto))FV[C.n]=R.vto}));
 const out=[];
 Object.values(G).forEach(g=>{const fj=g.oc.some(o=>o.fijo),kw=g.oc.some(o=>SUBKW.test(o.raw)),oc=fj?g.oc.filter(o=>o.fijo):kw?g.oc.filter(o=>SUBKW.test(o.raw)):g.oc;
  const amt=o=>o.usd&&!o.ars?o.usd:o.ars,months=[...new Set(oc.map(o=>o.m))].sort(),perM=m=>oc.filter(o=>o.m==m);
  /* compras que se repiten varias veces en el mes (súper, café, peajes) no son suscripciones */
  if(!fj&&!kw&&months.some(m=>{const L=perM(m).map(o=>o.d).sort();return L.length>1&&(L.some(d=>!d)||L.some((d,i)=>i&&subDd(L[i-1],d)<20))}))return;
  /* cada importe distinto es un cargo distinto (ej. tres pólizas de la misma aseguradora): los sigo mes a mes por el monto más parecido */
  const kd=pick[g.k]&&pick[g.k].k,one=kd?kd=='sus':!oc.some(o=>SUBSEG.test(o.raw)),SR=one?subRuns(oc,amt):[];if(!one)months.forEach(m=>{const L=perM(m).slice().sort((a,b)=>amt(b)-amt(a)),used=new Set(),pairs=[];
   L.forEach((o,oi)=>SR.forEach((sr,si)=>{const l=sr.oc[sr.oc.length-1];if(l.m==m||(!!l.usd!=!!o.usd))return;const d=Math.abs(amt(o)/amt(l)-1);if(d<.2)pairs.push([d,oi,si])}));
   pairs.sort((a,b)=>a[0]-b[0]);const ao=new Set();pairs.forEach(([d,oi,si])=>{if(ao.has(oi)||used.has(si))return;ao.add(oi);used.add(si);SR[si].oc.push(L[oi])});
   L.forEach((o,oi)=>{if(!ao.has(oi))SR.push({oc:[o]})})});
  SR.sort((a,b)=>amt(b.oc[b.oc.length-1])-amt(a.oc[a.oc.length-1]));
  SR.forEach((sr,si)=>{const l=sr.oc[sr.oc.length-1],p=sr.oc.length>1?sr.oc[sr.oc.length-2]:null,val=o=>o.ars+o.usd*o.mep,ms=new Set(sr.oc.map(o=>o.pm||o.m)).size,dup=one&&SR.some((z,zi)=>{const q=z.oc[z.oc.length-1];return zi<si&&q.card==l.card&&q.d&&l.d&&Math.abs(subDd(q.d,l.d))<20&&Math.abs(amt(q)/amt(l)-1)<.01});
   const ok=fj||kw||(!SUBNO.includes(tcCatOf({t:l.raw}).id)&&ms>=2&&p&&Math.abs(val(l)/val(p)-1)<.15);if(!ok)return;
   const ch=p&&amt(p)>0?(amt(l)/amt(p)-1)*100:null,id=g.k+'|'+Math.round(amt(sr.oc[0]));
   out.push({k:id,mk:g.k,dup,h:sr.oc.map(o=>({m:o.pm||o.m,a:amt(o),p:val(o),d:o.d,vto:o.vto,card:o.card})),multi:SR.length>1,gone:!!(l.vto&&LV[l.card]>l.vto),nw:sr.oc.length==1&&FV[l.card]<l.vto,name:((pick[g.k]&&pick[g.k].n)||subName(l.raw))+(SR.length>1?' · '+(si+1):''),kind:pick[g.k]&&pick[g.k].k,ms,last:l,usd:!!l.usd&&!l.ars,amt:amt(l),mon:val(l),ch:ch!=null&&isFinite(ch)?ch:null,card:l.card,hid:ign.includes(id)||ign.includes(g.k)})})});
 (S.subMan||[]).forEach(z=>out.push({k:'man|'+z.id,mk:'man|'+z.id,man:z.id,h:[],multi:false,gone:false,name:z.n,kind:z.k,ms:0,last:{vto:'',raw:z.n,card:'Agregada a mano'},usd:!!z.usd,amt:z.a,mon:z.usd?z.a*m0:z.a,ch:null,card:'Agregada a mano',hid:false}));
 subMarks(out);out.forEach(g=>{if(g.mark&&g.mark.n)g.name=g.mark.n});
 return out.filter(g=>g.mon>0&&(all||!g.hid)).sort((a,b)=>b.mon-a.mon)}
/* interruptor de la inversión automática y cuánto da en los próximos 12 meses */
function cocCard(){const C=cocCfg();if(!C.row)return'';const F=[];for(let i=1;i<=12;i++){const k=mAdd(NOWK,i),m=+k.slice(5,7)-1,R0=S.y[k.slice(0,4)]||[],x=R0.find(z=>z.n==C.row),z=R0.find(isResc);F.push({k,v:(x?x.a[m]||0:0)-(z?z.a[m]||0:0)})}
 const up=F.reduce((a,f)=>a+Math.max(0,f.v),0),dn=F.reduce((a,f)=>a+Math.max(0,-f.v),0);
 return`<div class="card" style="margin-top:12px"><div style="display:flex;align-items:center;gap:12px"><div style="flex:1;min-width:0"><b>Invertir todo lo que sobra</b><div class="mutc" style="font-size:14px;margin-top:2px">${C.on?'Va a Cocos cada mes. Si un mes no alcanza, se rescata de ahí.':'Desactivado: los montos quedan como están.'}</div></div><label class="cocs"><input type="checkbox" data-coc="1"${C.on?' checked':''} aria-label="Invertir todo lo que sobra"></label></div></div>
 <div class="card" style="margin-top:12px"><div class="hoyt"><b>Los próximos 12 meses</b><span class="mutc" style="font-size:14px">estimado</span></div><div class="dsum ahs"><div><small>Van a Cocos</small><b class="pos">${money(up)}</b></div>${dn>=1000?`<div><small>Rescatás</small><b class="iow">${money(dn)}</b></div>`:''}</div>${divBars(F.map(f=>({v:f.v,l:MES[+f.k.slice(5,7)-1],fut:1,at:`data-kgo="${f.k}"`,t:MESL[+f.k.slice(5,7)-1]+' '+f.k.slice(0,4)+': '+(f.v<0?'rescatás ':'invertís ')+money(Math.abs(f.v))})))}</div>`}
/* 12 barras: hacia arriba lo que suma, en ámbar hacia abajo lo que resta. Tocás una y vas a ese mes */
function divBars(B){const mx=Math.max(1,...B.map(b=>Math.abs(b.v))),nm=Math.min(0,...B.map(b=>b.v)),ng=nm<=-1000,dh=Math.max(26,Math.round(-nm/mx*102)+18);
 return`<div class="yvs" style="--dh:${dh}px">${B.map(b=>{const z=Math.abs(b.v)<1000,p=z?0:Math.max(4,Math.abs(b.v)/mx*100),bar=`<i style="height:calc((100% - 18px)*${(p/100).toFixed(3)})"></i>`;return`<button class="${b.v<0&&!z?'us':'up'}${b.fut?' fut':''}${b.cur?' cur':''}" ${b.at} aria-label="${esc(b.t)}"><span class="t">${b.v>0&&!z?`<em>${short(b.v)}</em>${bar}`:''}</span>${ng?`<span class="d">${b.v<0&&!z?`${bar}<em>${short(-b.v)}</em>`:''}</span>`:''}<small>${b.l}</small></button>`}).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-kgo],[data-hygo]');if(!b||!S)return;e.stopPropagation();if(b.dataset.hygo){sec='g';tab='mes';MVIEW=b.dataset.hygo;yr=+NOWK.slice(0,4);mo=+NOWK.slice(5,7)-1;try{localStorage.setItem('gastos-sec','g')}catch(x){}render();return scrollTo(0,0)}const k=b.dataset.kgo;sec='g';tab='mes';MVIEW='res';yr=+k.slice(0,4);mo=+k.slice(5,7)-1;render();scrollTo(0,0)});
document.addEventListener('change',e=>{if(!e.target||!e.target.dataset||!e.target.dataset.coc||!S)return;cocCfg().on=e.target.checked?1:0;loanAuto();save();const y=scrollY;render();scrollTo(0,y);toast(e.target.checked?'Todo lo que sobra va a Cocos':'Inversión automática desactivada')});
function vAho(){const nm=NOWM();let y=nm.y;const Mo=y=>{const o=[];if(S.y[y])for(let m=0;m<12;m++)o.push({...ahoM(y,m),rs:S.y[y].filter(x=>isResc(x)&&x.p[m]).reduce((a,x)=>a+(x.a[m]||0),0),ig:msumOf(y,m).i});return o};
 let M=Mo(y);if(nm.m<2&&!M.some(x=>x.inv)&&S.y[y-1]){y--;M=Mo(y)}
 const last=y<nm.y?11:nm.m,A=M.slice(0,last+1),ti=A.reduce((a,x)=>a+x.inv,0),rs=A.reduce((a,x)=>a+x.rs,0),ig=A.reduce((a,x)=>a+x.ig,0),us=A.reduce((a,x,m)=>a+(x.inv?x.inv/(mepMes(y,m)||mepE()):0),0);
 let h=`<div class="hero hy1 mrhero"><div class="k">Invertiste en ${y}</div><div class="hyb">${HIDE?'•••':money(ti)}</div><div class="hyx">≈ ${HIDE?'US$ •••':'US$ '+nfu.format(Math.round(us))}, al dólar de cada mes${rs>=1000?` · rescataste ${money(rs)}`:''}</div>
  ${ti?svm('up','up','Invertiste',ig?Math.round(ti/ig*100)+'%':'','de lo que te ingresó',`en promedio, ${money(ti/A.length)} por mes`):svm('z','eq','Todavía no invertiste este año')}</div>`;
 h+=cocCard();
 h+=`<div class="sec"><div class="card iol"><div class="gsec${GOPS.includes('aho')?'':' closed'}"><button class="gsh" data-lst="aho" aria-expanded="${GOPS.includes('aho')}"><span class="gn2"><b>${y}, mes a mes</b><small>lo que marcaste como pagado</small></span><svg class="gch" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${GOPS.includes('aho')?`<div class="list">${A.map((x,m)=>`<div class="ahr"><span>${MESL[m]}${x.rs>=1000?` <small>rescataste ${money(x.rs)}</small>`:''}</span><b class="${x.inv?'':'mutc'}">${x.inv?money(x.inv):'—'}</b></div>`).reverse().join('')}</div>`:''}</div></div></div>`;
 return h}
/* Gestión: botones, sin montos (cada dato está en su pantalla). Solo se marca en rojo lo que vence o llegó para revisar */
function vGest(){const due=dueAll().filter(x=>gDue().includes(x.t)),fst=t=>due.filter(x=>x.t==t).map(x=>x.d).sort()[0],nw=t=>{try{return tcInOf(t).length}catch(e){return 0}};
 const IC={file:'<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',cash:CASHI,repeat:'<svg viewBox="0 0 24 24"><path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/></svg>',piggy:'<svg viewBox="0 0 24 24"><path d="M4 12a7 6 0 0 1 7-6h3a6 6 0 0 1 5 3h2v4h-2a6 6 0 0 1-2 3v3h-3v-2h-4v2H7v-3a6 6 0 0 1-3-4z"/><circle cx="15" cy="10" r=".6"/></svg>',flag:'<svg viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',card:EIC.card,doc:EIC.doc,user:'<svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 100-8 4 4 0 000 8zM5 20a7 7 0 0114 0"/></svg>',home:'<svg viewBox="0 0 24 24"><path d="M4 11l8-6 8 6v9H4z"/><path d="M10 20v-5h4v5"/></svg>',chart:'<svg viewBox="0 0 24 24"><path d="M4 20h16M7 16v-4M12 16V8M17 16v-7"/></svg>',key:'<svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2"/></svg>',car:'<svg viewBox="0 0 24 24"><path d="M5 17H3v-4.5L5.5 7H15l3.5 5 2.5 1v4h-2M9 17h6M3.5 12h15M10.5 7v5"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>'};
 let up=0;try{up=fixNew(fixAll().F).length;FIXV='all'}catch(e){}
 const A={};['tc','fac'].forEach(t=>{const d=fst(t);if(d)A[t]=(d<TODAY?'venció ':'vence ')+fd(d).slice(0,5);else if(nw(t))A[t]='para revisar'});
 if(nw('sue'))A.sue='para revisar';if(nw('cart'))A.com='para revisar';if(up)A.fij=up==1?'1 subió':up+' subieron';
 const B=(t,n,ic,s)=>`<button class="card" data-${s||'tab'}="${t}"${A[t]?` aria-label="${n}, ${A[t]}"`:''}><span class="gic">${IC[ic]}${A[t]?'<i class="gdt"></i>':''}</span><b>${n}</b>${A[t]?`<small>${A[t]}</small>`:''}</button>`,
  G=(h,c,L)=>`<section class="gsg"><div class="sh"><h2>${h}</h2></div><div class="ggo${c}">${L.join('')}</div></section>`;
 return G('Este mes',' g5',[B('tc','Tarjetas','card'),B('fac','Facturas','doc'),B('fij','Fijos','repeat'),B('sue','Sueldo','cash'),B('aho','Invertido','piggy')])+
  G('Casa y auto','',[B('auto','Autos','car'),B('alq','Alquiler y crédito','key'),B('dom','Personal','user')])+
  G('Tu patrimonio','',[B('p','Patrimonio','chart','sec'),B('j','Retiro','flag','sec'),B('com','Comitente','file')])}
/* dólares de los resúmenes que se pagan con dólares propios: informativo, nunca entran en los totales ni en el saldo */
function tcUsdM(y,m,row){let u=0,p=0;try{const k=ymK(y,m);tcCfg().cards.forEach(C=>{if(tcUsdIn(C)||(row&&C.row!=row))return;const R=((S.tc.res&&S.tc.res[C.id])||[]).find(r=>r.vto&&r.vto.slice(0,7)==k);if(R&&R.usd>0){u+=R.usd;p+=R.usd*(R.mep||mepE())}})}catch(e){}return{u,p}}
const tcUsdTx=z=>HIDE?'+ US$ •••':'+ US$ '+f2u(z.u);
const CASHI='<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v0M17.5 14.5v0"/></svg>';
/* accesos a Gestión en el resumen del mes: solo ícono y nombre (los montos ya están arriba); el punto rojo es el mismo aviso de Gestión */
function gGo(){const due=gDue();return`<nav class="ggo" aria-label="Ir a Gestión">${[['tc','Tarjetas',EIC.card],['fac','Facturas',EIC.doc],['sue','Sueldo',CASHI]].map(([t,n,ic])=>{const d=due.includes(t)||tcInOf(t).length;return`<button class="card" data-tab="${t}"${d?` aria-label="${n}, hay algo para revisar"`:''}><span class="gic">${ic}${d?'<i class="gdt"></i>':''}</span><b>${n}</b></button>`}).join('')}</nav>`}
function vMes(){
 const PSI=tcInOf('sue');
 try{if(S.ipc&&S.ipc.length||ipcCfg().length)infmFetch()}catch(e){}
 const t=tot(mo),b=bal(mo),net=t.i-t.e,m=mepE(),MM=MVIEW=='in'?'in':MVIEW=='eg'?'eg':'res';if(MFIL=='paid')MFIL='all';
 mchDraw();
 let h=PSI.length?`<button class="card tcinb" data-tcin="sue" style="margin-bottom:10px"><span><b>${PSI.length==1?'Llegó tu recibo de sueldo':'Llegaron '+PSI.length+' recibos de sueldo'} desde Compartir</b><small>Tocá para revisarlo y cargarlo en Gastos</small></span><span class="pill up">Cargar</span></button>`:'';
 /* resumen fijo */
 {const by={i:0,u:0,g:0,a:0},dn={i:0,u:0,g:0,a:0},pd={i:0,g:0};let vest=0;
  R().forEach(x=>{if(x.end!=null&&mo>=x.end)return;if(x.bil&&bilCfg().on&&ymK(yr,mo)>=bilCfg().from)return;const v=x.a[mo]||0,ty=catOf(x).t;if(isVest(x))vest+=v;if(!(ty in by))return;by[ty]+=v;if(x.p[mo])dn[ty]+=v;else if(v&&ty in pd)pd[ty]++});
  {const pm=mo?{y:yr,m:mo-1}:{y:yr-1,m:11},gp=S.y[pm.y]?S.y[pm.y].reduce((a,x)=>{const c=catOf(x);return c.t=='g'&&!(x.end!=null&&pm.m>=x.end)?a+(x.a[pm.m]||0):a},0):0,vs=gp?(by.g/gp-1)*100:null,
   rows=R().filter(x=>!(x.end!=null&&mo>=x.end)&&x.a[mo]),nC=rows.filter(x=>x.p[mo]).length,qd=by.i-by.g-by.a;
   const _ms=`<div class="msum"><div class="msg${by.a?' m5':''}"><div><small>Disponible</small><b class="${b.real<0?'neg':''}">${(b.real<0?'−':'')+'$ '+short(Math.abs(b.real))}</b></div><div data-mjump="in" role="button"><small>Ingresos ›</small><b class="pos">${'$ '+short(by.i+by.u)}</b></div><div data-mjump="eg" role="button"><small>Gastos ›</small><b class="neg">${'$ '+short(by.g)}</b></div><div><small>${by.a?'Ahorro':'Te queda'}</small><b>${'$ '+short(by.a?by.a:qd)}</b></div>${by.a?`<div><small>Te queda</small><b class="${qd<0?'neg':''}">${(qd<0?'−':'')+'$ '+short(Math.abs(qd))}</b></div>`:''}</div>
   <div class="msbar"><i style="width:${rows.length?nC/rows.length*100:0}%"></i></div><div class="msr"><span>${nC} de ${rows.length} confirmados</span>${vs!=null&&isFinite(vs)?`<span>vs ${MES[pm.m].toLowerCase()}: gastos <b class="${vs>0?'neg':'pos'}">${vs>0?'+':'−'}${Math.abs(Math.round(vs))}%</b></span>`:''}</div></div>`}
  const est=by.i-by.g,real=dn.i-dn.g,done=!pd.i&&!pd.g,cap=done?real:est,inv=by.a,invD=dn.a,left=cap-inv,pct=cap>0?Math.min(100,inv/cap*100):0,rate=by.i?cap/by.i*100:0;
  if(MM=='res')h+=mesRes(by,dn,cap,inv,rate,done,b);const _cap=`<div class="card kpi capbox" style="margin-top:12px"><div class="k" style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span>Capacidad de ${done?'ahorro real':'inversión estimada'} · ${MESL[mo]}</span><span class="pill ${done?'up':'nt'}">${done?'✓ Real':(pd.i+pd.g)+' por confirmar'}</span></div>
   <div class="v ${cap<0?'neg':'pos'}">${money(cap)}</div>
   ${done?'':`<div class="s">Confirmado hasta hoy: <b>${money(real)}</b> (cobrado ${money(dn.i)} − pagado ${money(dn.g)})</div>`}
   <div class="bar"><i style="width:${pct}%;background:var(--c3)"></i></div>
   <div class="s">${cap<0?'Este mes los gastos superan a los ingresos.':inv?`${invD>=inv?'Destinaste':'Vas a destinar'} ${money(inv)} a ahorro e inversión (${pc0(rate>0?inv/by.i*100:0)} del ingreso) · ${left>=0?'te quedan '+money(left):'te pasaste por '+money(-left)}`:'Todavía no cargaste ahorro ni inversión este mes.'}</div>
   <div class="s" style="opacity:.75">${by.i?pc0(rate)+' del ingreso · ':''}Ingresos ${money(by.i)}${by.u?' (sin '+money(by.u)+' de uso de ahorros)':''} − gastos ${money(by.g)}${vest?` · incluye ${money(vest)} del vesting de ${RTK()}`:''}</div></div>`}
 if(MM=='res')return h+gGo()+docCard(ymK(yr,mo));
 const all=R().map((x,i)=>[x,i]).filter(([x])=>!(x.end!=null&&mo>=x.end)&&(MM=='in')==(x.s=='in')),G={};
 all.forEach(([x,i])=>{const c=catOf(x);(G[c.id]=G[c.id]||{c,rs:[]}).rs.push([x,i])});
 const ord={i:0,u:1,g:2,a:3},L=cats(),ix=id=>{const j=L.findIndex(c=>c.id==id);return j<0?999:j};
 const groups=Object.values(G).sort((p,q)=>(ord[p.c.t]??4)-(ord[q.c.t]??4)||ix(p.c.id)-ix(q.c.id));
 const col=gCol();
 const npend=all.filter(([x])=>x.a[mo]&&!x.p[mo]).length,ndone=all.filter(([x])=>x.a[mo]&&x.p[mo]).length;
 {const isI=MM=='in',sm=all.reduce((a,[x])=>a+(x.a[mo]||0),0),dd=all.reduce((a,[x])=>a+(x.p[mo]?x.a[mo]||0:0),0),rs=sm-dd;
  const f=sm?dd/sm:1,mn=MESL[mo].toLowerCase(),z=isI?{u:0}:tcUsdM(yr,mo);
  h+=`<div class="hero hy1 mrhero"><div class="k">${rs?(isI?'Falta cobrar en ':'Falta pagar en '):(isI?'Cobraste en ':'Pagaste en ')}${mn}</div><div class="hyb">${HIDE?'•••':money(rs||sm)}</div><div class="hyx">${rs?`${isI?'cobraste':'pagaste'} ${money(dd)} de ${money(sm)}`:isI?'✓ todo cobrado':'✓ todo pagado'}</div>${rs?`<div class="iopb"><i style="width:${(f*100).toFixed(1)}%;background:var(${isI?'--up':'--acc'})"></i></div>`:''}
  ${ioMsg(isI)}${z.u?`<div class="tcud">${tcUsdTx(z)} de tarjeta que pagás con tus dólares${HIDE?'':' (≈ $&nbsp;'+short(z.p)+')'}. No descuentan de tu saldo.</div>`:''}</div>`}
 h+=`<div class="mfil"><button class="${MFIL=='pend'?'on':''}" data-mfil="pend">Pendientes <i>${npend}</i></button><button class="${MFIL=='all'?'on':''}" data-mfil="all">Todos</button><span class="mfx"><button data-gcol="all" aria-label="Contraer todo" title="Contraer todo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l5 5 5-5M7 20l5-5 5 5"/></svg></button><button data-gcol="none" aria-label="Expandir todo" title="Expandir todo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9l5-5 5 5M7 15l5 5 5-5"/></svg></button></span><button class="msr2${MQ!=null?' on':''}" data-mq="1" aria-label="Buscar"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></button></div>${MQ!=null?`<input class="inp mqi" id="mqi" placeholder="Buscar concepto" value="${esc(MQ)}" autocomplete="off">`:''}`;
 /* vence esta semana (tarjetas y facturas con fecha, del mes que estás viendo) */
 if(0){const dw=new Date(TODAY+'T12:00:00Z').getUTCDay(),endW=addDays0(TODAY,(7-dw)%7),lim=addDays0(endW,7),W=[];const ixOf=n=>R().findIndex(z=>z.n==n);
  try{tcCfg().cards.forEach(C=>{const Rr=tcLast(C.id);if(!Rr||!Rr.vto||Rr.vto<TODAY||Rr.vto>lim||Rr.vto.slice(0,7)!=ymK(yr,mo))return;const i=ixOf(C.row);if(i<0||R()[i].p[mo])return;W.push({d:Rr.vto,i,n:C.row,a:R()[i].a[mo],lg:tcBrand(C)})})}catch(e){}
  try{(S.bills&&S.bills.list||[]).forEach(bl=>{const P=billPay(bl),c=billCfg(bl.prov),pv=BILLP[bl.prov];if(!pv||!P.d||P.d<TODAY||P.d>lim||P.d.slice(0,7)!=ymK(yr,mo))return;const i=ixOf(c.row);if(i<0||R()[i].p[mo])return;W.push({d:P.d,i,n:c.row,a:R()[i].a[mo],lg:pv.lg})})}catch(e){}
  const wRow=w=>{const dd=new Date(w.d+'T12:00:00');return`<div class="row" data-sw="${w.i}"><span class="rlg" style="--b:${w.lg.bg}">${w.lg.t}</span><div class="nm" data-ed="${w.i}"><div>${esc(w.n)}</div><small class="neg">vence ${dd.toLocaleDateString('es-AR',{weekday:'short'}).replace('.','')} ${fd(w.d).slice(0,5)}</small></div><button class="am" data-ied="${w.i}">${money(w.a)}</button><button class="ck" data-chk="${w.i}" aria-label="Marcar ${esc(w.n)} pagado"><b>✓</b></button></div>`};
  W.sort((a,b)=>a.d<b.d?-1:1);const W1=W.filter(w=>w.d<=endW),W2=W.filter(w=>w.d>endW);
  if(W1.length)h+=`<div class="mwk"><div class="mwh">Vence esta semana</div>${W1.map(wRow).join('')}</div>`;
  if(W2.length)h+=`<div class="mwk"><div class="mwh">Vence la semana que viene</div>${W2.map(wRow).join('')}</div>`}
 const isInC=c=>c.t=='i'||c.t=='u',secT={};groups.forEach(g=>{const k=isInC(g.c)?'in':'eg',s=secT[k]=secT[k]||{sum:0,dn:0,n:0,pend:0};g.rs.forEach(([x])=>{const a=x.a[mo]||0;s.sum+=a;if(x.p[mo])s.dn+=a;else if(a)s.pend++});s.n++});
 let curSec=null,secClosed=false,cb='';const opnM=gOpn(),flushC=()=>{if(cb)h+=`<div class="card iol">${cb}</div>`;cb=''};
 for(const g of groups){const c=g.c,isIn=isInC(c),rs=g.rs,cc=catColor(c),sk=isIn?'in':'eg';
  if(sk!=curSec){if(curSec){flushC();h+=`</div>`}curSec=sk;const s=secT[sk],key='__'+sk;secClosed=false;const rest=s.sum-s.dn;
   h+=`<div class="msec ${sk}">`}
  if(secClosed)continue;
  const vis=rs.filter(([x])=>{const a=x.a[mo]||0;if((x.rsu||x.falt)&&!a)return false;/* vesting y dividendos: solo los meses en que cobrás */if((x.sac||x.n==SAC_CFG.row)&&mo!=6&&mo!=11)return false;/* SAC: solo julio y diciembre */if(x.alq&&!a&&!contractFor(x.n,ymK(yr,mo)))return false;/* alquiler: solo los meses con contrato vigente */if(MQ&&!x.n.toLowerCase().includes(MQ.toLowerCase()))return false;return MFIL=='pend'?a&&!x.p[mo]:MFIL=='paid'?x.p[mo]&&a:true});if((MFIL!='all'||MQ)&&!vis.length)continue;
  const sum=rs.reduce((a,[x])=>a+(x.a[mo]||0),0),dn=rs.reduce((a,[x])=>a+(x.p[mo]?x.a[mo]||0:0),0),rest=sum-dn,pend=rs.filter(([x])=>x.a[mo]&&!x.p[mo]).length,closed=!MQ&&!opnM.includes(gOk(c.id));
  if(!sum&&!MQ)continue;
  cb+=`<div class="sec gsec gc2${closed?' closed':''}${pend?'':' ok'}" style="--cc:${cc}"><button class="gsh" data-gtg="${esc(c.id)}" aria-expanded="${!closed}"><span class="ior" style="--cc:${cc};--p:${sum>0?Math.min(100,dn/sum*100).toFixed(0):100}%;--pc:var(${isIn?'--up':'--acc'})" aria-hidden="true"><span class="gcic" style="--cc:${cc}">${catIco(c)}</span></span><span class="gn2"><b>${esc(c.n)}</b><small>${pend?(()=>{const n=rs.filter(([x])=>x.a[mo]).length;return n==pend?n+(n>1?' pendientes':' pendiente'):`${n-pend} de ${n} ${isIn?'cobrados':'pagados'}`})():isIn?'✓ cobrado':'✓ pagado'}${(()=>{if(!mo||!sum||c.t=='a'||c.t=='u')return'';const pv=rs.reduce((a,[x])=>a+(x.a[mo-1]||0),0);if(!pv)return'';const dd=(sum/pv-1)*100;return Math.abs(dd)<15||dd>=1000?'':` · <span class="${(isIn?dd>0:dd<0)?'pos':'iow'}">${dd>0?'▲':'▼'} ${Math.round(Math.abs(dd))}%</span>`})()}</small></span>
   <span class="gv2"><b>${rest?money(rest):money(sum)}</b>${rest&&dn?`<small>de ${money(sum)}</small>`:''}</span><svg class="gch" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  if(!closed){cb+=`<div class="list">`;
   for(const [x,i] of vis){const a=x.a[mo]||0,d=x.p[mo],lab=isIn||x.s=='in'?['Cobrado','Estimado']:['Pagado','Estimado'];
    const lg=rowLogo(x,isIn?'var(--up)':'var(--dn)'),chg=rowChg(x,isIn),dc=rowDoc(x,mo);
    cb+=`<div class="row${d?' d':''}" data-sw="${i}">${lg}<div class="nm" data-ed="${i}"><div>${x.falt?'Falta rescatar':esc(x.n)}</div><small>${dc?DOCI(dc):''}${chg}${isMan(x,mo)&&!d?manTx(x):x.falt&&!d?'De Cocos · al marcarlo se suma a tu rescate':x.src&&x.src[mo]?(d?lab[0]+' · ':'')+'Suma: '+x.src[mo].r.join(' + ')+(x.src[mo].x?' + '+money(x.src[mo].x):''):d?lab[0]:x.coc&&cocCfg().on&&ymK(yr,mo)>=NOWK?'Estimado · todo lo que sobra':x.resc&&x.a[mo]&&cocCfg().on&&ymK(yr,mo)>=NOWK?'Estimado · lo que falta para cerrar el mes':!d&&x.bil&&bilCfg().on&&ymK(yr,mo)>=bilCfg().from?'Estimado · lo que queda disponible':!d&&x.a[mo]&&x.sac&&!sacRec(ymK(yr,mo))?'Estimado · 50% del mejor sueldo '+(mo<6?'ene–jun':'jul–dic'):!d&&x.a[mo]&&x.pat&&ymK(yr,mo)>=NOWK&&carOps().some(o=>o.patG)?'Estimado · patente PBA del auto nuevo':!d&&x.a[mo]&&x.bl&&x.bl[ymK(yr,mo)]?billDesc(x,ymK(yr,mo)):x.fxo&&x.fxo[ymK(yr,mo)]?fxDesc(x,ymK(yr,mo)):x.rsu&&ymK(yr,mo)>=NOWK?'Estimado · '+(x.vd&&x.vd[ymK(yr,mo)]?fd(x.vd[ymK(yr,mo)]).slice(0,5)+' · ':'')+'neto 35% × CCL '+f2u(cclE()):aguaDesc(x,ymK(yr,mo))?aguaDesc(x,ymK(yr,mo)):payDesc(x,ymK(yr,mo))?payDesc(x,ymK(yr,mo)):!d&&x.a[mo]&&x.ipc&&ipcDesc(x,ymK(yr,mo))?ipcDesc(x,ymK(yr,mo)):!d&&x.a[mo]&&x.uva&&LD?'Estimado · UVA en vivo + inflación':!d&&x.a[mo]&&x.alq&&contractFor(x.n,ymK(yr,mo))?'Estimado · contrato':!d&&x.dom&&S.dom&&S.dom.emps&&S.dom.emps.some(e=>ymK(yr,mo)>=e.from)?domDesc(ymK(yr,mo)):!d&&x.tc&&tcDesc(x,ymK(yr,mo))?tcDesc(x,ymK(yr,mo)):lab[1]}${d&&x.tc&&tcUsdM(yr,mo,x.n).u?' · '+tcUsdTx(tcUsdM(yr,mo,x.n))+' con tus dólares':''}${(()=>{const g=autoGo(x);return g?` · <button class="lnk alnk" data-goto="${g[0]}|${g[1]}">ver en ${g[2]} ›</button>`:''})()}</small></div><button class="am${a?'':' z'}" data-ied="${i}">${a||dc?money(a):'—'}</button><button class="ck" data-chk="${i}" aria-label="Marcar ${esc(x.n)}"><b>✓</b></button></div>`}
   if(MFIL=='all'&&!MQ)cb+=`<button class="add" data-add="${secFor(c,rs)}" data-addc="${esc(c.id)}">+ Agregar en ${esc(c.n)}</button>`;if(!MQ&&rs.some(([x])=>x.n==payRow()))cb+='<button class="add" data-psup="1">+ Cargar recibo de sueldo (PDF)</button>';cb+=`</div>`}
  cb+=`</div>`}
 if(curSec){flushC();h+=`</div>`}
 {const ok=groups.filter(g=>{const rs=g.rs,sum=rs.reduce((a,[x])=>a+(x.a[mo]||0),0);return sum>0&&!rs.some(([x])=>x.a[mo]&&!x.p[mo])});if(MFIL=='pend'&&!MQ&&ok.length&&npend)h+=`<button class="mrok" data-mfil="all"><b>✓ ${ok.length} rubro${ok.length>1?'s':''} al día</b><small>${ok.slice(0,4).map(g=>catIco(g.c)+' '+esc(g.c.n)).join(' · ')}${ok.length>4?' …':''}</small><em>Ver ›</em></button>`}
 if(MFIL=='pend'&&!npend&&!MQ)h+=`<div class="card" style="margin-top:10px">${emptyS('<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',(MM=='in'?'Ingresos':'Egresos')+' de '+MESL[mo].toLowerCase()+' al día',MM=='in'?'Cobraste todo. Mirá “Todos” para ver el detalle.':'Pagaste todo. Mirá “Todos” para ver el detalle.')}</div>`;
 h+=`<button class="mfab" data-mfab="1" aria-label="Agregar concepto"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>`;
 return h}
/* conceptos calculados solos: de dónde salen y adónde ir a ver el cálculo */
const isLoanRow=x=>{try{const L=loan();return !!(x.uva||(L&&L.costs&&L.costs.includes(x.n)))}catch(e){return !!x.uva}};
function autoGo(x){return x.bl&&x.bl[ymK(yr,mo)]?['g','fac','Facturas']:x.fxo&&x.fxo[ymK(yr,mo)]?['d','','Dólar']:x.tc?['g','tc','Tarjetas']:x.dom?['g','dom','Personal']:isLoanRow(x)?['g','uva','Crédito']:x.alq?['g','alq','Alquiler']:x.pat?['g','auto','Autos']:x.rsu?['r','','RSU']:null}
function domDesc(k){const D=S.dom;if(!D||!D.emps)return'Estimado';const A=D.emps.filter(e=>domAct(e,k));if(!A.length)return'Estimado · sin personal vigente';
 return'Estimado según el empleado vigente · '+A.map(e=>{const r=domRate(e,k);return esc(e.n.split(' ')[0])+(r?`: ${String(r.hd).replace('.',',')} h × ${String(r.dw).replace('.',',')} días · ${money(r.ph)}/h${r.vd?' + viático '+money(r.vd)+'/día':''}`:'')}).join(' · ')}
/* resumen estándar de cada pantalla: un número grande + hasta 3 datos chicos + barra opcional */
function sumHero(o){return`<div class="hero shx"${o.go?` data-sec="${o.go}" role="button"`:''}><div class="k">${o.k}</div><div class="shb ${o.cls||''}">${o.big}</div>${o.sub?`<div class="shs">${o.sub}</div>`:''}${o.bar!=null?`<div class="hybar"><i style="width:${Math.max(0,Math.min(100,o.bar))}%"></i></div>`:''}${o.st&&o.st.length?`<div class="shg">${o.st.map(([l,v,c])=>`<div><small>${l}</small><b class="${c||''}">${v}</b></div>`).join('')}</div>`:''}${o.ft?`<div class="shs shf">${o.ft}</div>`:''}${o.box||''}</div>`}
function vAnio(){
 let yi=0,ye=0,ya=0,yu=0,cl=0;for(let m=0;m<12;m++){const t=tot(m);yi+=t.i;ye+=t.e;if(t.i+t.e>0&&!t.pend)cl++;R().forEach(x=>{if(x.end!=null&&m>=x.end)return;const ty=catOf(x).t;if(ty=='a')ya+=x.a[m]||0;else if(ty=='u')yu+=x.a[m]||0})}
 const sv=yi-ye,sr=yi?sv/yi*100:0;
 const Q=MES.map((_,m)=>msumOf(yr,m)),ig=Q.reduce((a,q)=>a+q.i,0),sa=Q.reduce((a,q)=>a+q.est,0),cy=+NOWK.slice(0,4);
 /* invertido neto: lo que ponés menos lo que rescatás; el detalle va solo si hubo rescate */
 const past=yr<cy||cl>=12,yn=ya-yu;
 let h=sumHero({k:past?(sa<0?'Usaste de tus ahorros':'Ahorraste')+' en '+yr:(sa<0?'Vas a usar de tus ahorros':'Estimo que vas a ahorrar')+' en '+yr,big:HV(money(Math.abs(sa))),cls:sa<0?'us':'pos',sub:`${ig?pc0(Math.abs(sa)/ig*100)+' de tus ingresos · ':''}${cl} de 12 meses cerrados`,st:[['Ingresos','$ '+short(ig)],['Gastos','$ '+short(ig-sa)],['Invertido',(yn<0?'−':'')+'$ '+short(Math.abs(yn))]],ft:yu>=1000?`${past?'Pusiste':'Ponés'} $ ${short(ya)} y ${past?'sacaste':'sacás'} $ ${short(yu)}`:''});
 h+=`<div class="card" style="margin-top:12px"><div class="hoyt"><b>Mes a mes</b><span class="mutc" style="font-size:14px">lo que ahorrás o usás</span></div>${divBars(Q.map((q,m)=>{const k=ymK(yr,m);return{v:q.est,l:MES[m],fut:k>NOWK,cur:k==NOWK,at:`data-ygo="${m}"`,t:MESL[m]+': '+(q.est<0?'usás ':'ahorrás ')+money(Math.abs(q.est))}}))}</div>`;
 h+=yearCards()+gastoChart()+yearMore();
 return h+'<div class="note">Tocá un rubro para ver su gráfico y sus conceptos; tocá un mes de un concepto para editarlo. Color lleno: pagado o cobrado. El porcentaje de cada rubro es contra el año anterior.</div>'}
let AOPEN=[];try{['fin-aopen','fin-gopn','fin-gcol'].forEach(k=>localStorage.removeItem(k))}catch(e){}
function yearCards(){const G={};R().forEach((x,i)=>{const c=catOf(x);(G[c.id]=G[c.id]||{c,rs:[]}).rs.push([x,i])});
 const L=cats(),ix=id=>{const j=L.findIndex(c=>c.id==id);return j<0?999:j},live=(x,m)=>!(x.end!=null&&m>=x.end),pv=S.y[yr-1]?yearStats(yr-1):null,P=pv&&pv.tot?pv:null;let h='';
 [['in','Ingresos'],['eg','Egresos']].forEach(([sk,lab])=>{const gs=Object.values(G).filter(g=>(g.c.t=='i'||g.c.t=='u')==(sk=='in')).map(g=>{const sm=MES.map((_,m)=>g.rs.reduce((a,[x])=>a+(live(x,m)?x.a[m]||0:0),0)),pd=MES.map((_,m)=>g.rs.reduce((a,[x])=>a+(live(x,m)&&x.p[m]?x.a[m]||0:0),0));return{...g,sm,pd,t:sm.reduce((a,b)=>a+b,0)}}).filter(g=>g.t>0).sort((a,b)=>b.t-a.t||ix(a.c.id)-ix(b.c.id));
  if(!gs.length)return;const T=gs.reduce((a,g)=>a+g.t,0);
  h+=`<div class="sec"><div class="sh"><h2>${lab}</h2><span class="m">${money(T)}</span></div>`;
  h+=`<div class="ycs ycl">`+gs.map(g=>{const c=g.c,op=AOPEN.includes(c.id),mx=Math.max(...g.sm)||1,cc=catColor(c);
   return`<div class="sec gsec gc2 yc${op?'':' closed'}"><button class="gsh" data-aopen="${esc(c.id)}" aria-expanded="${op}"><span class="gcic" style="--cc:${cc}" aria-hidden="true">${catIco(c)}</span><span class="gn2"><b>${esc(c.n)}</b><small>${pc0(g.t/T*100)} · $ ${short(g.t/12)} por mes</small></span><span class="gv2"><b>${money(g.t)}</b><small>${P&&P.byCat[c.id]?(sk=='in'||c.t=='a'?pct((g.t/P.byCat[c.id]-1)*100,1):vsPrev(g.t,P.byCat[c.id])):''}</small></span><svg class="gch" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
   ${op?`<div class="ymb" aria-hidden="true" style="--cc:var(${sk=='in'?'--up':'--eg'})">${g.sm.map((v,m)=>`<i style="height:${v?Math.max(8,v/mx*100):0}%;--f:${v?(g.pd[m]/v):0}"></i>`).join('')}</div><div class="ymx" aria-hidden="true">${MES.map(m=>`<span>${m[0]}</span>`).join('')}</div>`:''}
   ${op?`<div class="list">${g.rs.filter(([x])=>sumA(x)>0).map(([x,i])=>`<div class="yrw"><div class="yrn"><span>${esc(x.n)}</span><b>$ ${short(sumA(x))}</b></div><div class="yrc">${x.a.map((a,m)=>`<button class="cl${x.p[m]&&a?' g':''}" data-ed="${i}" data-m="${m}" aria-label="${esc(x.n)} ${MESL[m]}"><small>${MES[m][0]}</small>${a?short(a):'·'}</button>`).join('')}</div></div>`).join('')}</div>`:''}</div>`}).join('')+`</div></div>`});
 return h}
let GMO=null;/* mes abierto en "Pagos por mes": 'año-mes' */
const sumA=x=>x.a.reduce((p,q)=>p+(q||0),0);
function gRows(){return(S.y[yr]||[]).filter(x=>{const t=catOf(x).t;return(t=='g'||t=='a')&&x.a.some(v=>v>0)})}
/* un total por mes; al tocar una barra se abre abajo en qué rubros se fue */
function gastoChart(){const byC={};gRows().forEach(x=>{const c=catOf(x),g=byC[c.id]=byC[c.id]||{c,v:F0(),p:F0()};for(let m=0;m<12;m++){if(x.end!=null&&m>=x.end)continue;const a=x.a[m]||0;g.v[m]+=a;if(x.p[m])g.p[m]+=a}});
 const G=Object.values(byC),sm=k=>MES.map((_,m)=>G.reduce((a,g)=>a+g[k][m],0)),tt=sm('v'),pd=sm('p'),nz=tt.filter(v=>v>0),tot=nz.reduce((a,b)=>a+b,0);if(!tot)return'';
 const s=String(GMO||'').split('-'),on=+s[0]==yr&&tt[+s[1]]>0?+s[1]:-1;
 let h=`<div class="chart gcard" style="margin-top:12px"><div class="hoyt"><b>Pagos por mes</b><span class="mutc" style="font-size:14px">promedio ${ms(tot/nz.length)}</span></div><div class="cs">con lo invertido · tocá un mes para ver los rubros</div>
  <div class="gmv">${divBars(tt.map((v,m)=>({v,l:MES[m],fut:!pd[m],cur:m==on,at:`data-gmo="${m}" aria-expanded="${m==on}"`,t:MESL[m]+': '+money(v)+(pd[m]<v?', falta pagar '+money(v-pd[m]):'')})))}</div>`;
 if(on>=0){const L=G.filter(g=>g.v[on]>0).sort((a,b)=>b.v[on]-a.v[on]);
  h+=`<div class="gmd"><div class="gmr gmt"><span>${MESL[on]}</span><b>${money(tt[on])}</b></div>${L.map(g=>`<div class="gmr"><i style="background:${catColor(g.c)}"></i><span>${esc(g.c.n)}</span><b>${money(g.v[on])}</b></div>`).join('')}</div>`}
 const st=yearStats(yr),sue=st.byCat.sue||0;if(st.cons)h+=`<div class="gmr gms"><span>El sueldo cubre</span><b class="${sue>=st.cons?'pos':'neg'}">${pc0(sue/st.cons*100)} del gasto</b></div>`;
 return h+'</div>'}
const F0=()=>Array(12).fill(0);
/* mes de un concepto nuevo: puede ser cualquiera, también de otro año. Mientras la ventana está abierta "yr" apunta al año elegido
   (todo lo que calcula la ventana sale de ahí) y YRB guarda el año que se estaba mirando; al cerrar o redibujar la pantalla vuelve */
let YRB=null,SHT=null,shPY=0;
const yrBack=()=>{if(YRB!=null){yr=YRB;YRB=null}};
const shOk=(y,m)=>!!S.y[y]&&m>=0&&m<12;
function shStep(n){let y=yr,m=sh.m+n;if(m>11){m=0;y++}if(m<0){m=11;y--}shMove(y,m)}
function shMove(y,m){if(!sh||sh.i>=0||!shOk(y,m))return;const g=q=>($(q)||{}).value,o=sh,st={n:g('#sn'),a:g('#sa'),cn:g('#scatn'),d:$('#sd').checked},box=$('#ov .sheet'),op=$('.smd')&&$('.smd').open;
 if(YRB==null)YRB=yr;yr=y;SHT={y,m};sheet(-1,m,o.k,g('#scat'),1);$('#ov .sheet').style.animation='none';if($('#ov .ov'))$('#ov .ov').style.animation='none';
 $('#sn').value=st.n;$('#sa').value=st.a;if($('#scatn'))$('#scatn').value=st.cn||'';$('#sd').checked=st.d&&ymK(y,m)<=NOWK;sh.pick=o.pick;sh.ct=o.ct;if(op)$('.smd').open=true;
 if(o.mt){sh.mt=1;sh.all=o.all;if(o.all)smAll();else sh.ms=new Set([m])}conDraw();smDraw();srcDraw();updPrev()}
/* elegir mes y año directo, sin pasar de a uno */
function shPick(){const el=$('#shmg');if(!el)return;if(!el.hidden){el.hidden=true;return}shPY=yr;shPickDraw();el.hidden=false}
function shPickDraw(){const el=$('#shmg'),b=(d,l,t)=>`<button type="button" class="mnb" data-shpy="${d}" aria-label="${t}"${S.y[shPY+d]?'':' disabled'}>${l}</button>`;
 el.innerHTML=`<div class="shmy">${b(-1,'‹','Año anterior')}<b>${shPY}</b>${b(1,'›','Año siguiente')}</div><div class="shmm">${MES.map((n,k)=>`<button type="button" class="chip${shPY==yr&&k==sh.m?' on':''}${ymK(shPY,k)==NOWK?' cur':''}" data-shmk="${k}">${n}</button>`).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-shst],[data-shpk],[data-shpy],[data-shmk]');if(!b||!sh||!S)return;e.preventDefault();e.stopPropagation();const d=b.dataset;haptic();
 if(d.shst)shStep(+d.shst);else if(d.shpk)shPick();else if(d.shpy){if(S.y[shPY+(+d.shpy)]){shPY+=+d.shpy;shPickDraw()}}else shMove(shPY,+d.shmk)},true);
function sheet(i,m,k,cid,mv){
 if(i<0&&!mv&&SHT){if(YRB==null)YRB=yr;yr=SHT.y;m=SHT.m}
 const x=i>=0?R()[i]:null,inc=(x?x.s:k)=='in',c=x?catOf(x):cid=='__new'?{id:'__new',n:'Nueva categoría',t:inc?'i':'g'}:catById(cid)||catById(CAT_SEC[k])||{id:'',n:SEC[k],t:inc?'i':'g'};sh={i,m,k};if(cid=='__new')sh.ct=1;
 const head=`<div class="shhd">${x?'':`<button type="button" class="shbk" data-mfab="1" aria-label="Volver a elegir la categoría"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>`}${x||c.id=='__new'?shI(inc?'inc':'out'):`<span class="mfi shci${inc?'':' eg'}">${catIco(c)}</span>`}<div><h2>${x?esc(x.n):'Nuevo concepto'}</h2><div class="m">${x?MESL[m]+' '+yr+' · ':''}${inc?'Ingresos':'Egresos'} · ${esc(c.n)}</div></div></div>${x?'':(()=>{const a=(n,l,t)=>{const q=m+n,ok=q>11?S.y[yr+1]:q<0?S.y[yr-1]:1;return`<button type="button" class="shma" data-shst="${n}" aria-label="${t}"${ok?'':' disabled'}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${l}"/></svg></button>`};return`<div class="shmo">${a(-1,'M15 5l-7 7 7 7','Mes anterior')}<button type="button" class="shmt" data-shpk="1" aria-label="Elegir mes y año"><b>${MESL[m]} ${yr}</b><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>${a(1,'M9 5l7 7-7 7','Mes siguiente')}</div><div id="shmg" class="shmg" hidden></div>`})()}`;
 const amt=(()=>{const isInv=c.t=='a';sh.src=null;const inp=(v,l)=>`<label for="sa" id="salab">${l}</label><input type="text" class="samt" id="sa" inputmode="decimal" autocomplete="off" value="${v}" placeholder="0">`;if(!isInv)return inp(x&&x.a[m]?x.a[m]:'','Monto ARS');
  const cur=x&&x.src&&x.src[m],sel=cur?cur.r.slice():[],ins=R().filter(z=>z.s=='in'&&((z.a[m]||0)>0||sel.includes(z.n)));sh.src=sel;
  return inp(cur?(cur.x||''):(x&&x.a[m]?x.a[m]:''),sel.length?'Monto adicional ARS':'Monto ARS')+`
  <div class="srcb"><div class="srch">Sumar ingresos de ${MESL[m].toLowerCase()}</div><div class="srcl">${ins.map(z=>`<button type="button" class="srcc${sel.includes(z.n)?' on':''}" data-srcpick="${esc(z.n)}" data-v="${z.a[m]||0}"><span>${esc(z.n)}</span><b>${money(z.a[m]||0)}</b></button>`).join('')||'<span class="mutc">No hay ingresos cargados este mes.</span>'}</div><div class="srct" id="srct"></div></div>`})();
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet scsh" role="dialog" aria-modal="true">${head}
 ${x?'':`<input type="hidden" id="scat" value="${esc(c.id)}">${c.id=='__new'?'<label for="scatn">Nombre de la categoría</label><input type="text" id="scatn" autocomplete="off" placeholder="Ej. Mascotas">':''}`}
 <label for="sn">Concepto</label>${x?'':'<div id="scon"></div>'}<input type="text" id="sn" autocomplete="off" value="${x?esc(x.n):''}" placeholder="${x?'Nombre':'Escribí un nombre nuevo'}">${x?'':'<div id="sdup"></div>'}
 ${amt}${x?catSelect(x,inc):''}
 <div class="sgrp"><div class="swr"><label for="sd">${inc?'Ya lo cobré':'Ya lo pagué'}</label><input type="checkbox" id="sd" ${x&&x.p[m]?'checked':''}></div>
 <details class="smd"><summary><span>${x?'Meses':'Se repite'}</span><b id="smsum"></b><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div id="smon"></div></details></div>
 <div class="prev" id="prev" aria-live="polite"></div>
 ${x&&isMan(x,m)?`<div class="note" style="margin-top:8px">Este monto lo pusiste a mano${manSrc(x)?' y se actualiza solo con '+manSrc(x):''}. <button class="spl-l" style="display:inline;margin:0" data-unman="1">${manSrc(x)?'Volver al automático ahora':'Volver al valor automático'}</button></div>`:''}
 ${x?`<button class="dl2" data-del="1">Eliminar desde ${MESL[m].toLowerCase()} en adelante</button><div class="note" style="text-align:center;margin-top:0">Los meses anteriores quedan en el historial.</div>`:''}
 <div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-save="1">Guardar</button></div></div></div>`;
 sh.base=m;sh.ms=new Set([m]);sh.all=!x;sh.pick=null;if(sh.all)smAll();
 conDraw();smDraw();srcDraw();updPrev();
 setTimeout(()=>{const e=$('#sa');if(x&&e)e.focus()},50)}
/* conceptos para elegir al agregar, de la categoría elegida: los que tienen monto ESE mes (con ese monto) y los variables, sin monto.
   variables: ahorro e inversión, extraordinarios, uso de ahorros, y los que creaste para meses puntuales (rep:false). Nunca se miran años futuros: son proyección. */
const VARCAT=['aho','ext','uso'],isVarRow=x=>!autoRow({...x,src:null})&&(x.rep===false||VARCAT.includes(catOf(x).id)),conKey=n=>String(n||'').trim().toLowerCase();
function conList(cid,inc,m){const seen=new Set(),A=[],B=[],ok=(x,y)=>x.n&&(x.s=='in')==inc&&catOf(x).id==cid&&!(y==yr&&x.end!=null&&m>=x.end)&&!seen.has(conKey(x.n));
 R().forEach(x=>{if(ok(x,yr)&&x.a[m]>0){seen.add(conKey(x.n));A.push({n:x.n,s:x.s,v:x.a[m]})}});A.sort((a,b)=>b.v-a.v);
 [...new Set([yr,yr-1,NOWM().y])].filter(y=>y<=yr).forEach(y=>(S.y[y]||[]).forEach(x=>{if(!ok(x,y)||!isVarRow(x))return;if(y!=yr&&R().some(z=>conKey(z.n)==conKey(x.n)&&(z.s=='in')==inc))return;seen.add(conKey(x.n));
  let l=-1;for(let k=11;k>=0;k--)if(x.a[k]&&(y<yr||k<=m)){l=y*12+k;break}B.push({n:x.n,s:x.s,l})}));
 return[...A,...B.sort((a,b)=>b.l-a.l)]}
/* fila que ya existe con ese nombre (al agregar un concepto) */
function shMatch(){if(!sh||sh.i>=0)return null;const n=conKey(($('#sn')||{}).value);return n?R().find(z=>conKey(z.n)==n&&(z.s=='in')==(sh.k=='in'))||null:null}
/* meses propuestos: solo este si el concepto ya existe o es variable; todos si es nuevo y fijo. Si tocaste los meses, no se cambia */
function shAuto(){if(!sh||sh.i>=0)return;const x=shMatch(),had=x?x.a[sh.m]||0:0,key=x?conKey(x.n)+'|'+sh.m:'';
 if(key!==sh.mk){sh.mk=key;sh.sum=had>0;if(x)$('#sd').checked=!!(had&&x.p[sh.m])}
 if(!sh.mt){const c=($('#scat')||{}).value,all=!x&&!SHT&&!VARCAT.includes(c)&&!sh.pick&&!(sh.src&&sh.src.length);if(all!=sh.all){sh.all=all;if(all)smAll();else sh.ms=new Set([sh.base]);smDraw()}}
 const el=$('#sdup');if(el)el.innerHTML=had?`<div class="sdup"><span>${esc(x.n)} ya tiene <b>${money(had)}</b> en ${MESL[sh.m].toLowerCase()}</span><div class="chipr"><button type="button" class="opt${sh.sum?' on':''}" data-shsum="1">Sumar</button><button type="button" class="opt${sh.sum?'':' on'}" data-shsum="0">Reemplazar</button></div>${sh.sum&&srcTotal()?`<span>Queda en <b>${money(had+shAdd(x))}</b></span>`:''}</div>`:''}
/* lo que se suma: un ingreso que ya estaba incluido ese mes no se cuenta dos veces */
function shAdd(x){let v=srcTotal();const o=x&&x.src&&x.src[sh.m];if(o&&sh.src)sh.src.forEach(n=>{if(o.r.includes(n)){const z=R().find(q=>q.s=='in'&&q.n==n);v-=z?z.a[sh.m]||0:0}});return v}
function conDraw(){const el=$('#scon');if(!el||!sh)return;const sel=$('#scat'),cid=sel&&sel.value;sh.con=cid&&cid!='__new'?conList(cid,sh.k=='in',sh.m):[];
 const nm=conKey($('#sn').value),chip=(c,j)=>`<button type="button" class="gchip${conKey(c.n)==nm?' on':''}" data-conpick="${j}">${esc(c.n)}${c.v?`<small>${money(c.v)}</small>`:''}</button>`,
  sec=(t,f)=>{const L=sh.con.map((c,j)=>[c,j]).filter(([c])=>f(c));return L.length?`<div class="lab" style="margin-top:4px">${t}</div><div class="scon">${L.map(([c,j])=>chip(c,j)).join('')}</div>`:''};
 el.innerHTML=sec('En '+MESL[sh.m].toLowerCase(),c=>c.v)+sec('Variables · sin monto en '+MESL[sh.m].toLowerCase(),c=>!c.v);shAuto()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-conpick],[data-shsum]');if(!b||!sh)return;e.preventDefault();e.stopPropagation();const sa=$('#sa');
 if(b.dataset.shsum!==undefined){const x=shMatch(),had=x?x.a[sh.m]||0:0,sum=b.dataset.shsum=='1';if(!x||sum==sh.sum)return;sh.sum=sum;
  if(!sum&&!parse(sa.value)&&!(sh.src&&sh.src.length))sa.value=String(Math.round(had*100)/100).replace('.',',');else if(sum&&Math.abs((parse(sa.value)||0)-had)<.01)sa.value='';
  shAuto();srcDraw();updPrev();return}
 const c=sh.con[+b.dataset.conpick];if(!c)return;const sn=$('#sn'),on=b.classList.contains('on');sh.pick=on?null:c;sn.value=on?'':c.n;
 conDraw();srcDraw();updPrev();if(!on&&sa)sa.focus();else sn.focus()},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id=='sn'&&sh&&$('#scon')){if(sh.pick&&conKey(sh.pick.n)!=conKey(e.target.value))sh.pick=null;conDraw();updPrev()}});
/* meses donde se carga el monto: el del concepto siempre, más los que elijas; “Todos” sigue también en los años siguientes */
function smAll(){const x=sh.i>=0?R()[sh.i]:null;sh.ms=new Set([sh.base]);for(let k=sh.base+1;k<12;k++)if(!(x&&x.p[k]))sh.ms.add(k)}
function smDraw(){const el=$('#smon');if(!el||!sh)return;const x=sh.i>=0?R()[sh.i]:null,L=[...sh.ms].sort((a,b)=>a-b),n=L.length,su=$('#smsum');if(su)su.textContent=!n?'Elegí al menos uno':sh.all?'Todos desde '+MESL[L[0]].toLowerCase():n==1?'Solo '+MESL[L[0]].toLowerCase():n+' meses';
 el.innerHTML=`<div class="smg"><button type="button" class="chip${sh.all?' on':''}" data-small="1">Todos</button>${MES.map((nm,k)=>`<button type="button" class="chip${sh.ms.has(k)?' on':''}${x&&x.p[k]?' done':''}" data-smk="${k}"${x&&k==sh.base?' disabled':''}>${nm}</button>`).join('')}</div>
 <div class="note" style="margin:6px 0 0">${!n?'Elegí al menos un mes.':sh.all?`Desde ${MESL[L[0]].toLowerCase()} todos los meses, y sigue en los años siguientes.`:n==1?`Solo ${MESL[L[0]].toLowerCase()} ${yr}.`:`${n} meses de ${yr}: ${L.map(k=>MES[k]).join(', ')}.`}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-smk],[data-small]');if(!b||!sh||!$('#smon'))return;e.preventDefault();e.stopPropagation();const x=sh.i>=0?R()[sh.i]:null;sh.mt=1;
 if(b.dataset.small){if(!sh.all){if(!x&&sh.ms.size)sh.base=Math.min(...sh.ms);sh.all=true;smAll()}else{sh.all=false;sh.ms=new Set([sh.base])}}
 else{const k=+b.dataset.smk;if(x&&k==sh.base)return;sh.all=false;sh.ms.has(k)?sh.ms.delete(k):sh.ms.add(k)}
 if(sh.src&&sh.src.length&&sh.ms.size>1){sh.all=false;sh.ms=new Set([sh.base]);toast('Con ingresos sumados se carga solo en '+MESL[sh.base].toLowerCase())}
 if(!x&&sh.ms.size){sh.base=Math.min(...sh.ms);sh.m=sh.base;const t=$('.shmt b');if(t)t.textContent=MESL[sh.m]+' '+yr;if(YRB!=null||SHT)SHT={y:yr,m:sh.m}}smDraw();conDraw();updPrev()},true);
function srcTotal(){const ex=parse($('#sa').value)||0;if(!sh||!sh.src||!sh.src.length)return ex;let s=ex;document.querySelectorAll('.srcc.on').forEach(b=>s+=+b.dataset.v||0);return s}
function srcDraw(){const el=$('#srct');if(!el)return;const n=sh.src?sh.src.length:0,l=$('#salab');if(l)l.textContent=n?'Monto adicional ARS':'Monto ARS';el.innerHTML=n?`Total a invertir: <b>${money(srcTotal())}</b> · ${n} ingreso${n>1?'s':''}${parse($('#sa').value)?' + adicional':''}`:''}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-srcpick]');if(!b)return;e.preventDefault();e.stopPropagation();const n=b.dataset.srcpick;b.classList.toggle('on');sh.src=sh.src||[];sh.src=b.classList.contains('on')?[...sh.src,n]:sh.src.filter(z=>z!=n);if(sh.src.length&&sh.ms){sh.all=false;sh.ms=new Set([sh.base]);smDraw()}srcDraw();shAuto();updPrev()},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id=='sa'&&sh&&sh.src)srcDraw()});
function updPrev(){const el=$('#prev');if(!el||!sh)return;const x=sh.i>=0?R()[sh.i]:shMatch(),isIn=(x?x.s:sh.k)=='in',m=sh.m,old=x?(x.a[m]||0):0,v=sh.sum?old+shAdd(x):srcTotal(),oldPaid=x?!!x.p[m]:false,paid=$('#sd').checked,sg=isIn?1:-1;
 const t=tot(m),r0=t.i-t.e,r1=r0+sg*(v-old),b0=bal(m).real,bNow=b0-sg*(oldPaid?old:0),b1=bNow+sg*v,bAfter=paid?b1:bNow;
 const cl=n=>n<0?'neg':'pos',arrow=(a,b)=>a===b?`<b class="${cl(b)}">${money(b)}</b>`:`<span class="mutc">${money(a)}</span> → <b class="${cl(b)}">${money(b)}</b>`;
 if(ymK(yr,m)>NOWK&&!paid){const e0=bal(m).est,e1=e0+sg*(v-old);el.innerHTML=`<div class="pr1"><span>Estimado a fin de ${MESL[m].toLowerCase()} ${yr}</span><span>${arrow(e0,e1)}</span></div>`;return}
 el.innerHTML=`<div class="pr1"><span>En el banco ${paid?'después de '+(isIn?'cobrarlo':'pagarlo'):'hoy'}</span><span>${arrow(b0,bAfter)}</span></div>
 ${!paid&&v?`<div class="pr1 s"><span>Si lo ${isIn?'cobrás':'pagás'} ahora</span><span><b class="${cl(b1)}">${money(b1)}</b></span></div>`:''}
 ${!isIn&&!paid&&v&&b1<0?`<div class="prw">No te alcanza con lo que tenés en el banco: faltan ${money(-b1)}.</div>`:''}`}
document.addEventListener('input',e=>{if(e.target&&e.target.id=='sa'){shAuto();updPrev()}});
document.addEventListener('change',e=>{if(e.target&&e.target.id=='sd')updPrev();});
function closeSheet(){const ae=document.activeElement;if(ae&&ae!==document.body&&ae.blur)ae.blur();$('#ov').innerHTML='';sh=null;mfn=null;yrBack();SHT=null}
/* sumar a un concepto que ya tiene monto: se agrega a cada mes elegido, sin tocar los demás */
function sumRow(x,add,ex,srcs,ms,ap,dn){const m0=sh.m,o=x.src&&x.src[m0],had=x.a[m0]||0,put=(r,k)=>{const v=(r.a[k]||0)+add;r.a[k]=v;setMan(r,k,v)};
 if(srcs||o){x.src=x.src||{};x.src[m0]={r:[...new Set([...(o?o.r:[]),...(srcs||[])])],x:(o?o.x||0:had)+ex}}
 (ap?[...Array(12).keys()].filter(k=>k==m0||(k>m0&&!x.p[k])):ms).forEach(k=>put(x,k));x.p[m0]=dn?1:0;if(x.end!=null&&ms[ms.length-1]>=x.end)delete x.end;
 if(ap)Object.keys(S.y).filter(y=>+y>yr).forEach(y=>{const r=S.y[y].find(z=>z.s==x.s&&z.n==x.n);if(r)for(let k=0;k<12;k++)if(!r.p[k])put(r,k)})}
/* cambiar el nombre de un ítem lo cambia en todos los años y en todo lo que lo busca por nombre (facturas, tarjetas, agua, inflación, alquiler, crédito…), así lo próximo que se cargue cae en el mismo ítem */
function renRow(sc,old,n){if(!old||!n||old==n)return false;let ch=false;Object.values(S.y).forEach(R=>{if(R.some(z=>z.n==n))return;R.forEach(z=>{if(z.n==old&&(!sc||z.s==sc)){z.n=n;ch=true}})});
 if(Object.values(S.y).some(R=>R.some(z=>z.n==old)))return ch;
 const f=(o,k)=>{if(o&&o[k]===old){o[k]=n;ch=true}},arr=a=>{if(Array.isArray(a))a.forEach((v,i)=>{if(v===old){a[i]=n;ch=true}})};
 if(S.bills){S.bills.cfg=S.bills.cfg||{};Object.keys(BILLP).forEach(p=>{if(billCfg(p).row==old){S.bills.cfg[p]={...(S.bills.cfg[p]||{}),row:n};ch=true}})}
 ((S.tc&&S.tc.cards)||[]).forEach(c=>f(c,'row'));f(S.coc,'row');f(S.dom,'row');f(S.prf,'sal');if(S.agua&&aguaRow()==old){S.agua.row=n;ch=true}
 (S.ipc||[]).forEach(c=>f(c,'n'));(S.rents||[]).forEach(c=>f(c,'name'));if(S.loan){f(S.loan,'rent');arr(S.loan.costs)}
 if(S.fixSeen&&S.fixSeen[old]!=null){S.fixSeen[n]=S.fixSeen[old];delete S.fixSeen[old]}
 Object.values(S.y).forEach(R=>R.forEach(z=>{if(z.src)Object.values(z.src).forEach(q=>arr(q&&q.r))}));return ch}
/* facturas que quedaron apuntando al nombre anterior porque el ítem se renombró solo de un año en adelante ("X Tal" → "X") */
function billRen(){if(!S.bills||!S.bills.list||!S.bills.list.length)return false;let ch=false;Object.keys(S.bills.cfg||{}).forEach(p=>{if(!BILLP[p])return;const old=billCfg(p).row,ys=Object.keys(S.y),y0=ys.find(y=>S.y[y].some(z=>z.n==old));if(!y0)return;const x=S.y[y0].find(z=>z.n==old);
 for(const y of ys){if(+y<=+y0||S.y[y].some(z=>z.n==old))continue;const L=S.y[y].filter(z=>z.s==x.s&&z.c==x.c&&(old.startsWith(z.n+' ')||z.n.startsWith(old+' '))&&!S.y[y0].some(q=>q.n==z.n));if(L.length==1){ch=renRow(x.s,old,L[0].n)||ch;break}}});return ch}
function saveSheet(){const far=sh&&sh.i<0&&(YRB!=null&&YRB!=yr||sh.m!=mo),wh=()=>{if(far)toast('Guardado en '+whT)};let whT='';
 const n=$('#sn').value.trim(),dup=shMatch(),sum=!!(dup&&sh.sum),add=sum?shAdd(dup):0,ex=parse($('#sa').value)||0;if(sum&&!add)return toast('Poné cuánto querés sumar');const srcs=sh.src&&sh.src.length?sh.src.slice():null,v=srcs?srcTotal():parse($('#sa').value),dn=$('#sd').checked,ms=[...(sh.ms||[sh.m])].sort((a,b)=>a-b),ap=sh.all&&!srcs;
 if(!ms.length)return toast('Elegí al menos un mes');let isNew=sh.i<0;if(isNew&&$('#scat').value=='__new'&&!$('#scatn').value.trim())return toast('Poné el nombre de la categoría');
 if(isNew){if(!n)return toast('Poné el nombre del concepto');sh.m=ms[0];const j=dup?R().indexOf(dup):-1;
  if(j>=0){sh.i=j;isNew=false}else{R().push({s:sh.pick&&sh.pick.n.trim().toLowerCase()==n.toLowerCase()?sh.pick.s:sh.k,n,a:Array(12).fill(0),p:Array(12).fill(0)});sh.i=R().length-1}}
 if(sum){sumRow(R()[sh.i],add,ex,srcs,ms,ap,dn);if(sh.ct)applyCat(R()[sh.i],R()[sh.i].s=='in');whT=MESL[ms[0]].toLowerCase()+' '+yr;closeSheet();loanAuto();save();render();wh();return}
 const x=R()[sh.i],old=x.n,wasV=x.a[sh.m]||0;if(n&&!dup)x.n=n;x.a[sh.m]=v;if(!isNew&&(v!==wasV||isMan(x,sh.m)))setMan(x,sh.m,v);if(srcs){x.src=x.src||{};x.src[sh.m]={r:srcs,x:ex}}else if(x.src){delete x.src[sh.m];if(!Object.keys(x.src).length)delete x.src}x.p[sh.m]=dn?1:0;if(x.end!=null&&ms[ms.length-1]>=x.end&&v)delete x.end;
 if(isNew||ap)x.rep=ap;
 if(!isNew&&n&&!dup&&n!=old){x.n=old;renRow(x.s,old,n);x.n=n}
 Object.keys(S.y).filter(y=>+y>yr).forEach(y=>{let r=S.y[y].find(z=>z.s==x.s&&z.n==(n&&!dup?n:old));
  if(ap){if(!r){r={s:x.s,n:x.n,a:Array(12).fill(0),p:Array(12).fill(0),rep:true};S.y[y].push(r)}for(let k=0;k<12;k++)if(!r.p[k]){r.a[k]=v;if(isMan(x,sh.m))setMan(r,k,v)}delete r.end}});
 if(ap)for(let k=sh.m+1;k<12;k++){if(!x.p[k]){x.a[k]=v;if(isMan(x,sh.m))setMan(x,k,v)}}
 else ms.forEach(k=>{if(k==sh.m)return;x.a[k]=v;if(!isNew||isMan(x,sh.m))setMan(x,k,v)});
 if(!dup||sh.ct)applyCat(x,x.s=='in');
 whT=MESL[ms[0]].toLowerCase()+' '+yr;closeSheet();loanAuto();save();render();wh()}

/* ---------- gráficos: librería común ---------- */
let GID=0;
const SER=['var(--c1)','var(--c2)','var(--c3)','var(--c4)','var(--c5)','var(--c6)','var(--c7)','var(--c8)'];
function mono(P){const n=P.length;if(n<2)return'';const f=v=>v.toFixed(1);if(n==2)return `M${f(P[0][0])},${f(P[0][1])}L${f(P[1][0])},${f(P[1][1])}`;
 const dx=[],m=[],t=[];for(let i=0;i<n-1;i++){dx[i]=P[i+1][0]-P[i][0];m[i]=(P[i+1][1]-P[i][1])/(dx[i]||1)}
 t[0]=m[0];t[n-1]=m[n-2];for(let i=1;i<n-1;i++)t[i]=m[i-1]*m[i]<=0?0:(m[i-1]+m[i])/2;
 for(let i=0;i<n-1;i++){if(m[i]==0){t[i]=t[i+1]=0;continue}const a=t[i]/m[i],b=t[i+1]/m[i],s=a*a+b*b;if(s>9){const k=3/Math.sqrt(s);t[i]=k*a*m[i];t[i+1]=k*b*m[i]}}
 let d=`M${f(P[0][0])},${f(P[0][1])}`;for(let i=0;i<n-1;i++){const h=dx[i]/3;d+=`C${f(P[i][0]+h)},${f(P[i][1]+t[i]*h)} ${f(P[i+1][0]-h)},${f(P[i+1][1]-t[i+1]*h)} ${f(P[i+1][0])},${f(P[i+1][1])}`}return d}
function ticks(lo,hi,n=4){if(hi==lo){hi=lo+1}const raw=(hi-lo)/n,p=Math.pow(10,Math.floor(Math.log10(raw))),s=[1,2,2.5,5,10].map(k=>k*p).find(k=>k>=raw)||raw;
 const a=Math.floor(lo/s)*s,b=Math.ceil(hi/s)*s,o=[];for(let v=a;v<=b+s/2;v+=s)o.push(+v.toFixed(10));return o}
const tipA=o=>esc(JSON.stringify(o));
function rtop(x,y,w,h,r){if(h<=0)return'';r=Math.min(r,w/2,h);return `M${x},${y+h}V${y+r}Q${x},${y} ${x+r},${y}H${x+w-r}Q${x+w},${y} ${x+w},${y+r}V${y+h}Z`}
/* línea con área degradada; o={vals,tips,xl:[[i,label]],col,fy,H,base0,zero,aria} */
function lineChart(o){const W=370,H=o.H||135,L=46,Rr=10,T=10,B=22,v=o.vals,n=v.length,col=o.col||'var(--c1)',id='lg'+(++GID);
 if(n<2)return'';let lo=Math.min(...v),hi=Math.max(...v);if(o.base0){lo=Math.min(0,lo);hi=Math.max(0,hi)}
 const pad=(hi-lo)*.06;const tk=ticks(lo-(o.base0?0:pad),hi+pad,3),A=tk[0],Bv=tk[tk.length-1];
 const X=i=>L+i*(W-L-Rr)/(n-1),Y=q=>T+(1-(q-A)/(Bv-A))*(H-T-B),P=v.map((q,i)=>[X(i),Y(q)]),base=Y(Math.max(A,Math.min(0,Bv)));
 let s=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${col};stop-opacity:.32"/><stop offset="1" style="stop-color:${col};stop-opacity:0"/></linearGradient></defs>`;
 tk.forEach(q=>{s+=`<line class="gl" x1="${L}" x2="${W-Rr}" y1="${Y(q)}" y2="${Y(q)}"/><text class="ax" x="${L-8}" y="${Y(q)+3}" text-anchor="end">${o.fy(q)}</text>`});
 if(o.zero&&A<0&&Bv>0)s+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(0)}" y2="${Y(0)}" style="stroke:var(--mut)" stroke-width="1" opacity=".6"/>`;
 const d=mono(P),bY=o.base0?Y(Math.max(A,0)):H-B;
 s+=`<path d="${d}L${P[n-1][0].toFixed(1)},${bY}L${P[0][0].toFixed(1)},${bY}Z" fill="url(#${id})" class="lar"/><path class="lnp" pathLength="1" d="${d}" fill="none" style="stroke:${col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
 s+=`<circle cx="${P[n-1][0]}" cy="${P[n-1][1]}" r="4.5" style="fill:${col};stroke:var(--panel)" stroke-width="2"/>`;
 (o.xl||[]).forEach(([i,t])=>{s+=`<text class="ax" x="${X(i)}" y="${H-6}" text-anchor="${i==0?'start':i==n-1?'end':'middle'}">${t}</text>`});
 if(o.tips){const sw=(W-L-Rr)/(n-1);v.forEach((q,i)=>{s+=`<g class="hp" data-tip="${tipA(o.tips(i))}"><rect x="${X(i)-sw/2}" y="${T}" width="${sw}" height="${H-T-B}" fill="transparent"/><line class="xh" x1="${X(i)}" x2="${X(i)}" y1="${T}" y2="${H-B}"/><circle class="hd" cx="${X(i)}" cy="${P[i][1]}" r="4.5" style="fill:${col};stroke:var(--panel)" stroke-width="2"/></g>`})}
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria||'')}">${s}</svg>`}
/* barras: o={cats,series:[{n,col,vals,op}],stacked,fy,H,minW,top:fn(i)->label,tip:fn(i)->obj} */
function barChart(o){const n=o.cats.length,W=Math.max(370,o.minW?n*o.minW+60:0),H=o.H||145,L=48,Rr=8,T=16,B=22,S=o.series;
 const tot=o.cats.map((_,i)=>o.stacked?S.reduce((a,s)=>a+(s.vals[i]||0),0):Math.max(...S.map(s=>s.vals[i]||0)));
 const tk=ticks(0,Math.max(1,...tot),3),mx=tk[tk.length-1],Y=q=>T+(1-q/mx)*(H-T-B),bw=(W-L-Rr)/n;
 const g=o.stacked?1:S.length,wide=o.stacked||g==1,barW=Math.min(wide?30:14,bw*(wide?.62:.36)),grpW=barW*g+(g-1)*2;
 let s='';tk.forEach(q=>{s+=`<line class="gl" x1="${L}" x2="${W-Rr}" y1="${Y(q)}" y2="${Y(q)}"/><text class="ax" x="${L-8}" y="${Y(q)+3}" text-anchor="end">${o.fy(q)}</text>`});
 if(o.ref&&o.ref.v>0&&o.ref.v<=mx){const y=Y(o.ref.v);s+=`<line x1="${L}" x2="${W-Rr}" y1="${y}" y2="${y}" style="stroke:var(--fg)" stroke-width="1" stroke-dasharray="4 4" opacity=".45"/><text class="axl" x="${L+6}" y="${y-5}" text-anchor="start" style="fill:var(--fg);opacity:.75;paint-order:stroke;stroke:var(--bg);stroke-width:3px">${o.ref.t}</text>`}
 const every=Math.ceil(n/(W/34));
 o.cats.forEach((c,i)=>{const cx=L+bw*i+bw/2,x0=cx-grpW/2;let inner='';
  if(o.stacked){let y=Y(0);const segs=S.map(s=>({s,v:s.vals[i]||0})).filter(z=>z.v>0);segs.forEach((z,k)=>{const h=Math.max(1,(Y(0)-Y(z.v)));const top=k==segs.length-1;const gap=k>0?1.5:0;y-=h;
    inner+=top?`<path d="${rtop(x0,y,barW,h-gap,6)}" style="fill:${z.s.col}" opacity="${(z.s.opi&&z.s.opi[i])||z.s.op||1}"/>`:`<rect x="${x0}" y="${y}" width="${barW}" height="${Math.max(0,h-gap)}" style="fill:${z.s.col}" opacity="${(z.s.opi&&z.s.opi[i])||z.s.op||1}"/>`});
   if(o.top&&tot[i])inner+=`<text class="axl" x="${cx}" y="${y-5}" text-anchor="middle">${o.top(i)}</text>`}
  else S.forEach((sr,k)=>{const q=sr.vals[i]||0;if(q<=0)return;const yy=Y(q);inner+=`<path d="${rtop(x0+k*(barW+2),yy,barW,Y(0)-yy,6)}" style="fill:${sr.col}" opacity="${(sr.opi&&sr.opi[i])||sr.op||1}"/>`});
  const tip=o.tip?` data-tip="${tipA(o.tip(i))}"`:'';
  s+=`<g class="bc"${tip}><rect class="band" x="${cx-bw/2+1}" y="${T}" width="${bw-2}" height="${H-T-B}" rx="6"/>${inner}${i%every==0?`<text class="ax" x="${cx}" y="${H-6}" text-anchor="middle">${c}</text>`:''}</g>`});
 const sv=`<svg viewBox="0 0 ${W} ${H}" ${W>370?`style="min-width:${Math.min(W,640)}px"`:''} role="img" aria-label="${esc(o.aria||'')}">${s}</svg>`;
 return W>370?`<div class="hsc">${sv}</div>`:sv}
function legend(items){return `<div class="leg">${items.map(([c,t])=>`<span><i class="sw" style="background:${c}"></i>${esc(t)}</span>`).join('')}</div>`}
/* tooltip */
let tipEl=null,tipOn=null;
function showTip(g,x,y){let d;try{d=JSON.parse(g.dataset.tip)}catch(e){return}if(!tipEl){tipEl=document.createElement('div');tipEl.className='tip';tipEl.setAttribute('role','tooltip');document.body.appendChild(tipEl)}
 tipEl.innerHTML=`<b>${esc(d.t||'')}</b>`+(d.r||[]).map(r=>`<div class="tr2">${r[0]?`<i class="sw" style="background:${r[0]}"></i>`:''}<span>${esc(r[1])}</span><em>${esc(r[2])}</em></div>`).join('');
 tipEl.hidden=false;const w=tipEl.offsetWidth,h=tipEl.offsetHeight;let lx=x+14,ly=y-h-12;if(lx+w>innerWidth-8)lx=x-w-14;if(lx<8)lx=8;if(ly<8)ly=y+16;tipEl.style.left=lx+'px';tipEl.style.top=ly+'px';
 if(tipOn&&tipOn!==g)tipOn.classList.remove('act');tipOn=g;g.classList.add('act')}
function hideTip(){if(tipEl)tipEl.hidden=true;if(tipOn){tipOn.classList.remove('act');tipOn=null}}
document.addEventListener('pointermove',e=>{const g=e.target.closest&&e.target.closest('[data-tip]');if(g)showTip(g,e.clientX,e.clientY);else if(e.pointerType=='mouse')hideTip()});
document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('[data-tip]');if(g)showTip(g,e.clientX,e.clientY);else hideTip()});
addEventListener('scroll',hideTip,{passive:true});

/* ---------- inversiones: datos de referencia ---------- */
const CL={rf:['Renta fija','var(--rf)'],rv:['Renta variable','var(--rv)'],cr:['Cripto','var(--cr)'],es:['Estructurados','var(--es)'],lq:['Liquidez','var(--lq)']};
const CORD=['rf','rv','es','cr','lq'];
/* clasificación por tipo de instrumento, con reglas generales: ninguna lista sale de una cartera */
const EEUU='EE.UU.',CEDS={'Tecnología':'AAPL MSFT NVDA AMD INTC MU AVGO QCOM TXN ORCL CRM ADBE IBM CSCO SNOW PLTR UBER ASML TSM',Consumo:'AMZN MELI BABA JD PDD KO PEP MCD WMT COST PG NKE SBUX HD DISN TSLA ABNB',Financiero:'BRKB JPM BAC C GS WFC V MA AXP PYPL NU ITUB BBD COIN',Comunicaciones:'GOOGL META NFLX T VZ BIDU',Salud:'JNJ PFE MRK LLY UNH ABBV',Energía:'CVX PBR VIST OXY SLB',Utilities:'VST NEE CEG',Industria:'BA CAT DE GE LMT','Índice S&P 500':'SPY','Índice Nasdaq 100':'QQQ','Índice Dow Jones':'DIA'},
 CEDG={China:'BABA JD PDD BIDU',LatAm:'MELI NU PBR VIST ITUB BBD'},ONSC={'Energía':'YM|YC|YF|DNC|MGC|TTC|PND|VSC|TSC|PLC|RUC|CP\\d','Infraestructura':'ARC','Telecom':'TLC','Inmobiliario':'IRC'},
 inL=(o,t)=>Object.keys(o).find(k=>o[k].split(' ').includes(t)),COINS={IBIT:'Bitcoin',FBTC:'Bitcoin',GBTC:'Bitcoin',ARKB:'Bitcoin',BITO:'Bitcoin',BTC:'Bitcoin',ETHA:'Ethereum',ETH:'Ethereum'};
function meta(h){const t=String(h.t),k=h.k;
 if(k=='est'||t.includes('-'))return['es','Estructurado',/(^|-)(MELI|NU)(-|$)/.test(t)&&!/AMZN|GOOGL|WMT/.test(t)?'LatAm':EEUU];
 if(COINS[t]&&k=='ced')return['cr',COINS[t],'Global'];
 if(k=='ced')return['rv',inL(CEDS,t)||'Otros',inL(CEDG,t)||EEUU];
 if(t=='COCORMA')return['lq','Money market ARS','Argentina'];
 if(/^ALL[A-Z]{2}$/.test(t))return['rf','Crédito privado','Argentina'];
 if(k=='fci')return['lq','Otros','Argentina'];
 if(/^BPO/.test(t))return['rf','BCRA','Argentina'];
 const on=Object.keys(ONSC).find(z=>new RegExp('^('+ONSC[z]+')').test(t));if(k!='bono'&&on)return['rf',on,'Argentina'];
 if(/^(A[A-Z]|GD)\d{2}$|^T[A-Z]+\d/.test(t))return['rf','Soberano','Argentina'];
 return['rf','Otros','Argentina']}
/* grupos de Cartera › Tenencias: los mismos que muestra Cocos, para comparar uno a uno (las notas estructuradas van en Letras, el fondo cerrado de Allaria en Acciones y los ETF de cripto en Cedears) */
const BK={ced:['Cedears','var(--rv)','up'],on:['ONs','var(--rf)','brief'],let:['Letras','var(--es)','spark'],bono:['Bonos','var(--c3)','bld'],etf:['ETF','var(--c6)','pie'],fci:['Fondos','var(--c9)','pig'],acc:['Acciones','var(--c5)','up'],cash:['Efectivo','var(--lq)','card']};
const ETFS='SPY QQQ DIA IWM EEM EWZ EFA VEA IVV IVW IVE ACWI XLE XLF XLK XLV XLU XLI XLP XLY XLB XLC XLRE SMH SOXX ARKK GLD SLV GDX USO URA FXI MCHI INDA EWJ IEUR ILF VIG SH PSQ TQQQ SPXL ITA IBB CIBR COPX'.split(' ');
const bkOf=x=>{if(x.cash)return'cash';const t=String(x.h.t),k=x.h.k;return k=='est'||/^LETRA|^LECAP/i.test(x.h.n||'')||/^S\d{2}[A-Z]\d$/.test(t)?'let':k=='fci'?/^ALL[A-Z]{2}$/.test(t)?'acc':'fci':k=='ced'?ETFS.includes(t)?'etf':'ced':k=='bono'?'bono':'on'};
const CRYPTO={IBIT:1,ETHA:1,BITO:1,FBTC:1,ARKB:1,GBTC:1,BTC:1,ETH:1};
const ARS_ASSET={COCORMA:1};
const DTK={BPOB8:'BPB8D',GOOGL:'GOGLD',PETR:'PETRD'};
const noD=t=>t=='COCORMA'||/^TM[A-Z]{2}\d$|^ALL[A-Z]{2}$/.test(t);/* sin especie en dólares */
const KN={ced:'CEDEAR',on:'ON',bono:'Bono',fci:'FCI',est:'Estructurado'};
const dtk=h=>{if(h.k=='est'||h.k=='fci'||noD(h.t))return h.t;if(DTK[h.t])return DTK[h.t];if(h.k=='on'&&/O$/.test(h.t))return h.t.slice(0,-1)+'D';return h.t+'D'};
/* sin mercado secundario: contratos (estructurados) y fondos (FCI) */
const noMkt=x=>x.c=='es'||!!(x.h&&(x.h.k=='fci'||x.h.k=='est'||ARS_ASSET[x.h.t]));
const TY={r:'Renta',k:'Capital',p:'Cupón condicional',q:'Capital al vencimiento',v:'Vesting RSU (neto)',d:'Dividendo RSU (neto)'};

/* cotizaciones: Q (tenencias, en vivo o de la tarea), CAT (todo el mercado en D) */
let CAT=null,MON=null,HIST=null,histDoc=null,catDoc=null,monDoc=null,qDoc=null,mcpNS=null;
const iolF=k=>{const q=IOLQ[k];return q&&q.c!=null&&Date.now()-q.at<4*60e3?q:null};
const qU=k=>{const q=iolF(k);return (q?[q.c,q.ch]:null)||(Q&&Q.usd&&Q.usd[k])||(CAT&&CAT.usd&&CAT.usd[k])||null};
const qA=k=>Q&&((Q.ars&&Q.ars[k])||(Q.px&&Q.px[k]!=null?[Q.px[k],Q.ch&&Q.ch[k]]:null))||null;
const qS=k=>{if(!Q||!Q.us||Q.us[k]==null)return null;return Array.isArray(Q.us[k])?Q.us[k]:[Q.us[k],Q.usch&&Q.usch[k]]};
const newer=mt=>!!(!Q||!Q.ts||(mt&&mt>Q.ts));
const mepE=()=>{const I=S&&S.inv;if(!I)return Q&&Q.mep||1700;return Q&&Q.mep&&!newer(I.mt)?Q.mep:I.mep};
function pq(h){const m=mepE();
 if(h.pu!=null&&h.mt&&(!Q||!Q.ts||h.mt>Q.ts))return{pu:h.pu,c:null,live:0,man:1};
 {const f=fdPx(h);if(f)return{pu:f.usd?f.p:f.p/m,c:f.ch,live:f.live,fd:f.d}}
 let r=h.k=='est'||h.k=='fci'?null:qU(dtk(h));if(r)return{pu:r[0],c:r[1],live:1};
 r=qA(h.t);if(r&&!(Q&&!Q.v))return{pu:r[0]/m,c:r[1],live:1};
 /* sin cotización en vivo (fondos, notas, especies sin mercado): el precio que cargaste a mano queda fijo */
 if(h.pu!=null)return{pu:h.pu,c:null,live:0,man:1};
 if(h.p!=null)return{pu:h.p/m,c:h.p&&h.pp?(h.p/h.pp-1)*100:null,live:0};
 return{pu:null,c:null,live:0}}
/* fondos: los cerrados que cotizan (ALLLF) con el precio de BYMA; los de Cocos con la cuotaparte diaria (argentinadatos), si no es más vieja que el último resumen. Un precio cargado a mano manda */
const FDN={COCORMA:['rentaMixta','Cocos Rendimiento - Clase A',0],COCOAUSD:['rentaFija','Cocos Ahorro Dólares - Clase A',1]},isAll=t=>/^ALL[A-Z]{2}$/.test(t);
let FDX={at:0,fat:0,q:{},f:{}},fdRun=false;try{FDX=JSON.parse(localStorage.getItem('fin-fdx')||'null')||FDX}catch(e){}
function fdPx(h){if(h.k!='fci'||(h.pu!=null&&h.pusrc!='resumen'))return null;const t=String(h.t),o=(S&&S.inv&&S.inv.asof)||'',q=isAll(t)&&FDX.q[t],f=FDN[t]&&FDX.f[t];
 if(q&&q.d>=o)return{p:q.c,ch:q.ch,live:1,d:q.d};
 if(f&&f.d>=o)return{p:f.v/1000*(h.per||1),usd:FDN[t][2],ch:null,live:0,d:f.d};return null}
async function fdFetch(force){const P=(S&&S.inv&&S.inv.pos)||[],al=P.filter(h=>h.k=='fci'&&isAll(h.t)).map(h=>h.t),fc=P.filter(h=>h.k=='fci'&&FDN[h.t]).map(h=>h.t),now=Date.now();if(fdRun||!(al.length||fc.length))return false;
 const dq=al.length&&(force||now-FDX.at>(byOpen()?55e3:30*6e4)),df=fc.length&&(now-FDX.fat>3*36e5||fc.some(t=>!FDX.f[t]));if(!dq&&!df)return false;fdRun=true;const o0=JSON.stringify([FDX.q,FDX.f]);
 await Promise.all([dq?(async()=>{try{const r=await fetch('https://open.bymadata.com.ar/vanoms-be-core/rest/api/bymadata/free/general-equity',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"excludeZeroPxAndQty":false,"T1":true,"T0":false}'});if(!r.ok)return;const j=await r.json(),L=Array.isArray(j)?j:j.data||[];
   al.forEach(t=>{const x=L.find(z=>z.symbol==t);if(!x)return;const pv=+x.previousClosingPrice||0,tr=+x.trade||0,c=tr||+x.closingPrice||pv;if(c>0)FDX.q[t]={c,ch:tr&&pv?(tr/pv-1)*100:null,d:TODAY}});FDX.at=now}catch(e){}})():0,
  ...(df?[...new Set(fc.map(t=>FDN[t][0]))].map(async k=>{try{const r=await fetch('https://api.argentinadatos.com/v1/finanzas/fci/'+k+'/ultimo');if(!r.ok)return;const L=await r.json();fc.filter(t=>FDN[t][0]==k).forEach(t=>{const x=L.find(z=>z.fondo==FDN[t][1]);if(x&&x.vcp>0&&x.fecha)FDX.f[t]={v:x.vcp,d:x.fecha}});FDX.fat=now}catch(e){}}):[])]);
 fdRun=false;try{localStorage.setItem('fin-fdx',JSON.stringify(FDX))}catch(e){}return JSON.stringify([FDX.q,FDX.f])!=o0}
const valU=h=>{const p=pq(h).pu;return p==null?0:h.q*p/h.per};
const val=h=>valU(h)*mepE();
const rsuPx=()=>{const R=S.inv.rsu,s=RTK()&&qS(RTK());return s&&!(R.mt&&R.mt>Q.ts)?s[0]:R.px};
const rsuCh=()=>{const s=RTK()&&qS(RTK());return s&&s[1]!=null?s[1]:null};

/* modelo de cartera en USD */
function port(){const I=S.inv,m=mepE(),items=[];
 I.pos.forEach((h,i)=>{const e=pq(h),[c,sec,geo]=meta(h),v=e.pu==null?0:h.q*e.pu/h.per,dU=e.c!=null&&e.pu!=null?v-v/(1+e.c/100):0;
  items.push({i,h,t:dtk(h),u:h.t,n:h.n,c,sec,geo,cur:ARS_ASSET[h.t]?'ARS':'USD',v,vA:v*m,ch:e.c,dU,live:e.live,man:e.man,np:e.pu==null,px:e.pu,cr:(()=>{const c=costOf(h);return c&&c.pct!=null?c.pct:null})()})});
 const fx={ars:1,mep:m,cable:(Q&&Q.ccl)||I.cable||m};
 I.cash.forEach((c,ci)=>{const vA=c.u*fx[c.fx];items.push({i:-1,ci,t:c.fx=='ars'?'ARS':c.fx=='mep'?'USD MEP':'USD CABLE',u:'',n:c.n,c:'lq',sec:'Efectivo',geo:c.fx=='ars'?'Argentina':'Global',cur:c.fx=='ars'?'ARS':'USD',v:vA/m,vA,ch:null,dU:0,live:0,cash:1})});
 /* un precio que no llegó no rompe el total: esa tenencia queda sin precio */
 items.forEach(x=>{if(!isFinite(x.v)){x.v=0;x.vA=0;if(!x.cash)x.np=true}if(!isFinite(x.dU))x.dU=0});
 const T=items.reduce((a,x)=>a+x.v,0),D=items.reduce((a,x)=>a+x.dU,0);
 const by={};CORD.forEach(k=>by[k]={v:0,d:0,n:0});items.forEach(x=>{const b=by[x.c];b.v+=x.v;b.d+=x.dU;b.n++});
 return{items,T,D,by,m}}

/* ---------- piezas comunes de las ventanas: ícono del encabezado, filas de datos y botones ---------- */
const SHI={tag:['#7c5cd6','<path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8.5" cy="8.5" r="1.2"/>'],bank:['#2a6fdb','<path d="M4 9l8-5 8 5zM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16"/>'],home:['#1f8f5f','<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>'],car:['#b4632a','<path d="M4 15v-3l2-5h12l2 5v5H4zM4 12h16"/><circle cx="8" cy="17" r="1.6"/><circle cx="16" cy="17" r="1.6"/>'],plus:['#2563eb','<path d="M12 5v14M5 12h14"/>'],doc:['#2a6fdb','<path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6"/>'],info:['#5b6b86','<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.1"/>'],cal:['#2563eb','<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'],find:['#5b6b86','<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'],inc:['#0b8043','<path d="M12 5v14M6 13l6 6 6-6"/>'],out:['#b4632a','<path d="M12 19V5M6 11l6-6 6 6"/>'],edit:['#2563eb','<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>'],bell:['#b7791f','<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/>'],bolt:['#b7791f','<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'],user:['#2563eb','<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'],filt:['#5b6b86','<path d="M4 6h16M7 12h10M10 18h4"/>'],swap:['#7c5cd6','<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>'],cloud:['#0e86b0','<path d="M7 18a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.5 1A3.6 3.6 0 0 1 17 18z"/>'],up:['#0b8043','<path d="M4 17l6-6 4 4 6-8M15 7h5v5"/>'],share:['#2563eb','<path d="M12 15V4M8 8l4-4 4 4M6 12v8h12v-8"/>'],card:['#7c5cd6','<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>'],safe:['#1f8f5f','<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4"/>'],sun:['#b7791f','<path d="M4 19h16M7 19a5 5 0 0 1 10 0M12 6v4M4.5 11l2 2M19.5 11l-2 2"/>'],trend:['#5b6b86','<path d="M3 12h4l3-7 4 14 3-7h4"/>']};
const shI=k=>{const i=SHI[k]||SHI.edit;return`<span class="shic" style="--b:${i[0]}" aria-hidden="true"><svg viewBox="0 0 24 24">${i[1]}</svg></span>`};
/* filas "dato: valor" dentro de un recuadro */
const pvBox=R=>{const L=R.filter(Boolean);return L.length?`<div class="oppv">${L.map(r=>r.length==1?`<div class="pvt">${r[0]}</div>`:`<div><span>${r[0]}</span><b class="${r[2]||''}">${r[1]}</b></div>`).join('')}</div>`:''};
/* pie de los documentos: descartar aparte, una acción principal con el monto */
const docFt=(inb,disc,save,lab)=>`${inb?`<button class="dl2" data-${disc}="1">Descartar este archivo</button>`:''}<div class="btns"><button data-close="1">${inb?'Después':'Cancelar'}</button><button class="pr" id="dcok" data-${save}="1">${lab}</button></div>`;
const rowNow=(row,k)=>{const x=(S.y[k.slice(0,4)]||[]).find(z=>z.n==row),m=+k.slice(5,7)-1;return x?{a:x.a[m]||0,p:!!x.p[m]}:null};

/* ---------- modales ---------- */
function mod(t,s,f,fn,extra){mfn=fn;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('edit')}<div><h2>${esc(t)}</h2><div class="m">${esc(s)}</div></div></div>${f.map(x=>`<label for="${x[0]}">${x[1]}</label><input type="${x[3]=='date'?'date':'text'}" id="${x[0]}" ${x[3]=='text'||x[3]=='date'?'':'inputmode="decimal"'} value="${x[2]==null?'':esc(x[2])}" ${x[4]?'placeholder="'+esc(x[4])+'"':''}>`).join('')}${extra||''}<div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-msave="1">Guardar</button></div></div></div>`;setTimeout(()=>{const e=$('#f0');if(e)e.focus()},50)}
function runM(){const f=mfn;if(!f)return;const v=[...document.querySelectorAll('#ov input')].map(i=>i.value);if(f(v)===false)return;closeSheet();save();render()}
/* corregir datos de una tenencia (no es una compra ni una venta: no toca la liquidez ni el historial) */
function editH(i){const x=S.inv.pos[i];if(!x)return;const e=pq(x),per=x.per>1?' cada 100 VN':'',nf4=v=>v==null?'':String(Math.round(v*1e4)/1e4).replace('.',',');
 mod('Corregir '+dtk(x),'Solo para arreglar un dato. Si operaste, usá Comprar o Vender.',[['f0','Cantidad que tenés',String(x.q).replace('.',',')],['f1','Precio promedio de compra US$'+per,(()=>{const c=costOf(x);return c&&c.full?nf4(c.avg):''})(),'num',(()=>{const c=costOf(x);return c&&!c.full?'hay costo de '+c.cq.toLocaleString('es-AR')+' de '+x.q.toLocaleString('es-AR'):'opcional'})()],['f2','Precio actual US$'+per+(x.k=='fci'||x.k=='est'?' (queda fijo)':' (fijo hasta la próxima cotización)'),x.man?nf4(x.pu):'','num',e.pu!=null?'automático: '+nf4(e.pu):'opcional']],
  v=>{if(!String(v[0]).trim()){toast('Falta la cantidad',{type:'warn'});return false}const q0=x.q;x.q=Math.max(0,parse(v[0]));if(!(x.q>0)){x._q0=q0;x._px=String(v[2]).trim()?parse(v[2]):(pq(x).pu||0)}
   if(String(v[2]).trim()){x.pu=parse(v[2]);x.mt=Date.now()}else{delete x.pu}
   if(String(v[1]||'').trim()){const a=parse(v[1]);if(a>0){x.cq=x.q;x.cu=a*x.q/(x.per||1)}}else if(x.cq>x.q&&x.cq>0){const f=x.q/x.cq;x.cq=x.q;x.cu*=f}},
  `<button class="dl2" data-delpos="${i}">Eliminar posición</button>`)}
/* ---------- comprar y vender: una sola hoja; el signo lo pone el botón, no el teclado ---------- */
let OP=null;
const opFx=v=>v==null||!isFinite(v)?'':String(Math.round(v*(Math.abs(v)<10?1e4:100))/(Math.abs(v)<10?1e4:100)).replace('.',',');
const opN=v=>(v||0).toLocaleString('es-AR',{maximumFractionDigits:4});
const opCash=()=>((S.inv&&S.inv.cash)||[]).find(z=>z.fx==(OP.c=='ars'?'ars':'mep'));
/* la tenencia se busca de nuevo al guardar: mientras cargabas, la sincronización pudo recargar los datos */
const opPos=()=>S.inv.pos.find(z=>z.t==OP.h.t&&z.k==OP.h.k);
function opOpen(t,i){const h=S.inv.pos[i];if(h)opEdit(t,h)}
function opEdit(t,h,nw){const I=S.inv,e=pq(h),m=mepE();OP={t,h,nw:!!nw,c:I.opc||(ARS_ASSET[h.t]?'ars':'usd'),auto:false,cash:null};
 const px=e.pu!=null?opFx(OP.c=='ars'?e.pu*m:e.pu):'',vn=h.per>1;
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet opsh" role="dialog" aria-modal="true" aria-label="Comprar o vender ${esc(dtk(h))}">
 <div class="shhd">${nw?logoHTML({t:h.t,c:FIK.includes(h.k)?'rf':'rv'}):lgT(dtk(h))}<div><h2>${esc(h.t)}</h2><div class="m" style="margin:0">${nw?(KN[h.k]||'')+' · nueva tenencia':'Tenés '+opN(h.q)+(vn?' VN':'')}</div></div></div>
 ${nw?'':`<div class="seg opseg"><button data-opt="c">Comprar</button><button data-opt="v">Vender</button></div>`}
 <div class="oplb"><label for="opq">Cantidad${vn?' (valor nominal)':''}</label><span class="opch" id="opch">${[[.25,'25%'],[.5,'50%'],[1,'Todo']].map(([f,l])=>`<button data-opp="${f}">${l}</button>`).join('')}</span></div>
 <input class="inp opq" type="text" inputmode="decimal" id="opq" autocomplete="off" placeholder="0">
 <div class="oplb"><label for="opx">Precio${vn?' cada 100 VN':''}</label><span class="opch"><button data-opc="usd">US$</button><button data-opc="ars">Pesos</button></span></div>
 <div class="grid g2" style="gap:10px"><div><input class="inp" type="text" inputmode="decimal" id="opx" autocomplete="off" value="${px}" placeholder="0"><small class="ophl">${e.pu!=null?(e.live?'precio de ahora':'último precio'):'sin cotización'}</small></div>
 <div><input class="inp" type="text" inputmode="decimal" id="opm" autocomplete="off" placeholder="Total" aria-label="Total de la operación"><small class="ophl">total, con comisiones</small></div></div>
 <div class="opfd"><label for="opd">Fecha</label><input class="inp" type="date" id="opd" value="${TODAY}" max="${TODAY}"></div>
 <label class="opck" id="opckl"><input type="checkbox" id="opk"><span><b></b><small></small></span></label>
 <div class="oppv" id="oppv" aria-live="polite"></div>
 <div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-opsave="1"></button></div></div></div>`;
 mfn=()=>{opSave();return false};
 $('#opq').addEventListener('input',()=>{OP.auto=false;opTot();opDraw()});
 $('#opx').addEventListener('input',()=>{if(OP.auto)opQty();else opTot();opDraw()});
 $('#opm').addEventListener('input',()=>{if(OP.auto||!(parse($('#opq').value)>0)){OP.auto=true;opQty()}opDraw()});
 $('#opm').addEventListener('change',()=>{if(OP.auto&&OP.h.k!='fci')opTot();opDraw()});
 $('#opk').addEventListener('change',()=>{OP.cash=$('#opk').checked;opDraw()});
 opDraw();setTimeout(()=>{const q=$('#opq');if(q)q.focus()},50)}
function opTot(){const q=parse($('#opq').value),x=parse($('#opx').value);$('#opm').value=q>0&&x>0?opFx(Math.round(q*x/(OP.h.per||1)*100)/100):''}
/* si escribís el total, la cantidad sale sola (entera, salvo en fondos) */
function opQty(){const a=parse($('#opm').value),x=parse($('#opx').value);if(!(a>0&&x>0)){$('#opq').value='';return}const q=a*(OP.h.per||1)/x;$('#opq').value=OP.h.k=='fci'?String(Math.round(q*1e4)/1e4).replace('.',','):String(Math.floor(q+1e-9))}
function opRead(){const h=(OP.nw?null:opPos())||OP.h,per=h.per||1,m=mepE(),q=parse($('#opq').value),px=parse($('#opx').value),a=parse($('#opm').value)||q*px/per,u=OP.c=='ars'?a/m:a;return{h,per,m,q,a,u,have:OP.nw?0:h.q}}
function opDraw(){if(!OP||!$('#opq'))return;const {h,per,m,q,a,u,have}=opRead(),v=OP.t=='v',C=opCash(),bal=C?C.u:0,cs=OP.c=='ars'?'$ ':'US$ ',vn=per>1?' VN':'',S$=n=>(n<0?'−':'')+cs+f2u(Math.abs(n));
 document.querySelectorAll('[data-opt]').forEach(b=>{b.classList.toggle('on',b.dataset.opt==OP.t);b.setAttribute('aria-pressed',b.dataset.opt==OP.t)});
 document.querySelectorAll('[data-opc]').forEach(b=>{b.classList.toggle('on',b.dataset.opc==OP.c);b.setAttribute('aria-pressed',b.dataset.opc==OP.c)});
 $('.opsh').classList.toggle('sell',v);$('#opch').hidden=!v;
 /* por defecto mueve la liquidez; en una compra, solo si el saldo alcanza */
 const on=OP.cash!=null?OP.cash:v||bal>=a-.005,ck=$('#opk'),L=$('#opckl');L.hidden=!S.inv.cash;ck.checked=on;
 L.querySelector('b').textContent=(v?'Sumar al saldo ':'Descontar del saldo ')+(OP.c=='ars'?'en pesos':'USD MEP');
 const nb=bal+(v?a:-a),sm=L.querySelector('small');sm.textContent=on&&a>0?S$(bal)+' → '+S$(nb):'Saldo: '+S$(bal)+(!v&&a>bal+.005?' · no alcanza':'');sm.className=on&&a>0&&nb<-.005?'neg':'';
 const over=v&&q>have+1e-9,R=[];
 if(over)R.push(`<div class="neg">Tenés ${opN(have)}${vn}: no podés vender ${opN(q)}.</div>`);
 else if(q>0){const nq=v?have-q:have+q,cq=Math.min(h.cq||0,have),cu=h.cq>0?h.cu*cq/h.cq:0,full=have>0?cq>=have*.999&&cu>0:true;
  R.push(`<div><span>${v?'Te quedan':'Vas a tener'}</span><b>${nq>1e-9?opN(nq)+vn:'0 · se cierra la tenencia'}</b></div>`);
  if(OP.c=='ars'&&a>0)R.push(`<div><span>En dólares, al MEP de hoy</span><b>US$ ${f2u(u)}</b></div>`);
  if(v&&full&&cu>0&&a>0){const c=cu/cq*q,r=u-c;R.push(`<div><span>Resultado</span><b class="${r>=0?'pos':'neg'}">${r>=0?'+':'−'}US$ ${f2u(Math.abs(r))} · ${pcs((u/c-1)*100)}</b></div>`)}
  if(!v&&full&&have>0&&a>0)R.push(`<div><span>Nuevo precio promedio</span><b>US$ ${f2u((cu+u)/(cq+q)*per)}</b></div>`)}
 $('#oppv').innerHTML=R.join('');$('#oppv').hidden=!R.length;
 const b=document.querySelector('[data-opsave]');b.textContent=(v?'Vender':'Comprar')+(q>0?' '+opN(q):'');b.classList.toggle('off',!(q>0)||over)}
function opType(t){OP.t=t;if(OP.auto===false&&t=='c'&&OP.pc){$('#opq').value='';$('#opm').value=''}OP.pc=false;OP.cash=null;opDraw()}
function opCur(c){if(c==OP.c)return;const m=mepE(),f=c=='ars'?m:1/m;['#opx','#opm'].forEach(k=>{const v=parse($(k).value);if(v>0)$(k).value=opFx(v*f)});OP.c=c;OP.cash=null;opDraw()}
function opPart(f){const h=opPos()||OP.h,q=f==1?h.q:h.k=='fci'?Math.round(h.q*f*1e4)/1e4:Math.floor(h.q*f+1e-9);$('#opq').value=String(q).replace('.',',');OP.auto=false;OP.pc=true;opTot();haptic();opDraw()}
function opSave(){if(!OP||!$('#opq'))return;const w=x=>toast(x,{type:'warn'});if(['#opq','#opx','#opm'].map(k=>numMark($(k))).some(Boolean))return w(NUMMSG);
 const I=S.inv,{h:h0,per,q,a,u,have}=opRead(),v=OP.t=='v',d=$('#opd').value||TODAY,toCash=!!(I.cash&&$('#opk').checked&&a>0),r2=n=>Math.round(n*100)/100,cfx=OP.c=='ars'?'ars':'mep',id=Date.now();
 if(!(q>0))return w('Falta la cantidad');if(d>TODAY)return w('La fecha no puede ser futura');
 let h=opPos();if(v){if(!h)return w('Esa tenencia ya no está en la cartera');if(q>have+1e-9)return w('Tenés '+opN(have)+': no podés vender '+opN(q));if(!(a>0))return w('Falta el precio de venta')}
 UNDO={s:JSON.stringify(S),at:Date.now()};
 if(!h){h={...h0,q:0,add:id};I.pos.push(h)}
 const snap={...h};['pu','mt','man'].forEach(k=>delete snap[k]);
 /* el costo nunca cubre más de lo que tenés */
 if(h.cq>h.q){h.cu*=h.q/h.cq;h.cq=h.q}
 const px=Math.round(u/q*per*1e6)/1e6,lg={id,d,t:h.t,ty:v?'sell':'buy',q,u:r2(u),man:1};let msg;
 if(v){const all=q>=h.q-1e-9,avg=h.cq>0&&h.cu>0?h.cu/h.cq:null,cost=avg!=null?Math.round(avg*per*1e4)/1e4:null,rq=avg!=null?Math.min(q,h.cq):0;lg.c=cost;
  const rec={id,t:h.t,tk:dtk(h),n:h.n||'',k:h.k,per,q,px,d,cost,nota:'',u:r2(u),cash:toCash?r2(a):0,cfx,cr:avg!=null?{q:rq,u:avg*rq}:null,all,h:snap};
  if(all)I.pos.splice(I.pos.indexOf(h),1);else{h.q=Math.round((h.q-q)*1e6)/1e6;if(rq){h.cu=Math.max(0,h.cu-avg*rq);h.cq=Math.max(0,h.cq-rq)}}
  (I.closed=I.closed||[]).unshift(rec);msg=all?'Venta registrada · la tenencia pasó a cerradas':'Venta registrada'}
 else{h.q=Math.round((h.q+q)*1e6)/1e6;if(a>0){h.cq=(h.cq||0)+q;h.cu=(h.cu||0)+u}msg='Compra registrada'}
 if(a>0){I.mlog=I.mlog||[];I.mlog.push(lg);if(I.mlog.length>400)I.mlog.splice(0,I.mlog.length-400)}
 if(toCash)opMove(cfx,v?a:-a);
 I.opc=OP.c;const nw=OP.nw;OP=null;closeSheet();save();render();toast(msg);if(nw)setTimeout(()=>{if(LIVE.ok)liveFetch(true)},300)}
/* suma o resta en el saldo de la comitente */
function opMove(fx,x){const I=S.inv;if(!I.cash)return;let c=I.cash.find(z=>z.fx==fx);if(!c){c={n:fx=='ars'?'Saldo ARS':'Saldo USD MEP',u:0,fx};I.cash.push(c)}c.u=Math.round((c.u+x)*100)/100}
/* cuando llega el resumen de Cocos con una operación que ya cargaste a mano, se reemplaza por la real en vez de sumarla dos veces */
function opMatch(v){const L=S.inv.mlog||[],k=L.findIndex(z=>z.man&&z.ty==v.ty&&ccKey(z.t)==ccKey(v.tk)&&v.q<=z.q+1e-6&&Math.abs(Date.parse(z.d)-Date.parse(v.d))<=6*864e5);if(k<0)return null;
 const z=L[k],u=z.u*v.q/z.q,c=z.c;z.q=Math.round((z.q-v.q)*1e6)/1e6;z.u=Math.round((z.u-u)*100)/100;if(!(z.q>1e-6))L.splice(k,1);return{u,c}}
const clRes=r=>r.cost?{x:(r.px-r.cost)*r.q/r.per,p:(r.px/r.cost-1)*100}:null;
/* una tenencia con cantidad 0 pasa sola a cerradas */
function zeroToClosed(){const I=S.inv;if(!I||!I.pos)return 0;const Z=I.pos.filter(h=>!(h.q>0));if(!Z.length)return 0;I.closed=I.closed||[];
 Z.forEach((h,j)=>{const cc=(S.ccs||[]).slice().reverse().find(z=>z.q&&z.q[h.t]>0),q=h._q0>0?h._q0:(cc?cc.q[h.t]:0),per=h.per||1,px=h._px||pq(h).pu||0,snap={...h};['pu','mt','man','_q0','_px'].forEach(k=>delete snap[k]);
  I.closed.unshift({id:Date.now()+j,t:h.t,tk:dtk(h),n:h.n||'',k:h.k,per,q,px,d:TODAY,cost:null,nota:'Cantidad puesta en 0'+(h._q0>0?'':' (cantidad tomada del último resumen)')+'; precio de venta estimado con la última cotización. Tocá Editar para corregirlo.',u:Math.round(q*px/per*100)/100,cash:0,all:true,h:snap})});
 I.pos=I.pos.filter(h=>h.q>0);return Z.length}
function closedList(){const L=((S.inv&&S.inv.closed)||[]).slice().sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:b.id-a.id);if(!L.length)return'';
 const tot=L.reduce((a,r)=>a+r.u,0),res=L.map(clRes).filter(Boolean),rt=res.reduce((a,r)=>a+r.x,0);
 return `<details class="list cmh" style="margin-top:14px"><summary class="mh"><span><i class="chv">›</i>Tenencias cerradas (${L.length})</span><span>${usd(tot)}</span></summary>
 ${res.length?`<div class="stat" style="padding:8px 14px"><span>Resultado (las que tienen precio de compra)</span><b style="white-space:nowrap" class="${rt>=0?'pos':'neg'}">${rt>=0?'+':'−'}${usd(Math.abs(rt))}</b></div>`:''}
 ${L.map(r=>{const z=clRes(r);return `<button class="li" data-closedv="${r.id}"><div class="l1"><b>${esc(r.tk)}${r.all?'':' <small class="mutc">parcial</small>'}</b><small>${fd(r.d)} · ${r.q.toLocaleString('es-AR')}${r.per>1?' VN':''} a US$ ${f2u(r.px)}</small></div><div class="r1"><b>${usd(r.u)}</b><small class="${z?(z.x>=0?'pos':'neg'):'mutc'}">${z?(z.x>=0?'+':'−')+usd(Math.abs(z.x)).replace('US$ ','')+' · '+pcs(z.p):esc(r.n||'').slice(0,22)}</small></div></button>`}).join('')}</details>`}
function closedView(id){const r=((S.inv&&S.inv.closed)||[]).find(z=>z.id==id);if(!r)return;const z=clRes(r);
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true" aria-label="Tenencia cerrada ${esc(r.tk)}"><div class="shhd">${lgT(r.tk)}<div><h2>${esc(r.tk)}</h2><div class="m">${esc(r.n)}${r.n?' · ':''}${r.all?'cerrada':'venta parcial'} el ${fd(r.d)}</div></div></div>
 <div class="shbig"><small>Cobraste</small><b>${usd(r.u)}</b><span class="${z?(z.x>=0?'pos':'neg'):''}">${z?(z.x>=0?'ganaste ':'perdiste ')+usd(Math.abs(z.x))+' · '+pcs(z.p):'sin precio de compra cargado'}</span></div>
 ${pvBox([['Cantidad vendida',r.q.toLocaleString('es-AR')+(r.per>1?' VN':'')],['Precio de venta','US$ '+f2u(r.px)+(r.per>1?' c/100 VN':'')],r.cost&&['Precio de compra','US$ '+f2u(r.cost)],r.cash&&['Sumado a la liquidez',r.cfx=='ars'?money(r.cash):usd(r.cash)]])}${r.nota?`<p class="note">${esc(r.nota)}</p>`:''}
 <button class="oplk" data-closedre="${r.id}">Reabrir tenencia</button><button class="dl2" data-closeddel="${r.id}">Eliminar del historial</button>
 <div class="btns"><button data-close="1">Cerrar</button><button class="pr" data-closeded="${r.id}">Editar</button></div></div></div>`}
function closedReopen(id){const I=S.inv,L=I.closed||[],k=L.findIndex(z=>z.id==id);if(k<0)return;const r=L[k];
 const ex=I.pos.find(h=>h.t==r.t&&h.k==r.k);if(ex){ex.q=Math.round((ex.q+r.q)*1e6)/1e6;if(r.cr){ex.cq=(ex.cq||0)+r.cr.q;ex.cu=(ex.cu||0)+r.cr.u}}else I.pos.push({...r.h,q:r.q});
 if(r.cash)opMove(r.cfx||'mep',-r.cash);if(I.mlog)I.mlog=I.mlog.filter(z=>!(z.man&&z.id==r.id));
 L.splice(k,1);closeSheet();save();render();toast('Tenencia reabierta'+(r.cash?' · se descontó de la liquidez lo que se había sumado':''))}
function closedEdit(id){const I=S.inv,r=(I.closed||[]).find(z=>z.id==id);if(!r)return;const per=r.per>1?' c/100 VN':'',fx=v=>v==null?'':String(v).replace('.',',');
 mod('Editar '+r.tk,'Tenencia cerrada',[['f0','Fecha de venta',r.d,'date'],['f1','Cantidad vendida',fx(r.q)],['f2','Precio de venta US$'+per,fx(r.px)],['f3','Precio promedio de compra US$'+per+' (opcional)',fx(r.cost)],['f4','Nota',r.nota||'','text']],
  v=>{const q=parse(v[1]),px=parse(v[2]);if(!(q>0)||!(px>0)){toast('Faltan la cantidad o el precio',{type:'warn'});return false}
   r.d=v[0]||r.d;r.q=q;r.px=px;r.cost=String(v[3]).trim()?parse(v[3])||null:null;r.nota=String(v[4]).trim();const nu=Math.round(q*px/r.per*100)/100;
   if(r.cash&&I.cash){const nc=r.cfx=='ars'?Math.round(r.cash*(r.u?nu/r.u:1)*100)/100:nu;opMove(r.cfx||'mep',nc-r.cash);r.cash=nc}r.u=nu;const lm=(I.mlog||[]).find(z=>z.man&&z.id==r.id);if(lm){lm.d=r.d;lm.q=q;lm.u=nu;lm.c=r.cost}})}
function closedDel(id){const L=S.inv.closed||[],k=L.findIndex(z=>z.id==id);if(k<0)return;L.splice(k,1);closeSheet();save();render();toast('Eliminada del historial')}
/* ---------- renta fija: flujo de fondos futuro de una tenencia (renta y capital) ---------- */
const FIK=['on','bono','est'];
function fiFlows(h){const tk=dtk(h),per=h.per||100;
 let F=flows(TODAY).filter(f=>(f.t==tk||f.t==h.t)&&f.d>=TODAY).map(f=>({d:f.d,r:(f.ty=='r'||f.ty=='p')?f.x:0,a:(f.ty=='k'||f.ty=='q')?f.x:0,c:f.ty=='p'}));let src='cartera';
 if(!F.length&&h.k=='on'&&ONS){const k=tk.replace(/D$/,''),r=onRows().find(x=>x.k==k);if(r&&r.fl.length){const sp=r.fl.every(f=>f.r!=null||f.a!=null);
  F=r.fl.map(f=>({d:f.d,r:sp?(f.r||0)*h.q/100:null,a:sp?(f.a||0)*h.q/100:null,m:f.m*h.q/100}));src=r.fsrc=='manual'?'condiciones':r.fsrc=='byma'?'byma':'mercado'}}
 if(!F.length&&h.k=='bono'&&PCF){const k=tk.replace(/D$/,''),fl=(PCF[k]||[]).filter(f=>f[0]>=TODAY);if(fl.length){const tot=fl.reduce((a,f)=>a+f[1],0),sc=tot<5?100:1;
  F=fl.map(f=>({d:f[0],r:null,a:null,m:f[1]*sc*h.q/100}));src='mercado'}}
 const M={};F.forEach(f=>{const o=M[f.d]=M[f.d]||{d:f.d,r:0,a:0,m:0,c:false,sp:true};if(f.r==null){o.sp=false;o.m+=f.m}else{o.r+=f.r;o.a+=f.a;o.m+=f.r+f.a}if(f.c)o.c=true});
 return{L:Object.values(M).sort((a,b)=>a.d<b.d?-1:1),src}}
function fiDetail(i){const h=S.inv.pos[i];if(!h)return;if(h.k=='on'&&!ONS){onsFetch(true).then(()=>{if(ONS&&$('#fid'))fiDetail(i)})}if(h.k=='bono'&&!PCF)pcfFetch().then(()=>{if(PCF&&$('#fid'))fiDetail(i)});
 const e=pq(h),val=e.pu!=null?h.q*e.pu/(h.per||1):null,{L,src}=fiFlows(h),sp=L.every(x=>x.sp),ren=L.reduce((a,x)=>a+x.r,0),cap=L.reduce((a,x)=>a+x.a,0),tot=L.reduce((a,x)=>a+x.m,0);
 const k=dtk(h).replace(/D$/,''),onr=h.k=='on'&&ONS?onRows().find(x=>x.k==k):null,tir=onr?onTir(onr):(e.pu&&L.length?((y)=>y&&y.tir)(onYield(e.pu,L.map(x=>({d:x.d,m:x.m*100/h.q})))):null);
 const nx=L[0],ys=[...new Set(L.map(x=>x.d.slice(0,4)))].sort(),byY=(y,f)=>L.filter(x=>x.d.slice(0,4)==y).reduce((a,x)=>a+f(x),0);
 const st=(a,b,c)=>`<div><small>${a}</small><b class="${c||''}">${b}</b></div>`;
 let body='';
 if(!L.length)body=`<p class="note">No tengo el cronograma de pagos de ${esc(dtk(h))}. ${h.k=='on'?'Cargalo en ONs → '+esc(k)+' → Cargar condiciones, o cargá el resumen de la comitente.':'Cargá el resumen de la comitente para traer los flujos.'}</p>`;
 else{body=`<div class="ondfacts fif">${sp?st('Renta por cobrar',HV(usd(ren)),'pos')+st('Capital por cobrar',HV(usd(cap))):''}${st('Total por cobrar',HV(usd(tot)),sp?'':'pos')}${st('Próximo pago',fd(nx.d).slice(0,5)+' · '+HV(usd(nx.m)))}${st('Pagos restantes',L.length+(L[L.length-1]?' · hasta '+fd(L[L.length-1].d).slice(3):''))}${val!=null?st('Ganancia si llega al final',HV((tot-val>=0?'+':'−')+usd(Math.abs(tot-val))),tot>=val?'pos':'neg'):''}</div>`;
  body+=`<div class="chart" style="margin-top:12px"><h3>Cobros por año</h3><div class="cs">US$ · tu tenencia</div>${barChart({cats:ys.map(y=>"'"+y.slice(2)),stacked:true,H:130,minW:ys.length>8?32:0,fy:q=>usdS(q).replace('US$ ',''),aria:'Cobros por año de '+dtk(h),
   series:sp?[{n:'Renta',col:'var(--c3)',vals:ys.map(y=>byY(y,x=>x.r))},{n:'Capital',col:'var(--c1)',vals:ys.map(y=>byY(y,x=>x.a))}]:[{n:'Cobro',col:'var(--c3)',vals:ys.map(y=>byY(y,x=>x.m))}],
   tip:j=>({t:ys[j],r:sp?[['var(--c3)','Renta',usd(byY(ys[j],x=>x.r))],['var(--c1)','Capital',usd(byY(ys[j],x=>x.a))]]:[['var(--c3)','Cobro',usd(byY(ys[j],x=>x.m))]]})})}${sp?legend([['var(--c3)','Renta'],['var(--c1)','Capital']]):''}</div>`;
  body+=`<table class="cmpt fit" style="margin-top:10px"><thead><tr><th>Fecha</th>${sp?'<th>Renta</th><th>Capital</th>':''}<th>Total</th></tr></thead><tbody>${L.map(x=>`<tr${x.d.slice(0,4)!=(L[0].d.slice(0,4))&&0?'':''}><th>${fd(x.d)}${x.c?' <small>cond.</small>':''}</th>${sp?`<td>${HV(f2u(x.r))}</td><td>${x.a?HV(f2u(x.a)):'—'}</td>`:''}<td><b>${HV(f2u(x.m))}</b></td></tr>`).join('')}
  <tr class="tot"><th>Total</th>${sp?`<td>${HV(f2u(ren))}</td><td>${HV(f2u(cap))}</td>`:''}<td><b>${HV(f2u(tot))}</b></td></tr></tbody></table>
  <p class="note">Montos en US$ para tus ${h.q.toLocaleString('es-AR')}${h.per>1?' VN':''}, antes de impuestos. Fuente: ${src=='cartera'?'flujos de tu comitente':src=='condiciones'?'las condiciones que cargaste':src=='byma'?'ficha técnica de BYMA (cronograma armado por la app; puede ser estimado)':'flujo publicado (rendimientos.co)'}.${sp?'':' El flujo público de este bono no separa renta de capital.'}${L.some(x=>x.c)?' "cond." = cupón condicional del estructurado.':''}</p>`}
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet ondet" id="fid" role="dialog" aria-modal="true" aria-label="Flujo de ${esc(dtk(h))}">
 <div class="ondh"><div><h2>${esc(dtk(h))}</h2><div class="m">${esc(h.n||'')} · ${h.q.toLocaleString('es-AR')}${h.per>1?' VN':''}${(()=>{const T=port().T;return val!=null&&T?' · '+pc0(val/T*100)+' de la cartera':''})()}</div></div><div style="text-align:right"><b>${val!=null?HV(usd(val)):'—'}</b>${tir!=null&&tir>-20&&tir<60?`<div class="m">TIR ${pcs(tir)}</div>`:''}${(()=>{const c=costOf(h);return c&&c.res!=null?`<div class="m ${c.res>=0?'pos':'neg'}">${c.res>=0?'+':'−'}${HV(usd(Math.abs(c.res)))} · ${pcs(c.pct)}</div>`:''})()}</div></div>
 ${body}
 ${h.k=='on'&&onr?`<div class="hrow2" style="margin-top:14px"><button class="btn" data-on="${esc(k)}">Ver ficha de la ON</button></div>`:''}
 <button class="oplk" data-hpe="${i}">Corregir datos</button>
 <div class="btns opbt"><button data-close="1">Cerrar</button><button class="v" data-op="v:${i}">Vender</button><button class="c" data-op="c:${i}">Comprar</button></div></div></div>`}
function editCash(ci){const c=S.inv.cash[ci];mod(c.n,c.fx=='ars'?'Saldo en pesos':'Saldo en dólares',[['f0','Saldo',c.u]],v=>{c.u=parse(v[0])})}
function editMep(){const I=S.inv;mod('Dólar MEP','Se actualiza solo con cada cotización. Cargarlo a mano lo fija hasta la próxima.',[['f0','MEP',mepE()]],v=>{I.mep=parse(v[0])||I.mep;I.mt=Date.now()})}
function editRsu(){const R=S.inv.rsu;mod('Supuestos RSU','Precio de '+(RTK()||'la acción')+', dividendo trimestral por acción y retención.',[['f0','Precio '+(RTK()||'de la acción')+' (USD)',rsuPx()],['f1','Dividendo trimestral (USD)',R.div||0],['f2','Retención %',R.tax]],v=>{const p=parse(v[0]);if(p&&p!==rsuPx()){R.px=p;R.mt=Date.now()}R.div=parse(v[1])||R.div||0;R.tax=parse(v[2])||R.tax})}
function editUp(k){const [ei,tk]=k.split(':'),I=S.inv;mod('Precio de '+tk,'USD por acción. Vacío = usar el automático.',[['f0','Precio USD',I.up&&I.up[tk]!=null?I.up[tk]:'']],v=>{I.up=I.up||{};I.upt=I.upt||{};if(v[0].trim()){I.up[tk]=parse(v[0]);I.upt[tk]=Date.now()}else{delete I.up[tk];delete I.upt[tk]}})}

/* buscar y agregar tickers */
function catList(){const o=[],seen={};
 const add=(sym,k,lab)=>{if(seen[sym])return;seen[sym]=1;o.push({sym,k,lab})};
 if(CAT&&CAT.usd)Object.keys(CAT.usd).forEach(s=>{const k=CAT.k&&CAT.k[s]||'ced';add(s,k,KN[k])});
 if(CAT&&CAT.ced)CAT.ced.split(',').forEach(s=>{if(s&&!(CAT.usd&&CAT.usd[s+'D']))add(s,'cedA','CEDEAR (ARS)')});
 return o}
let srchQ='';
function openSearch(){mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('find')}<div><h2>Agregar ticker</h2><div class="m">CEDEARs, ONs y bonos en BYMA${CAT&&CAT.ts?' · lista del '+hhmm(CAT.ts):''}</div></div></div><label for="sq">Buscar</label><input type="text" id="sq" autocomplete="off" autocapitalize="characters" placeholder="ej. AAPL, YM34, AL30"><div id="sr" class="srl"></div><div class="btns"><button data-close="1">Cerrar</button></div></div></div>`;
 const i=$('#sq');i.addEventListener('input',()=>{srchQ=i.value.trim().toUpperCase();drawSearch()});setTimeout(()=>i.focus(),50);drawSearch()}
function drawSearch(){const el=$('#sr');if(!el)return;const L=catList();
 if(!L.length){el.innerHTML='<div class="note">La lista de tickers todavía no cargó. Igual podés agregar uno escribiéndolo.</div>'+(srchQ?manualAdd():'');return}
 const r=srchQ?L.filter(x=>x.sym.startsWith(srchQ)).concat(L.filter(x=>!x.sym.startsWith(srchQ)&&x.sym.includes(srchQ))).slice(0,30):[];
 el.innerHTML=r.map(x=>{const p=qU(x.sym);return `<button class="li" data-pick="${x.sym}|${x.k}"><div class="l1"><b>${x.sym}</b><small>${x.lab}</small></div><div class="r1">${p?`<b>${p[0].toLocaleString('es-AR',{maximumFractionDigits:2})}</b><small class="${sgn(p[1]||0)}">${p[1]!=null?pct(p[1],2):''}</small>`:''}</div></button>`}).join('')||(srchQ?'<div class="note">Sin resultados en la lista.</div>'+manualAdd():'<div class="note">Escribí un ticker.</div>')}
const manualAdd=()=>`<button class="li" data-pick="${esc(srchQ)}|ced"><div class="l1"><b>${esc(srchQ)}</b><small>Agregar igual como CEDEAR</small></div></button><button class="li" data-pick="${esc(srchQ)}|on"><div class="l1"><b>${esc(srchQ)}</b><small>Agregar igual como ON</small></div></button><button class="li" data-pick="${esc(srchQ)}|bono"><div class="l1"><b>${esc(srchQ)}</b><small>Agregar igual como bono</small></div></button>`;
function pickTicker(s){let [sym,k]=s.split('|');let t=sym,per=1;
 if(k=='ced'){const rv=Object.keys(DTK).find(x=>DTK[x]==sym);t=rv||(/D$/.test(sym)&&CAT&&CAT.usd&&CAT.usd[sym]?sym.slice(0,-1):sym)}
 else if(k=='cedA'){k='ced'}
 else if(k=='on'){t=/D$/.test(sym)?sym.slice(0,-1)+'O':sym;per=100}
 else if(k=='bono'){t=/D$/.test(sym)?sym.slice(0,-1):sym;per=100}
 const I=S.inv,ex=I.pos.findIndex(x=>x.t==t);if(ex>=0)return opOpen('c',ex);
 opEdit('c',{t,n:t,k,q:0,per,p:null,pp:null},true)}

/* ---------- en vivo: APIs públicas de rendimientos.co (BYMA · data912) ---------- */
const API='https://rendimientos.co/api/';
let LIVE={st:'idle',ok:false,err:'',at:0},liveTimer=null;
const J=async p=>{const r=await fetch(API+p,{cache:'no-store'});if(!r.ok)throw new Error(p+' '+r.status);return r.json()};
const isD=(sym,set)=>/D$/.test(sym)&&(set[sym.slice(0,-1)]||set[sym.slice(0,-1)+'C']);
function needKeys(){const I=S&&S.inv,u={},a={},us={};if(RTK())us[RTK()]=1;if(!I)return{u,a,us};
 I.pos.forEach(h=>{u[dtk(h)]=1;a[h.t]=1});I.est.forEach(e=>e.u.forEach(x=>us[x.tk]=1));return{u,a,us}}
const ds=(a,n)=>{if(!a||a.length<=n)return a||[];const o=[];for(let i=0;i<n;i++)o.push(a[Math.round(i*(a.length-1)/(n-1))]);return o};
async function liveFetch(force){
 if(LIVE.st=='run')return;if(!force&&Date.now()-LIVE.at<45000)return;
 LIVE.st='run';stRender();
 dolFetch().then(()=>{if(S&&sec=='d')render()});
 fdFetch(force).then(ch=>{if(ch&&S&&['i','h','a'].includes(sec)&&!$('#ov').innerHTML&&!(document.activeElement&&/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))){const y=scrollY;render();scrollTo(0,y)}}).catch(()=>{});
 try{
  const [cot,cedR,onsR,sobR,usaR]=await Promise.all([J('cotizaciones'),J('cedears'),J('ons'),J('soberanos'),J('usa-stocks')]);
  const ced=cedR.data||[],ons=onsR.data||[],sob=sobR.data||[],usa=usaR.data||[];
  const base={};ced.forEach(x=>base[x.symbol]=1);
  const usd={},kk={},ars={};
  ced.forEach(x=>{if(!x.c)return;if(isD(x.symbol,base)){usd[x.symbol]=[x.c,x.pct_change]}else if(!(/C$/.test(x.symbol)&&base[x.symbol.slice(0,-1)]))ars[x.symbol]=[x.c,x.pct_change]});
  ons.forEach(x=>{if(x.c&&/D$/.test(x.symbol)){usd[x.symbol]=[x.c,x.pct_change];kk[x.symbol]='on'}});
  sob.forEach(x=>{if(x.price_usd){usd[x.symbol+'D']=[x.price_usd,x.pct_change];kk[x.symbol+'D']='bono'}});
  const nk=needKeys(),usm={};usa.forEach(x=>{if(nk.us[x.symbol]&&x.c)usm[x.symbol]=[x.c,x.pct_change]});
  const ts=Date.now();
  Q={v:2,ts,src:'rendimientos.co (BYMA · data912) · dólar MEP Cocos y oficial BNA de comparadolar.ar',mep:cot.mep&&cot.mep.price,ccl:cot.ccl&&cot.ccl.price,ofi:cot.oficial&&cot.oficial.price,rp:cot.riesgoPais&&cot.riesgoPais.value,usd,ars,us:usm};
  cdxApply();
  if(!Q.mep&&S&&S.inv)Q.mep=S.inv.mep;
  CAT={ts,usd,k:kk,ced:Object.keys(ars).join(',')};
  LIVE.st='ok';LIVE.ok=true;LIVE.at=ts;LIVE.err='';
  stRender();if(S)render();
  const d=new Date(),e=new Date(Date.now()+14*864e5),f=x=>x.toISOString().slice(0,10);
  const [w,hot,er]=await Promise.all([J('mundo').then(r=>r.data||[]).catch(()=>null),J('hot-movers').then(r=>r.data||[]).catch(()=>null),Promise.resolve(null)]);
  const earn={};if(er)Object.keys(er).forEach(k=>{if(Array.isArray(er[k]))earn[k]=[...new Set(er[k].slice().sort((p,q)=>(q.marketCap||0)-(p.marketCap||0)).map(x=>x.symbol))].slice(0,8)});
  MON={ts,cot:{ofi:Q.ofi,ofiPrev:cot.oficial&&cot.oficial.prevClose,mep:Q.mep,ccl:Q.ccl,rp:Q.rp},w:(w||(MON&&MON.w)||[]).map(x=>x.sp&&!x.sparkline?x:({id:x.id,n:x.name,g:x.group,p:x.price,pc:x.prevClose,c:x.change,sp:ds(x.sparkline,90)})),hot:hot?hot.map(x=>({s:x.symbol,n:x.name,p:x.price,c:x.change})):(MON&&MON.hot)||[],earn:er?earn:(MON&&MON.earn)||{}};
  persist();
 }catch(e){LIVE.st='err';LIVE.err=(e&&e.message)||'error'}
 stRender();if(S)render()}
function persist(){try{localStorage.setItem(QK,JSON.stringify(Q));localStorage.setItem('fin-cat',JSON.stringify(CAT));localStorage.setItem('fin-mon',JSON.stringify(MON))}catch(e){}}
async function askRefresh(){await liveFetch(true);toast(LIVE.st=='ok'?'Cotizaciones actualizadas':'No pude traer las cotizaciones ('+LIVE.err+'). Probá de nuevo en un rato.')}
function liveLoop(){clearInterval(liveTimer);liveTimer=setInterval(()=>{if(document.visibilityState=='visible')liveFetch(false)},60000)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')liveFetch(false)});
/* avisos: tipo (✓ / ⚠ / ✕ / ℹ) según el mensaje y botón Deshacer después de una acción */
let UNDO=null;
function toast(m,o){o=o||{};let el=$('#toast');if(!el){el=document.createElement('div');el.id='toast';el.className='toast';el.setAttribute('role','status');document.body.appendChild(el)}
 const ty=o.type||(/^(no |error|ups)|no pude|fall[oó]/i.test(m)?'err':/^falta|^ojo|todav[ií]a|quedan?\b/i.test(m)?'warn':/guard|listo|actualiz|borrad|eliminad|cerrad|registrad|reabiert|descart|marcad|deshech|cargad|copiad|enviad|ya no|activ/i.test(m)?'ok':'info');
 const ic={ok:'<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg>',warn:'<svg viewBox="0 0 16 16"><path d="M8 3v6M8 12.2v.3"/></svg>',err:'<svg viewBox="0 0 16 16"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>',info:'<svg viewBox="0 0 16 16"><path d="M8 7v5M8 4.2v.3"/></svg>'}[ty];
 if(ty=='ok')try{haptic()}catch(e){}
 const un=o.undo!==false&&UNDO&&Date.now()-UNDO.at<2500&&!UNDO.shown;if(un)UNDO.shown=1;
 el.className='toast t-'+ty;el.innerHTML=`<i class="tic">${ic}</i><span>${esc(m)}</span>${un?'<button class="tun" data-undo="1">Deshacer</button>':''}`;el.hidden=false;if(ty=='ok'&&o.h!==false)haptic();clearTimeout(el._t);el._t=setTimeout(()=>{el.hidden=true;if(un)UNDO=null},un?6000:4500)}
function doUndo(){if(!UNDO)return;try{S=JSON.parse(UNDO.s)}catch(e){return}UNDO=null;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}save();render();const el=$('#toast');if(el)el.hidden=true;setTimeout(()=>toast('Deshecho',{undo:false}),50);haptic()}
/* vibración suave: Android con vibrate; iPhone (iOS 18+) con el truco del interruptor nativo */
function haptic(){try{if(navigator.vibrate){navigator.vibrate(12);return}let l=$('#hpt');if(!l){l=document.createElement('label');l.id='hpt';l.style.cssText='position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none';l.innerHTML='<input type="checkbox" switch>';document.body.appendChild(l)}l.click()}catch(e){}}

/* ---------- bloqueo con Face ID / Touch ID (WebAuthn, por dispositivo) ---------- */
const LK='fin-lock';const lockAfter=()=>{try{const v=localStorage.getItem('fin-lockafter');return v==null?3*60e3:+v}catch(e){return 3*60e3}};
let LOCKED=false,hiddenAt=0,UNLK=false,unlAt=0,updPend=null;
const lockCfg=()=>{try{return JSON.parse(localStorage.getItem(LK)||'null')}catch(e){return null}};
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
async function lockSupported(){try{return !!(window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch(e){return false}}
async function lockEnable(){
 if(!await lockSupported()){toast('Este dispositivo o navegador no permite Face ID / Touch ID para sitios web.');return false}
 try{const em=SESSION&&SESSION.user&&SESSION.user.email||'usuario';
  const c=await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:'Finanzas Gonzo',id:location.hostname},user:{id:rnd(16),name:em,displayName:'Finanzas Gonzo · '+em},
   pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},timeout:60000,attestation:'none'}});
  localStorage.setItem(LK,JSON.stringify({id:b64(c.rawId),on:true}));toast('Bloqueo activado en este dispositivo');return true}
 catch(e){toast(e&&e.name=='NotAllowedError'?'Activación cancelada.':'No se pudo activar: '+(e&&e.message||e));return false}}
function lockDisable(){try{localStorage.removeItem(LK)}catch(e){}LOCKED=false;drawLock();toast('Bloqueo desactivado en este dispositivo')}
async function unlock(){const c=lockCfg();if(!c){LOCKED=false;drawLock();return}if(UNLK)return;UNLK=true;
 const msg=$('#lkmsg');if(msg)msg.textContent='';
 try{await navigator.credentials.get({publicKey:{challenge:rnd(32),rpId:location.hostname,allowCredentials:[{type:'public-key',id:ub64(c.id)}],userVerification:'required',timeout:60000}});
  unlAt=Date.now();try{sessionStorage.setItem('fin-unl',unlAt)}catch(x){}LOCKED=false;drawLock();if(updPend){const u=updPend;updPend=null;location.replace(u)}}
 catch(e){if(msg)msg.textContent=e&&e.name=='NotAllowedError'?'No se pudo verificar. Probá de nuevo.':'Error: '+(e&&e.message||e)}
 finally{UNLK=false}}
function lockNow(){if(lockCfg()&&SESSION){LOCKED=true;hideTip&&hideTip();closeSheet&&closeSheet();drawLock()}}
function drawLock(){let el=$('#lock');
 if(!LOCKED){if(el)el.remove();document.documentElement.classList.remove('locked');return}
 document.documentElement.classList.add('locked');
 if(!el){el=document.createElement('div');el.id='lock';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','App bloqueada');document.body.appendChild(el)}
 el.innerHTML=`<div class="lkbox"><svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>
 <h2>Finanzas Gonzo</h2><p>Bloqueada en este dispositivo</p><button class="lkbtn" data-unlock="1">Desbloquear con Face ID / Touch ID</button><p class="lkm" id="lkmsg" role="status"></p>
 <button class="lklink" data-logout="1">Cerrar sesión</button></div>`}
/* el Face ID del iPhone oculta y vuelve a mostrar la página: eso no cuenta como salir de la app */
document.addEventListener('visibilitychange',()=>{const fid=UNLK||Date.now()-unlAt<5000;if(document.visibilityState=='hidden'){if(!fid)hiddenAt=Date.now()}else if(!fid&&!LOCKED&&lockCfg()&&SESSION&&hiddenAt&&Date.now()-hiddenAt>=lockAfter()){hiddenAt=0;lockNow();unlock()}});

/* ---------- sin zoom en el iPhone (pellizco y doble toque) ---------- */
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener('touchmove',e=>{if(e.touches.length>1||(e.scale&&e.scale!==1))e.preventDefault()},{passive:false});
{let lastT=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-lastT<300&&!e.target.closest('input,select,textarea,button,a,[data-hp],[data-tk],label'))e.preventDefault();lastT=n},{passive:false})}
/* ---------- tapar la app al salir (privacidad en el selector de apps) ---------- */
const privOn=()=>{try{return localStorage.getItem('fin-priv')!='0'}catch(e){return true}};
function privCover(on){let el=$('#privc');if(on&&privOn()&&S&&SESSION){if(!el){el=document.createElement('div');el.id='privc';el.setAttribute('aria-hidden','true');el.innerHTML='<img src="icon-192.png" alt="" width="72" height="72">';document.body.appendChild(el)}el.hidden=false}else if(el)el.hidden=true}
document.addEventListener('visibilitychange',()=>{privCover(document.visibilityState=='hidden');if(document.visibilityState=='hidden')badgeSet()});
addEventListener('pagehide',()=>privCover(true));addEventListener('pageshow',()=>privCover(false));
try{if(matchMedia('(pointer:coarse)').matches){addEventListener('blur',()=>privCover(true));addEventListener('focus',()=>privCover(false))}}catch(e){}
/* ---------- número en el ícono de la app ---------- */
const badgeMode=()=>{try{return localStorage.getItem('fin-badge')||'all'}catch(e){return'all'}};
function badgeCount(){const md=badgeMode();if(md=='off')return 0;let n=0,seen=0;try{seen=+localStorage.getItem('fin-alseen')||0}catch(e){}
 if(ALR&&ALR.items)n+=ALR.items.filter(a=>(a.ts||0)>seen).length;
 if(md=='all'&&S){try{n+=docMonth(NOWK).filter(x=>!x.ok&&!x.skip&&+TODAY.slice(8,10)>=x.day).length}catch(e){}}if(md=='all'&&S&&S.y){const nm=NOWM();(S.y[nm.y]||[]).forEach(x=>{if(x.end!=null&&nm.m>=x.end)return;if((x.a[nm.m]||0)&&!x.p[nm.m])n++})}return n}
let badgeT=null;
function badgeSet(){clearTimeout(badgeT);badgeT=setTimeout(async()=>{if(!S||!SESSION)return;const n=badgeCount();
 try{if('setAppBadge' in navigator){if(n)await navigator.setAppBadge(n);else await navigator.clearAppBadge()}}catch(e){}
 try{const c=await caches.open('fin-meta');await c.put(new URL('./__badge',document.baseURI).href,new Response(String(n)))}catch(e){}},300)}
/* ---------- abrir la tenencia de un aviso ---------- */
function focusTk(tk){tk=String(tk||'').toUpperCase();if(!tk||!S||!S.inv)return;let P=null;try{P=port()}catch(e){return}
 const x=P.items.find(i=>String(i.u||i.t).toUpperCase()==tk||String(i.t).toUpperCase()==tk);if(!x)return;
 lstCtx();if(!GOPS.includes('cl:'+bkOf(x))){GOPS=[...GOPS,'cl:'+bkOf(x)];render()}
 setTimeout(()=>{const el=[...document.querySelectorAll('[data-tk]')].find(b=>b.dataset.tk.split('|').includes(tk));if(!el)return;el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),2400)},120)}
/* ---------- sin conexión: reintentar al volver ---------- */
let DIRTY=false;try{DIRTY=localStorage.getItem('fin-dirty')=='1'}catch(e){}
const setDirty=v=>{DIRTY=v;try{v?localStorage.setItem('fin-dirty','1'):localStorage.removeItem('fin-dirty')}catch(e){}};
addEventListener('online',async()=>{stRender();liveFetch(false);if(SESSION&&SESSION.offline&&SB){try{const {data}=await SB.auth.getSession();SESSION=data.session}catch(e){}if(!SESSION)return render()}if(SESSION&&(DIRTY||SYNC=='err'||SYNC=='wait'))loadRemote()});
addEventListener('offline',()=>stRender());

/* ---------- sincronización: Supabase (login + base con RLS) ---------- */
const SBK='fin-sb';let SB=null,SESSION=null,RT=null,ledT=null,histPend=false;
const sbConf=()=>{try{return JSON.parse(localStorage.getItem(SBK)||'null')}catch(e){return null}};
const cp=o=>JSON.parse(JSON.stringify(o));
function sbClient(){const c=sbConf();if(!c||!c.url||!c.key||!window.supabase)return null;
 try{return window.supabase.createClient(c.url,c.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})}catch(e){return null}}
async function getDoc(id){const {data,error}=await SB.from('docs').select('data').eq('id',id).maybeSingle();if(error)throw error;return data?data.data:null}
async function putDoc(id,obj){if(!SB||!SESSION)return;if(id=='ledger'&&obj)obj.sv=2;if(id=='ledger')setDirty(true);
 let error=null;try{({error}=await SB.from('docs').upsert({user_id:SESSION.user.id,id,data:obj,updated_at:new Date().toISOString()},{onConflict:'user_id,id'}))}catch(e){error=e}
 if(error){if(id=='ledger')setDirty(true);SYNC='err';SYNCERR=error.message;stRender()}else{if(id=='ledger')setDirty(false);if(SYNC!='db'){SYNC='db';SYNCERR='';stRender()}}}
let SYNCERR='';
/* sincronización segura entre dispositivos: base común + escritura condicional + fusión de 3 vías */
let BASE=null,BASEAT=null;try{const b=JSON.parse(localStorage.getItem('fin-base')||'null');if(b&&b.at){BASE=b.d;BASEAT=b.at}}catch(e){}
const setBase=(d,at)=>{BASE=d?cp(d):null;BASEAT=at||null;try{localStorage.setItem('fin-base',JSON.stringify({d:BASE,at:BASEAT}))}catch(e){}};
const skz=o=>o===undefined?'~':JSON.stringify(o,(k,v)=>v&&typeof v=='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,x)=>(a[x]=v[x],a),{}):v);
const sEq=(a,b)=>skz(a)===skz(b),isO=v=>v&&typeof v=='object'&&!Array.isArray(v),cl=v=>v===undefined?undefined:cp(v);
function m3(b,l,r){if(sEq(l,b))return cl(r);if(sEq(r,b)||sEq(l,r))return cl(l);
 if(isO(l)&&isO(r)){const B=isO(b)?b:{},o={};new Set([...Object.keys(l),...Object.keys(r)]).forEach(k=>{const v=m3(B[k],l[k],r[k]);if(v!==undefined)o[k]=v});return o}
 if(Array.isArray(l)&&Array.isArray(r)){const B=Array.isArray(b)?b:[];
  if(l.length==r.length&&B.length==l.length&&l.every(v=>v===null||typeof v!='object')&&r.every(v=>v===null||typeof v!='object'))return l.map((v,i)=>m3(B[i],v,r[i]));
  const byN=a=>a.every(x=>isO(x)&&typeof x.n=='string')?Object.fromEntries(a.map(x=>[x.n,x])):null,bl=byN(l),br=byN(r);
  if(bl&&br&&Object.keys(bl).length==l.length&&Object.keys(br).length==r.length){const bb=byN(B)||{},out=[];
   l.forEach(x=>{const v=m3(bb[x.n],x,br[x.n]);if(v!==undefined)out.push(v)});r.forEach(x=>{if(!bl[x.n]){const v=m3(bb[x.n],undefined,x);if(v!==undefined)out.push(v)}});return out}}
 return cl(l)}
const noU=o=>{if(!o)return o;const c=cp(o);delete c.u;return c};
function mergeIn(R,at){/* R: versión remota; devuelve true si quedaron cambios locales por subir */
 const loc=noU(S),hasLocal=!!(BASE&&S&&!sEq(loc,noU(BASE)));
 if(!hasLocal||!S){S=R;setBase(R,at);return false}
 const M=m3(noU(BASE),loc,noU(R));M.u=Math.max(S.u||0,R.u||0)+1;S=M;setBase(R,at);return !sEq(noU(M),noU(R))}
let ledBusy=false,ledAgain=false;
async function putLedger(){if(!SB||!SESSION||!S)return;if(ledBusy){ledAgain=true;return}ledBusy=true;setDirty(true);
 try{for(let i=0;i<4;i++){S.sv=2;const obj=cp(S),now=new Date().toISOString();let data,error;
   if(BASEAT)({data,error}=await SB.from('docs').update({data:obj,updated_at:now}).eq('user_id',SESSION.user.id).eq('id','ledger').eq('updated_at',BASEAT).select('updated_at'));
   else{const ex=await SB.from('docs').select('id').eq('id','ledger').maybeSingle();if(ex.error)throw ex.error;
    if(!ex.data)({data,error}=await SB.from('docs').insert({user_id:SESSION.user.id,id:'ledger',data:obj,updated_at:now}).select('updated_at'));else data=[]}
   if(error)throw error;
   if(data&&data.length){setBase(obj,data[0].updated_at);setDirty(false);if(SYNC!='db'){SYNC='db';SYNCERR='';stRender()}return}
   /* otro dispositivo guardó antes: traer, fusionar y reintentar */
   const r=await SB.from('docs').select('data,updated_at').eq('id','ledger').maybeSingle();if(r.error)throw r.error;if(!r.data)continue;
   const more=mergeIn(r.data.data,r.data.updated_at);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}loanAuto();render();if(!more){setDirty(false);return}}
 }catch(e){SYNC='err';SYNCERR=e.message||String(e);stRender()}finally{ledBusy=false;if(ledAgain){ledAgain=false;setTimeout(putLedger,300)}}}
async function pullLedger(){if(!SB||!SESSION||!S||SESSION.offline)return;try{const r=await SB.from('docs').select('updated_at').eq('id','ledger').maybeSingle();if(!r.data||r.data.updated_at==BASEAT)return;
 const f=await SB.from('docs').select('data,updated_at').eq('id','ledger').maybeSingle();if(!f.data)return;const more=mergeIn(f.data.data,f.data.updated_at);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}loanAuto();render();if(more)save()}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'){pullLedger();tcInList();aguaLoad()}});
function save(){if(!S)return;try{if(S.y)cocMerge()}catch(e){}try{if(S.y)oAuto()}catch(e){}S.u=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
 clearTimeout(ledT);ledT=setTimeout(putLedger,700)}
let histT=null;
function recordHist(T,m){if(!HIST||!Q||!Q.ts||!T||!LIVE.ok)return;const d=new Date(Q.ts),k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const cur=HIST.pts[k];if(cur&&Math.abs(cur[0]-T)<1)return;HIST.pts[k]=[Math.round(T),Math.round(T*m)];HIST.u=Date.now();
 try{localStorage.setItem('fin-hist',JSON.stringify(HIST))}catch(e){}
 clearTimeout(histT);histT=setTimeout(()=>putDoc('history',cp(HIST)),1500)}
async function loadRemote(){
 if(!SB||!SESSION)return;SYNC='wait';stRender();
 try{
  const [dr,hr]=await Promise.all([SB.from('docs').select('data,updated_at').eq('id','ledger').maybeSingle(),SB.from('docs').select('data').eq('id','history').maybeSingle()]);
  if(dr.error)throw dr.error;const d=dr.data&&dr.data.data,h=hr.data&&hr.data.data;
  if(d){if(!BASE&&S&&S.y&&DIRTY&&!sEq(noU(S),noU(d))){try{await SB.from('docs').upsert({user_id:SESSION.user.id,id:'bk:'+TODAY+'-sin-conexion',data:{at:Date.now(),s:cp(S)},updated_at:new Date().toISOString()},{onConflict:'user_id,id'})}catch(e){}toast('Había cambios más nuevos en otro dispositivo. Lo que cargaste sin conexión quedó en Copias de seguridad.');S=null}
   if(!BASE)S=null;const more=mergeIn(d,dr.data.updated_at);if(more)save();else setDirty(false)}
  else if(S&&S.y){setBase(null,null);putLedger()}
  HIST=HIST||{pts:{}};if(h&&h.pts){HIST.pts=Object.assign({},h.pts,HIST.pts)}
  try{localStorage.setItem(KEY,JSON.stringify(S));localStorage.setItem('fin-hist',JSON.stringify(HIST))}catch(e){}
  SYNC='db';
  if(RT)SB.removeChannel(RT);
  RT=SB.channel('docs-'+SESSION.user.id).on('postgres_changes',{event:'*',schema:'public',table:'docs',filter:'user_id=eq.'+SESSION.user.id},p=>{const r=p.new;if(!r||!r.data)return;
   if(r.id=='ledger'&&r.updated_at!=BASEAT&&!ledBusy){const more=mergeIn(r.data,r.updated_at);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}loanAuto();render();if(more)save()}
   if(r.id=='alerts'){ALR=r.data;drawBell()}
   if(String(r.id).startsWith('tcin:'))tcInList();
   if(r.id=='history'&&r.data.pts){HIST.pts=Object.assign({},HIST.pts,r.data.pts);render()}}).subscribe();
 }catch(e){SYNC='err';SYNCERR=e.message||String(e)}
 getDoc('alerts').then(x=>{ALR=x;drawBell()}).catch(()=>{});tcInList();aguaLoad();setTimeout(()=>{weeklyCheck();errFlush()},8000);setTimeout(()=>backupDaily(false),3000);setTimeout(tcArch,12000);setTimeout(()=>{goHash();goPending()},50);
 loanAuto();loanFetch(false);
 stRender();render()}

/* pantallas de configuración, ingreso y cuenta */
const SQL=`create table if not exists public.docs (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.docs to authenticated;
alter table public.docs enable row level security;
create policy "leer lo propio" on public.docs for select using (auth.uid() = user_id);
create policy "crear lo propio" on public.docs for insert with check (auth.uid() = user_id);
create policy "editar lo propio" on public.docs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "borrar lo propio" on public.docs for delete using (auth.uid() = user_id);
alter publication supabase_realtime add table public.docs;`;
function vSetup(){return splash(`<div class="spl-s">Conectá tu base de datos</div>
 <label class="lab" for="sbu">Project URL</label><input class="inp" type="url" id="sbu" placeholder="https://xxxx.supabase.co" autocomplete="off" autocapitalize="off">
 <label class="lab" for="sbk">Clave anon public</label><input class="inp" type="text" id="sbk" placeholder="eyJ…" autocomplete="off" autocapitalize="off">
 <button class="btn pr spl-b" data-sbsave="1">Conectar</button>
`)}
document.addEventListener('submit',e=>{if(e.target&&e.target.matches&&e.target.matches('[data-lform]')){e.preventDefault();authAct('in')}});
function splash(inner){return`<div class="splash"><img class="spl-ic" src="icon.svg" alt="" width="76" height="76"><div class="spl-n">Finanzas Gonzo</div>${inner?`<div class="spl-f">${inner}</div>`:'<div class="spl-ld" aria-label="Cargando"></div>'}</div>`}
function vLogin(){return splash(`<form class="spl-form" data-lform="1" autocomplete="on">
 <label class="lab" for="lem">Email</label><input class="inp" type="email" id="lem" autocomplete="username" autocapitalize="off" inputmode="email">
 <label class="lab" for="lpw">Contraseña</label><input class="inp" type="password" id="lpw" autocomplete="current-password">
 <button class="btn pr spl-b" type="submit">Entrar</button></form>
 <p class="note spl-m" id="lmsg" role="status"></p><button class="spl-l" data-sbreset="1">Cambiar base de datos</button>`)}
function vImport(){return splash(`<div class="spl-s">Cargá tus datos</div><p class="note" style="margin-top:0">Importá el archivo <b>mis-finanzas-datos.json</b> que te pasé con tus gastos, cartera, RSU y notas. Se guarda en tu base y queda sincronizado.</p>
 <label class="btn" style="cursor:pointer;margin-top:8px">Elegir archivo<input type="file" id="impf" accept="application/json,.json" hidden></label>
 <div class="btns" style="max-width:320px"><button data-start="1">Empezar de cero</button></div><p class="note" id="imsg" role="status"></p>`)}
/* ---------- notificaciones push ---------- */
const NDEF={on:{mv:true,fx:true,uva:true,cob:true,cobh:true,ont:true,rot:true,crd:true,res:true,tc:true,bill:true,gas:true},mv:5,pm:2,fx:2,tir:0.5,conc:20,liq:10,priv:true};
const NCAT=[['mv','Subas y bajas de CEDEARs','tus CEDEARs y RSU, en el momento. Los bonos y el total de la cartera van al resumen del cierre'],['gas','Gastos fuera de lo normal','cuando pagás algo bastante más caro que en tus últimos meses'],['fx','Dólar MEP y blue','cuando se mueven fuerte en el día'],['uva','Cancelación del crédito','cuando el indicador entra o sale de la zona favorable'],['cob','Cobros próximos','cupones, amortizaciones, notas y vestings para decidir la reinversión'],['cobh','Cobros del día','el mismo día que se acredita una renta, amortización, cupón o vesting'],['ont','Resumen del cierre: bonos y ONs','un solo aviso por día, después de la rueda, si alguna se movió fuerte o cambió su TIR'],['ma','Medias móviles','cruces de las medias de 50 y 200 días y toques de la EMA de 100 semanas, al cierre de Wall Street'],['rot','Rotación de cartera','concentración excesiva o demasiada liquidez (resumen semanal)'],['crd','Crédito y alquileres','débito de la cuota, ajustes y vencimientos de contratos'],['bill','Vencimiento de facturas','3 días antes, el día anterior y el mismo día, hasta que la marques pagada'],['tc','Vencimiento de tarjetas','3 días antes, el día anterior y el mismo día, hasta que lo marques pagado'],['res','Resumen del mes','el día 1: cuánto ahorraste, cómo te fue y qué cobrás ese mes']];
let PUSH=null,ALR=null,FNCODE='';
const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.go){goHash(e.data.go);try{caches.open('fin-nav').then(c=>c.delete('./__go'))}catch(x){}}})}
const devName=()=>{const u=navigator.userAgent;return /iPhone/.test(u)?'iPhone':/iPad/.test(u)?'iPad':/Android/.test(u)?'Android':/Mac/.test(u)?'Mac':/Windows/.test(u)?'Windows':'Navegador'};
async function fnCall(op){const {data,error}=await SB.functions.invoke('alertas',{body:{op}});if(error){let m=error.message||'';try{const j=await error.context.json();m=j.error||m}catch(e){}
 if(/Failed to send|not found|404|FunctionsFetchError|FunctionsHttpError/i.test(m+error.name))m='No encuentro la función "alertas" en Supabase. Hacé los pasos de configuración del servidor.';throw new Error(m)}return data}
const swReady=()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,j)=>setTimeout(()=>j(new Error('El service worker no está listo. Recargá la app y probá de nuevo.')),4000))]);
async function mySub(){try{const r=await swReady();return await r.pushManager.getSubscription()}catch(e){return null}}
async function loadPush(){try{PUSH=await getDoc('push')}catch(e){}PUSH=PUSH||{subs:[]};PUSH.cfg={...NDEF,...(PUSH.cfg||{}),on:{...NDEF.on,...((PUSH.cfg||{}).on||{})}};return PUSH}
async function pushEnable(){const msg=$('#nmsg');const say=s=>{if(msg)msg.textContent=s};
 if(!pushOK()){say(isIOS()&&!isStandalone()?'En el iPhone las notificaciones funcionan solo con la app abierta desde el ícono de la pantalla de inicio (Compartir → Agregar a inicio).':'Este navegador no permite notificaciones push.');return}
 say('Pidiendo permiso…');const perm=await Notification.requestPermission();if(perm!='granted'){say('No diste permiso. Activalo en Ajustes → Notificaciones → Finanzas Gonzo.');return}
 try{say('Conectando con el servidor…');const {key}=await fnCall('key');const reg=await swReady();let s=await reg.pushManager.getSubscription();
  if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ub64(key)});const j=s.toJSON();
  await loadPush();PUSH.subs=(PUSH.subs||[]).filter(x=>x.endpoint!=j.endpoint);PUSH.subs.push({endpoint:j.endpoint,keys:j.keys,dev:devName(),at:Date.now()});
  await putDoc('push',PUSH);say('Enviando notificación de prueba…');await fnCall('test');say('Listo. Te mandé una notificación de prueba.');openNotif(true)}
 catch(e){say(e.message||String(e));const d=$('#nsetup');if(d)d.open=true}}
async function pushDisable(){const s=await mySub();if(s){try{await s.unsubscribe()}catch(e){}}await loadPush();if(s)PUSH.subs=PUSH.subs.filter(x=>x.endpoint!=s.endpoint);await putDoc('push',PUSH);toast('Notificaciones desactivadas en este dispositivo');openNotif(true)}
async function pushRes(){const m=$('#nmsg');try{m.textContent='Armando el resumen…';const r=await fnCall('res');m.textContent=r.sent?'Listo: te mandé el resumen de '+r.mes+'.':(r.error||'No hay datos para armar el resumen.')}catch(e){m.textContent=/res|op|desconoc/i.test(e.message)?'Actualizá la función alertas en Supabase para probarlo.':e.message}}
async function pushTest(){const m=$('#nmsg');try{m.textContent='Enviando…';const r=await fnCall('test');m.textContent='Enviada a '+r.devices+' dispositivo'+(r.devices>1?'s':'')+'.'}catch(e){m.textContent=e.message}}
async function pushPreview(){const el=$('#nprev');el.innerHTML='<p class="note">Revisando el mercado…</p>';try{const r=await fnCall('preview');el.innerHTML=r.alerts&&r.alerts.length?r.alerts.map(a=>`<div class="stat"><span>${esc(a.title)}</span></div>`).join(''):'<p class="note">Ahora no hay nada para avisarte.</p>'}catch(e){el.innerHTML=`<p class="note">${esc(e.message)}</p>`}}
function pushSaveCfg(){const c=PUSH.cfg;NCAT.forEach(([k])=>c.on[k]=$('#nc_'+k).checked);['mv','pm','fx','conc','liq'].forEach(k=>{const v=parse($('#nt_'+k).value);if(v>0)c[k]=v});c.priv=$('#npriv').checked;
 putDoc('push',PUSH).then(()=>toast('Preferencias guardadas'))}
const pushSQL=()=>{const c=sbConf()||{url:'https://TU-PROYECTO.supabase.co',key:'TU-ANON-KEY'};return `-- Finanzas Gonzo · alertas (correr una vez en Supabase → SQL Editor)
create table if not exists public.push_state (id text primary key, data jsonb not null default '{}'::jsonb, updated_at timestamptz default now());
alter table public.push_state enable row level security;
grant all on table public.push_state to service_role;
grant all on table public.docs to service_role;
create extension if not exists pg_cron;
create extension if not exists pg_net;
create table if not exists public.app_secret (k text primary key, v text not null);
alter table public.app_secret enable row level security;
revoke all on table public.app_secret from anon, authenticated;
grant all on table public.app_secret to service_role;
insert into public.app_secret (k, v) values ('cron', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')) on conflict (k) do nothing;
select cron.unschedule(jobid) from cron.job where jobname = 'mis-finanzas-alertas';
select cron.schedule('mis-finanzas-alertas', '*/10 * * * *', $job$
  select net.http_post(
    url := '${c.url}/functions/v1/alertas',
    headers := '{"Content-Type":"application/json","Authorization":"Bearer ${c.key}"}'::jsonb,
    body := jsonb_build_object('op','run','s',(select v from public.app_secret where k='cron')))
$job$);`};

const FNVER='2026-12-21';
const secSQL=()=>pushSQL().replace(/^-- Finanzas Gonzo · alertas[^\n]*\n/,'-- Finanzas Gonzo · seguridad (correr una vez en Supabase → SQL Editor). Se puede correr de nuevo sin problema.\n')+`

-- rechazar guardados de versiones viejas de la app (evita que un dispositivo desactualizado pise tus datos)
create or replace function public.ledger_guard() returns trigger language plpgsql as $g$
begin
  if new.id = 'ledger' and coalesce((new.data->>'sv')::int, 0) < 2 then
    raise exception 'Versión vieja de Finanzas Gonzo: cerrá la app y volvé a abrirla';
  end if;
  return new;
end $g$;
drop trigger if exists ledger_guard on public.docs;
create trigger ledger_guard before insert or update on public.docs for each row execute function public.ledger_guard();`;
function copyTxt(s,label){if(!s){toast('Todavía no cargó, probá de nuevo en un segundo.');return}const ok=()=>toast(label+' copiado');
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(ok,()=>fallbackCopy(s,ok));else fallbackCopy(s,ok)}
function fallbackCopy(s,ok){const a=document.createElement('textarea');a.value=s;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){toast('No pude copiar')}a.remove()}
/* ---------- bandeja de avisos ---------- */
async function openInbox(){let seen=0;try{seen=+localStorage.getItem('fin-alseen')||0}catch(e){}
 const draw=()=>{const L=(ALR&&ALR.items)||[],td=new Date().toDateString(),yd=new Date(Date.now()-864e5).toDateString();
  const day=ts=>{const d=new Date(ts),k=d.toDateString();return k==td?'Hoy':k==yd?'Ayer':d.toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'})};
  const nNew=L.filter(a=>(a.ts||0)>seen).length;let g='',body='';
  L.slice(0,40).forEach(a=>{const dd=day(a.ts||0);if(dd!=g){g=dd;body+=`<div class="ibx-g">${esc(dd)}</div>`}
   const t=String(a.t||''),ic=/^▲|sub/i.test(t)?['up','▲']:/^▼|baj|cay/i.test(t)?['dn','▼']:['','•'],link=a.url&&a.url!='#';
   const inner=`<span class="ic ${ic[0]}">${ic[1]}</span><span class="tx"><b>${esc(t.replace(/^[▲▼]\s*/,''))}</b><small>${esc(a.b||'')}</small></span><span class="tm">${new Date(a.ts||0).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',hour12:false})}${link?' ›':''}</span>`;
   body+=link?`<button class="ibx${(a.ts||0)>seen?' new':''}" data-goh="${esc(a.url)}">${inner}</button>`:`<div class="ibx${(a.ts||0)>seen?' new':''}" style="cursor:default">${inner}</div>`});
  $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true" aria-label="Avisos"><div class="shhd">${shI('bell')}<div><h2>Avisos</h2><div class="m">${L.length?(nNew?`${nNew} nuevo${nNew>1?'s':''} desde la última vez`:'Estás al día')+(ALR&&ALR.u?' · revisado '+new Date(ALR.u).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',hour12:false}):''):'Todavía no hay avisos.'}</div></div></div>${body||'<p class="note">Cuando pase algo que tengas que saber (subas o bajas fuertes, el dólar, el crédito, cobros o rotación de cartera) aparece acá.</p>'}<div class="btns"><button data-close="1">Cerrar</button><button data-notif="1">Configurar</button></div></div></div>`};
 mfn=null;draw();try{const a=await getDoc('alerts');if(a){ALR=a;draw()}}catch(e){}seenAlerts()}

function seenAlerts(){try{localStorage.setItem('fin-alseen',String(ALR&&ALR.u||Date.now()))}catch(e){}drawBell()}
function drawBell(){const b=$('#bell');if(!b)return;let seen=0;try{seen=+localStorage.getItem('fin-alseen')||0}catch(e){}const n=ALR&&ALR.items?ALR.items.filter(a=>(a.ts||0)>seen).length:0,bn=b.querySelector('.bn');b.classList.toggle('dot',n>0);{const h=document.querySelector('#nav>button[data-grp="h"]');if(h)h.classList.toggle('bdot',n>0)}bn.hidden=!n;bn.textContent=n>9?'9+':n;b.setAttribute('aria-label',n?`Avisos, ${n} sin leer`:'Avisos');badgeSet()}
async function openNotif(keep){if(!FNCODE)fetch('./supabase/functions/alertas/index.ts',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(s=>FNCODE=s).catch(()=>{});
 if(!keep){$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('bell')}<div><h2>Notificaciones</h2><div class="m">Cargando…</div></div></div>${skel(4)}</div></div>`}
 await loadPush();try{ALR=await getDoc('alerts')}catch(e){}const s=pushOK()?await mySub():null,mine=s&&PUSH.subs.some(x=>x.endpoint==s.endpoint),c=PUSH.cfg,n=PUSH.subs.length;
 const fmtT=ts=>{const d=new Date(ts);return d.toLocaleDateString('es-AR',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',hour12:false})};
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('bell')}<div><h2>Notificaciones</h2><div class="m">${n?`Activas en ${n} dispositivo${n>1?'s':''}: ${esc([...new Set(PUSH.subs.map(x=>x.dev))].join(', '))}`:'Todavía no activaste ningún dispositivo'}</div></div></div>
 <div class="stat"><span>Este dispositivo</span><b class="${mine?'pos':''}">${mine?'Activadas':'No activadas'}</b></div>
 ${isIOS()&&!isStandalone()?'<p class="note">En el iPhone abrí la app desde el ícono de la pantalla de inicio para poder activarlas.</p>':''}
 <div class="hrow2">${mine?'<button class="btn" data-npush="test">Enviar prueba</button><button class="btn" data-npush="res">Ver resumen del mes</button><button class="btn" data-npush="off">Desactivar acá</button>':'<button class="btn" data-npush="on" style="background:var(--accb);color:#fff">Activar en este dispositivo</button>'}<button class="btn" data-npush="prev">¿Qué me avisaría ahora?</button></div>
 <p class="note" id="nmsg" role="status"></p><div id="nprev"></div>
 <h3 style="margin:18px 0 6px;font-size:16px">Qué te aviso</h3>
 ${NCAT.map(([k,t2,d])=>`<label class="nck"><input type="checkbox" id="nc_${k}" ${c.on[k]?'checked':''}><span><b>${t2}</b><small>${d}</small></span></label>`).join('')}
 <div class="grid g2" style="gap:10px;margin-top:6px">
  <div><label for="nt_mv">Movimiento de un activo %</label><input class="inp" id="nt_mv" inputmode="decimal" value="${c.mv}"></div><div><label for="nt_pm">Movimiento de la cartera %</label><input class="inp" id="nt_pm" inputmode="decimal" value="${c.pm}"></div>
  <div><label for="nt_fx">Movimiento del dólar %</label><input class="inp" id="nt_fx" inputmode="decimal" value="${c.fx}"></div><div><label for="nt_conc">Concentración máx. por activo %</label><input class="inp" id="nt_conc" inputmode="decimal" value="${c.conc}"></div>
  <div><label for="nt_liq">Liquidez máxima %</label><input class="inp" id="nt_liq" inputmode="decimal" value="${c.liq}"></div></div>
 <label class="nck"><input type="checkbox" id="npriv" ${c.priv!==false?'checked':''}><span><b>Ocultar montos</b><small>las notificaciones muestran % y tickers, sin tu patrimonio</small></span></label>
 <h3 style="margin:18px 0 6px;font-size:16px">Últimos avisos</h3>
 ${ALR&&ALR.items&&ALR.items.length?`<div class="list">${ALR.items.slice(0,15).map(a=>a.url&&a.url!='#'?`<button class="li" data-goh="${esc(a.url)}"><div class="l1"><b>${esc(a.t)}</b><small>${fmtT(a.ts)} · ${esc(a.b)}</small></div><span class="mutc">›</span></button>`:`<div class="li" style="cursor:default"><div class="l1"><b>${esc(a.t)}</b><small>${fmtT(a.ts)} · ${esc(a.b)}</small></div></div>`).join('')}</div>`:'<p class="note">Todavía no hubo avisos.</p>'}
 <details id="nsetup" style="margin-top:16px"${n?'':' open'}><summary style="cursor:pointer;font-weight:600">Configuración del servidor (una sola vez)</summary>
 <p class="note">Las alertas las revisa tu Supabase cada 30 minutos, aunque la app esté cerrada.</p>
 <ol class="nsteps"><li><b>Crear la función.</b> En Supabase entrá a <b>Edge Functions → Deploy a new function → Via Editor</b>. Ponele de nombre <code>alertas</code>, borrá el código de ejemplo, pegá este y tocá <b>Deploy</b>. Después, en <b>Details</b> de la función, desactivá <b>Enforce JWT verification</b> (o "Verify JWT") y guardá: así la revisión automática puede llamarla. La función igual verifica tu sesión para las pruebas.<br><button class="btn" data-npush="cpfn">Copiar código de la función</button></li>
 <li><b>Programar la revisión.</b> En <b>SQL Editor</b> pegá esto y tocá <b>Run</b>. Ya tiene la dirección de tu proyecto.<br><button class="btn" data-npush="cpsql">Copiar SQL</button></li>
 <li><b>Activar.</b> Volvé acá y tocá <b>Activar en este dispositivo</b> en cada iPhone o compu donde quieras recibirlas.</li></ol></details>
 <div class="btns"><button data-close="1">Cerrar</button><button class="pr" data-npush="save">Guardar</button></div></div></div>`;seenAlerts()}
function goHash(h){h=String(h||location.hash).replace(/^#/,'');let tg='';if(h.includes('~'))[h,tg]=h.split('~');if(tg=='in')h='hoy';const M={noticias:['w'],retiro:['j'],hoy:['h'],patrimonio:['p'],ons:['o'],autos:['g','auto'],cartera:['i'],analisis:['a'],cobros:['c'],pasivos:['c'],notas:['e'],rsu:['r'],dolar:['d'],mundo:['m'],earnings:['k'],credito:['g','uva'],alquiler:['g','alq'],gastos:['g','mes'],tarjetas:['g','tc'],suscripciones:['g','subs'],cierre:['h','','cierre'],fijos:['g','fij'],estado:['n2'],facturas:['g','fac'],recibos:['g','sue'],comitente:['g','com'],personal:['g','dom'],avisos:['n']}[h];if(!M||!S)return;
 if(M[0]=='n2'){openStatus();}else if(M[0]=='n'){openInbox();}else{sec=M[0];if(M[1])tab=M[1];try{localStorage.setItem('gastos-sec',sec)}catch(e){}closeSheet();render();scrollTo(0,0);const mt=/^(mv|conc|cob)-(.+)$/.exec(tg);if(mt&&sec=='i')focusTk(mt[2]);if(tg=='in')tcInList().then(()=>{render();const c=$('.hyin');if(c){c.scrollIntoView({block:'center'});c.classList.add('flash')}});if(h=='cierre')closeSheet2()}try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
addEventListener('hashchange',()=>goHash());
/* destino que dejó una notificación tocada (por si el iPhone abrió la app sin el #) */
async function goPending(){try{if(!S||!('caches' in window))return;const c=await caches.open('fin-nav'),r=await c.match('./__go');if(!r)return;const j=await r.json();await c.delete('./__go');if(j&&j.go&&Date.now()-(j.ts||0)<10*60000)goHash(j.go)}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')setTimeout(goPending,300)});
/* el + se aparta al llegar al final. Con margen distinto para irse y volver, así no titila en el borde */
let atEnd=()=>{};{let raf=0;const chk=()=>{raf=0;const c=document.body.classList,D=document.documentElement,left=D.scrollHeight-innerHeight-scrollY,on=c.contains('atend');c.toggle('atend',D.scrollHeight>innerHeight+80&&left<=(on?110:40))};atEnd=()=>{if(!raf)raf=requestAnimationFrame(chk)};addEventListener('scroll',atEnd,{passive:true});
 /* al bajar, el + se aparta para no tapar montos; vuelve al subir */let y0=0;addEventListener('scroll',()=>{const D=document.documentElement,y=Math.max(0,Math.min(scrollY,D.scrollHeight-innerHeight)),d=y-y0;if(y<24)document.body.classList.remove('fbh');else if(Math.abs(d)<8)return;else document.body.classList.toggle('fbh',d>0);y0=y},{passive:true});addEventListener('resize',atEnd)}
/* con la página deslizada, el fondo de arriba tapa lo que pasa detrás de la hora */
{const f=()=>document.body.classList.toggle('scr',scrollY>4);addEventListener('scroll',f,{passive:true})}
/* mientras se escribe se ocultan la barra y el +.
   iPhone: después del teclado, de girar o de volver a la app, el sistema a veces deja la parte visible desfasada y el menú sube al deslizar.
   Se corrige moviendo la página 1 px y volviendo; el margen de abajo se mide una vez por orientación, para que no cambie mientras se desliza */
let VPL={};
{const V=window.visualViewport,ed=()=>{const a=document.activeElement;return!!(a&&a.matches&&a.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),textarea,select'))};let t=0,last=0;let sc=0,tr=0;const NBV={};
 const nudge=()=>{const y=scrollY,d=y+innerHeight>=document.documentElement.scrollHeight-1&&y>0?-1:1;const H=document.documentElement.classList,f=H.contains('fit');/* fija: soltarla un instante para poder mover ese píxel */H.remove('fit');scrollTo(0,y+d);scrollTo(0,y);if(f)H.add('fit')};
 const inset=()=>{const p=document.createElement('i');p.style.cssText='position:fixed;visibility:hidden;height:env(safe-area-inset-bottom,0px)';document.body.appendChild(p);const v=Math.round(p.getBoundingClientRect().height),k=innerWidth>innerHeight?'h':'v';p.remove();if(v>0&&(!NBV[k]||v<NBV[k]))NBV[k]=v;
  const z=+document.documentElement.style.zoom||1;if(NBV[k])document.documentElement.style.setProperty('--nb',Math.max(12,NBV[k]/z-13)+'px');else document.documentElement.style.removeProperty('--nb');return v};
 const log=v=>{const x=[screen.height,innerHeight,Math.round(V.height),Math.round(V.offsetTop),v].join('/');VPL.now=x;VPL.seen=VPL.seen||[];if(!VPL.seen.includes(x)&&VPL.seen.length<6)VPL.seen.push(x)};
 const fix=()=>{const kb=ed()&&V.height*V.scale<innerHeight-140;document.body.classList.toggle('kb',kb);log(inset());
  if(!kb&&!ed()&&Math.abs(V.scale-1)<.01&&(V.offsetTop>1||Math.abs(innerHeight-V.height)>1)&&Date.now()-last>1000){/* nunca en medio de un deslizamiento, y sin insistir si no alcanza */if(Date.now()-sc<200)return void q();if(tr<3){tr++;last=Date.now();nudge()}}else if(V.offsetTop<=1&&Math.abs(innerHeight-V.height)<=1)tr=0},q=()=>{clearTimeout(t);t=setTimeout(fix,80)};
 if(V){addEventListener('scroll',()=>{sc=Date.now()},{passive:true});V.addEventListener('resize',q);V.addEventListener('scroll',q);addEventListener('orientationchange',()=>setTimeout(q,350));addEventListener('pageshow',q);document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')setTimeout(q,350)});document.addEventListener('focusin',q);document.addEventListener('focusout',()=>{q();setTimeout(fix,450)});q()}}
/* si todo entra en la pantalla, queda fija: sin desplazamiento ni rebote. Al crecer (abrir un grupo, llegar datos) vuelve a deslizar */
let NOFIT=0;/* si aun así iOS deja la pantalla corta estando fija, no se fija más en esta sesión: el menú en su lugar importa más */
const vpShort=()=>isStandalone()&&innerHeight>innerWidth&&screen.height>screen.width&&screen.height-innerHeight>20;
function fitChk(){const D=document.documentElement,w=document.querySelector('.wrap');if(!w)return;const a=document.activeElement,ed=a&&a.matches&&a.matches('input,textarea,select')&&!a.closest('#ov'),p=document.createElement('i');
 p.style.cssText='position:fixed;top:0;bottom:0;left:0;width:0;visibility:hidden';document.body.appendChild(p);const H=p.getBoundingClientRect().height;p.remove();
 if(!ed&&D.classList.contains('fit')&&vpShort()){if(!fitChk.t)fitChk.t=setTimeout(()=>{fitChk.t=0;if(D.classList.contains('fit')&&vpShort()){NOFIT=1;fitChk()}},1500)}
 const on=!NOFIT&&!ed&&!document.body.classList.contains('pre')&&w.getBoundingClientRect().height<=H+12;if(on&&!D.classList.contains('fit')&&scrollY)scrollTo(0,0);D.classList.toggle('fit',on)}
{let f=0;const q=()=>{if(!f)f=requestAnimationFrame(()=>{f=0;fitChk()})};addEventListener('resize',q);document.addEventListener('focusin',q);document.addEventListener('focusout',q);if(window.ResizeObserver)new ResizeObserver(q).observe(document.querySelector('.wrap'));new MutationObserver(q).observe(document.body,{attributes:true,attributeFilter:['class']})}
/* ---------- IOL: cotizaciones en tiempo real (vía función "iol" de tu Supabase) ---------- */
let IOLQ={},IOLst={st:'off',at:0,err:'',n:0};try{IOLQ=JSON.parse(localStorage.getItem('fin-iolq')||'{}')}catch(e){}
const iolOn=()=>!!(S&&S.iol&&S.iol.on);
async function fnCallN(name,body){const {data,error}=await SB.functions.invoke(name,{body});if(error){let m=error.message||'';try{const j=await error.context.json();m=j.error||m}catch(e){}
 if(/Failed to send|not found|404|FunctionsFetchError|FunctionsRelayError/i.test(m+error.name))m=`No encuentro la función "${name}" en Supabase. Hacé los pasos de configuración.`;throw new Error(m)}if(data&&data.error)throw new Error(data.error);return data}
function iolSyms(){const s=new Set();((S.inv&&S.inv.pos)||[]).forEach(h=>{if(h.k=='est'||h.k=='fci')return;const k=dtk(h);if(/D$/.test(k))s.add(k)});
 if(sec=='o'&&ONS){try{const r=onRows();const q=ONF.q.trim().toLowerCase();r.filter(x=>(ONF.ley=='all'||(ONF.ley=='NY'?x.ley=='NY':ONF.ley=='ARG'?x.ley=='ARG':!x.ley))&&(!q||x.k.toLowerCase().includes(q)||x.emi.toLowerCase().includes(q))).slice(0,60).forEach(x=>s.add(x.sym))}catch(e){}}
 return [...s].slice(0,110).map(k=>k+'|BCBA|T1')}
/* horario de BYMA (lun a vie, 10:30 a 17:30 hora de Argentina, con margen): fuera de ese horario los precios no se mueven, así que se consulta como mucho cada 30 minutos */
function byOpen(){try{const p=new Intl.DateTimeFormat('en-US',{timeZone:'America/Argentina/Buenos_Aires',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()),g=t=>(p.find(x=>x.type==t)||{}).value;if(g('weekday')=='Sat'||g('weekday')=='Sun')return false;const hm=+g('hour')*60+ +g('minute');return hm>=630&&hm<=1050}catch(e){return true}}
async function iolPoll(force){if(!iolOn()||!SESSION||IOLst.st=='run')return;if(!force&&Date.now()-IOLst.at<(byOpen()?25e3:30*60e3))return;IOLst={...IOLst,st:'run'};
 try{const b=ekAdd(TODAY,95);const r=await fnCallN('iol',{op:'quotes',symbols:iolSyms()});const now=Date.now();Object.entries(r.quotes||{}).forEach(([k,q])=>IOLQ[k]={...q,at:now});IOLst={st:'ok',at:now,n:r.n||0,err:''};try{localStorage.setItem('fin-iolq',JSON.stringify(IOLQ))}catch(e){}}
 catch(e){IOLst={st:'err',at:Date.now(),err:e.message||String(e),n:0}}
 const ae=document.activeElement;if(S&&!$('#ov').innerHTML&&!(ae&&/INPUT|SELECT|TEXTAREA/.test(ae.tagName))&&['i','a','c','e','o'].includes(sec)){const y=scrollY;render();scrollTo(0,y)}else if($('#iolst'))iolSheet(true)}
setInterval(()=>{if(document.visibilityState=='visible')iolPoll(false)},30e3);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')iolPoll(false)});
let IOLCODE='';
const iolSQL=()=>`-- Finanzas Gonzo · IOL (correr una vez en Supabase → SQL Editor)
create table if not exists public.push_state (id text primary key, data jsonb not null default '{}'::jsonb, updated_at timestamptz default now());
alter table public.push_state enable row level security;
grant all on table public.push_state to service_role;`;
function iolSheet(keep){if(!IOLCODE)fetch('./supabase/functions/iol/index.ts',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(s=>IOLCODE=s).catch(()=>{});
 const on=iolOn(),s=IOLst,ago=s.at?Math.round((Date.now()-s.at)/1000):null;
 const html=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('bolt')}<div><h2>Cotizaciones en tiempo real · IOL</h2><div class="m">Precios de BYMA en tiempo real desde tu cuenta de IOL, para tu cartera y las ONs</div></div></div>
 <div class="stat" id="iolst"><span>Estado</span><b class="${s.st=='ok'?'pos':s.st=='err'?'neg':''}">${!on?'Apagado':s.st=='ok'?`✓ ${s.n} precios · hace ${ago}s`:s.st=='err'?'Error':s.st=='run'?'Consultando…':'Sin datos todavía'}</b></div>
 ${s.st=='err'&&on?`<p class="note" style="color:var(--dn)">${esc(s.err)}</p>`:''}
 <div class="hrow2"><button class="btn" data-iol="${on?'off':'on'}" ${on?'':'style="background:var(--accb);color:#fff"'}>${on?'Apagar':'Activar'}</button>${on?'<button class="btn" data-iol="test">Probar conexión</button>':''}</div>
 <p class="note" id="iolmsg" role="status"></p>
 <p class="note">Con esto activado, los precios de tu cartera y de las ONs salen de IOL cada 30 segundos mientras la app está abierta. Si IOL no responde, se usa rendimientos.co como siempre.</p>
 <details ${on&&s.st=='ok'?'':'open'}><summary style="cursor:pointer;font-weight:600">Configuración (una sola vez)</summary>
 <ol class="nsteps"><li><b>Tabla de estado.</b> Si ya hiciste los pasos de las notificaciones, saltealo. Si no, en Supabase → <b>SQL Editor</b> pegá esto y tocá <b>Run</b>.<br><button class="btn" data-iol="cpsql">Copiar SQL</button></li>
 <li><b>Crear la función.</b> En Supabase → <b>Edge Functions → Deploy a new function → Via Editor</b>, nombre <code>iol</code>, pegá este código y <b>Deploy</b>. Dejá activada la verificación JWT.<br><button class="btn" data-iol="cpfn">Copiar código de la función</button></li>
 <li><b>Tus credenciales de IOL.</b> En Supabase → <b>Edge Functions → Secrets</b> agregá <code>IOL_USER</code> con tu usuario de IOL y <code>IOL_PASS</code> con tu contraseña. Quedan solo en tu Supabase: nunca en la app ni en GitHub.</li>
 <li><b>Activar.</b> Volvé acá, tocá <b>Activar</b> y después <b>Probar conexión</b>.</li></ol></details>
 <div class="btns"><button data-close="1">Cerrar</button></div></div></div>`;
 if(keep&&!$('#iolst'))return;mfn=null;$('#ov').innerHTML=html}
async function iolAct(k){const m=$('#iolmsg'),say=s=>{if(m)m.textContent=s};
 if(k=='cpfn')return copyTxt(IOLCODE,'Código');if(k=='cpsql')return copyTxt(iolSQL(),'SQL');
 if(k=='on'||k=='off'){S.iol={...(S.iol||{}),on:k=='on'};save();if(k=='off'){IOLQ={};IOLst={st:'off',at:0,err:'',n:0}}iolSheet();if(k=='on'){say('Conectando con IOL…');await iolCheck(say)}return}
 if(k=='test'){say('Probando…');await iolCheck(say)}}
async function iolCheck(say){try{await fnCallN('iol',{op:'check'});say('✓ IOL aceptó tus credenciales. Trayendo precios…');await iolPoll(true);say(IOLst.st=='ok'?`✓ Listo: ${IOLst.n} precios en tiempo real.`:IOLst.err);iolSheet()}catch(e){say(e.message);IOLst={st:'err',at:Date.now(),err:e.message,n:0}}}
function openAccount(){const em=SESSION&&SESSION.user&&SESSION.user.email||'';$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('user')}<div><h2>Cuenta</h2><div class="m">${esc(em)} · ${SYNC=='db'?'sincronizado':'sin sincronizar'}</div></div></div>
 <div class="list" style="margin-top:6px"><button class="li" data-export="1"><div class="l1"><b>Exportar copia</b><small>Descarga un JSON con todos tus datos</small></div></button>
 <label class="li" style="cursor:pointer"><div class="l1"><b>Importar copia</b><small>Reemplaza los datos actuales por los del archivo</small></div><input type="file" id="impf" accept="application/json,.json" hidden></label>
 <button class="li" data-bks="1"><div class="l1"><b>Copias de seguridad</b><small>Una por día, automática · restaurar</small></div></button>
 <button class="li" data-iol="open"><div class="l1"><b>Cotizaciones en tiempo real</b><small>${iolOn()?(IOLst.st=='ok'?'IOL activo':'IOL activado'):'Conectá tu cuenta de IOL'}</small></div>${iolOn()&&IOLst.st=='ok'?'<span class="pill up">● IOL</span>':''}</button>
 <button class="li" data-notif="1"><div class="l1"><b>Notificaciones</b><small>Subas y bajas, crédito UVA, cobros y decisiones</small></div>${ALR&&ALR.u>(+localStorage.getItem('fin-alseen')||0)?'<span class="pill up">Nuevas</span>':''}</button>
 <button class="li" data-watch="open"><div class="l1"><b>Apple Watch</b><small>Cartera y mes en la muñeca, con un Atajo</small></div></button>
 <button class="li" data-locktoggle="1"><div class="l1"><b>Bloqueo con Face ID / Touch ID</b><small>${lockCfg()?'Activado en este dispositivo · tocá para desactivar':'Pedirlo al abrir la app en este dispositivo'}</small></div><span class="pill ${lockCfg()?'up':'nt'}">${lockCfg()?'ON':'OFF'}</span></button>
${lockCfg()?`<div class="li" style="cursor:default;flex-wrap:wrap;gap:8px"><div class="l1"><b>Bloquear después de</b><small>Tiempo fuera de la app antes de pedir Face ID</small></div><div class="chipr">${[[0,'Al salir'],[60e3,'1 min'],[3*60e3,'3 min'],[15*60e3,'15 min']].map(([v,l])=>`<button class="opt${lockAfter()==v?' on':''}" data-lockafter="${v}">${l}</button>`).join('')}</div></div>`:''}
 <button class="li" data-privtoggle="1"><div class="l1"><b>Tapar la app al salir</b><small>Oculta todo en el selector de apps del iPhone</small></div><span class="pill ${privOn()?'up':'nt'}">${privOn()?'ON':'OFF'}</span></button>
 <div class="li" style="cursor:default;flex-wrap:wrap;gap:8px"><div class="l1"><b>Tema</b><small>Automático sigue al iPhone</small></div><div class="chipr">${[['auto','Automático'],['light','Claro'],['dark','Oscuro']].map(([v,l])=>`<button class="opt${themeGet()==v?' on':''}" data-theme="${v}">${l}</button>`).join('')}</div></div>
 <div class="li" style="cursor:default;flex-wrap:wrap;gap:8px"><div class="l1"><b>Ver montos</b><small>Convierte al MEP del día</small></div><div class="chipr">${[['nat','Como vienen'],['ars','En $'],['usd','En US$']].map(([v,l])=>`<button class="opt${CURM==v?' on':''}" data-curm="${v}">${l}</button>`).join('')}</div></div>
 <div class="li" style="cursor:default;flex-wrap:wrap;gap:8px"><div class="l1"><b>Ocultar montos solo</b><small>Se muestran tocando el ojo</small></div><div class="chipr">${[['off','Nunca'],['open','Al abrir la app'],['idle','Tras 2 min sin usar']].map(([v,l])=>`<button class="opt${ahGet()==v?' on':''}" data-ahide="${v}">${l}</button>`).join('')}</div></div>
 <div class="li" style="cursor:default;flex-wrap:wrap;gap:8px"><div class="l1"><b>Número en el ícono</b><small>${'setAppBadge' in navigator?'Se ve en la app instalada en la pantalla de inicio':'Este navegador no lo muestra; sí la app instalada en el iPhone'}</small></div><div class="chipr">${[['all','Pendientes y avisos'],['al','Solo avisos'],['off','Apagado']].map(([v,l])=>`<button class="opt${badgeMode()==v?' on':''}" data-badge="${v}">${l}</button>`).join('')}</div></div>
 <button class="li" data-logout="1"><div class="l1"><b>Cerrar sesión</b><small>En este dispositivo</small></div></button></div>
 <button class="btn" data-status="1" style="width:100%;margin-top:12px">Estado y seguridad</button><div class="btns"><button data-close="1">Cerrar</button></div><p class="note" id="imsg" role="status"></p></div></div>`}
async function doExport(){let det=null;try{det=await Promise.race([tcdAll(),new Promise((a,b)=>setTimeout(()=>b(new Error('demora')),6000))])}catch(e){toast('No pude incluir el detalle viejo de tarjetas en esta copia')}const blob=new Blob([JSON.stringify({app:'mis-finanzas',v:1,ledger:S,history:HIST,tcdet:det||undefined},null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='mis-finanzas-'+TODAY+'.json';document.body.appendChild(a);a.click();try{localStorage.setItem('fin-exp',String(Date.now()));localStorage.removeItem('fin-exps')}catch(e){}if(sec=='h')setTimeout(()=>{const y=scrollY;render();scrollTo(0,y)},300);setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function doImport(file){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result),L=d.ledger||d;if(!L||!L.y)throw new Error('El archivo no tiene datos de gastos');
  S=L;S.u=Date.now();if(d.history&&d.history.pts){HIST=HIST||{pts:{}};HIST.pts=Object.assign({},HIST.pts,d.history.pts);putDoc('history',cp(HIST))}
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}putDoc('ledger',cp(S));if(d.tcdet&&SB&&SESSION)Object.entries(d.tcdet).forEach(([id,data])=>{if(id.startsWith('tcd:')&&data&&Array.isArray(data.items)){TCD[id]=data.items;SB.from('docs').upsert({user_id:SESSION.user.id,id,data,updated_at:new Date().toISOString()},{onConflict:'user_id,id'}).then(w=>{if(w&&w.error)logErr('tcdet: '+w.error.message)})}});closeSheet();render();liveFetch(true);toast('Datos importados')}
 catch(e){const m=$('#imsg');if(m)m.textContent='No pude leer el archivo: '+e.message}};r.readAsText(file)}
document.addEventListener('change',e=>{if(e.target&&e.target.id=='impf'&&e.target.files[0])doImport(e.target.files[0])});
async function authAct(kind){const em=$('#lem').value.trim(),pw=$('#lpw').value,msg=$('#lmsg');if(!em||!pw){msg.textContent='Completá email y contraseña.';return}
 msg.textContent=kind=='up'?'Creando cuenta…':'Entrando…';
 const r=kind=='up'?await SB.auth.signUp({email:em,password:pw,options:{emailRedirectTo:location.href.split('#')[0]}}):await SB.auth.signInWithPassword({email:em,password:pw});
 if(r.error){msg.textContent=r.error.message;return}
 if(!r.data.session){msg.textContent='Te mandamos un email para confirmar la cuenta. Abrí el link y volvé a entrar.';return}
 SESSION=r.data.session;msg.textContent='';await loadRemote();liveFetch(true)}

/* ---------- historial de patrimonio ---------- */


/* ---------- logos de las tenencias (mismo CDN que usa rendimientos.co) ---------- */
const logoUrl=s=>'https://static.svvytrdr.com/logos/'+encodeURIComponent(s)+'.webp';
let LOGOS={};try{LOGOS=JSON.parse(localStorage.getItem('fin-logos')||'{}')}catch(e){}
const LOGO_FIX={BRKB:'BRK.B',YPFD:'YPF',PAMP:'PAM',TGSU2:'TGS',TECO2:'TEO',CRES:'CRESY',IRSA:'IRS',GOGL:'GOOGL'};
const LOGO_ISS={'YPF':'YPF','Pampa Energía':'PAM','Vista Energy':'VIST','Telecom':'TEO','TGS':'TGS','Cresud':'CRESY','IRSA':'IRS','Loma Negra':'LOMA','Banco Macro':'BMA','Banco Galicia':'GGAL','Tarjeta Naranja':'GGAL','John Deere':'DE','Edenor':'EDN','Banco BBVA':'BBAR','Banco Santander':'SAN','Central Puerto':'CEPU','Mercado Libre':'MELI','Banco Supervielle':'SUPV','AA2000':'CAAP'};
function logoSyms(x){const t=String(x.u||x.t||'').toUpperCase();if(!t||x.c=='lq')return[];
 if(x.c=='es')return t.split('-').slice(1).filter(p=>/^[A-Z.]{2,5}$/.test(p)).slice(0,2).map(p=>LOGO_FIX[p]||p);
 if(x.c=='rf'){const e=ONEMI.find(([p])=>t.startsWith(p));return e&&LOGO_ISS[e[1]]?[LOGO_ISS[e[1]]]:[]}
 return[LOGO_FIX[t]||t]}
const LOGO_Q=new Set();let LOGO_T=null;
function logoSt(sym){const v=LOGOS[sym];if(v&&Date.now()-v[1]<(v[0]?60:7)*864e5)return v[0];LOGO_Q.add(sym);clearTimeout(LOGO_T);LOGO_T=setTimeout(logoRun,80);return null}
async function logoRun(){const L=[...LOGO_Q];LOGO_Q.clear();if(!L.length)return;
 const size=async s=>{const r=await fetch(logoUrl(s));if(!r.ok)throw 0;return (await r.blob()).size};
 try{if(!LOGOS.__ph||Date.now()-LOGOS.__ph[1]>7*864e5)LOGOS.__ph=[await size('ZZQQX9'),Date.now()]}catch(e){return}
 await Promise.all(L.map(async s=>{try{const n=await size(s);LOGOS[s]=[n!=LOGOS.__ph[0]?1:0,Date.now()]}catch(e){}}));
 try{localStorage.setItem('fin-logos',JSON.stringify(LOGOS))}catch(e){}
 document.querySelectorAll('.tlg[data-ls]').forEach(el=>{const ok=el.dataset.ls.split(',').filter(s=>LOGOS[s]&&LOGOS[s][0]);if(ok.length)el.outerHTML=logoBox(ok,el.dataset.in,el.dataset.c)})}
function logoBox(ok,ini,c,syms){return `<span class="tlg${ok.length>1?' two':''}${ok.length?' im':''}" style="--lc:var(--${c||'lq'})"${!ok.length&&syms&&syms.length?` data-ls="${esc(syms.join(','))}"`:''} data-in="${esc(ini)}" data-c="${esc(c||'lq')}" aria-hidden="true">${ok.length?ok.slice(0,2).map(s=>`<img src="${logoUrl(s)}" alt="" loading="lazy" onerror="this.remove()">`).join(''):`<b>${esc(ini)}</b>`}</span>`}
function logoHTML(x){const syms=logoSyms(x),st=syms.map(logoSt),ok=syms.filter((s,i)=>st[i]===1),t=String(x.u||x.t||'');
 const ini=x.c=='lq'?(/^ARS/.test(t)?'$':/^USD/.test(t)?'U$':t.slice(0,2)):t.replace(/[^A-Z0-9]/gi,'').slice(0,2).toUpperCase();
 return logoBox(ok,ini,x.c,st.some(v=>v==null)?syms:null)}


/* ---------- pre y after-market de los CEDEAR: el subyacente en EE.UU. contra su último cierre (Yahoo, vía la función "earnings") ---------- */
let EXT={at:0,d:{}},EXTbusy=false;try{EXT=JSON.parse(localStorage.getItem('fin-ext')||'null')||EXT}catch(e){}
const extTk=h=>h&&h.k=='ced'?String(LOGO_FIX[String(h.t).toUpperCase()]||h.t).toUpperCase():'';
/* horario de Nueva York: pre 4:00–9:30, after 16:00–20:00; fuera de rueda queda el último after hasta que abre el pre */
function nyClock(){try{const p=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()),g=t=>(p.find(x=>x.type==t)||{}).value;return{wd:g('weekday'),hm:(g('hour')=='24'?'00':g('hour'))+':'+g('minute')}}catch(e){return{wd:'',hm:''}}}
const extOn=()=>{const c=nyClock();return !(c.wd!='Sat'&&c.wd!='Sun'&&c.hm>='09:30'&&c.hm<'16:00')};
async function extFetch(){if(EXTbusy||!SB||!SESSION||!S||!S.inv||!extOn())return;if(Date.now()-(EXT.at||0)<12e4)return;
 const tks=[...new Set(S.inv.pos.map(extTk).filter(Boolean))];if(!tks.length)return;EXTbusy=true;
 try{const r=await fnCallN('earnings',{op:'ext',tickers:tks});const d={};((r&&r.data)||[]).forEach(v=>{if(v&&v.s&&v.ses&&v.p!=null)d[v.s]={ses:v.ses,p:v.p,px:v.px,t:v.t}});EXT={at:Date.now(),d};try{localStorage.setItem('fin-ext',JSON.stringify(EXT))}catch(e){}}catch(e){EXT.at=Date.now()}
 EXTbusy=false;if(sec=='i'&&!$('.sheet')&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))){const y=scrollY;render();scrollTo(0,y)}}
function extTag(h){if(!extOn())return'';const v=EXT.d&&EXT.d[extTk(h)];if(!v||Date.now()/1e3-(v.t||0)>20*3600)return'';const pre=v.ses=='pre';
 return `<span class="xh ${sgn(v.p)}" title="${pre?'Pre-market':'After-market'} de ${esc(extTk(h))} en EE.UU.: US$ ${String(v.px).replace('.',',')}"><svg viewBox="0 0 24 24" aria-hidden="true">${pre?'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4L7 17M17 7l1.4-1.4"/>':'<path d="M20 13.5A8 8 0 1 1 10.5 4a6.2 6.2 0 0 0 9.5 9.5z"/>'}</svg>${pre?'PRE':'AFTER'} ${pct(v.p,1)}</span>`}
/* ---------- vista Cartera ---------- */
const iolLive=()=>{try{return iolOn()&&IOLst.st=='ok'&&Date.now()-IOLst.at<4*60e3}catch(e){return false}};
function liveBar(){const st=iolLive()?['up','IOL tiempo real · '+hhmm(IOLst.at)]:LIVE.st=='run'?['nt','Actualizando…']:LIVE.st=='ok'?['up','En vivo · '+hhmm(LIVE.at)]:Q&&Q.ts?['nt','Cotización '+hhmm(Q.ts)]:['nt','Sin cotización'];
 return `<div class="lvb"><span class="pill ${st[0]}" title="${esc(st[1])}">${st[1].replace(/ · \d\d\/\d\d /,' · ')}</span><button class="btn" data-refresh="1" aria-label="Actualizar precios">↻<span class="lvt"> Actualizar</span></button><button class="btn" data-addtk="1">+ Ticker</button></div>`}
let IFIL='all',ISORT=(()=>{try{return localStorage.getItem('fin-isort')||'v'}catch(e){return'v'}})(),IQ=null;
function vInv(){iolPoll(false);extFetch();if(S.inv){const nz=zeroToClosed();if(nz){save();setTimeout(()=>toast(nz==1?'La tenencia en 0 pasó a Tenencias cerradas, al final de Cartera':nz+' tenencias en 0 pasaron a Tenencias cerradas, al final de Cartera'),300)}}const I=S.inv;const CCI=tcInOf('cart'),ccb=CCI.length?`<button class="card tcinb" data-tcin="cart" style="margin-bottom:10px"><span><b>Llegó el resumen de tu comitente desde Compartir</b><small>Tocá para revisar los cambios y actualizar la cartera</small></span><span class="pill up">Revisar</span></button>`:'';if(!I)return ccb+none('Todavía no hay datos de inversiones.');
 const P=port(),{T,D,by,m}=P,cost=I.cost||0,res=T*m-cost,np=P.items.filter(x=>x.np);
 recordHist(T,m);
 const inc=flows().filter(f=>f.ty=='r'&&f.d<=addY(TODAY,1)).reduce((a,f)=>a+f.x,0);
 const dPc=T-D?D/(T-D)*100:0,cls=CORD.filter(k=>by[k].v>0);
 const lvS=iolLive()?'IOL tiempo real · '+hhmm(IOLst.at):LIVE.st=='run'?'Actualizando…':LIVE.st=='ok'?'En vivo · '+hhmm(LIVE.at):Q&&Q.ts?'Cotización '+hhmm(Q.ts):'Sin cotización',dz=Math.abs(dPc)<.005,dS=dz?'':D>=0?'+':'−',dC=dz?'':sgn(D);
 const wk=[0,6].includes(new Date(TODAY+'T12:00:00').getDay()),up=D>=0;
 let h=ccb+`<div class="hero ihero"><div class="k">Tu cartera <span class="${iolLive()||LIVE.st=='ok'?'lvdot':'lvdot off'}" title="${esc(pxStamp())}"></span></div><div class="ibig" data-cnt="cart" data-v="${T}" data-f="usd0">${HV('US$ '+nfu.format(Math.round(T)))}</div><div class="ihs">${esc(lvS.replace(/ · \d\d\/\d\d /,' · '))}</div>
  <div class="svm ${dz?'z':up?'up':'dn'}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${dz?'M5 9h14M5 15h14':up?'M4 17l6-6 4 4 6-8M15 7h5v5':'M4 7l6 6 4-4 6 8M15 17h5v-5'}"/></svg></i><span><small>${dz?(wk?'Sin cambios en la última rueda':'Sin cambios hoy'):wk?(up?'En la última rueda subió':'En la última rueda bajó'):up?'Hoy sube':'Hoy baja'}</small>${dz?'':`<b>${usd(Math.abs(D))} <u>${String(Math.abs(dPc).toFixed(2)).replace('.',',')}%</u></b>`}</span></div></div>`;
 try{h+=treemap(P.items)}catch(e){}try{pxhRec(P.items)}catch(e){}
 const SRL={v:'Valor',d:'Día',n:'Nombre'},SRN={v:'d',d:'n',n:'v'};
 h+=`<div class="sec"><div class="sh ish"><h2>Tenencias</h2><span class="m">${P.items.length}</span><span class="ishb"><button class="isrt" data-isort="${SRN[ISORT]||'v'}" aria-label="Ordenar por ${SRL[ISORT]||'Valor'}, tocá para cambiar"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg>${SRL[ISORT]||'Valor'}</button><span class="mfil"><span class="mfx"><button data-gcol="all" aria-label="Contraer todo" title="Contraer todo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l5 5 5-5M7 20l5-5 5 5"/></svg></button><button data-gcol="none" aria-label="Expandir todo" title="Expandir todo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9l5-5 5 5M7 15l5 5 5-5"/></svg></button></span></span><button class="msr2${IQ!=null?' on':''}" data-iq="1" aria-label="Buscar"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></button></span></div>${IQ!=null?`<input class="inp mqi" id="iqi" placeholder="Buscar ticker o nombre" value="${esc(IQ)}" autocomplete="off">`:''}`;
 const srt=(a,b)=>ISORT=='d'?((b.ch==null?-1e9:Math.abs(b.ch))-(a.ch==null?-1e9:Math.abs(a.ch))):ISORT=='n'?String(a.t).localeCompare(String(b.t)):b.v-a.v,qm=x=>!IQ||(String(x.t)+' '+String(x.n)+' '+String(x.u||'')).toLowerCase().includes(IQ.toLowerCase());
 /* mismos grupos y mismo orden (por valor) que Cocos, con el efectivo al final; el círculo muestra cuánto pesa cada grupo */
 const bg={};Object.keys(BK).forEach(k=>bg[k]={v:0,d:0});P.items.forEach(x=>{const b=bg[bkOf(x)];b.v+=x.v;b.d+=x.dU});h+='<div class="card iol icl">';
 Object.keys(BK).sort((a,b)=>(a=='cash')-(b=='cash')||bg[b].v-bg[a].v).forEach(k=>{const xs=P.items.filter(x=>bkOf(x)==k&&qm(x)).sort(srt);if(!xs.length)return;const closed=!IQ&&!GOPS.includes('cl:'+k),b=bg[k],dp=b.v-b.d?b.d/(b.v-b.d)*100:0,w=T?b.v/T*100:0;
  h+=`<div class="grp${closed?' closed':''}"><button class="gsh" data-itg="${k}" aria-expanded="${!closed}"><span class="ior" style="--p:${w.toFixed(1)}%;--pc:${BK[k][1]}" aria-hidden="true"><span class="gcic" style="--cc:${BK[k][1]}"><svg class="cico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${ICP[BK[k][2]]}"/></svg></span></span><span class="gn2"><b>${BK[k][0]}</b><small>${w.toFixed(2).replace('.',',')}% · ${xs.length} ${xs.length>1?'tenencias':'tenencia'}</small></span><span class="gv2"><b>${usd(b.v)}</b>${Math.abs(dp)>=.005?`<small class="${sgn(b.d)}">${b.d>0?'▲':'▼'} ${String(Math.abs(dp).toFixed(2)).replace('.',',')}%</small>`:''}</span><svg class="gch" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  if(closed){h+='</div>';return}
  h+=`<div class="icr"><div class="thd hr"><span>Ticker</span><span>Instrumento</span><span>Cantidad</span><span>Precio US$</span><span>Valor US$</span><span>Día</span><span>Peso</span></div>`;
  h+=xs.map(x=>{const tagS=x.man?'<span class="src w" title="Precio cargado a mano">MAN</span>':x.h&&x.h.stale?'<span class="src w" title="Precio desactualizado">OLD</span>':'';
   const f2=n=>n.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2});
   const pxs=x.cash?'—':x.np?'s/p':f2(x.px);
   const qty=x.cash?(x.cur=='USD'?x.vA/m:x.vA).toLocaleString('es-AR',{maximumFractionDigits:2}):x.h.q.toLocaleString('es-AR');
   const tagN=x.cur=='ARS'?' · ARS':'';
   const inner=`<div class="t1 tlw">${logoHTML(x)}<div class="tlt"><div class="tk">${esc(x.t)} ${tagS}${x.h?extTag(x.h):''}</div><div class="nm">${esc(x.n)}${tagN} · ${qty}${x.h&&x.h.per>1?' VN':''}</div></div></div>
   <div class="c nm2">${esc(x.n)}${tagN}</div><div class="c">${qty}</div><div class="c">${pxs}${x.h&&x.h.per>1?'<small class="mutc"> /100</small>':''}</div><div class="c"><b>${x.np?'<span class="mutc">s/p</span>':usd(x.v)}</b></div><div class="c ${x.ch==null?'mutc':sgn(x.ch)}">${x.ch==null?'—':pct(x.ch,2)}</div><div class="c mutc">${pc0(x.v/T*100)}</div>
   <div class="vv">${x.np?'<b class="mutc">Sin precio</b><small>'+(x.h.k=='est'?'VN US$ '+nfu.format(x.h.q):'tocá para cargar')+'</small>':`<b>${usd(x.v)}</b><small><span class="${x.ch==null?'':sgn(x.ch)}">${x.ch==null?(x.cash?'liquidez':'sin variación'):pct(x.ch,2)}</span></small>`}</div>`;
   const tkA=esc(String(x.u||x.t).toUpperCase()+'|'+String(x.t).toUpperCase());return x.i>=0?`<button class="hr" data-hp="${x.i}" data-tk="${tkA}">${inner}</button>`:`<button class="hr" data-cash="${x.ci}" data-tk="${tkA}">${inner}</button>`}).join('')+'</div></div>'});
 h+='</div></div>';
 try{const nx=flows().filter(x=>x.ty=='r'||x.ty=='k').sort((a,b)=>a.d<b.d?-1:1)[0];if(nx){const dd=Math.round((Date.parse(nx.d)-Date.parse(TODAY))/864e5);h+=`<button class="inx" data-sec="c">Próximo cobro: <b>${esc(nx.t)}</b> ${dd==0?'hoy':dd==1?'mañana':'el '+fd(nx.d).slice(0,5)} · <span class="pos">+${usd(nx.x)}</span> ›</button>`}}catch(e){}
 h+=I.asof?`<div class="m" style="text-align:center;margin-top:10px">Cantidades al ${fd(I.asof)} · para actualizarlas, + › Subir PDF o Excel</div>`:'';
 h+=closedList();
 return h+`<div class="note">Precios en D (dólar MEP) directos de BYMA vía ${esc(Q&&Q.src||'rendimientos.co')}; los bonos y ONs cotizan cada 100 VN. Se actualizan al abrir la app y cada minuto mientras está abierta. Fuera de la rueda de EE.UU., los CEDEAR muestran el pre-market (☀ PRE) o el after-market (☾ AFTER) de la acción en Wall Street contra su último cierre: anticipa cómo puede abrir el CEDEAR. Sin cotización en D (algunos bonos, FCI, notas): pesos ÷ MEP o último resumen de Cocos. ${np.length?np.length+' sin precio no suman al total. ':''}${cost?'Resultado contra lo invertido ('+money(cost)+'), tocalo para cambiarlo.':''} Tocá una tenencia para cambiar la cantidad, registrar una compra o venta, o cerrarla: las cerradas quedan en el historial.</div>`}

/* ---------- dólar: arbitraje entre tipos de cambio ---------- */
const DOLK={mep:['MEP Cocos','bolsa'],ccl:['CCL','contadoconliqui'],oficial:['Oficial BNA','oficial'],blue:['Blue','blue']};
const DOLX={mayorista:['Mayorista','mayorista'],cripto:['Cripto','cripto'],tarjeta:['Tarjeta','tarjeta']};
let DOL=null;try{DOL=JSON.parse(localStorage.getItem('fin-dol')||'null')}catch(e){}
/* Tipo de cambio de toda la app: MEP de Cocos y oficial de Banco Nación, de comparadolar.ar (api.comparadolar.ar/usd).
   Reemplazan al MEP y al oficial de dolarapi y de rendimientos; CCL, blue y el resto siguen como estaban.
   Si el navegador no puede leer comparadolar.ar directo, lo trae la función "earnings" de Supabase. */
let CDX=null;try{CDX=JSON.parse(localStorage.getItem('fin-cdx')||'null')}catch(e){}
async function cdxFetch(){let a=null;
 try{const r=await fetch('https://api.comparadolar.ar/usd',{cache:'no-store'});if(r.ok)a=await r.json()}catch(e){}
 if(!Array.isArray(a)&&SB&&SESSION){try{const r=await fnCallN('earnings',{op:'fx'});a=r&&r.data}catch(e){}}
 if(!Array.isArray(a))return CDX;
 const g=k=>a.find(x=>x&&x.slug==k),q=x=>x&&+x.bid>0&&+x.ask>0?{c:+x.bid,v:+x.ask,f:x.lastSeenAt||new Date().toISOString(),p:+x.pct_variation||0}:null;
 const n={ts:Date.now(),mep:q(g('cocos')),ofi:q(g('banco-nacion'))};
 if(n.mep||n.ofi){CDX={ts:n.ts,mep:n.mep||(CDX&&CDX.mep)||null,ofi:n.ofi||(CDX&&CDX.ofi)||null};try{localStorage.setItem('fin-cdx',JSON.stringify(CDX))}catch(e){}}return CDX}
/* MEP para valuar (un solo número): la venta de Cocos, lo que cuesta comprar el dólar */
function cdxApply(){if(!CDX)return;if(!DOL||!DOL.t)DOL={ts:CDX.ts,t:{}};if(CDX.mep)DOL.t.bolsa={c:CDX.mep.c,v:CDX.mep.v,f:CDX.mep.f};if(CDX.ofi)DOL.t.oficial={c:CDX.ofi.c,v:CDX.ofi.v,f:CDX.ofi.f};
 if(Q&&Q.v){if(CDX.mep)Q.mep=CDX.mep.v;if(CDX.ofi)Q.ofi=CDX.ofi.v}}
cdxApply();
async function dolFetch(){const cx=cdxFetch();try{const r=await fetch('https://dolarapi.com/v1/dolares',{cache:'no-store'});if(!r.ok)throw 0;const a=await r.json(),t={};
 a.forEach(x=>{t[x.casa]={c:x.compra,v:x.venta,f:x.fechaActualizacion}});DOL={ts:Date.now(),t};}catch(e){}
 try{await cx}catch(e){}cdxApply();if(DOL)try{localStorage.setItem('fin-dol',JSON.stringify(DOL))}catch(e){}}
const arbS=()=>{if(!S.arb)S.arb={sell:'mep',buy:'oficial',amt:1000,fee:0,ov:{}};const A=S.arb;if(!A.ps)A.ps={buy:'oficial',sell:'mep',amt:1000000};return A};
/* arrancando en pesos: compro dólares en un mercado (pago su venta) y los vendo en otro (cobro su compra) */
function arbCalcP(buy,sell,amt,fee){const b=dq(buy,'v').p,a=dq(sell,'c').p;if(!a||!b)return null;const f=1-(fee||0)/100;const usd=amt/b*f,back=usd*a*f,g=back-amt;return{a,b,usd,back,g,pc:g/amt*100}}
function dq(k,side){const A=arbS(),o=A.ov&&A.ov[k+'_'+side];if(o!=null&&o!=='')return{p:+o,man:1};const c=DOL&&DOL.t[DOLK[k][1]];return{p:c?(side=='c'?c.c:c.v):null,man:0}}
function arbCalc(sell,buy,amt,fee){const a=dq(sell,'c').p,b=dq(buy,'v').p;if(!a||!b)return null;const f=1-(fee||0)/100;
 const ars=amt*a*f,back=ars/b*f,g=back-amt;return{a,b,ars,back,g,pc:g/amt*100}}
function selDol(id,val,lab){return `<label class="lab" for="${id}">${lab}</label><select class="inp" id="${id}" data-arbsel="${id}">${Object.keys(DOLK).map(k=>`<option value="${k}"${k==val?' selected':''}>${DOLK[k][0]}</option>`).join('')}</select>`}
/* ---------- convertidor: pesos ⇄ dólar oficial, MEP y blue (pesos→US$ al precio de venta, US$→pesos al de compra) ---------- */
const CNVK=['oficial','mep','blue'];let CNV={d:'ars',a:100000};try{CNV=Object.assign(CNV,JSON.parse(localStorage.getItem('fin-cnv')||'{}'))}catch(e){}
const cnvSave=()=>{try{localStorage.setItem('fin-cnv',JSON.stringify(CNV))}catch(e){}};
const cnvF=(n,d)=>n.toLocaleString('es-AR',{minimumFractionDigits:d,maximumFractionDigits:d});
function cnvRows(){const toU=CNV.d=='ars',a=CNV.a||0,R=CNVK.map(k=>{const q=dq(k,toU?'v':'c').p;return{k,q,r:q&&a?(toU?a/q:a*q):null}}),best=Math.max(...R.map(x=>x.r||0));
 return R.map(x=>`<div class="cnvr${x.r&&x.r==best&&a?' best':''}"><div><b>${DOLK[x.k][0]}</b><small>${x.q?(toU?'vendedor ':'comprador ')+'$ '+cnvF(x.q,2):'sin cotización'}</small></div><div class="cnvv">${x.r==null?'—':(toU?'US$ ':'$ ')+cnvF(x.r,toU?2:0)}${x.r&&x.r==best&&a?`<span>${toU?'más dólares':'más pesos'}</span>`:''}</div></div>`).join('')}
function vCnv(){const toU=CNV.d=='ars';
 return`<div class="sec"><div class="sh"><h2>Convertidor</h2></div><div class="card cnv">
 <div class="seg cnvseg"><button data-cnvd="ars"${toU?' class="on"':''}>Pesos → Dólares</button><button data-cnvd="usd"${toU?'':' class="on"'}>Dólares → Pesos</button></div>
 <label class="cnvin"><span id="cnvc">${toU?'$':'US$'}</span><input id="cnva" inputmode="decimal" autocomplete="off" value="${CNV.a?cnvF(CNV.a,CNV.a%1?2:0):''}" placeholder="0" aria-label="Monto"></label>
 <div id="cnvo">${cnvRows()}</div></div></div>`}
document.addEventListener('input',e=>{if(e.target&&e.target.id=='cnva'){const el=e.target;if(e.data=='.'&&el.value.split(',').length<2){const k=el.selectionStart-1;if(el.value[k]=='.')el.value=el.value.slice(0,k)+','+el.value.slice(k+1)}const raw=el.value.replace(/[^\d,]/g,''),[i,...dd]=raw.split(','),dec=dd.length?','+dd.join('').slice(0,2):'',n=i.replace(/^0+(?=\d)/,'');
 const before=el.value.slice(0,el.selectionStart).replace(/[^\d,]/g,'').length;el.value=(n?cnvF(+n,0):dd.length?'0':'')+dec;
 let p=0,c=0;while(p<el.value.length&&c<before){if(/[\d,]/.test(el.value[p]))c++;p++}try{el.setSelectionRange(p,p)}catch(x){}
 CNV.a=parse(el.value);cnvSave();$('#cnvo').innerHTML=cnvRows()}});
document.addEventListener('focusout',e=>{if(e.target&&e.target.id=='cnva'&&render.pend)setTimeout(()=>{const ae=document.activeElement;if(render.pend&&!(ae&&ae.id=='cnva')&&sec=='d'){const y=scrollY;render();scrollTo(0,y)}},400)});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cnvd]');if(!b||CNV.d==b.dataset.cnvd)return;CNV.d=b.dataset.cnvd;cnvSave();
 document.querySelectorAll('[data-cnvd]').forEach(x=>x.classList.toggle('on',x==b));$('#cnvc').textContent=CNV.d=='ars'?'$':'US$';$('#cnvo').innerHTML=cnvRows()});
/* ---------- Mis operaciones con dólares: compras y ventas → Gastos ("Compra Dolares" / "Venta Moneda Extranjera") ---------- */
const FXROW={c:{n:'Compra Dolares',s:'iv',c:'aho'},v:{n:'Venta Moneda Extranjera',s:'in',c:'uso'}};
const fxS=()=>{if(!S.fx)S.fx={ops:[]};S.fx.ops=S.fx.ops||[];return S.fx};
let FXM=null;
function fxAuto(){if(!S||!S.fx||!S.fx.ops)return false;let ch=false;const by={};
 S.fx.ops.forEach(o=>{const k=o.d.slice(0,7);(by[k]=by[k]||{c:[],v:[]})[o.t].push(o)});
 const keys=new Set(Object.keys(by));Object.keys(S.y).forEach(y=>S.y[y].forEach(x=>{if(x.fxo)for(let m=0;m<12;m++){const k=ymK(+y,m);if(x.fxo[k])keys.add(k)}}));
 keys.forEach(k=>{const y=k.slice(0,4),m=+k.slice(5,7)-1;if(!S.y[y])return;['c','v'].forEach(t=>{const L=(by[k]||{c:[],v:[]})[t],v=Math.round(L.reduce((a,o)=>a+o.ars,0)),R=FXROW[t];
  let [x,nw]=rowIn(y,R.n,{s:R.s,c:R.c});if(!x)return;if(nw)ch=true;x.fxo=x.fxo||{};
  if(!L.length){if(x.fxo[k]){x.a[m]=0;x.p[m]=1;delete x.fxo[k];ch=true}return}
  const pd=L.every(o=>o.d<=TODAY)?1:0;if((x.a[m]||0)!=v||(x.p[m]?1:0)!=pd||!x.fxo[k]){x.a[m]=v;x.p[m]=pd;x.fxo[k]=1;ch=true}})});
 return ch}
function fxDesc(x,k){const t=x.n==FXROW.c.n?'c':'v',L=((S.fx&&S.fx.ops)||[]).filter(o=>o.t==t&&o.d.slice(0,7)==k);if(!L.length)return'';const u=L.reduce((a,o)=>a+o.usd,0),a=L.reduce((a,o)=>a+o.ars,0);
 return`${L.length} ${L.length==1?'operación':'operaciones'} · US$ ${nfu.format(Math.round(u*100)/100)} a ${f2u(a/u)} promedio`}
function fxOpsView(){mchDraw();const F=fxS(),k=ymK(yr,mo),y=yr,mi=mo,L=F.ops.filter(o=>o.d.slice(0,7)==k).sort((a,b)=>a.d<b.d?-1:1),
 C=L.filter(o=>o.t=='c'),V=L.filter(o=>o.t=='v'),su=a=>a.reduce((s,o)=>s+o.usd,0),sa=a=>a.reduce((s,o)=>s+o.ars,0),uc=su(C),ac=sa(C),uv=su(V),av=sa(V),
 cnt=i=>F.ops.filter(o=>o.d.slice(0,7)==ymK(y,i)).length,res=uc&&uv?Math.min(uc,uv)*(av/uv-ac/uc):null;
 let h=`<div class="sec"><div class="sh"><h2>Mis operaciones</h2><span class="m">se suman solas en Gastos</span></div>
 ${mBar()}<div class="card" style="margin-top:0">
 ${L.length?`<div class="grid g2" style="gap:10px;margin-top:12px"><div class="card kpi" style="padding:12px"><div class="k">Compraste</div><div class="v" style="font-size:22px">US$ ${f2u(uc)}</div><div class="s">${uc?money(ac)+' · a '+f2u(ac/uc):'—'}</div></div><div class="card kpi" style="padding:12px"><div class="k">Vendiste</div><div class="v" style="font-size:22px">US$ ${f2u(uv)}</div><div class="s">${uv?money(av)+' · a '+f2u(av/uv):'—'}</div></div></div>
 <div class="stat" style="margin-top:10px"><span>Pesos del mes (ventas − compras)</span><b class="${av-ac<0?'neg':'pos'}">${av-ac<0?'−':'+'}${money(Math.abs(av-ac))}</b></div>
 ${res!=null?`<div class="stat"><span>Resultado del arbitraje (US$ ${f2u(Math.min(uc,uv))} ida y vuelta)</span><b class="${res<0?'neg':'pos'}">${res<0?'−':'+'}${money(Math.abs(res))}</b></div>`:''}
 <div class="list" style="margin-top:8px;border:0">${L.map(o=>`<div class="li" data-fxed="${o.id}" style="cursor:pointer"><div class="l1"><b><span class="pill ${o.t=='c'?'dn':'up'}" style="margin-right:6px">${o.t=='c'?'Compra':'Venta'}</span>US$ ${f2u(o.usd)}</b><small>${fd(o.d)} · ${(DOLK[o.tc]||['Otro'])[0]} a ${f2u(o.px)}${o.n?' · '+esc(o.n):''}</small></div><div class="r1"><b>${o.t=='c'?'−':'+'}${money(o.ars)}</b><small>${o.t=='c'?'Gastos · Compra Dolares':'Gastos · Venta M. Extranjera'}</small></div></div>`).join('')}</div>`
 :emptyS(EIC.usd,'Sin operaciones en '+MESL[mi].toLowerCase(),'Cada venta suma pesos en “Venta Moneda Extranjera” y cada compra los resta en “Compra Dolares”.')}</div></div>`;
 return h}
function fxEdit(id){const F=fxS(),o=F.ops.find(x=>x.id==id)||{t:'c',d:TODAY,usd:'',tc:'mep',px:null,ars:null,n:''};const nw=!id;
 const px0=t=>{const q=dq(o.tc||'mep',t=='c'?'v':'c').p;return q?String(Math.round(q*100)/100).replace('.',','):''};
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet opsh${o.t=='v'?' sell':''}" role="dialog" aria-modal="true"><div class="shhd"><span class="shlg" style="--b:#1f8f5f">US$</span><div><h2>${nw?'Cargar operación':'Editar operación'}</h2><div class="m" style="margin:0">Compra o venta de dólares · va a Gastos</div></div></div><div class="shbig" id="fxbig"><small>Pesos</small><b>—</b><span></span></div>
 <div class="seg opseg"><button data-fxt="c"${o.t=='c'?' class="on"':''}>Comprar</button><button data-fxt="v"${o.t=='v'?' class="on"':''}>Vender</button></div>
 <div class="grid g2" style="gap:10px"><div><label class="lab" for="fx1">Fecha</label><input class="inp" type="date" id="fx1" value="${o.d}"></div>
 <div><label class="lab" for="fx2">Dólares</label><input class="inp" inputmode="decimal" id="fx2" value="${o.usd?String(o.usd).replace('.',','):''}" placeholder="0"></div>
 <div><label class="lab" for="fx3">Tipo de cambio</label><select class="inp" id="fx3">${Object.keys(DOLK).map(k=>`<option value="${k}"${(o.tc||'mep')==k?' selected':''}>${DOLK[k][0]}</option>`).join('')}<option value="otro"${o.tc=='otro'?' selected':''}>Otro</option></select></div>
 <div><label class="lab" for="fx4">Precio por dólar $</label><input class="inp" inputmode="decimal" id="fx4" value="${o.px!=null?String(o.px).replace('.',','):px0(o.t)}"></div>
 <div><label class="lab" for="fx5">Pesos (con comisiones)</label><input class="inp" inputmode="decimal" id="fx5" value="${o.ars!=null?String(Math.round(o.ars*100)/100).replace('.',','):''}" placeholder="se calcula solo"></div>
 <div><label class="lab" for="fx6">Nota</label><input class="inp" id="fx6" value="${esc(o.n||'')}" placeholder="p. ej. arbitraje MEP/CCL"></div></div>
 <div id="fxpv"></div>
 ${nw?'':`<button class="dl2" data-fxdel="${o.id}">Eliminar operación</button>`}<div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-fxsave="${o.id||''}">Guardar</button></div></div></div>`;
 let T=o.t,ed=o.ars!=null;const pv=()=>{const u=retNum($('#fx2').value)||0,p=retNum($('#fx4').value)||0,a=ed?retNum($('#fx5').value)||0:u*p;if(!ed)$('#fx5').value=a?String(Math.round(a*100)/100).replace('.',','):'';
  {const bg=$('#fxbig');if(bg){bg.querySelector('small').textContent=T=='c'?'Te salen':'Recibís';bg.querySelector('b').textContent=a?money(a):'—';bg.querySelector('span').textContent=u?'US$ '+f2u(u)+(p?' a '+f2u(p):''):''}}
  $('#fxpv').innerHTML=pvBox([['Va a Gastos',T=='c'?'Compra Dolares':'Venta Moneda Extranjera']])};
 const fxB=()=>{$('.opsh').classList.toggle('sell',T=='v');const b=document.querySelector('[data-fxsave]');b.textContent=T=='v'?'Guardar venta':'Guardar compra'};fxB();fxEdit.T=()=>T;fxEdit.setT=t=>{T=t;fxB();document.querySelectorAll('[data-fxt]').forEach(b=>b.classList.toggle('on',b.dataset.fxt==t));if(!ed&&$('#fx3').value!='otro'){const q=dq($('#fx3').value,t=='c'?'v':'c').p;if(q)$('#fx4').value=String(Math.round(q*100)/100).replace('.',',')}pv()};
 $('#fx3').addEventListener('change',()=>{const k=$('#fx3').value;if(k!='otro'){const q=dq(k,T=='c'?'v':'c').p;if(q)$('#fx4').value=String(Math.round(q*100)/100).replace('.',',')}pv()});
 ['fx2','fx4'].forEach(i=>$('#'+i).addEventListener('input',pv));$('#fx5').addEventListener('input',()=>{ed=$('#fx5').value.trim()!='';pv()});pv()}
function fxSave(id){const F=fxS(),d=$('#fx1').value,u=retNum($('#fx2').value),px=retNum($('#fx4').value),a=retNum($('#fx5').value)||(u&&px?u*px:null);
 if(!d||!u||!a)return toast('Faltan la fecha, los dólares o el precio');
 const o={id:id||('x'+Date.now().toString(36)),t:fxEdit.T(),d,usd:Math.round(u*100)/100,tc:$('#fx3').value,px:px||Math.round(a/u*100)/100,ars:Math.round(a*100)/100,n:$('#fx6').value.trim()};
 const i=F.ops.findIndex(x=>x.id==o.id);if(i>=0){const a=F.ops[i];relMan(FXROW[a.t].n,a.d.slice(0,7),{force:1});F.ops[i]=o}else F.ops.push(o);relMan(FXROW[o.t].n,o.d.slice(0,7),{force:1});yr=+d.slice(0,4);mo=+d.slice(5,7)-1;loanAuto();save();closeSheet();render();toast('Operación guardada · Gastos actualizado')}
function vDol(){const A=arbS(),r=arbCalc(A.sell,A.buy,A.amt,A.fee),f2=n=>n==null?'—':n.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2});
 /* arriba, el MEP y cuánto más caro está que el oficial */
 let h='';{const m=dq('mep','v').p,o=dq('oficial','v').p,g=m&&o?m-o:null,b=g==null?0:(m/o-1)*100,z=Math.abs(b)<.05,ser=(LD&&LD.ser)||[],d30=ekAdd(TODAY,-30),p0=ser.filter(x=>x[0]<=d30&&x[0]>=ekAdd(d30,-7)&&x[2]).pop(),c30=m&&p0?(m/p0[2]-1)*100:null;
  if(m)h+=`<div class="hero hy1 mrhero"><div class="k">Comprar un dólar MEP</div><div class="hyb">$ ${f2(m)}</div><div class="hyx">${c30==null?'precio de venta en Cocos':Math.abs(c30)<.05?'igual que hace un mes':`${c30>0?'subió':'bajó'} ${n1(c30)}% en un mes`}</div>${g==null?'':svm('z big',z?'eq':g>0?'up':'dn',z?'Vale lo mismo que el oficial':`Está más ${g>0?'caro':'barato'} que el oficial por`,z?'':'$ '+f2(Math.abs(g)),z?'':n1(b)+'%')}</div>`}
 /* cotizaciones: una tabla compacta (compra · venta · spread); tocá un precio para cargarlo a mano */
 h+=`<div class="card dtb"${h?' style="margin-top:12px"':''}><div class="dtbh"><span>${DOL?'En vivo · '+hhmm(DOL.ts).slice(6):'Sin cotización'}<small> · DolarAPI</small></span></div>
 <div class="dtr dth"><span></span><span>Compra</span><span>Venta</span><span>Spread</span></div>`+Object.keys(DOLK).map(k=>{const c=dq(k,'c'),v=dq(k,'v'),sp=c.p&&v.p?(v.p/c.p-1)*100:null;
  return `<div class="dtr"><b>${DOLK[k][0]}</b><button data-arbov="${k}_c">${f2(c.p)}${c.man?'<span class="src w">MAN</span>':''}</button><button data-arbov="${k}_v">${f2(v.p)}${v.man?'<span class="src w">MAN</span>':''}</button><span class="mutc">${sp==null?'—':pc0(sp)}</span></div>`}).join('')+'</div>';
 h+=vCnv();
 h+=fxOpsView();
 h+=`<details class="sec gsg gmore arbf2"><summary class="sh"><h2>Arbitraje y canje</h2><span class="mutc">calculadoras</span></summary><div class="sec"><div class="sh"><h2>Arranco con dólares</h2><span class="m">vendo dólares en un mercado y los recompro en otro</span></div><div class="grid g2c">
 <div class="card"><div class="arbf">${selDol('arbsell',A.sell,'Vendo USD a (tipo comprador)')}<div class="s mutc" style="margin-top:6px">Te pagan ${f2(dq(A.sell,'c').p)} por dólar</div>
 ${selDol('arbbuy',A.buy,'Compro USD a (tipo vendedor)')}<div class="s mutc" style="margin-top:6px">Te cobran ${f2(dq(A.buy,'v').p)} por dólar</div>
 <div class="grid g2" style="gap:10px"><div><label class="lab" for="arbamt">Monto USD</label><input class="inp" type="text" inputmode="decimal" id="arbamt" value="${A.amt}"></div><div><label class="lab" for="arbfee">Comisión por operación %</label><input class="inp" type="text" inputmode="decimal" id="arbfee" value="${A.fee||0}"></div></div></div></div>
 <div class="hero"><div class="k">Resultado</div>${r?`<div class="big ${r.g<0?'neg':'pos'}"><small>US$</small>${HV((r.g>=0?'+':'−')+f2(Math.abs(r.g)))}</div><div class="s"><span class="pill ${sgn(r.g)}">${pct(r.pc,2)}</span></div>
  <div class="stat" style="margin-top:14px"><span>Vendés US$ ${f2(A.amt)} a ${f2(r.a)}</span><b>${money(r.ars)}</b></div>
  <div class="stat"><span>Recomprás a ${f2(r.b)}</span><b>US$ ${f2(r.back)}</b></div>
  <div class="stat"><span>Brecha ${DOLK[A.sell][0]} compra / ${DOLK[A.buy][0]} venta</span><b>${pct((r.a/r.b-1)*100,2)}</b></div>`:'<div class="note">Faltan cotizaciones para calcular.</div>'}</div></div></div>`;
 {const P=A.ps,rp=arbCalcP(P.buy,P.sell,P.amt,A.fee),sel=(id,val,lab)=>`<label class="lab" for="${id}">${lab}</label><select class="inp" id="${id}">${Object.keys(DOLK).map(k=>`<option value="${k}"${k==val?' selected':''}>${DOLK[k][0]}</option>`).join('')}</select>`;
 h+=`<div class="sec"><div class="sh"><h2>Arranco con pesos</h2><span class="m">compro dólares en un mercado y los vendo en otro</span></div><div class="grid g2c">
 <div class="card"><div class="arbf">${sel('arbpbuy',P.buy,'Compro USD a (tipo vendedor)')}<div class="s mutc" style="margin-top:6px">Te cobran ${f2(dq(P.buy,'v').p)} por dólar</div>
 ${sel('arbpsell',P.sell,'Vendo USD a (tipo comprador)')}<div class="s mutc" style="margin-top:6px">Te pagan ${f2(dq(P.sell,'c').p)} por dólar</div>
 <div><label class="lab" for="arbpamt">Monto en pesos</label><input class="inp" type="text" inputmode="decimal" id="arbpamt" value="${nfu.format(Math.round(P.amt))}"></div>${P.buy=='oficial'?'<div class="s mutc" style="margin-top:6px">Ojo: el oficial tiene límites de compra según tu banco.</div>':''}</div></div>
 <div class="hero"><div class="k">Resultado</div>${rp?`<div class="big ${rp.g<0?'neg':'pos'}"><small>$</small>${HV((rp.g>=0?'+':'−')+nfu.format(Math.round(Math.abs(rp.g))))}</div><div class="s"><span class="pill ${sgn(rp.g)}">${pct(rp.pc,2)}</span></div>
  <div class="stat" style="margin-top:14px"><span>Comprás a ${f2(rp.b)}</span><b>US$ ${f2(rp.usd)}</b></div>
  <div class="stat"><span>Vendés a ${f2(rp.a)}</span><b>${money(rp.back)}</b></div>
  <div class="stat"><span>Brecha ${DOLK[P.sell][0]} compra / ${DOLK[P.buy][0]} venta</span><b>${pct((rp.a/rp.b-1)*100,2)}</b></div>`:'<div class="note">Faltan cotizaciones para calcular.</div>'}</div></div></div>`}
 {const m=dq('mep','v').p,c=dq('ccl','v').p,mc=dq('mep','c').p,cc=dq('ccl','c').p;if(m&&c){const cj=(c/m-1)*100,cjc=mc&&cc?(cc/mc-1)*100:null;
  h+=`<div class="sec"><div class="sh"><h2>Canje CCL / MEP</h2><span class="m">cuánto más vale el dólar afuera que el dólar local</span></div><div class="hero"><div class="k">Canje</div><div class="big ${cj<0?'neg':''}">${pct(cj,2)}</div><div class="s">CCL ${f2(c)} / MEP ${f2(m)} (precios de venta)${cjc!=null?` · con precios de compra ${pct(cjc,2)}`:''}</div>
  <div class="note" style="margin-top:10px">${cj>=0?`Pasar dólares MEP al exterior (a CCL) te cuesta un ${pc0(Math.abs(cj))} aprox.; traerlos del exterior y venderlos como MEP te deja ese ${pc0(Math.abs(cj))} a favor.`:`Hoy el MEP vale más que el CCL: traer dólares del exterior conviene menos que mandarlos afuera.`}</div></div></div>`}}
 const ks=Object.keys(DOLK),M=ks.map(s=>ks.map(b=>s==b?null:arbCalc(s,b,A.amt,A.fee))),best=Math.max(...M.flat().filter(Boolean).map(x=>x.pc));
 h+=`<div class="sec"><div class="sh"><h2>Todas las combinaciones</h2><span class="m">el % es el mismo arrancando en pesos o en dólares · ganancia sobre US$ ${f2(A.amt)}</span></div><div class="tw"><table class="arbt"><tr><th>Vendo en ↓ · compro en →</th>${ks.map(k=>`<th>${DOLK[k][0]}</th>`).join('')}</tr>${ks.map((s,i)=>`<tr><td>${DOLK[s][0]}</td>${ks.map((b,j)=>{const x=M[i][j];return x?`<td class="cl ${x.pc==best&&x.pc>0?'g':''}" data-arbpick="${s}|${b}"><span class="${sgn(x.g)}">${pct(x.pc,2)}</span><br><small class="mutc">${x.g>=0?'+':'−'}US$ ${f2(Math.abs(x.g))}</small></td>`:'<td class="mutc">—</td>'}).join('')}</tr>`).join('')}</table></div></div>`;
 h+='</details>';
 const ex=Object.keys(DOLX).filter(k=>DOL&&DOL.t[DOLX[k][1]]);
 if(ex.length)h+=`<div class="card iol" style="margin-top:12px">${lstG('dx','Otros tipos de cambio',ex.map(k=>DOLX[k][0]).join(', '),'',()=>ex.map(k=>{const c=DOL.t[DOLX[k][1]];return `<div class="li"><div class="l1"><b>${DOLX[k][0]}</b><small>compra ${f2(c.c)} · venta ${f2(c.v)}</small></div><div class="r1"><small>${c.f?fds(c.f.slice(0,10)):''}</small></div></div>`}).join(''))}</div>`;
 return h+'<div class="note">Cotizaciones de DolarAPI, se actualizan al abrir la app y cada minuto. Tocá cualquier precio para cargarlo a mano (por ejemplo, la cotización real de tu banco o tu cueva). Tocá una celda de la tabla para usar esa combinación. La comisión se descuenta en cada una de las dos operaciones.</div>'}
function editArbOv(key){const [k,s]=key.split('_'),A=arbS(),cur=dq(k,s);mod(`${DOLK[k][0]} · ${s=='c'?'compra':'venta'}`,'Vacío = usar la cotización en vivo.',[['f0','Precio ARS por dólar',cur.man?cur.p:'','num',DOL&&DOL.t[DOLK[k][1]]?'en vivo '+(s=='c'?DOL.t[DOLK[k][1]].c:DOL.t[DOLK[k][1]].v):'']],v=>{A.ov=A.ov||{};if(String(v[0]).trim())A.ov[key]=parse(v[0]);else delete A.ov[key]})}
document.addEventListener('change',e=>{if(e.target&&e.target.id=='domrow'&&S){const v=e.target.value.trim();if(v){domS().row=v;domAuto();save();render()}return}});
document.addEventListener('change',e=>{const id=e.target&&e.target.id;if(!S||!['arbsell','arbbuy','arbamt','arbfee','arbpbuy','arbpsell','arbpamt'].includes(id))return;const A=arbS();
 if(id=='arbpbuy')A.ps.buy=e.target.value;if(id=='arbpsell')A.ps.sell=e.target.value;if(id=='arbpamt')A.ps.amt=parse(e.target.value)||A.ps.amt;
 if(id=='arbsell')A.sell=e.target.value;if(id=='arbbuy')A.buy=e.target.value;if(id=='arbamt')A.amt=parse(e.target.value)||A.amt;if(id=='arbfee')A.fee=parse(e.target.value);save();render()});

/* ---------- vista Mundo (monitor global) ---------- */
const MG=['Índices','Tasas','Energía','Metales','Agro','Monedas','Crypto'];
const MLAB={spx:'SPX',nasdaq:'NASDAQ',dow:'DOW',us5y:'US5Y',tnx:'TNX',us30y:'US30Y',oil:'OIL',brent:'BRENT',gasoline:'GASOLINE',gold:'GOLD',silver:'SILVER',copper:'COPPER',soy:'SOY',wheat:'WHEAT',corn:'CORN',eurusd:'EURUSD',usdmxn:'USDMXN',usdbrl:'USDBRL',btc:'BTC',eth:'ETH',avax:'AVAX'};
const MORD=['spx','nasdaq','dow','us5y','tnx','us30y','oil','brent','gasoline','gold','silver','copper','soy','wheat','corn','eurusd','usdmxn','usdbrl','btc','eth','avax'];
let msel=null;/* instrumento con el gráfico abierto */
function mfmt(x,p){if(p==null)return'—';if(x.g=='Tasas')return p.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2})+'%';
 const d=x.g=='Monedas'?4:Math.abs(p)>=1000?0:Math.abs(p)>=100?1:2;return p.toLocaleString('es-AR',{minimumFractionDigits:d,maximumFractionDigits:d})}
const p28=x=>x.sp&&x.sp.length>1&&x.sp[0]?(x.sp[x.sp.length-1]/x.sp[0]-1)*100:null;
function spark(a,w,h,col){if(!a||a.length<2)return'';const lo=Math.min(...a),hi=Math.max(...a),r=hi-lo||1,id='sp'+(++GID);
 const P=a.map((v,i)=>[i*(w-4)/(a.length-1)+2,h-3-(v-lo)/r*(h-6)]),d=mono(P);
 return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" style="width:${w}px;height:${h}px"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${col};stop-opacity:.28"/><stop offset="1" style="stop-color:${col};stop-opacity:0"/></linearGradient></defs><path d="${d}L${P[P.length-1][0]},${h}L${P[0][0]},${h}Z" fill="url(#${id})"/><path d="${d}" fill="none" style="stroke:${col}" stroke-width="1.5" stroke-linecap="round"/><circle cx="${P[P.length-1][0]}" cy="${P[P.length-1][1]}" r="2" style="fill:${col}"/></svg>`}
function monChart(x){const a=(x&&x.sp)||[],n=a.length;if(n<2)return'<p class="note" style="margin:0">Sin gráfico disponible.</p>';
 const c=p28(x),col=c==null||c>=0?'var(--up)':'var(--dn)',ago=i=>{const dd=Math.round((n-1-i)*28/(n-1));return dd==0?'hoy':'hace '+dd+' día'+(dd>1?'s':'')};
 return`<div class="moc"><div class="moct"><b>${mfmt(x,x.p)}</b><span>${c==null?'':`en 28 días ${Math.abs(c)<.05?'quedó igual':(c>0?'subió ':'bajó ')+n1(c)+'%'}`}</span></div>${lineChart({vals:a,col,H:130,fy:q=>mfmt(x,q),xl:[[0,'hace 28 días'],[n-1,'hoy']],aria:x.n+' últimos 28 días',tips:i=>({t:ago(i),r:[[col,x.n,mfmt(x,a[i])],['','vs. inicio',pct((a[i]/a[0]-1)*100,2)]]})})}</div>`}
/* ---------- ONs: obligaciones negociables hard dollar ---------- */
/* Datos fijos de las emisiones (ley, cupón, frecuencia, amortización, lámina, VT y TIR de referencia).
   Fuente: informe de ONs de Banco Hipotecario al 19/11/2026, más ley NY confirmada en prensa (YMCX, MGCR, VSCV, TSC3, TSC4).
   Precios en vivo y flujos de fondos: rendimientos.co (BYMA, especie D). */
const ON_REF='19/11/2026';
const ONMETA={
 PQCT:['Petroquímica Comodoro Rivadavia','ARG',1,'2028-07-21','B',8.5,2,102.95,8.31],
 YMCY:['YPF','NY',1,'2028-10-10','B',6.5,4,100.74,5.62],
 PLC6:['Pluspetrol','ARG',1,'2029-02-27','B',6.5,2,104.86,5.85],
 MGCT:['Pampa Energía','ARG',1000,'2029-04-01','B',5.49,2,100.81,5.15],
 CACD:['Capex','ARG',1,'2029-06-04','B',8.25,2,103.87,9.03],
 YM43:['YPF','ARG',1,'2030-04-14','B',5.5,2,103.41,7.09],
 YM39:['YPF','NY',1,'2030-07-22','B',8.75,2,103.01,6.40],
 YM34:['YPF','NY',1,'2034-01-17','A',8.25,2,102.96,7.86],
 MGCO:['Pampa Energía','NY',10000,'2034-12-17','B',7.88,2,103.5,7.62],
 VSCT:['Vista Energy','NY',10000,'2035-12-10','A',7.63,2,103.52,7.85],
 VSCX:['Vista Energy','NY',1000,'2038-04-08','A',7.88,2,101.01,8.51],
 CS52:['Cresud','ARG',1,'2028-04-30','B',4.75,2,102.73,6.05],
 CS50:['Cresud','ARG',1,'2029-03-12','B',7.25,2,103.87,7.04],
 IRCO:['IRSA','ARG',1,'2029-10-23','B',7.25,2,102.48,6.05],
 CS53:['Cresud','ARG',1,'2030-04-30','B',6,2,103.59,7.06],
 AERB:['Aeropuertos Argentina 2000','ARG',1,'2026-12-15','B',5.5,2,102.34,3.48],
 ARC1:['Aeropuertos Argentina 2000','NY',1,'2031-08-01','A',8.5,4,98.04,null],
 TLCV:['Telecom','ARG',1,'2027-05-29','B',3.5,4,100.82,5.13],
 TLCW:['Telecom','ARG',1,'2030-05-29','B',6.25,2,103.09,6.75],
 TLCM:['Telecom','NY',1000,'2031-07-18','A',9.5,2,103.38,7.40],
 T641:['Tarjeta Naranja','ARG',1,'2027-04-30','B',7.9,4,100,3.32],
 FO4A:['Futuros y Opciones','ARG',1,'2027-07-20','B',7.9,4,100.75,2.34],
 HJCJ:['John Deere','ARG',1000,'2027-07-25','B',8.5,2,102.81,3.35],
 HJCH:['John Deere','ARG',1,'2028-01-17','B',7,2,102.51,4.29],
 BYCH:['Banco Galicia','NY',1,'2028-10-10','B',7.75,2,100.88,5.55],
 BACH:['Banco Macro','NY',1000,'2031-01-28','B',8,2,102.62,6.93],
 YMCX:['YPF','NY',null,'2031-09-11','A',8.75,null,null,null],
 MGCR:['Pampa Energía','NY',null,'2037-11-16','A',7.75,null,null,null],
 VSCV:['Vista Energy','NY',null,'2033-06-10',null,8.5,null,null,null],
 TSC3:['TGS','NY',null,null,null,null,null,null,null],
 TSC4:['TGS','NY',null,'2035-11-20',null,null,null,null,null]};
let ONS=null,ONSrun=false;let ONF={q:'',ley:'NY',sort:'tir',mine:false,cal:'all'};try{Object.assign(ONF,JSON.parse(localStorage.getItem('fin-onf')||'{}'))}catch(e){}
const onfSave=()=>{try{localStorage.setItem('fin-onf',JSON.stringify(ONF))}catch(e){}};
/* fichas técnicas de BYMA: cronogramas armados cada mañana por la función byma-fichas (tabla on_fichas) */
let BYF=null,BYFrun=false;try{const c=JSON.parse(localStorage.getItem('fin-byf')||'null');if(c&&c.d)BYF=c}catch(e){}
async function byfFetch(){if(BYFrun||!SB||!SESSION)return;if(BYF&&Date.now()-(BYF.at||0)<6*3600e3)return;BYFrun=true;
 try{const {data,error}=await SB.from('on_fichas').select('data,ts').eq('id','byma').maybeSingle();if(!error&&data&&data.data&&data.data.on){BYF={at:Date.now(),ts:data.ts,d:data.data.d,on:data.data.on};try{localStorage.setItem('fin-byf',JSON.stringify(BYF))}catch(e){}if(S&&(sec=='o'||sec=='i'||sec=='c')&&!$('#ov').innerHTML)render()}}catch(e){}
 BYFrun=false}
async function onsFetch(force){byfFetch();if(ONSrun)return;if(!force&&ONS&&Date.now()-ONS.ts<60e3)return;ONSrun=true;
 try{let cfg=null;try{const c=JSON.parse(localStorage.getItem('fin-oncfg2')||'null');if(c&&Date.now()-c.ts<12*3600e3)cfg=c.d}catch(e){}
  const [live,conf]=await Promise.all([fetch(API+'ons',{cache:'no-store'}).then(r=>r.json()),cfg?Promise.resolve(cfg):fetch(API+'config').then(r=>r.json()).then(j=>({ons:j.ons||{},sob:j.soberanos||{}}))]);
  if(!cfg)try{localStorage.setItem('fin-oncfg2',JSON.stringify({ts:Date.now(),d:conf}));localStorage.removeItem('fin-oncfg')}catch(e){}
  const L={};(live.data||[]).forEach(x=>L[x.symbol]=x);ONS={ts:Date.now(),L,conf:conf.ons||{},sob:conf.sob||{}}}
 catch(e){if(sec=='o')if(sec=='o')toast(netMsg(e,'las ONs'))}
 ONSrun=false;if(S&&sec=='o'&&!$('#ov').innerHTML)render()}
const addMo=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCMonth(x.getUTCMonth()+n);return x.toISOString().slice(0,10)};
/* ---------- ONs: condiciones cargadas por vos, ficha BYMA y calculadora ---------- */
/* condiciones verificadas de ONs sin flujo en rendimientos.co (datos públicos, con su fuente) */
const ONCOND_PUB={
 AERD:{tasa:8,freq:4,vto:'2036-11-05',emi:'2026-11-04',am:'C',n:20,ley:'NY',lam:1000,src:'AA2000 Clase 12 · IFR (términos de la emisión) y TradingView',url:'https://www.ifre.com/bonds/2502577/announced-aeropuertos-argentina-us-10-year-senior-secured-ipts-midhigh-8s'}
};
const onCd=k=>(S.onCond&&S.onCond[k])||ONCOND_PUB[k]||null;
const FREQL={1:'Anual',2:'Semestral',4:'Trimestral',12:'Mensual'};
/* arma el flujo cada 100 VN desde tasa, frecuencia, vencimiento y amortización (bullet o N cuotas iguales en los últimos N pagos) */
function onGen(cd){if(!cd||!cd.vto||!cd.freq||cd.tasa==null)return null;const per=12/cd.freq,ds=[];let d=cd.vto;
 for(let i=0;i<600&&d>(cd.emi||'1990-01-01');i++){ds.unshift(d);d=addMo(d,-per)}if(!ds.length)return null;
 const n=cd.am=='C'?Math.max(1,Math.min(cd.n||1,ds.length)):1,cuota=100/n;let res=100;const all=ds.map((dd,i)=>{const am=i>=ds.length-n?cuota:0,r=res*cd.tasa/100/cd.freq;res-=am;return{d:dd,r,a:am}});
 const fut=all.filter(f=>f.d>TODAY),past=all.filter(f=>f.d<=TODAY),resNow=100-past.reduce((a,f)=>a+f.a,0),last=past.length?past[past.length-1].d:addMo(fut[0]?fut[0].d:cd.vto,-per);
 return{fl:fut.map(f=>({d:f.d,m:f.r+f.a,r:f.r,a:f.a})),res:resNow,last}}
let BYMA={};try{BYMA=JSON.parse(localStorage.getItem('fin-byma')||'{}')}catch(e){}
const BYMA_URL='https://open.bymadata.com.ar/vanoms-be-core/rest/api/bymadata/free/bnown/fichatecnica/especies/general';
async function bymaFicha(k){const c=BYMA[k];if(c&&Date.now()-c.ts<7*864e5)return c.d;let out=null;
 for(const s of [k+'O',k+'D',k+'C',k]){try{const r=await fetch(BYMA_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({symbol:s})});if(!r.ok)continue;const j=await r.json(),d=(j&&(j.data||j))||[];const x=Array.isArray(d)?d[0]:d;if(x&&typeof x=='object'&&Object.keys(x).length>2){out=x;break}}catch(e){out=out||{__err:1};break}}
 if(out&&!out.__err){BYMA[k]={ts:Date.now(),d:out};try{localStorage.setItem('fin-byma',JSON.stringify(BYMA))}catch(e){}}return out}
const bymaDate=v=>{if(!v)return'';v=String(v);let m=/^(\d{4})-(\d{2})-(\d{2})/.exec(v);if(m)return m[0];m=/^(\d{2})\/(\d{2})\/(\d{4})/.exec(v);return m?`${m[3]}-${m[2]}-${m[1]}`:''};
function bymaGuess(x){if(!x)return{};const it=String(x.interes||x.tasa||''),am=String(x.formaAmortizacion||x.amortizacion||''),g={};
 const t=/(\d{1,2}(?:[.,]\d{1,4})?)\s*%/.exec(it);if(t)g.tasa=+t[1].replace(',','.');
 const f=/mensual/i.test(it)?12:/trimestral/i.test(it)?4:/semestral/i.test(it)?2:/anual/i.test(it)?1:null;if(f)g.freq=f;
 g.vto=bymaDate(x.fechaVencimiento||x.vencimiento);g.emi=bymaDate(x.fechaEmision||x.emision);
 const n=/(\d{1,2})\s*(cuotas|pagos|amortizaciones)/i.exec(am);if(n&&+n[1]>1){g.am='C';g.n=+n[1]}else if(/vencimiento|bullet|única|unica|íntegra|integra/i.test(am))g.am='B';
 return g}
function bymaBox(k,x){if(!x)return'';if(x.__err)return`<p class="note">No pude consultar la ficha de BYMA desde este dispositivo.</p>`;
 const F=[['Emisor',x.emisor],['ISIN',x.codigoIsin],['Ley',x.ley],['Emisión',bymaDate(x.fechaEmision)&&fd(bymaDate(x.fechaEmision))],['Vencimiento',bymaDate(x.fechaVencimiento)&&fd(bymaDate(x.fechaVencimiento))],['Moneda',x.moneda||x.monedaEmision],['Interés',x.interes],['Amortización',x.formaAmortizacion],['Denominación mínima',x.denominacionMinima]].filter(f=>f[1]!=null&&f[1]!=='');
 return`<details class="cdet" open><summary><span>Ficha técnica BYMA</span><b></b></summary>${F.map(f=>`<div class="stat" style="align-items:flex-start;gap:12px"><span>${f[0]}</span><b style="text-align:right;font-weight:500;white-space:normal">${esc(String(f[1]))}</b></div>`).join('')}</details>`}
function onCondForm(k){const r=onRows().find(x=>x.k==k)||{k,sym:k+'D',emi:onEmi(k)||''},cd=Object.assign({},(S.onCond||{})[k]||{}),g=bymaGuess(BYMA[k]&&BYMA[k].d);
 const v=(a,b)=>a!=null&&a!==''?a:(b!=null?b:'');mfn=null;
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('doc')}<div><h2>Condiciones de ${esc(r.sym)}</h2><div class="m">Copialas del suplemento de prospecto. Con esto armo el flujo de fondos, la TIR y la paridad.${Object.keys(g).length?' Precargué lo que encontré en la ficha de BYMA: revisalo.':''}</div></div></div>
 <div class="grid g2" style="gap:10px"><div><label for="oc1">Tasa % anual</label><input class="inp" id="oc1" inputmode="decimal" value="${String(v(cd.tasa,g.tasa)).replace('.',',')}"></div>
 <div><label for="oc2">Frecuencia de pago</label><select class="inp" id="oc2">${[12,4,2,1].map(f=>`<option value="${f}"${+v(cd.freq,g.freq||2)==f?' selected':''}>${FREQL[f]}</option>`).join('')}</select></div>
 <div><label for="oc3">Vencimiento</label><input class="inp" type="date" id="oc3" value="${esc(v(cd.vto,g.vto||r.vto||''))}"></div><div><label for="oc6">Emisión (opcional)</label><input class="inp" type="date" id="oc6" value="${esc(v(cd.emi,g.emi||''))}"></div>
 <div><label for="oc4">Amortización</label><select class="inp" id="oc4"><option value="B"${v(cd.am,g.am||'B')=='B'?' selected':''}>Al vencimiento</option><option value="C"${v(cd.am,g.am)=='C'?' selected':''}>En cuotas iguales</option></select></div>
 <div><label for="oc5">Cantidad de cuotas</label><input class="inp" id="oc5" inputmode="numeric" value="${v(cd.n,g.n||'')}" placeholder="solo si es en cuotas"></div></div>
 <p class="note">Las cuotas de amortización se toman en las últimas fechas de pago, todas iguales, y el interés se calcula sobre el capital que queda. Si el prospecto dice otra cosa, el cálculo es aproximado.</p>
 ${S.onCond&&S.onCond[k]?`<button class="dl2" data-oncdel="${k}">Eliminar</button>`:''}
 <div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-oncsave="${k}">Guardar</button></div></div></div>`}
function onCondSave(k){const val=id=>$('#'+id).value,t=retNum(val('oc1')),vto=val('oc3');if(t==null||t<0||t>40)return toast('Revisá la tasa.');if(!/^\d{4}-\d{2}-\d{2}$/.test(vto))return toast('Falta el vencimiento.');
 const am=val('oc4'),n=am=='C'?Math.round(retNum(val('oc5'))||0):1;if(am=='C'&&n<2)return toast('Indicá cuántas cuotas.');
 S.onCond=S.onCond||{};S.onCond[k]={tasa:t,freq:+val('oc2'),vto,emi:/^\d{4}-\d{2}-\d{2}$/.test(val('oc6'))?val('oc6'):'',am,n};save();toast('Condiciones guardadas');onDetail(k)}
/* calculadora: cuánto cobrás y cómo cambia tu renta mes a mes */
const oncMode=()=>{try{return localStorage.getItem('fin-oncmode')||'vn'}catch(e){return'vn'}};
function onCalc(k){const r=onRows().find(x=>x.k==k),out=$('#oncout');if(!r||!out)return;const md=oncMode(),amt=retNum($('#onc1').value)||0,px=retNum($('#onc2').value)||r.ask||r.px;
 try{localStorage.setItem('fin-oncalc-'+md,String(amt))}catch(e){}const inv=md=='vn'?amt*px/100:amt;
 if(!r.fl.length){out.innerHTML='<p class="note">Cargá las condiciones para calcular.</p>';return}if(!inv||!px){out.innerHTML='';return}
 const vn=md=='vn'?Math.floor(amt):Math.floor(inv/(px/100)),cost=vn*px/100,F=r.fl.map(f=>({d:f.d,x:f.m*vn/100,r:f.r!=null?f.r*vn/100:null,a:f.a!=null?f.a*vn/100:null})),tot=F.reduce((a,f)=>a+f.x,0),y=onYield(px,r.fl);
 const lamW=r.lam&&vn<r.lam?`<p class="note" style="color:var(--dn)">La lámina mínima es ${nfu.format(r.lam)} VN: necesitás al menos US$ ${f2u(r.lam*px/100)}.</p>`:'';
 const E=S.inv?flows().filter(f=>f.ty=='r'||f.ty=='k'||f.ty=='p'||f.ty=='q').concat(S.inv.rsu?rsuFlows().filter(f=>f.ty=='d'):[]):[],ym=d=>d.slice(0,7),mm={};
 E.forEach(f=>{const m=ym(f.d);mm[m]=(mm[m]||0)+f.x});
 const months=[...new Set(F.map(f=>ym(f.d)))].slice(0,12),lim=addY(TODAY,1),r12a=E.filter(f=>f.d<=lim).reduce((a,f)=>a+f.x,0),r12n=F.filter(f=>f.d<=lim).reduce((a,f)=>a+f.x,0);
 const add={};F.forEach(f=>{const m=ym(f.d);add[m]=(add[m]||0)+f.x});
 const mx=Math.max(...months.map(m=>(mm[m]||0)+add[m]),1);
 out.innerHTML=`${lamW}<div class="ondbig" style="margin-top:10px"><div><small>Comprás</small><b>${nfu.format(vn)} VN</b><span class="mutc">${usd(cost)}</span></div><div><small>Cobrás en total</small><b>${usd(tot)}</b><span class="pos">+${usd(tot-cost)}</span></div><div><small>TIR a ese precio</small><b>${y?pcs(y.tir):'—'}</b><span class="mutc">${y?'duration '+y.md.toFixed(2).replace('.',','):''}</span></div></div>
 <h3 class="csh">Flujo de fondos de tu inversión <small class="mutc">${nfu.format(vn)} VN</small></h3>
 ${(()=>{const sp=F.every(f=>f.r!=null&&f.a!=null);let res=vn;return`<div class="oft${sp?'':' two'}"><div class="ofh"><span>Fecha</span>${sp?'<span>Renta</span><span>Amort.</span>':''}<span>Total</span>${sp?'<span>Residual</span>':''}</div>${F.map(f=>{if(sp)res-=f.a;return`<div><span>${fd(f.d)}</span>${sp?`<span>${f2u(f.r)}</span><span>${f.a?f2u(f.a):'—'}</span>`:''}<span><b>${f2u(f.x)}</b></span>${sp?`<span class="mutc">${nfu.format(Math.max(0,Math.round(res)))}</span>`:''}</div>`}).join('')}<div class="oftt"><span>Total</span>${sp?`<span>${f2u(F.reduce((a,f)=>a+f.r,0))}</span><span>${f2u(F.reduce((a,f)=>a+f.a,0))}</span>`:''}<span><b>${f2u(tot)}</b></span>${sp?'<span></span>':''}</div></div><p class="note" style="margin-top:4px">En dólares. ${r.fsrc=='cupón'?'Armado con el cupón y el vencimiento: confirmalo con el prospecto.':r.fsrc=='manual'?'Armado con las condiciones que cargaste.':r.fsrc=='verif'?`Armado con las condiciones de la emisión (${esc(ONCOND_PUB[k].src)}). <a href="${ONCOND_PUB[k].url}" target="_blank" rel="noopener">Fuente ↗</a>`:r.fsrc=='byma'?'Armado con la ficha técnica de BYMA'+(BYF&&BYF.d?' del '+fd(BYF.d):'')+(r.fest?': la frecuencia de pago o el cronograma de amortización son estimados, confirmalos con el prospecto.':'.'):'Flujo publicado por rendimientos.co.'}</p>`})()}
 <div class="stat"><span>Tus cobros próximos 12 meses</span><b>${usd(r12a)} → ${usd(r12a+r12n)}</b></div>
 <h3 class="csh">Cómo entra en tus cobros <small class="mutc">lo que ya cobrás ese mes + esta ON</small></h3>
 ${months.map(m=>{const a=mm[m]||0,b=add[m];return`<div class="ocm"><div class="ocl"><span>${MES[+m.slice(5,7)-1]} ${m.slice(0,4)}</span><b>${usd(a+b)}</b></div><div class="ocb"><i style="width:${(a/mx*100).toFixed(1)}%;background:var(--c1)"></i><i style="width:${(b/mx*100).toFixed(1)}%;background:var(--c3)"></i></div><small class="mutc">ya tenés ${usd(a)} · esta ON +${usd(b)}</small></div>`}).join('')}
 ${legend([['var(--c1)','Lo que ya cobrás'],['var(--c3)','Esta ON']])}
 ${F.length>months.length?`<p class="note">Muestro los primeros 12 meses con pago. Después siguen ${F.length-months.length} pagos más hasta ${fd(F[F.length-1].d)}.</p>`:''}`}

function onFlows(k,m,conf){const set=TODAY;const cd=onCd(k);if(cd){const G=onGen(cd);if(G&&G.fl.length)return{src:S.onCond&&S.onCond[k]?'manual':'verif',fl:G.fl,res:G.res,last:G.last,cd}}const c=conf&&Object.entries(conf).find(([kk,v])=>kk==k||v.ticker_d912==k+'D');
 if(c&&c[1].flujos&&c[1].flujos.length)return{src:'flujos',fl:c[1].flujos.filter(f=>f.fecha>set).map(f=>{const r=f.renta??f.interes??f.cupon,a=f.amortizacion??f.amort;return{d:f.fecha,m:f.monto*100,r:r!=null?r*100:undefined,a:a!=null?a*100:undefined}}),name:c[1].nombre,vto:c[1].vencimiento};
 const b=BYF&&BYF.on&&BYF.on[k];if(b&&b.fl&&b.fl.length){const fl=b.fl.filter(f=>f[0]>set).map(([d,r,a])=>({d,m:r+a,r,a}));if(fl.length)return{src:'byma',fl,name:b.em,vto:b.vto,est:!!b.est,res:b.res,rate:b.rate,p:b.p}}
 if(m&&m[4]=='B'&&m[3]&&m[5]&&m[6]){const per=12/m[6],cp=m[5]/m[6],fl=[];let d=m[3];while(d>set){fl.unshift({d,m:cp});d=addMo(d,-per)}if(fl.length)fl[fl.length-1].m+=100;return{src:'cupón',fl,last:d}}
 return null}
function onYield(px,fl){if(!px||!fl||!fl.length)return null;const t0=Date.parse(TODAY+'T12:00:00Z')+864e5,T=fl.map(f=>Math.max(0,(Date.parse(f.d+'T12:00:00Z')-t0)/(365*864e5)));
 const pv=r=>fl.reduce((a,f,i)=>a+f.m/Math.pow(1+r,T[i]),0);let lo=-0.5,hi=2;if(pv(lo)<px||pv(hi)>px)return null;for(let i=0;i<80;i++){const md=(lo+hi)/2;if(pv(md)>px)lo=md;else hi=md}const r=(lo+hi)/2,P=pv(r);
 const mac=fl.reduce((a,f,i)=>a+T[i]*f.m/Math.pow(1+r,T[i]),0)/P;return{tir:r*100,md:mac/(1+r),mac}}
const ONEMI=[['YMC','YPF'],['YM','YPF'],['YCA','YPF'],['MGC','Pampa Energía'],['VSC','Vista Energy'],['TLC','Telecom'],['TSC','TGS'],['PN','Pan American Energy'],['TTC','Tecpetrol'],['GN','Genneia'],['CS','Cresud'],['IRC','IRSA'],['PLC','Pluspetrol'],['CAC','Capex'],['CP','CGC'],['LOC','Loma Negra'],['RC','Arcor'],['BAC','Banco Macro'],['BYC','Banco Galicia'],['HJC','John Deere'],['T6','Tarjeta Naranja'],['OLC','Oldelval'],['LMS','Aluar'],['LDC','Ledesma'],['AER','AA2000'],['ARC','AA2000'],['MSS','MSU'],['PQC','Petroquímica Comodoro Rivadavia'],['DNC','Edenor'],['XMC','Minera Exar'],['FO','Futuros y Opciones'],['VBC','Banco de Valores'],['BF','Banco BBVA'],['HBC','Banco Hipotecario'],['MTC','Mastellone'],['SNS','Banco Santander'],['TGN','TGN'],['NPC','Central Puerto'],['CRC','Celulosa Argentina'],['RUC','Rizobacter'],['SIC','Sidersa'],['AEC','AES Argentina'],['PEC','Petrolera Aconcagua'],['GYC','Generación Mediterránea'],['MRC','Mercado Libre'],['BOL','Banco Supervielle'],['PAC','Pampa Energía'],['ZPC','Zuamar'],['OTS','Oil Tanking'],['CIC','Cía. General de Combustibles'],['EDE','Edenor'],['STC','Southern Energy']];
const onEmi=k=>{const e=ONEMI.find(([p])=>k.startsWith(p));return e?e[1]:null};
function onRows(){if(!ONS)return[];const keys=new Set(Object.keys(ONMETA));Object.entries(ONS.conf||{}).forEach(([k,v])=>keys.add((v.ticker_d912||k+'D').replace(/D$/,'')));
 Object.values(ONS.L).forEach(x=>{if(x.c>0&&/D$/.test(x.symbol))keys.add(x.symbol.slice(0,-1))});
 const mine=new Set(((S.inv&&S.inv.pos)||[]).filter(h=>h.k=='on').map(h=>dtk(h).replace(/D$/,'')));
 Object.keys(S.onCond||{}).forEach(k=>keys.add(k));
 return [...keys].map(k=>{const cd0=onCd(k),m=cd0?[ONMETA[k]&&ONMETA[k][0],(ONMETA[k]&&ONMETA[k][1])||cd0.ley,(ONMETA[k]&&ONMETA[k][2])||cd0.lam,cd0.vto,cd0.am=='C'?'A':'B',cd0.tasa,cd0.freq]:ONMETA[k],sym=k+'D',iq=iolF(sym),lv0=ONS.L[sym],lv=iq?{...(lv0||{}),c:iq.c,pct_change:iq.ch!=null?iq.ch:lv0&&lv0.pct_change,px_bid:iq.bid??(lv0&&lv0.px_bid),px_ask:iq.ask??(lv0&&lv0.px_ask),v:iq.vol??(lv0&&lv0.v),iol:1}:lv0,F=onFlows(k,m,ONS.conf),px=lv&&lv.c;
  const bad=y=>!y||(y.tir<1&&y.md>0.5||y.tir>30);let y=px&&F?onYield(px,F.fl):null;if(bad(y)&&px&&F&&F.src=='byma'&&F.res>0&&F.res<0.98){const y2=onYield(px,F.fl.map(f=>({...f,m:f.m/F.res,r:f.r/F.res,a:f.a/F.res})));if(!bad(y2))y=y2}if(bad(y))y=null;const lo=(S.onLey||{})[k];let vt=null,par=null;
  if(F&&(F.src=='manual'||F.src=='verif')){const days=Math.max(0,(Date.parse(TODAY)-Date.parse(F.last))/864e5);vt=F.res*(1+F.cd.tasa/100*days/365)}else if(m&&m[4]=='B'&&m[5]&&m[6]&&F&&F.fl.length){const per=12/m[6],last=addMo(F.fl[0].d,-per),days=Math.max(0,(Date.parse(TODAY)-Date.parse(last))/864e5);vt=100+m[5]*days/365}else if(m&&m[7])vt=m[7];
  if(vt&&px)par=px/vt*100;
  return{k,sym,emi:(m&&m[0])||(F&&F.name)||onEmi(k)||'—',ley:lo||(m?m[1]:null)||(BYF&&BYF.on&&BYF.on[k]&&BYF.on[k].ley)||null,leyU:!!lo,lam:m&&m[2],vto:(m&&m[3])||(F&&F.vto)||(F&&F.fl.length?F.fl[F.fl.length-1].d:null),amort:m&&m[4],cup:(m&&m[5])||(F&&F.src=='byma'?F.rate:null),freq:m&&m[6],px,ch:lv?lv.pct_change:null,vol:lv?lv.v||0:0,ops:lv?lv.q_op||0:0,iol:!!(lv&&lv.iol),bid:lv&&lv.px_bid,ask:lv&&lv.px_ask,
   tir:y?y.tir:null,md:y?y.md:null,tirRef:m&&m[8],cal:calFor(k,(m&&m[0])||(F&&F.name)||onEmi(k)),par,vt,fl:F?F.fl:[],fsrc:F&&F.src,fest:!!(F&&F.est),mine:mine.has(k)}}).filter(r=>r.px||r.mine)}
const onTir=r=>r.tir!=null?r.tir:r.tirRef;
const CALR=c=>{const m=String(c||'').toUpperCase().match(/^(AAA|AA|A|BBB|BB|B|CCC|CC|C|D)([+-]?)/);if(!m)return 99;const b={AAA:0,AA:3,A:6,BBB:9,BB:12,B:15,CCC:18,CC:19,C:20,D:21}[m[1]];return b+(m[1]=='AAA'?0:m[2]=='+'?0:m[2]=='-'?2:1)};
const emN=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\b(s\.?\s?a\.?\s?u?\.?|sa|sau)\b/g,' ').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
let CALEM=null,CALEMts=0;
function calFor(k,emi){const on=BYF&&BYF.on;if(!on)return null;if(on[k]&&on[k].cal)return on[k].cal;if(CALEMts!==BYF.at){CALEM={};Object.values(on).forEach(b=>{if(b.cal){const n=emN(b.em);if(n)CALEM[n]=b.cal;const w=n.split(' ')[0];if(w&&w.length>2&&!CALEM['~'+w])CALEM['~'+w]=b.cal}});CALEMts=BYF.at}
 const n=emN(emi);if(!n)return null;if(CALEM[n])return CALEM[n];const w=n.split(' ')[0];return (w&&w.length>2&&CALEM['~'+w])||null}
function onScatter(rows){const P=rows.filter(r=>r.tir!=null&&r.md!=null&&r.tir>0&&r.tir<20&&r.md<15);if(P.length<2)return'<p class="note">Con estos filtros no hay suficientes ONs con TIR para dibujar la curva.</p>';
 const W=370,H=210,L=34,Rr=10,T=10,B=30,xmax=Math.max(...P.map(r=>r.md)),tx=ticks(0,xmax,4),ylo=Math.min(...P.map(r=>r.tir)),yhi=Math.max(...P.map(r=>r.tir)),ty=ticks(Math.max(0,Math.floor(ylo-1)),Math.ceil(yhi+0.5),4);
 const X=v=>L+(v-tx[0])/(tx[tx.length-1]-tx[0])*(W-L-Rr),Y=v=>T+(1-(v-ty[0])/(ty[ty.length-1]-ty[0]))*(H-T-B);
 let s='';ty.forEach(q=>{s+=`<line class="gl" x1="${L}" x2="${W-Rr}" y1="${Y(q)}" y2="${Y(q)}"/><text class="ax" x="${L-5}" y="${Y(q)+3}" text-anchor="end">${q}%</text>`});
 tx.forEach(q=>{s+=`<text class="ax" x="${X(q)}" y="${H-14}" text-anchor="middle">${q}</text>`});s+=`<text class="ax" x="${(L+W-Rr)/2}" y="${H-2}" text-anchor="middle">duration (años)</text>`;
 const fit=G=>{if(G.length<4)return'';const a=G.map(r=>Math.log(r.md+.3)),b=G.map(r=>r.tir),n=G.length,ma=a.reduce((p,q)=>p+q,0)/n,mb=b.reduce((p,q)=>p+q,0)/n,den=a.reduce((p,q)=>p+(q-ma)**2,0);if(!den)return'';const sl=a.reduce((p,q,i)=>p+(q-ma)*(b[i]-mb),0)/den,ic=mb-sl*ma;
  const mx=Math.max(...G.map(r=>r.md)),mn=Math.min(...G.map(r=>r.md));let d='';for(let i=0;i<=40;i++){const x=mn+(mx-mn)*i/40;d+=(i?'L':'M')+X(x).toFixed(1)+','+Y(ic+sl*Math.log(x+.3)).toFixed(1)}return d};
 const col=r=>r.ley=='NY'?'var(--c1)':r.ley=='ARG'?'var(--c2)':'var(--mut)';
 [['ARG','var(--c2)'],['NY','var(--c1)']].forEach(([l,c])=>{const d=fit(P.filter(r=>r.ley==l));if(d)s+=`<path d="${d}" fill="none" style="stroke:${c}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`});
 P.filter(r=>!r.mine).forEach(r=>{s+=`<g class="hp" data-tip="${tipA({t:r.sym+' · '+r.emi,r:[[col(r),'TIR',pcs(r.tir)],['','Duration',r.md.toFixed(1).replace('.',',')+' años'],['','Precio','US$ '+f2u(r.px)],['','Ley',r.ley||'sin dato']]})}" data-on="${r.k}"><circle cx="${X(r.md)}" cy="${Y(r.tir)}" r="12" fill="transparent"/><circle cx="${X(r.md)}" cy="${Y(r.tir)}" r="4.5" style="fill:${col(r)};stroke:var(--panel)" stroke-width="1.5" opacity=".9"/></g>`});
 P.filter(r=>r.mine).forEach(r=>{s+=`<g class="hp" data-tip="${tipA({t:r.sym+' · en tu cartera',r:[[col(r),'TIR',pcs(r.tir)],['','Duration',r.md.toFixed(1).replace('.',',')+' años'],['','Precio','US$ '+f2u(r.px)]]})}" data-on="${r.k}"><circle cx="${X(r.md)}" cy="${Y(r.tir)}" r="7" style="fill:${col(r)};stroke:var(--fg)" stroke-width="2"/><text x="${X(r.md)}" y="${Y(r.tir)-11}" text-anchor="middle" style="fill:var(--fg);font:700 11px var(--mono);paint-order:stroke;stroke:var(--panel);stroke-width:3px">${r.k}</text></g>`});
 return `<svg viewBox="0 0 ${W} ${H}" class="oncurve" role="img" aria-label="Curva de ONs: TIR contra duration">${s}</svg>`}
function onFilt(){const all=onRows(),cnt=l=>all.filter(r=>l=='all'?1:l=='NY'?r.ley=='NY':l=='ARG'?r.ley=='ARG':!r.ley).length,seg=(k,v,l,n)=>`<button class="${ONF[k]===v?'on':''}" data-onf="${k}:${v}">${l}${n!=null?` <small>${n}</small>`:''}</button>`;
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet onfsh" role="dialog" aria-modal="true"><div class="shhd">${shI('filt')}<div><h2>Filtros</h2><div class="m">Obligaciones negociables</div></div></div><label class="lab">Ley</label><div class="seg onseg">${seg('ley','NY','NY',cnt('NY'))}${seg('ley','ARG','ARG',cnt('ARG'))}${cnt('sd')?seg('ley','sd','Sin ley',cnt('sd')):''}${seg('ley','all','Todas',cnt('all'))}</div>
 <label class="lab" for="oncal" style="margin-top:14px">Calificación mínima</label><select class="inp" id="oncal">${[['all','Todas'],['AAA','AAA'],['AA','AA o mejor'],['A','A o mejor'],['BBB','BBB o mejor']].map(([v,l])=>`<option value="${v}"${(ONF.cal||'all')==v?' selected':''}>${l}</option>`).join('')}</select>
 <label class="lab" for="onsort" style="margin-top:14px">Ordenar por</label><select class="inp" id="onsort">${[['tir','Mayor TIR'],['cal','Mejor calificación'],['md','Menor duration'],['vto','Vencimiento'],['par','Menor paridad'],['vol','Más volumen'],['ch','Mejor del día']].map(([v,l])=>`<option value="${v}"${ONF.sort==v?' selected':''}>${l}</option>`).join('')}</select>
 <div class="btns"><button data-onf="clear:1">Limpiar</button><button class="pr" data-close="1">Listo</button></div></div></div>`}
function vOns(){onsFetch(false);iolPoll(false);if(!loanTimer)loanLoop();
 if(!ONS)return '<div class="card">'+skel(6)+'</div>';
 const all=onRows(),q=ONF.q.trim().toLowerCase();
 const byLey=r=>ONF.ley=='all'||(ONF.ley=='NY'?r.ley=='NY':ONF.ley=='ARG'?r.ley=='ARG':!r.ley);
 const calMin={all:99,AAA:0,AA:5,A:8,BBB:11}[ONF.cal||'all'];let rows=all.filter(r=>byLey(r)&&(!ONF.mine||r.mine)&&(calMin==99||CALR(r.cal)<=calMin)&&(!q||r.k.toLowerCase().includes(q)||r.emi.toLowerCase().includes(q)));
 const sk={cal:r=>CALR(r.cal)*100-(onTir(r)??0),tir:r=>-(onTir(r)??-99),md:r=>r.md??99,vto:r=>r.vto||'9',par:r=>r.par??999,vol:r=>-(r.vol||0),ch:r=>-(r.ch??-99)}[ONF.sort]||(r=>0);rows.sort((a,b)=>sk(a)<sk(b)?-1:sk(a)>sk(b)?1:0);
 const wT=rows.filter(r=>r.tir!=null),avg=wT.length?wT.reduce((a,r)=>a+r.tir,0)/wT.length:null,best=wT.slice().sort((a,b)=>b.tir-a.tir)[0],mine=all.filter(r=>r.mine);
 const seg=(k,v,l,n)=>`<button class="${ONF[k]===v?'on':''}" data-onf="${k}:${v}">${l}${n!=null?` <small>${n}</small>`:''}</button>`;
 const cnt=l=>all.filter(r=>l=='all'?1:l=='NY'?r.ley=='NY':l=='ARG'?r.ley=='ARG':!r.ley).length;
 /* una sola fila: buscar, mis ONs, filtros (ley, calificación, orden) y comparar */
 const nF=(ONF.ley&&ONF.ley!='all'?1:0)+(ONF.cal&&ONF.cal!='all'?1:0);
 const vk=k=>S.inv?S.inv.pos.filter(z=>z.k=='on'&&dtk(z).replace(/D$/,'')==k).reduce((a,z)=>a+valU(z),0):0,mt=mine.map(r=>[onTir(r),vk(r.k)]).filter(z=>z[0]!=null&&z[1]>0),mv=mt.reduce((a,z)=>a+z[1],0),mT=mv?mt.reduce((a,z)=>a+z[0]*z[1],0)/mv:null;
 let h=mT!=null?`<div class="hero hy1 mrhero"><div class="k">${mt.length>1?'Tus ONs rinden en promedio':'Tu ON rinde'}</div><div class="hyb">${pcs(mT)}</div><div class="hyx">TIR anual en dólares${mt.length>1?` · ${mt.length} ONs`:''}</div>${avg!=null?svm('z big',mT>=avg?'up':'dn',`Las ${wT.length} ONs ${ONF.ley=='NY'||ONF.ley=='ARG'?'ley '+ONF.ley:'de la lista'} rinden en promedio`,pcs(avg),'',best?`la que más: ${best.sym}, ${pcs(best.tir)}`:''):''}</div>`:'';
 h+=`<div class="onhead2"${h?' style="margin-top:12px"':''}><input class="inp onsearch" type="search" id="onq" placeholder="Buscar ON o empresa" value="${esc(ONF.q)}" autocomplete="off"><button class="gchip${ONF.mine?' on':''}" data-onf="mine:${!ONF.mine}" aria-label="Solo mis ONs">★${mine.length?` <small>${mine.length}</small>`:''}</button><button class="gchip${nF?' on':''}" data-onfilt="1">Filtros${nF?` <small>${nF}</small>`:''}</button><button class="gchip" data-cmp="1" aria-label="Comparar dos ONs">⇄</button></div>`;
 if(mT==null)h+=`<div class="onkpis"><div><small>ONs</small><b>${rows.length}</b><span>${wT.length} con TIR</span></div><div><small>TIR promedio</small><b>${avg!=null?pcs(avg):'—'}</b><span>${ONF.ley=='all'?'todas':ONF.ley=='sd'?'sin ley':'ley '+ONF.ley}</span></div><div><small>Mayor TIR</small><b>${best?pcs(best.tir):'—'}</b><span>${best?best.sym:''}</span></div></div>`;
 h+=tirCurve(rows)||`<div class="chart" style="margin-top:12px"><h3>Curva de rendimientos</h3><div class="cs">cada punto es una ON · tocalo para ver el detalle · ★ = en tu cartera</div>${onScatter(rows)}</div>`;
 const onc=r=>{const t=onTir(r);return `<button class="onc" data-on="${r.k}">
   <div class="onc1"><div class="onct">${logoHTML({t:r.sym,c:'rf'})}<b>${r.sym}</b><span class="lb ${r.ley=='NY'?'ny':r.ley=='ARG'?'ar':''}">${r.ley||'s/d'}</span>${r.mine?'<span class="lb mine">★</span>':''}${r.cal?`<span class="lb cal c${Math.min(3,Math.floor(CALR(r.cal)/3))}" title="Calificación FIX">${esc(r.cal)}</span>`:''}</div><small>${esc(r.emi)}</small><small class="mutc">${r.vto?'vence '+mLab(r.vto.slice(0,7)):'vto s/d'}${r.cup?' · cupón '+String(r.cup).replace('.',',')+'%':''}</small></div>
   <div class="onc2"><small>TIR</small><b class="${t==null?'mutc':''}">${t!=null?(r.tir!=null&&r.fest?'≈':'')+pcs(t)+(r.tir==null?'*':''):'—'}</b><small>${[r.md!=null?'MD '+r.md.toFixed(1).replace('.',','):'',r.par?'par '+Math.round(r.par):''].filter(Boolean).join(' · ')}</small></div>
   <div class="onc3"><b>${(r.px?f2u(r.px):'—')}</b><small class="${r.ch>0?'pos':r.ch<0?'neg':'mutc'}">${r.ch!=null?(r.ch>0?'▲ ':r.ch<0?'▼ ':'')+String(Math.abs(r.ch)).replace('.',',')+'%':''}</small></div></button>`},mR=rows.filter(r=>r.mine),oR=rows.filter(r=>!r.mine),bT=L=>L.map(onTir).filter(t=>t!=null).sort((a,b)=>b-a)[0],og=(k,t,L)=>L.length?lstG('on:'+k,t,`${L.length} ${L.length==1?'ON':'ONs'}${bT(L)!=null?', hasta '+pcs(bT(L))+' de TIR':''}`,'',()=>`<div class="oncards">${L.map(onc).join('')}</div>`):'';
 /* buscando se ven los resultados directo; si no, las dos listas arrancan contraídas */
 h+=`<div class="sec"><div class="sh"><h2>Obligaciones negociables</h2>${q?`<span class="m">${rows.length}</span>`:lstX()}</div>${!rows.length?'<div class="card"><p class="note" style="margin:0">No hay ONs con esos filtros.</p></div>':q?`<div class="oncards">${rows.map(onc).join('')}</div>`:`<div class="card iol onl">${og('mine','Las tuyas',mR)}${og('all',mR.length?'El resto':'Todas',oR)}</div>`}</div>
  <p class="note">Precios en US$ cada 100 VN, en vivo de BYMA (especie D, vía rendimientos.co), cada minuto. TIR y duration se calculan con el precio actual y el flujo de fondos; * = TIR de referencia del ${ON_REF}; ≈ = flujo armado con la ficha técnica de BYMA y frecuencia de pago estimada. Paridad ≈ precio ÷ valor técnico. Ley, cupón y lámina: informe de ONs de Banco Hipotecario al ${ON_REF}; calificación de largo plazo del emisor (FIX SCR), vía obligacionesnegociables.com.ar; la ley se puede marcar a mano en cada ON. Información, no recomendación.</p>`;
 return h}
/* ---------- comparar 2 ONs y/o bonos: TIR y renta futura ---------- */
let CMP={a:'',b:'',u:1000};try{Object.assign(CMP,JSON.parse(localStorage.getItem('fin-cmp')||'{}'))}catch(e){}
const cmpSave=()=>{try{localStorage.setItem('fin-cmp',JSON.stringify(CMP))}catch(e){}};
function cmpRows(){const o=[],P=(Q&&Q.usd)||{},C=(CAT&&CAT.usd)||{},px=k=>(P[k]&&P[k][0])||(C[k]&&C[k][0])||null;
 const mineB=new Set(((S.inv&&S.inv.pos)||[]).filter(h=>h.k=='bono').map(h=>dtk(h).replace(/D$/,'')));
 onRows().forEach(r=>{if(r.px&&r.fl&&r.fl.length)o.push({k:r.k,sym:r.sym,tipo:'ON',emi:r.emi,ley:r.ley,vto:r.vto,px:r.px,tir:onTir(r),tirRef:r.tir==null,md:r.md,par:r.par,cup:r.cup,fl:r.fl,mine:r.mine})});
 Object.entries((ONS&&ONS.sob)||{}).forEach(([k,v])=>{if(!v||!Array.isArray(v.flujos))return;const p=px(k+'D');if(!p)return;
  let fl=v.flujos.filter(f=>f.fecha>TODAY&&+f.monto).map(f=>({d:f.fecha,m:+f.monto}));const tot=fl.reduce((a,f)=>a+f.m,0);if(!fl.length)return;if(tot<5)fl=fl.map(f=>({d:f.d,m:f.m*100}));
  let y=onYield(p,fl);if(y&&(y.tir<-20||y.tir>60))y=null;const ly=/ny|extranj/i.test(v.ley||'')?'NY':/local|arg/i.test(v.ley||'')?'ARG':null;
  o.push({k,sym:k+'D',tipo:'Bono',emi:'Soberano'+(ly?' · ley '+ly:''),ley:ly,vto:v.vencimiento||fl[fl.length-1].d,px:p,tir:y?y.tir:null,md:y?y.md:null,fl,mine:mineB.has(k)})});
 return o}
async function openCmp(pre){if(!ONS||!ONS.sob){toast('Cargando ONs y bonos…');await onsFetch(true);if(!ONS)return}
 const L=cmpRows();if(L.length<2)return toast('No hay suficientes instrumentos con precio para comparar');
 const has=k=>L.some(r=>r.k==k),byT=L.filter(r=>r.tir!=null).sort((a,b)=>b.tir-a.tir),mine=L.filter(r=>r.mine);
 if(pre&&has(pre)){if(CMP.b==pre)CMP.b=CMP.a;CMP.a=pre}
 if(!has(CMP.a))CMP.a=(mine[0]||byT[0]||L[0]).k;
 if(!has(CMP.b)||CMP.b==CMP.a)CMP.b=((mine.find(r=>r.k!=CMP.a))||byT.find(r=>r.k!=CMP.a)||L.find(r=>r.k!=CMP.a)).k;
 cmpSave();
 const opts=sel=>{const g=(t,A)=>A.length?`<optgroup label="${t}">${A.map(r=>`<option value="${esc(r.k)}"${r.k==sel?' selected':''}>${esc(r.sym)} · ${esc(r.emi)}${r.tir!=null?' · '+pcs(r.tir):''}</option>`).join('')}</optgroup>`:'',srt=A=>A.slice().sort((a,b)=>a.sym<b.sym?-1:1);
  return g('En tu cartera',srt(mine))+g('Obligaciones negociables',srt(L.filter(r=>!r.mine&&r.tipo=='ON')))+g('Bonos soberanos',srt(L.filter(r=>!r.mine&&r.tipo=='Bono')))};
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet cmpsh" role="dialog" aria-modal="true" aria-label="Comparar instrumentos">
 <div class="shhd">${shI('swap')}<div><h2>Comparar</h2></div></div><div class="cmpsel"><label><span class="cmpk" style="background:var(--c1)">A</span><select id="cmpa" aria-label="Instrumento A">${opts(CMP.a)}</select></label><label><span class="cmpk" style="background:var(--c2)">B</span><select id="cmpb" aria-label="Instrumento B">${opts(CMP.b)}</select></label>
 <label class="cmpu"><span>Si invertís US$</span><input class="inp" type="text" inputmode="decimal" id="cmpu" value="${String(CMP.u).replace('.',',')}"></label></div>
 <div id="cmpbody"></div><div class="btns"><button data-close="1">Cerrar</button></div></div></div>`;cmpDraw()}
function cmpDraw(){const el=$('#cmpbody');if(!el)return;const L=cmpRows(),A=L.find(r=>r.k==CMP.a),B=L.find(r=>r.k==CMP.b);if(!A||!B){el.innerHTML='<p class="note">Elegí dos instrumentos.</p>';return}
 const u=CMP.u>0?CMP.u:1000,lim=addY(TODAY,1),X=r=>{const f=u/r.px,sp=r.fl.every(x=>x.r!=null||x.a!=null);
  const F=r.fl.map(x=>({d:x.d,m:x.m*f,r:sp?(x.r||0)*f:null,a:sp?(x.a||0)*f:null})),tot=F.reduce((a,x)=>a+x.m,0);
  return{F,tot,sp,ren:sp?F.reduce((a,x)=>a+x.r,0):null,cap:sp?F.reduce((a,x)=>a+x.a,0):null,r12:F.filter(x=>x.d<=lim).reduce((a,x)=>a+(sp?x.r:x.m),0),vn:f*100,nx:F[0]}};
 const a=X(A),b=X(B),u2=n=>'US$ '+f2u(n),u3=n=>f2u(n),best=(p,q,hi)=>p==null||q==null||Math.abs(p-q)<1e-9?['','']:(hi?p>q:p<q)?['pos','']:['','pos'];
 const row=(l,va,vb,c)=>`<tr><th>${l}</th><td class="${(c&&c[0])||''}">${va}</td><td class="${(c&&c[1])||''}">${vb}</td></tr>`;
 const tr=r=>r.tir!=null?pcs(r.tir)+(r.tirRef?'*':''):'—',dur=r=>r.md!=null?r.md.toFixed(1).replace('.',',')+' años':'—',vt=r=>r.vto?fd(r.vto):'—';
 let h=`<table class="cmpt"><thead><tr><th></th><th><i class="sw" style="background:var(--c1)"></i>${esc(A.sym)}</th><th><i class="sw" style="background:var(--c2)"></i>${esc(B.sym)}</th></tr></thead><tbody>
 ${row('Emisor',esc(A.emi),esc(B.emi))}${row('Ley',A.ley||'s/d',B.ley||'s/d')}${row('Vencimiento',vt(A),vt(B))}
 ${row('Precio <small>c/100 VN</small>',u2(A.px),u2(B.px))}${row('TIR',tr(A),tr(B),best(A.tir,B.tir,true))}${row('Duration',dur(A),dur(B))}
 ${A.par||B.par?row('Paridad',A.par?Math.round(A.par)+'%':'—',B.par?Math.round(B.par)+'%':'—'):''}
 </tbody></table>
 <div class="sh" style="margin-top:16px"><h2>Con US$ ${f2u(u).replace(/,00$/,'')}</h2><span class="m">montos en US$</span></div>
 <table class="cmpt"><tbody>
 ${row('Nominales que comprás',Math.floor(a.vn).toLocaleString('es-AR'),Math.floor(b.vn).toLocaleString('es-AR'))}
 ${row('Renta próximos 12 meses'+(a.sp&&b.sp?'':' <small>*flujo</small>'),HV(u3(a.r12))+(a.sp?'':'*'),HV(u3(b.r12))+(b.sp?'':'*'),a.sp==b.sp?best(a.r12,b.r12,true):null)}
 ${row('Renta hasta el vencimiento',a.sp?HV(u3(a.ren)):'—',b.sp?HV(u3(b.ren)):'—',a.sp&&b.sp?best(a.ren,b.ren,true):null)}
 ${row('Capital a cobrar',a.sp?HV(u3(a.cap)):'—',b.sp?HV(u3(b.cap)):'—')}
 ${row('Total a cobrar',HV(u3(a.tot)),HV(u3(b.tot)),best(a.tot,b.tot,true))}
 ${row('Ganancia total',HV(u3(a.tot-u)),HV(u3(b.tot-u)),best(a.tot-u,b.tot-u,true))}
 ${row('Próximo pago',a.nx?fd(a.nx.d).slice(0,5)+'<br><small>'+HV(u3(a.nx.m))+'</small>':'—',b.nx?fd(b.nx.d).slice(0,5)+'<br><small>'+HV(u3(b.nx.m))+'</small>':'—')}
 ${row('Pagos restantes',a.F.length,b.F.length)}
 </tbody></table>`;
 const ys=[...new Set(a.F.concat(b.F).map(x=>x.d.slice(0,4)))].sort(),py=(o,y)=>o.F.filter(x=>x.d.slice(0,4)==y).reduce((s,x)=>s+x.m,0);
 if(ys.length)h+=`<div class="chart" style="margin-top:14px"><h3>Cobros por año</h3><div class="cs">US$ con tu monto · renta + capital</div>${barChart({cats:ys.map(y=>"'"+y.slice(2)),H:140,minW:ys.length>8?34:0,fy:q=>usdS(q).replace('US$ ',''),aria:'Cobros por año',
  series:[{n:A.sym,col:'var(--c1)',vals:ys.map(y=>py(a,y))},{n:B.sym,col:'var(--c2)',vals:ys.map(y=>py(b,y))}],
  tip:k=>({t:ys[k],r:[['var(--c1)',A.sym,usd(py(a,ys[k]))],['var(--c2)',B.sym,usd(py(b,ys[k]))]]})})}${legend([['var(--c1)',A.sym],['var(--c2)',B.sym]])}</div>`;
 h+=`<p class="note">En verde, el mejor de los dos. TIR y duration con el precio actual y el flujo de fondos (* = TIR de referencia). Montos antes de comisiones e impuestos. ${a.sp&&b.sp?'':'* En los bonos soberanos el flujo público no separa renta de capital: ese número incluye amortizaciones. '}Información, no recomendación.</p>`;
 el.innerHTML=h}
document.addEventListener('change',e=>{const id=e.target&&e.target.id;if(id=='cmpa'||id=='cmpb'){CMP[id=='cmpa'?'a':'b']=e.target.value;cmpSave();cmpDraw()}});
document.addEventListener('input',e=>{if(e.target&&e.target.id=='cmpu'&&numOk(e.target.value)){const v=parse(e.target.value);if(v>0){CMP.u=v;cmpSave();clearTimeout(cmpDraw.t);cmpDraw.t=setTimeout(cmpDraw,250)}}});
function onDetail(k){const r=onRows().find(x=>x.k==k);if(!r)return;const nx=r.fl[0],t=onTir(r);
 const fact=(a,b)=>`<div><small>${a}</small><b>${b}</b></div>`;
 const fy={};r.fl.forEach(f=>{const y=f.d.slice(0,4);fy[y]=(fy[y]||0)+f.m});const ys=Object.keys(fy).sort();
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet ondet" role="dialog" aria-modal="true" aria-label="Detalle de ${r.sym}">
 <div class="ondh"><div><h2>${r.sym}</h2><div class="m" style="margin:2px 0 0">${esc(r.emi)}</div></div><span class="lb ${r.ley=='NY'?'ny':r.ley=='ARG'?'ar':''}" style="font-size:14px">${r.ley?'Ley '+r.ley:'Ley s/d'}</span></div>
 <div class="ondbig"><div><small>Precio</small><b>${f2u(r.px)}</b><span class="${r.ch>0?'pos':r.ch<0?'neg':'mutc'}">${r.ch!=null?(r.ch>0?'+':'')+String(r.ch).replace('.',',')+'% hoy':''}</span></div><div><small>TIR</small><b>${t!=null?(r.tir!=null&&r.fest?'≈':'')+pcs(t)+(r.tir==null?'*':''):'—'}</b><span class="mutc">${r.md!=null?'duration '+r.md.toFixed(2).replace('.',','):''}</span></div><div><small>Paridad</small><b>${r.par?pcs(r.par):'—'}</b><span class="mutc">${r.vt?'VT '+f2u(r.vt):''}</span></div></div>
 ${nx?`<div class="ondnext"><span>Próximo pago</span><b>${fd(nx.d)}</b><em>US$ ${f2u(nx.m)} cada 100 VN</em></div>`:''}
 <div class="ondfacts">${fact('Vencimiento',r.vto?fd(r.vto):'—')}${fact('Cupón',r.cup?String(r.cup).replace('.',',')+'%':'—')}${(()=>{const b=BYF&&BYF.on&&BYF.on[k];const fq=r.freq||(r.fsrc=='byma'&&b?12/b.p:null),am=r.amort||(r.fsrc=='byma'&&b?(b.bullet?'B':'A'):null);return fact('Frecuencia',fq?({1:'Anual',2:'Semestral',4:'Trimestral',12:'Mensual'}[fq]||fq+'/año')+(r.fsrc=='byma'&&!r.freq&&r.fest?' ≈':''):'—')+fact('Amortización',am=='B'?'Bullet':am=='A'?'En cuotas':'—')})()}${fact('Calificación',r.cal?esc(r.cal)+' <small class="mutc">FIX</small>':'—')}${fact('Lámina mínima',r.lam?'US$ '+nfu.format(r.lam):'—')}${fact('Compra / venta',(r.bid?f2u(r.bid):'—')+' / '+(r.ask?f2u(r.ask):'—'))}</div>
 ${ys.length?`<h3 class="csh">Cobros por año <small class="mutc">cada 100 VN${r.fsrc=='cupón'?' · armado con el cupón':r.fsrc=='byma'?' · ficha BYMA'+(r.fest?' (estimado)':''):r.fsrc=='manual'?' · con tus condiciones':r.fsrc=='verif'?' · condiciones verificadas':''}</small></h3>${barChart({cats:ys,series:[{n:'Cobro',col:'var(--c3)',vals:ys.map(y=>fy[y])}],fy:q=>Math.round(q),H:130,aria:'Cobros por año',tip:i=>({t:ys[i],r:[['var(--c3)','Cobro','US$ '+f2u(fy[ys[i]])]]})})}
 <details class="cdet"><summary><span>Ver cada pago (${r.fl.length})</span><b></b></summary>${r.fl.map(f=>`<div class="stat"><span>${fd(f.d)}</span><b>US$ ${f2u(f.m)}</b></div>`).join('')}</details>`:'<p class="note">Sin flujo de fondos para esta ON. Cargá las condiciones del prospecto y armo el flujo, la TIR y la calculadora.</p>'}
 <div class="hrow2" style="margin-top:10px"><button class="btn" data-oncond="${k}" ${!r.fl.length?'style="background:var(--accb);color:#fff"':''}>${S.onCond&&S.onCond[k]?'Editar condiciones':r.fl.length?'Corregir condiciones':'Cargar condiciones'}</button>${r.fl.length&&r.px?`<button class="btn" data-cmp="${k}">⇄ Comparar con otra</button>`:''}</div>
 <h3 class="csh" style="margin-top:18px">Calculadora</h3><div class="chipr" style="margin-bottom:8px">${(()=>{const md=oncMode();return[['vn','Nominales'],['usd','US$']].map(([v,l])=>`<button class="opt${md==v?' on':''}" data-oncmode="${k}:${v}">${l}</button>`).join('')})()}</div><div class="grid g2" style="gap:10px"><div><label for="onc1">${oncMode()=='vn'?'Nominales (VN)':'Invertir US$'}</label><input class="inp" id="onc1" inputmode="decimal" value="${(()=>{try{return localStorage.getItem('fin-oncalc-'+oncMode())||(oncMode()=='vn'?'1000':'1000')}catch(e){return'1000'}})()}" oninput="onCalc('${k}')"></div><div><label for="onc2">Precio cada 100 VN</label><input class="inp" id="onc2" inputmode="decimal" value="${String(r.ask||r.px||'').replace('.',',')}" oninput="onCalc('${k}')"></div></div><div id="oncout"></div>
 <div id="onbyma"></div>
 <div class="hrow2" style="margin-top:14px"><span class="mutc" style="font-size:14px">${r.leyU?'Ley marcada por vos:':ONMETA[k]&&ONMETA[k][1]?'Ley del informe. Corregir:':'¿Sabés la ley? Marcala:'}</span><button class="btn" data-onley="${k}:NY">Ley NY</button><button class="btn" data-onley="${k}:ARG">Ley ARG</button>${r.leyU?`<button class="btn" data-onley="${k}:">Quitar</button>`:''}</div>
 <div class="hrow2"><a class="btn" href="https://www.google.com/search?q=${encodeURIComponent(r.k+'O '+r.emi+' obligaciones negociables suplemento de prospecto')}" target="_blank" rel="noopener">Buscar prospecto ↗</a><a class="btn" href="https://www.tradingview.com/symbols/BCBA-${encodeURIComponent(r.sym)}/" target="_blank" rel="noopener">Condiciones en TradingView ↗</a><a class="btn" href="https://www.cnv.gov.ar/SitioWeb/Empresas/Empresas" target="_blank" rel="noopener">CNV ↗</a></div>
 <div class="btns"><button data-close="1">Cerrar</button></div></div></div>`;
 onCalc(k);}
document.addEventListener('change',e=>{if(e.target&&e.target.id=='cins'){CI=e.target.value;return render()}});
document.addEventListener('change',e=>{if(e.target&&e.target.id=='oncal'){ONF.cal=e.target.value;onfSave();return render()}});
document.addEventListener('change',e=>{if(e.target&&e.target.id=='onsort'){ONF.sort=e.target.value;onfSave();render()}});
document.addEventListener('input',e=>{if(e.target&&e.target.id=='onq'){ONF.q=e.target.value;onfSave();clearTimeout(onsFetch.tq);onsFetch.tq=setTimeout(()=>{const pos=e.target.selectionStart;render();const i=$('#onq');if(i){i.focus();try{i.setSelectionRange(pos,pos)}catch(x){}}},250)}});
/* ---------- Inicio: Hoy y Patrimonio neto ---------- */
const NOWM=()=>{const d=new Date(TODAY+'T12:00:00');return{y:d.getFullYear(),m:d.getMonth()}};
function curCar(){const L=carOps();if(!L.length)return null;const pl=L.filter(o=>o.st!='done').sort((a,b)=>a.date<b.date?-1:1)[0];const m=mepE();
 if(pl&&(pl.sellU||pl.sellA))return{n:pl.sellD||'Auto actual',v:pl.sellU||pl.sellA/m,src:'valor de venta del próximo cambio'};
 const dn=L.filter(o=>o.st=='done').sort((a,b)=>a.date<b.date?1:-1)[0];if(dn&&(dn.mkt||dn.buyA))return{n:dn.buyD||'Auto',v:(dn.mkt||dn.buyA)/m,src:'precio de compra'};return null}
function nwCalc(){const m=mepE(),A=[],Lb=[],nm=NOWM();
 if(S.inv){try{const P=port();A.push({k:'cart',n:'Cartera de inversión',d:'Cocos · tenencias en vivo',v:P.T,g:'Inversiones',auto:1,go:'i'})}catch(e){}
  const R=S.inv.rsu;if(R&&R.g){try{const px=rsuPx(),q=R.g.filter(g=>g.vd>=TODAY).reduce((a,g)=>a+g.q,0);if(q)A.push({k:'rsu',n:'RSU '+RCO()+' sin vestear',d:`${nfu.format(q)} acciones · neto 35%`,v:q*px*(1-R.tax/100),g:'Inversiones',auto:1,go:'r'})}catch(e){}}}
 if(S.y&&S.y[nm.y]){try{const b=bal(nm.m,nm.y).real;A.push({k:'banco',n:'Dinero en cuenta',d:'lo cobrado menos lo pagado · '+money(b),v:b/m,g:'Liquidez',auto:1,go:'g'})}catch(e){}}
 const car=curCar();if(car)A.push({k:'auto',n:car.n,d:car.src,v:car.v,g:'Bienes',auto:1,go:'auto'});
 ((S.nw&&S.nw.items)||[]).forEach((x,i)=>{const v=x.cur=='ARS'?x.v/m:x.v;(x.t=='l'?Lb:A).push({k:'m'+i,i,n:x.n,d:(x.cur=='ARS'?money(x.v)+' · ':'')+'cargado a mano',v,g:x.t=='l'?'Deudas':(x.g||'Bienes'),man:1})});
 try{const L=loan(),uva=LD?LD.uva:L.cap0/L.uva0;if(uva){const M=loanMath(L,uva);Lb.push({k:'hipo',n:L.name||'Crédito hipotecario UVA',d:nfu.format(Math.round(M.bal))+' UVA · '+money(M.balA),v:M.balA/m,g:'Deudas',auto:1,go:'uva'})}}catch(e){}
 const ta=A.reduce((a,x)=>a+x.v,0),tl=Lb.reduce((a,x)=>a+x.v,0);return{A,Lb,ta,tl,net:ta-tl,m}}
function nwRecord(N){if(!S||!N||!isFinite(N.net))return;S.nwh=S.nwh||{};const c=S.nwh[TODAY];if(c&&Math.abs(c[0]-N.net)<50)return;const gq={};(N.A||[]).forEach(x=>{const g=x.g||'Bienes';gq[g]=Math.round((gq[g]||0)+x.v)});S.nwh[TODAY]=[Math.round(N.net),Math.round(N.ta),Math.round(N.tl),gq];clearTimeout(nwRecord.t);nwRecord.t=setTimeout(save,2500)}
const NWG=[['Inversiones','var(--c1)'],['Liquidez','var(--c3)'],['Bienes','var(--c4)'],['Otros','var(--c7)']];
function vNW(){if(!LD)loanFetch(false);const N=nwCalc();nwRecord(N);const pts=Object.entries(S.nwh||{}).sort((a,b)=>a[0]<b[0]?-1:1);
 const prev=pts.filter(p=>p[0]<=addDays0(TODAY,-30))[0]||pts[0],dv=prev&&prev[0]!=TODAY?N.net-prev[1][0]:null;
 let h=`<div class="hero"><div class="k">Patrimonio neto · hoy</div><div class="big"><small>US$</small>${HV(nfu.format(Math.round(N.net)))}</div><div class="s">${HV(money(N.net*N.m))} al MEP${dv!=null?` · <span class="${dv>=0?'pos':'neg'}">${dv>=0?'+':'−'}${usd(Math.abs(dv)).replace('US$ ','US$ ')}</span> desde ${fd(prev[0])}`:''}</div>
  <div class="nwsplit"><div><small>Activos</small><b>${usd(N.ta)}</b></div><div><small>Deudas</small><b class="neg">${usd(N.tl)}</b></div><div><small>Deuda / activos</small><b>${N.ta?pc0(N.tl/N.ta*100):'—'}</b></div></div></div>`;
 const G={};N.A.forEach(x=>{const g=NWG.find(z=>z[0]==x.g)?x.g:'Otros';G[g]=(G[g]||0)+x.v});const parts=NWG.filter(([g])=>G[g]>0).map(([g,c])=>({v:G[g],col:c,lab:g}));
 if(N.ta>0)h+=`<div class="chart" style="margin-top:12px"><h3>De qué está hecho</h3><div class="cs">activos por tipo · USD</div><div class="donut"><svg viewBox="0 0 150 150" role="img" aria-label="Activos por tipo">${donut(parts,N.ta)}<text x="75" y="70" text-anchor="middle" class="ax" style="font-size:11px;letter-spacing:.08em">ACTIVOS</text><text x="75" y="86" text-anchor="middle" style="fill:var(--fg);font:700 13px var(--mono)">${usdS(N.ta)}</text></svg>
  <div class="dl">${parts.map(p=>`<div><i class="sw" style="background:${p.col}"></i>${p.lab}<b>${pc0(p.v/N.ta*100)}</b></div>`).join('')}</div></div></div>`;
 if(pts.length>1){const v=pts.map(p=>p[1][0]);h+=`<div class="chart" style="margin-top:12px"><h3>Evolución</h3><div class="cs">patrimonio neto · USD · se registra cada día que abrís la app</div>${lineChart({vals:v,col:'var(--c1)',H:160,fy:q=>usdS(q).replace('US$ ',''),xl:[[0,fds(pts[0][0])],[v.length-1,'hoy']],aria:'Evolución del patrimonio neto',tips:i=>({t:fd(pts[i][0]),r:[['var(--c1)','Neto',usd(pts[i][1][0])],['','Activos',usd(pts[i][1][1])],['','Deudas',usd(pts[i][1][2])]]})})}</div>`}
 else h+=`<p class="note">La evolución se arma sola: cada día que abrís la app se guarda el patrimonio de ese día.</p>`;
 const row=x=>`<button class="li nwr" ${x.go?`data-nwgo="${x.go}"`:x.man?`data-nwed="${x.i}"`:''}><div class="l1"><b>${esc(x.n)}${x.auto?' <em class="ctag">auto</em>':''}</b><small>${esc(x.d||'')}</small></div><b class="mono">${usd(x.v)}</b></button>`;
 h+=`<div class="sec"><div class="sh"><h2>Activos</h2><span class="m">${usd(N.ta)}</span></div><div class="list">${N.A.sort((a,b)=>b.v-a.v).map(row).join('')}</div></div>
 <div class="sec"><div class="sh"><h2>Deudas</h2><span class="m">${usd(N.tl)}</span></div><div class="list">${N.Lb.map(row).join('')||'<p class="note" style="padding:12px">Sin deudas cargadas.</p>'}</div></div>
${N.Lb.some(x=>x.k=='hipo')&&!N.A.some(x=>x.man&&x.g=='Bienes')?`<div class="creco nt" style="margin-top:12px"><div class="k">Falta un activo importante</div><b>¿Cuánto vale el depto del hipotecario?</b><p>Hoy contás la deuda del crédito pero no el inmueble. Cargá su valor estimado en dólares para que el patrimonio sea real.</p><div class="hrow2" style="margin-top:8px"><button class="btn" data-nwed="-1" style="background:var(--accb);color:#fff">Cargar el depto</button></div></div>`:''}
 <div class="hrow2"><button class="btn" data-nwed="-1">+ Agregar activo</button><button class="btn" data-nwed="-2">+ Agregar deuda</button></div>
 <p class="note">Lo marcado "auto" se calcula solo: cartera con precios en vivo, RSU sin vestear netas del 35%, dinero en cuenta del mes, auto según tu próximo cambio y saldo del hipotecario con la UVA de hoy. Agregá a mano lo que falta: el depto, otras propiedades, plazos fijos, préstamos. Valores en pesos se pasan a dólares al MEP.</p>`;
 return h}
const addDays0=(s,n)=>new Date(Date.parse(s+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
function nwEdit(i){const it=(S.nw&&S.nw.items)||[],x=i>=0?it[i]:{n:'',v:'',cur:'USD',t:i==-2?'l':'a',g:'Bienes'};
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('home')}<div><h2>${i>=0?'Editar':x.t=='l'?'Nueva deuda':'Nuevo activo'}</h2><div class="m">${x.t=='l'?'Préstamos, saldos de tarjeta en cuotas, otras deudas':'Propiedades, plazos fijos, dólares en efectivo, otros bienes'}</div></div></div>
 <label for="nwn">Nombre</label><input class="inp" id="nwn" value="${esc(x.n)}" placeholder="${x.t=='l'?'Préstamo personal':'Depto'}">
 <div class="grid g2" style="gap:10px"><div><label for="nwv">Valor</label><input class="inp" id="nwv" inputmode="decimal" value="${x.v||''}"></div><div><label for="nwc">Moneda</label><select class="inp" id="nwc"><option${x.cur!='ARS'?' selected':''}>USD</option><option${x.cur=='ARS'?' selected':''}>ARS</option></select></div></div>
 ${x.t!='l'?`<label for="nwg">Tipo</label><select class="inp" id="nwg">${['Bienes','Inversiones','Liquidez','Otros'].map(g=>`<option${x.g==g?' selected':''}>${g}</option>`).join('')}</select>`:''}
 ${i>=0?`<button class="dl2" data-nwdel="${i}">Eliminar</button>`:''}
 <div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-nwsave="${i}" data-nwt="${x.t}">Guardar</button></div></div></div>`}
function nwSave(i,t){const v=parse($('#nwv').value),n=$('#nwn').value.trim();if(!n||!(v>0)){toast('Completá nombre y valor.');return}S.nw=S.nw||{items:[]};const x={n,v,cur:$('#nwc').value,t,g:$('#nwg')?$('#nwg').value:'Deudas'};if(i>=0)S.nw.items[i]=x;else S.nw.items.push(x);closeSheet();save();render()}
let HOY30=false;
/* ---------- Inicio a tu gusto: qué bloques ver y en qué orden ---------- */
const HOYB=[['disp','En el banco hoy'],['rit','Lo que falta pagar este mes'],['tiles','Cartera y cobros del mes'],['nw','Patrimonio'],['rsu','RSU a precio de hoy'],['dol','Dólar oficial · MEP · canje'],['mkt','Mercado del día'],['uva','¿Conviene cancelar el crédito?'],['docs','Documentos atrasados'],['prox','La semana']];
/* Inicio más corto: RSU y dólar ya están en Cartera y Mercados. Se aplica una sola vez; se pueden volver a prender en Personalizar */
function hoySlim(){if(S.hoy1)return false;S.hoy1=1;S.hoy=S.hoy||{};S.hoy.off=[...new Set([...(S.hoy.off||[]),'rsu','dol','mkt','uva'])];return true}
function hoyOrd(){const c=(S&&S.hoy)||{},o=(c.ord||[]).filter(k=>HOYB.some(b=>b[0]==k));HOYB.forEach(b=>{if(!o.includes(b[0]))o.splice(HOYB.findIndex(z=>z[0]==b[0]),0,b[0])});return o.map(k=>({k,n:HOYB.find(b=>b[0]==k)[1],off:(c.off||[]).includes(k)}))}
function hoyAct(){return`<div class="hyact">${upBtn()}<button class="btn" data-srch="1"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>Buscar</button></div>`}
function hoyDocs(){try{const hoy=+TODAY.slice(8,10),L=docMonth(NOWK).filter(x=>!x.ok&&!x.skip&&hoy>=x.day);if(!L.length)return'';
 return`<button class="card hydoc" data-docgo="docs"><span class="dcs no">${L.length}</span><span style="flex:1;min-width:0"><b>${L.length==1?'Falta 1 documento':'Faltan '+L.length+' documentos'} de ${MESL[+NOWK.slice(5,7)-1].toLowerCase()}</b><small class="mutc">${L.sort((a,b)=>a.day-b.day).map(x=>esc(x.n)+(hoy<x.day?' ~'+x.day:'')).join(' · ')}</small></span><span class="mutc">›</span></button>`}catch(e){return''}}
function hoyCfg(){mfn=null;const L=hoyOrd();$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('edit')}<div><h2>Personalizar Inicio</h2><div class="m">Elegí qué ver y ordenalo con las flechas.</div></div></div>
 <div class="hycl">${L.map((x,i)=>`<div class="stat"><label style="display:flex;gap:10px;align-items:center;flex:1;min-width:0"><input type="checkbox" data-hoyon="${x.k}" ${x.off?'':'checked'}><span>${esc(x.n)}</span></label><span style="display:flex;gap:4px"><button class="btn sq" data-hoymv="${x.k}|-1" ${i?'':'disabled'} aria-label="Subir">↑</button><button class="btn sq" data-hoymv="${x.k}|1" ${i<L.length-1?'':'disabled'} aria-label="Bajar">↓</button></span></div>`).join('')}</div>
 <div class="btns"><button data-hoyrst="1">Restablecer</button><button class="pr" data-close="1">Listo</button></div></div></div>`}
function hoySet(fn){S.hoy=S.hoy||{};const o=hoyOrd();S.hoy.ord=o.map(x=>x.k);S.hoy.off=o.filter(x=>x.off).map(x=>x.k);fn(S.hoy);save();render();hoyCfg()}
/* Inicio · Este mes: lo que falta por categoría (ítems pagados como segmentos y monto pendiente) */
function hoyCats(y,m,sm){const R=S.y[y];if(!R)return'';const G={};R.forEach(x=>{if(x.end!=null&&m>=x.end)return;const a=x.a[m]||0;if(!a)return;const c=catOf(x),g=G[c.id]=G[c.id]||{c,n:0,ok:0,rest:0,isIn:c.t=='i'||c.t=='u'};g.n++;if(x.p[m])g.ok++;else g.rest+=a});
 const L=Object.values(G),P=L.filter(g=>g.ok<g.n).sort((a,b)=>a.isIn-b.isIn||b.rest-a.rest),D=L.filter(g=>g.ok==g.n&&!g.isIn);if(!P.length&&!D.length)return'';
 const MX=5,sh=P.slice(0,MX),more=P.length-sh.length,seg=g=>{if(g.n>10)return`<span class="hcsb"><i style="width:${g.ok/g.n*100}%"></i></span>`;let s='';for(let i=0;i<g.n;i++)s+=`<i class="${i<g.ok?'on':''}"></i>`;return`<span class="hcsg">${s}</span>`};
 return`<div class="hcat">${sh.map(g=>{const f=g.n-g.ok;return`<div class="hcr" style="--cc:${catColor(g.c)}"><span class="hcic" aria-hidden="true">${catIco(g.c)}</span><span class="hcn"><b>${esc(g.c.n)}</b><small>${seg(g)}<em>${g.isIn?(f==1?'falta cobrar 1':'faltan cobrar '+f):(f==1?'falta 1':'faltan '+f)} de ${g.n}</em></small></span><b class="hcv${g.isIn?' pos':''}">${HIDE?'•••':(g.isIn?'+':'')+sm(g.rest)}</b></div>`}).join('')}${more?`<div class="hcmore mutc">y ${more} ${more==1?'rubro':'rubros'} más ›</div>`:''}${D.length?`<div class="hcok"><b>✓</b><span>${D.length==1?'Al día: ':'Al día: '}${D.slice(0,4).map(g=>esc(g.c.n)).join(' · ')}${D.length>4?' …':''}</span></div>`:''}</div>`}
/* Inicio · la semana: 7 chips con puntos por tipo y neto del día; tocás un día y ves lo de ese día */
let HWD=null;
function hoyWeek(ev,sm){const D=[];for(let i=0;i<7;i++)D.push(addDays0(TODAY,i));if(!HWD||!D.includes(HWD))HWD=TODAY;const by=d=>ev.filter(e=>e.d==d),sg=e=>e.c=='up'?'+':e.c=='dn'?'−':'';
 const chips=D.map((d,i)=>{const E=by(d),dd=new Date(d+'T12:00:00'),net=E.reduce((a,e)=>a+(e.n||0),0),ty=[...new Set(E.map(e=>e.c))];
  return`<button class="hwc${d==HWD?' on':''}${i==0?' td':''}" data-hwd="${d}"><small>${i==0?'Hoy':dd.toLocaleDateString('es-AR',{weekday:'short'}).replace('.','')}</small><b>${+d.slice(8,10)}</b><span class="hwp">${['dn','up','nt'].filter(c=>ty.includes(c)).map(c=>`<i class="${c}"></i>`).join('')}</span><em class="${net<0?'neg':net>0?'pos':''}">${E.length&&net&&!HIDE?(net<0?'−':'+')+sm(Math.abs(net)).replace(/^\$ |^US\$ /,''):''}</em></button>`}).join('');
 const E=by(HWD),dd=new Date(HWD+'T12:00:00'),lab=dd.toLocaleDateString('es-AR',{weekday:'long',day:'numeric'});
 return`<div class="hysec"><b>La semana</b></div><div class="hwk"><div class="hwr">${chips}</div><div class="hwl">${E.length?E.map(e=>`<div><i class="hwdot ${e.c}"></i><span class="hn">${esc(e.t)}</span><b class="hv ${e.c=='up'?'pos':e.c=='dn'?'neg':''}">${e.v?(HIDE?'•••':sg(e)+e.v):''}</b></div>`).join(''):(()=>{const n=ev.find(e=>e.d>HWD);return`<p class="hwe mutc">${HWD==TODAY?'Hoy no hay nada':'Nada el '+lab}${n?' · lo próximo: <b>'+esc(n.t)+'</b> el '+new Date(n.d+'T12:00:00').toLocaleDateString('es-AR',{weekday:'short'}).replace('.','')+' '+(+n.d.slice(8,10)):''}</p>`})()}</div></div>`}
function vHoy(){iolPoll(false);if(!LD)loanFetch(false);const N=nwCalc();nwRecord(N);const nm=NOWM(),m=N.m,d0=new Date(TODAY+'T12:00:00');
 const dia=d0.toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'});let P=null;try{P=S.inv?port():null}catch(e){}
 const dP=P&&P.T?P.D/(P.T-P.D)*100:null,ccl=cclE(),cj=m&&ccl?(ccl/m-1)*100:null,sm=n=>CURM=='usd'?(n<0?'−':'')+'US$ '+short(Math.abs(n)/m):(n<0?'−':'')+'$ '+short(Math.abs(n));
 const wdN=d0.toLocaleDateString('es-AR',{weekday:'long'}),dmN=d0.toLocaleDateString('es-AR',{day:'numeric',month:'long'});
 let h=`<div class="hyhd"><div class="hyda"><small>${wdN.charAt(0).toUpperCase()+wdN.slice(1)}</small><b>${dmN}</b></div>${wxLine()}</div>`+inCard()+closeCard();
 // este mes: disponible + avance + proyección
 const t=S.y[nm.y]?tot(nm.m,nm.y):null,B=S.y[nm.y]?bal(nm.m,nm.y):{real:0,est:0},b=B.real,pend=[];if(S.y[nm.y])S.y[nm.y].forEach(x=>{if(x.end!=null&&nm.m>=x.end)return;const a=x.a[nm.m]||0;if(a&&!x.p[nm.m])pend.push({n:x.n,a,in:x.s=='in'})});
 const pi=pend.filter(x=>x.in),pe=pend.filter(x=>!x.in),sPi=pi.reduce((a,x)=>a+x.a,0),sPe=pe.reduce((a,x)=>a+x.a,0),prog=t?Math.round((t.id+t.ed)/((t.i+t.e)||1)*100):0;
 const BK={};const pdR=t&&t.e?t.ed/t.e:1;const nRw=S.y[nm.y]?S.y[nm.y].filter(x=>!(x.end!=null&&nm.m>=x.end)&&x.a[nm.m]):[],nCf=nRw.filter(x=>x.p[nm.m]).length;
 BK.disp=`<button class="hero hy1" data-grp="g"><div class="k">En el banco hoy</div><div class="hyb ${b<0?'neg':''}">${HIDE?'•••':(b<0?'−':'')+money(Math.abs(b))}</div><div class="hyx">${nRw.length?nCf+' de '+nRw.length+' confirmados en '+MESL[nm.m].toLowerCase():MESL[nm.m]}</div></button>`;
 // cobros del mes (renta + RSU) en US$
 let cob=0;try{if(S.inv){const k0=NOWK+'-01';cob=flows(k0).filter(f=>f.d.slice(0,7)==NOWK).reduce((a,f)=>a+f.x,0)+rsuFlows(k0).filter(f=>f.d.slice(0,7)==NOWK).reduce((a,f)=>a+f.x,0)}}catch(e){}
 const hyf=(cls,ic,at,t,b,u,em,x)=>`<button class="card hyf" ${at}><span class="hyfr">${svm(cls,ic,t,b,u,em)}<svg class="grc" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>${x||''}</button>`,wkn=[0,6].includes(d0.getDay()),dz=dP==null||Math.abs(dP)<.005;
 BK.tiles=(P&&P.T?hyf(dz?'z big':dP>0?'up':'dn',dz?'eq':dP>0?'up':'dn','data-sec="i" data-shr="cart"',dz?'Tu cartera, sin cambios':wkn?`Tu cartera ${dP>0?'subió':'bajó'} en la última rueda`:`Hoy tu cartera ${dP>0?'sube':'baja'}`,dz?usd(P.T):usd(Math.abs(P.D)),dz?'':String(Math.abs(dP).toFixed(2)).replace('.',',')+'%',dz?'':[`total ${usd(P.T)}`,dayCtx(P,dP)].filter(Boolean).join(' · ')):'')+(cob>=1?hyf('up','cal','data-sec="c"',`En ${MESL[nm.m].toLowerCase()} cobrás`,usd(cob),'','renta y RSU'):'');
 // RSU sin vestear valuadas al precio de hoy de la acción
 try{const R=S.inv&&S.inv.rsu;if(R&&R.g&&RTK()){const px=rsuPx(),q=R.g.filter(g=>g.vd>=TODAY).reduce((a,g)=>a+g.q,0),ch=rsuCh(),v=q*px,nt=1-R.tax/100,dv=ch!=null?v-v/(1+ch/100):null;
  if(q&&px)BK.rsu=`<button class="hyrsu" data-sec="r"><div class="hyrt"><small>RSU ${esc(RCO())} · neto hoy</small><span class="rsuq sm"><b>${nfu.format(q)}</b><small>sin vestear</small></span></div>
  <div class="hyrd"><b class="hyrv">${HIDE?'•••':usd(v*nt)}</b>${dv!=null&&!HIDE?`<span class="${dv>=0?'pos':'neg'}">${dv>=0?'+':'−'}${usd(Math.abs(dv*nt))} · ${ch>=0?'+':'−'}${String(Math.abs(ch).toFixed(2)).replace('.',',')}%</span>`:''}</div></button>`}}catch(e){}
 // próximos 30 días
 const lim=addDays0(TODAY,30),ev=[];
 try{if(S.inv){flows().filter(f=>f.d<=lim).forEach(f=>ev.push({d:f.d,t:({r:'Renta',k:'Amortización',p:'Cupón nota',q:'Vence nota'})[f.ty]+' · '+f.t,v:usd(f.x),c:'up',n:f.x*m}));rsuFlows().filter(f=>f.d<=lim).forEach(f=>ev.push({d:f.d,t:(f.ty=='v'?'Vesting':'Dividendo')+' RSU '+RTK(),v:usd(f.x),c:'up',n:f.x*m}))}}catch(e){}
 try{const L=loan(),d0l=new Date(L.first+'T12:00:00');for(let i=0;i<L.n;i++){const d=new Date(d0l);d.setMonth(d0l.getMonth()+i);const s=d.toISOString().slice(0,10);if(s<TODAY)continue;if(s<=lim){const M=loanMath(L,LD?LD.uva:L.cap0/L.uva0),q=loanRowQ(L,s.slice(0,7));ev.push({d:s,t:'Cuota hipotecario',v:money(q||M.cA),c:'dn',n:-(q||M.cA)})}break}}catch(e){}
 (S.rents||[]).forEach(C=>{const nx=mAdd(NOWK,1);if(C.start<nx&&(!C.end||nx<=C.end)&&mDiff(C.start,nx)%(C.every||3)==0&&nx+'-01'<=lim)ev.push({d:nx+'-01',t:'Ajusta alquiler · '+C.name,v:money(rentAt(C,nx)),c:'nt'})});
 try{if(S.tc&&S.tc.res)tcCfg().cards.forEach(C=>{const R=tcLast(C.id);if(!R||!R.vto||R.vto<TODAY||R.vto>lim)return;if(tcRow(C,R.vto.slice(0,7)).paid)return;const P=tcParts(R);ev.push({d:R.vto,t:'Vence tarjeta · '+C.n,v:money(P.pay)+(R.usd?' + US$ '+f2u(R.usd):''),c:'dn',n:-(P.pay+(R.usd||0)*m)})})}catch(e){}
 try{if(S.bills&&S.bills.list)S.bills.list.forEach(b=>{const P=billPay(b),c=billCfg(b.prov),pv=BILLP[b.prov];if(!pv||!P.d||P.d<TODAY||P.d>lim)return;const x=S.y[P.d.slice(0,4)]&&S.y[P.d.slice(0,4)].find(z=>z.n==c.row);if(x&&x.p[+P.d.slice(5,7)-1])return;ev.push({d:P.d,t:'Vence '+billNm(b.prov),v:money(P.a),c:'dn',n:-P.a})})}catch(e){}
 carOps().filter(o=>o.st!='done'&&o.date+'-01'>=TODAY.slice(0,8)+'01'&&o.date+'-01'<=lim).forEach(o=>ev.push({d:o.date+'-01',t:'Cambio de auto · '+o.n,v:'',c:'nt'}));
 ev.sort((a,b)=>a.d<b.d?-1:1);
 BK.prox=hoyWeek(ev,sm);BK.dol=`<div class="hydl" title="${pxStamp()}">${(()=>{const of=(DOL&&DOL.t&&DOL.t.oficial&&DOL.t.oficial.v)||(Q&&Q.ofi)||0;return`<button data-sec="d"><small>Oficial</small><b>${of?f2u(of):'—'}</b></button>`})()}<button data-sec="d"><small>MEP</small><b>${f2u(m)}</b></button><button data-sec="d"><small>Canje</small><b>${cj!=null?String(cj.toFixed(1)).replace('.',',')+'%':'—'}</b></button></div>`;
 // mercado
 if(P){const mv=P.items.filter(x=>x.ch!=null&&x.live&&x.v>100).map(x=>({t:x.u||x.t,c:x.ch,v:x.v,x})).sort((a,b)=>b.c-a.c),up=mv.slice(0,2),dn=mv.slice(-2).reverse().filter(x=>x.c<0);
  BK.mkt=`<div class="card" style="margin-top:12px"><div class="hoyt"><b>Mercado</b>${DOL&&DOL.t&&DOL.t.blue?`<span class="mutc" style="font:500 14px var(--mono)">Blue ${f2u(DOL.t.blue.v)}</span>`:''}</div>
  <div class="hoymv">${up.filter(x=>x.c>0).map(x=>`<div><b>${logoHTML(x.x)}${esc(x.t)}</b><span class="pos">+${String(x.c.toFixed(2)).replace('.',',')}%</span></div>`).join('')}${dn.map(x=>`<div><b>${logoHTML(x.x)}${esc(x.t)}</b><span class="neg">${String(x.c.toFixed(2)).replace('.',',')}%</span></div>`).join('')}</div></div>`}
 if(ALR&&ALR.items&&ALR.items.length)BK.alr=`<div class="card" style="margin-top:12px"><div class="hoyt"><b>Últimos avisos</b><button class="btn" data-inbox="1">Ver todos</button></div>${ALR.items.slice(0,3).map(a=>a.url&&a.url!='#'?`<button class="stat hoyal" data-goh="${esc(a.url)}"><span>${esc(a.t)}</span><span class="mutc">›</span></button>`:`<div class="stat"><span>${esc(a.t)}</span></div>`).join('')}</div>`;
 // patrimonio neto: total y cambio desde el cierre del mes anterior, con la curva de los últimos 12 meses
 try{if(isFinite(N.net)){const E=Object.entries(S.nwh||{}).sort((a,b)=>a[0]<b[0]?-1:1),pv=E.filter(([d])=>d<NOWK+'-01').pop(),dm=pv?N.net-pv[1][0]:null,dp=pv&&pv[1][0]?dm/Math.abs(pv[1][0])*100:null;
  const lim=mAdd(NOWK,-11),Mx={};E.forEach(([d,v])=>{if(d.slice(0,7)>=lim)Mx[d.slice(0,7)]=v[0]});Mx[NOWK]=N.net;const sp=Object.keys(Mx).sort().map(k=>Mx[k]);
  let spk='';if(sp.length>2){const mn=Math.min(...sp),mx=Math.max(...sp),W=96,H=34,X=i=>i*W/(sp.length-1),Y=v=>mx>mn?H-3-(v-mn)/(mx-mn)*(H-6):H/2,pts=sp.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ');
   spk=`<svg class="hysp" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(sp.length-1)}" cy="${Y(sp[sp.length-1])}" r="3" fill="currentColor"/></svg>`}
  BK.nw=`<button class="card hyc hynw" data-sec="p"><div style="min-width:0"><small>Tu patrimonio</small><b class="hycv">${HIDE?'•••':usd(N.net)}</b>${dm!=null?`<span class="${dm>=0?'pos':'neg'}">${HIDE?'':(dm>=0?'+':'−')+usd(Math.abs(dm))+' · '}${dp>=0?'+':'−'}${String(Math.abs(dp).toFixed(1)).replace('.',',')}% en ${MESL[nm.m].toLowerCase()}</span>`:''}</div><span class="${dm==null||dm>=0?'pos':'neg'}">${spk}</span></button>`}}catch(e){}
 // lo que falta pagar del mes, contra el promedio de los 3 meses anteriores (sin inversiones)
 try{if(t){const mn=MESL[nm.m].toLowerCase(),pr=[1,2,3].map(k=>{const q=mAdd(NOWK,-k),v=S.y[q.slice(0,4)]&&msumOf(+q.slice(0,4),+q.slice(5,7)-1);return v?v.g:0}).filter(Boolean),av=pr.reduce((a,b)=>a+b,0)/(pr.length||1),g=msumOf(nm.y,nm.m).g,df=pr.length&&av?(g/av-1)*100:0,vd=pe.length&&payState()=='dn',ex=[vd?'hay algo vencido':'',Math.abs(df)>=3?`gastás ${Math.round(Math.abs(df))}% ${df>0?'más':'menos'} que tu promedio`:'gastás como siempre',pi.length?`falta cobrar ${sm(sPi)}`:''].filter(Boolean).join(' · ');
  BK.rit=hyf(vd?'dn':pe.length?(df>10?'us':'z big'):'up',pe.length?'cal':'ok','data-hygo="eg"',pe.length?'Falta pagar en '+mn:`Pagaste todo en ${mn}`,money(pe.length?sPe:t.e),'',HIDE?'':ex,pe.length?`<span class="iopb"><i style="width:${t.e?t.ed/t.e*100:0}%;background:var(--acc)"></i></span>`:'')}}catch(e){}
 // ¿conviene cancelar el crédito UVA? mismo indicador que la pantalla del crédito, con el MEP
 try{const S5=LD&&LD.ser&&LD.ser.length>20?LD.ser:null;if(S5&&LD.uva){const L=loan(),M=loanMath(L,LD.uva),mepC=(DOL&&DOL.t&&DOL.t.bolsa&&DOL.t.bolsa.c)||(LD&&LD.mepC)||mepE(),feeOn=(L.fee||0)>0&&TODAY<addY(L.f0,L.feeY||0),payA=M.balA*(1+(feeOn?L.fee/100:0)),cur=payA/mepC;
  const so=S5.filter(x=>x[2]).map(x=>M.bal*x[1]/x[2]).sort((a,b)=>a-b),pc=so.filter(v=>v<=cur).length/so.length*100,lv=pc<=33?['up','Conviene']:pc>=67?['dn','No conviene']:['nt','Neutro'];
  BK.uva=`<button class="hyc hyuva" data-nwgo="uva"><span class="hydot ${lv[0]}"></span><div style="flex:1;min-width:0"><small>¿Cancelar el hipotecario?</small><b>${lv[1]}</b><span class="mutc">${HIDE?'':usd(cur)+' al MEP · '}más caro que el ${Math.round(pc)}% de los días</span></div><div class="hyg3"><i style="left:${Math.min(96,Math.max(4,pc))}%"></i></div></button>`}}catch(e){}
 BK.act=hoyAct();BK.docs=hoyDocs();try{BK.pat=patChart()}catch(e){}
 return h+hoyOrd().filter(x=>!x.off&&BK[x.k]).map(x=>BK[x.k]).join('')+expCard()}

/* ---------- camino al retiro ---------- */
/* v:2 = supuestos nuevos. Lo guardado antes de esa versión conserva edad, rendimiento, fechas y bienes, y toma lo demás del cálculo automático.
   null = automático: aporte, meta de gasto, RSU nuevas y sueldo salen de tus datos (retAuto) */
const RET_DEF={birth:'',age:50,base:6,spread:2,ap:null,goal:null,wr:3.5,infl:2.5,hire:'',sal:null,pct:50,gr:null,unv:'lose',prop:null,pg:0,lsub:true};
/* inmuebles cargados en Patrimonio que suman al retiro (por defecto: los departamentos), menos el saldo del hipotecario */
function retProp(C,endD){const m=mepE(),its=((S.nw&&S.nw.items)||[]).filter(x=>x.t!='l'),pick=C.prop||its.filter(x=>/depto|departamento/i.test(x.n)).map(x=>x.n);
 const sel=its.filter(x=>pick.includes(x.n)).map(x=>({n:x.n,v:x.cur=='ARS'?x.v/m:x.v})),v0=sel.reduce((a,x)=>a+x.v,0);
 let debt=()=>0,d0=0;if(C.lsub&&sel.length)try{const L=loan(),uva=LD?LD.uva:L.cap0/L.uva0,M=loanMath(L,uva),r=M.r,c=M.c,P=L.uva0,bal=k=>{const g=Math.pow(1+r,k);return Math.max(0,P*g-c*(g-1)/r)};
  d0=M.balA/m;const k0=M.k;debt=d=>{if(!M.bal)return 0;const k=Math.min(L.n,Math.max(k0,k0+retMD(TODAY,d)));return d0*bal(k)/M.bal}}catch(e){}
 return{sel,v0,d0,at:d=>v0*Math.pow(1+C.pg/100,retMD(TODAY,d)/12)-debt(d),debt}}
const retC=()=>{const s=S.ret||{};return Object.assign({},RET_DEF,s,s.v==2?{}:{ap:null,gr:null,unv:'lose',lsub:true})};
const retAdd=(s,mo)=>{const d=new Date(s+'T12:00:00');d.setMonth(d.getMonth()+mo);return d.toISOString().slice(0,10)};
const retMD=(a,b)=>{const x=new Date(a+'T12:00:00'),y=new Date(b+'T12:00:00');let mo=(y.getFullYear()-x.getFullYear())*12+y.getMonth()-x.getMonth();if(y.getDate()<x.getDate())mo--;return mo};
const retNum=v=>{v=String(v==null?'':v).trim().replace(/US\$|\$|%|\s/g,'');if(!v)return null;v=v.replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.');const n=+v;return isFinite(n)?n:null};
/* automáticos, con los últimos 12 meses pagados (el mes en curso entra cuando ya tiene su inversión paga):
   aporte = lo invertido menos rescates, vestings y dividendos de RSU (esos se proyectan aparte); meta = lo gastado sin créditos;
   sueldo = el bruto del recibo (o el mejor neto si no hay recibos); RSU nuevas = las del último año en que te dieron */
function retAuto(){const m=mepE(),nm=NOWM(),isR=x=>!!x.rsu||isVest(x)||x.n==RSU_ROWS.d.n;let ap=0,go=0,n=0,sal=0;
 const cur=((S.y&&S.y[nm.y])||[]).some(x=>x.s!='in'&&catOf(x).id=='aho'&&x.p&&x.p[nm.m]&&x.a[nm.m]);
 for(let k=0;k<12;k++){let y=nm.y,mo=nm.m-(cur?0:1)-k;while(mo<0){mo+=12;y--}const R=S.y&&S.y[y];if(!R)continue;n++;
  R.forEach(x=>{if(x.end!=null&&mo>=x.end)return;const v=x.a[mo]||0,c=catOf(x);if(x.s=='in'&&x.n==SAC_CFG.base)sal=Math.max(sal,v);if(!x.p||!x.p[mo])return;
   if(x.s=='in'){if(isR(x)||c.t=='u')ap-=v}else if(c.id=='aho')ap+=v;else if(c.t=='g'&&c.id!='cre')go+=v})}
 const gb=Math.max(0,...(S.pays||[]).filter(q=>q.base&&q.fp&&retMD(q.fp,TODAY)<12).map(q=>q.base));if(gb)sal=gb;
 const by={};((S.inv&&S.inv.rsu&&S.inv.rsu.g)||[]).forEach(g=>{const y=(/\d{4}/.exec(g.gd||'')||[])[0];if(!y||(/^\d{4}-/.test(g.gd)&&g.gd>TODAY))return;by[y]=(by[y]||0)+g.q});const ly=Object.keys(by).sort().pop();
 const rd=(v,s)=>Math.round(v/s)*s;
 return{ap:n?Math.max(0,rd(ap/n/m,50)):0,goal:n?rd(go/n/m,100):0,sal:sal/m,bruto:!!gb,gr:ly?by[ly]:0,n}}
function retInd(C,endD){if(!C.hire||C.hire>=endD)return null;const mo=retMD(C.hire,endD),yrs=Math.floor(mo/12)+(mo%12>3?1:0),sal=C.sal!=null?C.sal:retAuto().sal;return{yrs,mo,sal,amt:yrs*sal*C.pct/100}}
function retSim(r,C,endD,A,P0,ind,PR){const ex=d=>PR?PR.at(d):0;const R=S.inv&&S.inv.rsu,px0=R?rsuPx():0,nt=R?1-R.tax/100:1,dq=R?(R.div||0):0,dy=px0?dq*4/px0:0;
 const rm=Math.pow(1+r/100,1/12)-1,gx=Math.pow(Math.max(.01,(1+r/100)/(1+dy)),1/12)-1,nM=Math.max(1,retMD(TODAY.slice(0,8)+'01',endD.slice(0,8)+'01'));
 const G=R&&R.g?R.g.filter(g=>g.vd>=TODAY).map(g=>({q:g.q,vd:g.vd,gd:'0'})):[];
 if(R&&C.gr>0)for(let y=+TODAY.slice(0,4);y<+endD.slice(0,4)+1;y++){const gd=y+'-11-25';if(gd<TODAY||gd>=endD)continue;G.push({q:C.gr/2,vd:(y+3)+'-11-25',gd,nw:1},{q:C.gr/2,vd:(y+7)+'-11-25',gd,nw:1})}
 const unvAt=(d,px)=>G.filter(g=>g.gd<=d&&g.vd>d).reduce((a,g)=>a+g.q,0)*px*nt;
 let c0=P0,ap=0,rs=0;const pts=[{d:TODAY,v:P0+unvAt(TODAY,px0)+ex(TODAY)}];
 for(let i=1;i<=nM;i++){c0*=1+rm;ap=ap*(1+rm)+A;rs*=1+rm;const ms=retAdd(TODAY.slice(0,8)+'01',i).slice(0,7),px=px0*Math.pow(1+gx,i),last=i==nM;
  G.forEach(g=>{if(g.vd.slice(0,7)==ms&&g.vd<endD)rs+=g.q*px*nt});
  if(DIVM.includes(+ms.slice(5,7))){const pd=ms+'-10';if(pd<endD)rs+=G.filter(g=>g.gd<=pd&&g.vd>pd).reduce((a,g)=>a+g.q,0)*dq*nt}
  const d=last?endD:ms+'-15',u=last?(C.unv=='keep'?unvAt(endD,px):0):unvAt(d,px);
  pts.push({d,v:c0+ap+rs+u+ex(d)+(last&&ind?ind.amt:0),u})}
 const L=pts[pts.length-1];return{pts,tot:L.v,c0,ap,rs,unv:L.u,ind:ind?ind.amt:0,prop:ex(endD),apIn:A*nM,nM,gNew:G.filter(g=>g.nw).reduce((a,g)=>a+g.q,0),gLost:C.unv=='keep'?0:G.filter(g=>g.vd>=endD).reduce((a,g)=>a+g.q,0)}}
/* por edad de retiro: cuánto podrías gastar por mes sin tocar los bienes, contra lo que querés gastar */
function retChart(T3,C,hit){const W=370,H=190,L=50,Rr=10,T=14,B=24,ag=T3[1].map(r=>r.a),a0=ag[0],a1=ag[ag.length-1],mx=Math.max(C.goal*1.3,T3[1][T3[1].length-1].r*1.04),X=a=>L+(a-a0)*(W-L-Rr)/Math.max(1,a1-a0),Y=v=>T+(1-v/mx)*(H-T-B);
 const line=(R,st)=>{const P=R.filter(r=>r.r<=mx).map(r=>[X(r.a),Y(r.r)]);return P.length>1?`<path d="${mono(P)}" fill="none" ${st} stroke-linecap="round"/>`:''};
 let s='';ticks(0,mx).filter(q=>q>0&&q<=mx&&Math.abs(Y(q)-Y(C.goal))>14).forEach(q=>{s+=`<line class="gl" x1="${L}" x2="${W-Rr}" y1="${Y(q)}" y2="${Y(q)}"/><text class="ax" x="${L-7}" y="${Y(q)+4}" text-anchor="end">${usdS(q).replace('US$ ','')}</text>`});
 s+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(C.goal)}" y2="${Y(C.goal)}" style="stroke:var(--up)" stroke-width="1.6" stroke-dasharray="5 4"/><text x="${L+4}" y="${Y(C.goal)-7}" class="retg">Tu meta: ${usd(C.goal)}</text>`;
 const d='style="stroke:var(--mut)" stroke-width="1.5" stroke-dasharray="4 4" opacity=".7"';s+=line(T3[0],d)+line(T3[2],d)+line(T3[1],'style="stroke:var(--c1)" stroke-width="2.6"');
 ag.filter(a=>a%5==0).forEach(a=>{s+=`<text class="ax" x="${X(a)}" y="${H-6}" text-anchor="middle">${a}</text>`});
 [...new Set([C.age,hit])].forEach(a=>{const r=T3[1].find(z=>z.a==a);if(!r||r.r>mx)return;const e=X(a)>W-70;s+=`<circle cx="${X(a)}" cy="${Y(r.r)}" r="5" style="fill:var(--c1);stroke:var(--panel)" stroke-width="2"/><text class="retv" x="${X(a)+(e?-2:4)}" y="${Y(r.r)+21}" text-anchor="${e?'middle':'start'}">${usd(r.r).replace('US$ ','')}</text>`});
 const pf=n=>String(n).replace('.',','),sw=(W-L-Rr)/Math.max(1,ag.length-1);
 ag.forEach((a,i)=>{const tip={t:'Si te retirás a los '+a,r:[[ 'var(--mut)',pf(C.base+C.spread)+'% anual',usd(T3[2][i].r)+' por mes'],['var(--c1)',pf(C.base)+'% anual',usd(T3[1][i].r)+' por mes'],['var(--mut)',pf(C.base-C.spread)+'% anual',usd(T3[0][i].r)+' por mes']]};
  s+=`<g class="hp" data-tip="${tipA(tip)}"><rect x="${X(a)-sw/2}" y="${T}" width="${sw}" height="${H-T-B}" fill="transparent"/><line class="xh" x1="${X(a)}" x2="${X(a)}" y1="${T}" y2="${H-B}"/></g>`});
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gasto mensual posible según la edad de retiro, contra tu meta">${s}</svg>`}
const retPl=(n,a,b)=>n+' '+(n==1?a:b);
function vRet(){const C0=retC();
 if(!C0.birth)return `<div class="card" style="margin-top:4px"><h3 style="margin:0 0 6px">Camino al retiro</h3><p class="note" style="margin:0 0 12px">Calcula con cuánta plata llegás a la edad en que te querés retirar y a qué edad te alcanza para lo que querés gastar. Para empezar cargá tu fecha de nacimiento y la de ingreso a la empresa.</p><button class="btn pr" data-retcfg="1">Cargar mis datos</button></div>`;
 if(addY(C0.birth,C0.age)<=TODAY)return `<div class="card"><p class="note">La edad de retiro ya pasó. Revisá los datos.</p><button class="btn" data-retcfg="1">Editar supuestos</button></div>`;
 let P0=0;try{P0=S.inv?port().T:0}catch(e){}
 const au=retAuto(),pick=k=>C0[k]!=null?C0[k]:au[k],C=Object.assign({},C0,{ap:pick('ap'),goal:pick('goal'),gr:pick('gr'),sal:pick('sal')});
 /* todo en dólares de hoy: rendimiento real; aportes, sueldo y bienes mantienen su poder de compra */
 const real=r=>((1+r/100)/(1+C.infl/100)-1)*100,RT=[C.base-C.spread,C.base,C.base+C.spread];
 const at=(r,a)=>{const e=addY(C.birth,a),PR=retProp(C,e),x=retSim(real(r),C,e,C.ap,P0,retInd(C,e),PR);x.a=a;x.r=Math.max(0,x.tot-x.prop)*C.wr/1200;x.PR=PR;x.end=e;return x};
 const a0=Math.floor(retMD(C.birth,TODAY)/12)+1,sc=RT.map(r=>at(r,C.age)),b=sc[1],PR=b.PR,ind=retInd(C,b.end),mo=retMD(TODAY,b.end),pf=n=>String(n).replace('.',',');
 let hit=null;const mid=[];for(let a=a0;a<=80;a++){const x=at(C.base,a);mid.push({a,r:x.r});if(hit==null&&x.r>=C.goal)hit=a;if(hit!=null&&a>=Math.max(hit,C.age)+3)break}
 const T3=[RT[0],null,RT[2]].map(r=>r==null?mid:mid.map(q=>({a:q.a,r:at(r,q.a).r}))),y=Math.floor(mo/12),m2=mo%12;
 let h=`<button class="hero hoyhero" data-retcfg="1"><div class="k">A los ${C.age} llegás con <span class="mutc">supuestos ›</span></div><div class="big"><small>US$</small>${HV(nfu.format(Math.round(b.tot)))}</div><div class="s">en dólares de hoy · ${y+m2==1?'falta':'faltan'} ${[y?retPl(y,'año','años'):'',m2?retPl(m2,'mes','meses'):''].filter(Boolean).join(' y ')||'días'}</div><div class="s">entre ${usd(sc[0].tot).replace('US$ ','')} (al ${pf(RT[0])}%) y ${usd(sc[2].tot).replace('US$ ','')} (al ${pf(RT[2])}%)</div></button>`;
 if(C.goal>0)h+=`<div class="chart" style="margin-top:12px"><h3>¿A qué edad te alcanza?</h3><div class="retb">${hit!=null?'A los '+hit:'Después de los 80'}</div><div class="cs">Lo que podrías gastar por mes según la edad en que te retires${PR.sel.length?', sin vender los bienes':''}</div>${retChart(T3,C,hit)}<p class="retn">A los ${C.age} te daría <b>${usd(b.r)}</b> por mes, el ${Math.round(b.r/C.goal*100)}% de tu meta. Líneas punteadas: al ${pf(RT[0])}% y al ${pf(RT[2])}%.</p></div>`;
 const debt=C.lsub?PR.debt(b.end):0,apN=C.ap*b.nM;
 const parts=[['var(--c1)','Cartera de hoy',b.c0,usd(P0)+' hoy + '+usd(b.c0-P0)+' de rendimiento'],
  ['var(--c4)','RSU y dividendos',b.rs+b.unv,`netos del ${S.inv&&S.inv.rsu?S.inv.rsu.tax:35}%, reinvertidos`+(C.gr>0?` · suma ${nfu.format(C.gr)} RSU nuevas por año`:'')],
  ['var(--c2)','Retiro '+RCO(),b.ind,ind?`${pf(C.pct)}% · ${ind.yrs} años × tu sueldo${C0.sal!=null||au.bruto?' bruto':' neto'}`:'cargá tu fecha de ingreso en supuestos'],
  ['var(--c3)','Lo que vas aportando',b.ap,`${usd(apN)} aportados + ${usd(b.ap-apN)} de intereses`],
  ['var(--c5,var(--c2))','Bienes',b.prop,PR.sel.map(x=>esc(x.n)).join(' + ')+(debt>0?' − '+usd(debt)+' que queden del crédito':'')]].filter(p=>p[2]>0||p[1]=='Retiro '+RCO()).sort((p,q)=>q[2]-p[2]);
 h+=`<div class="card" style="margin-top:12px"><div class="hoyt"><b>De dónde sale</b><span class="mutc">al ${pf(C.base)}% anual</span></div>${parts.map(p=>`<div class="rtp"><div class="rtl"><span><i class="sw" style="background:${p[0]}"></i>${esc(p[1])}</span><b>${usd(p[2])}</b></div><div class="rtb"><i style="width:${Math.max(.5,p[2]/b.tot*100).toFixed(1)}%;background:${p[0]}"></i></div><small class="mutc">${p[3]}</small></div>`).join('')}</div>`;
 h+=`<div class="note">Todo está en dólares de hoy: al rendimiento anual le descuento ${pf(C.infl)}% de inflación del dólar. Cada aporte (${usd(C.ap)} por mes) gana interés compuesto desde el mes en que entra. El rendimiento de la cartera ya incluye sus dividendos y cupones; aparte se suman solo los dividendos de las RSU sin vestear. ${C.unv=='lose'?'Las RSU que no hayan vesteado al retirarte se pierden.':'Las RSU que no hayan vesteado al retirarte se mantienen.'} El gasto mensual posible es el ${pf(C.wr)}% anual del total sin contar los bienes. ${PR.d0?'El alquiler paga la cuota del crédito, así que no cuenta como ahorro; '+(C.lsub?'solo se resta lo que quede debiéndose a esa edad. ':'el saldo del crédito no se resta. '):''}El Retiro ${esc(RCO())} es ${pf(C.pct)}% de un sueldo por año de antigüedad, sin tope de convenio. No incluye jubilación estatal.</div>`;
 return h}
function retCfg(){const C=retC(),au=retAuto();mfn=null;const pv=v=>v==null?'':String(v).replace('.',','),F=(id,l,v,ph,md)=>`<div><label for="${id}">${l}</label><input class="inp" type="text" inputmode="${md||'decimal'}" id="${id}" value="${pv(v)}"${ph!=null?` placeholder="${ph}"`:''}></div>`,ax=n=>nfu.format(Math.round(n))+' automático';
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('sun')}<div><h2>Supuestos del retiro</h2><div class="m">Se guardan en tu cuenta. Lo que dejes vacío sale de tus datos.</div></div></div>
 <div class="grid g2" style="gap:10px"><div><label for="rt1">Fecha de nacimiento</label><input class="inp" type="date" id="rt1" value="${esc(C.birth)}"></div>${F('rt2','Edad de retiro',C.age,null,'numeric')}
 ${F('rt13','Gasto mensual retirado US$',C.goal,ax(au.goal))}${F('rt5','Aporte mensual US$',C.ap,ax(au.ap))}
 ${F('rt3','Rendimiento base % anual',C.base)}${F('rt4','Escenarios ± %',C.spread)}
 ${F('rt14','Inflación del dólar % anual',C.infl)}${F('rt15','Retiro anual del capital %',C.wr)}
 ${F('rt9','Nuevos RSU por año',C.gr,ax(au.gr),'numeric')}<div><label for="rt10">RSU sin vestear al retirarte</label><select class="inp" id="rt10"><option value="lose"${C.unv=='lose'?' selected':''}>Se pierden</option><option value="keep"${C.unv=='keep'?' selected':''}>Se mantienen</option></select></div>
 <div><label for="rt6">Ingreso a ${RCO()}</label><input class="inp" type="date" id="rt6" value="${esc(C.hire)}"></div>${F('rt8','% del Retiro '+esc(RCO()),C.pct)}
 ${F('rt7','Sueldo mensual bruto US$',C.sal,ax(au.sal))}</div>
 ${(()=>{const its=((S.nw&&S.nw.items)||[]).filter(x=>x.t!='l'),pick=C.prop||its.filter(x=>/depto|departamento/i.test(x.n)).map(x=>x.n);return its.length?`<label style="margin-top:14px">Bienes que suman al retiro</label>${its.map(x=>`<label class="nck"><input type="checkbox" class="rtpr" value="${esc(x.n)}" ${pick.includes(x.n)?'checked':''}><span><b>${esc(x.n)}</b><small>${x.cur=='ARS'?money(x.v):usd(x.v)}</small></span></label>`).join('')}
 <div class="grid g2" style="gap:10px">${F('rt11','Revalorización real % anual',C.pg)}<div><label class="nck" style="margin-top:24px"><input type="checkbox" id="rt12" ${C.lsub?'checked':''}><span><b>Restar lo que quede del crédito</b></span></label></div></div>`:''})()}
 <p class="note">Automáticos, con tus últimos 12 meses al MEP de hoy: el gasto es lo que pagaste sin créditos ni inversiones; el aporte es lo invertido menos rescates, vestings y dividendos de RSU; el sueldo sale de tus recibos.</p>
 <div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-retsave="1">Guardar</button></div></div></div>`}
function retSave(){const v=id=>$('#'+id).value,n=id=>retNum(v(id)),C=retC(),b=v('rt1');if(!/^\d{4}-\d{2}-\d{2}$/.test(b))return toast('Cargá tu fecha de nacimiento.');
 const age=n('rt2');if(!age||age<30||age>80)return toast('Revisá la edad de retiro.');const gr=n('rt9');
 S.ret={v:2,birth:b,age:Math.round(age),base:n('rt3')??RET_DEF.base,spread:Math.abs(n('rt4')??2),infl:Math.max(0,n('rt14')??2.5),wr:Math.max(.1,n('rt15')??3.5),goal:n('rt13'),ap:n('rt5'),hire:/^\d{4}-\d{2}-\d{2}$/.test(v('rt6'))?v('rt6'):'',sal:n('rt7'),pct:n('rt8')??50,gr:gr==null?null:Math.max(0,Math.round(gr)),unv:v('rt10'),prop:$('.rtpr')?[...document.querySelectorAll('.rtpr')].filter(i=>i.checked).map(i=>i.value):C.prop,pg:$('#rt11')?n('rt11')??0:C.pg,lsub:$('#rt12')?$('#rt12').checked:C.lsub};
 save();closeSheet();render();toast('Supuestos guardados')}
/* ---------- clima (Open-Meteo, gratis y sin clave). La ciudad se guarda en tu cuenta, no en el código ---------- */
let WX=null;try{WX=JSON.parse(localStorage.getItem('fin-wx')||'null')}catch(e){}
const WXC={0:['☀️','Despejado'],1:['🌤️','Mayormente despejado'],2:['⛅','Parcialmente nublado'],3:['☁️','Nublado'],45:['🌫️','Niebla'],48:['🌫️','Niebla'],51:['🌦️','Llovizna'],53:['🌦️','Llovizna'],55:['🌦️','Llovizna intensa'],56:['🌧️','Llovizna helada'],57:['🌧️','Llovizna helada'],61:['🌧️','Lluvia débil'],63:['🌧️','Lluvia'],65:['🌧️','Lluvia fuerte'],66:['🌧️','Lluvia helada'],67:['🌧️','Lluvia helada'],71:['🌨️','Nieve'],73:['🌨️','Nieve'],75:['🌨️','Nieve'],77:['🌨️','Nieve'],80:['🌦️','Chaparrones'],81:['🌧️','Chaparrones'],82:['⛈️','Chaparrones fuertes'],85:['🌨️','Nieve'],86:['🌨️','Nieve'],95:['⛈️','Tormenta'],96:['⛈️','Tormenta con granizo'],99:['⛈️','Tormenta con granizo']};
const wxI=(c,day)=>{const x=WXC[c]||['🌡️',''];return day===0&&(c==0||c==1)?['🌙',x[1]]:x};
let wxBusy=false;
async function wxFetch(force){const L=S&&S.wx;if(!L||wxBusy)return;if(!force&&WX&&WX.k==L.lat+','+L.lon&&Date.now()-WX.ts<15*60e3)return;wxBusy=true;
 try{const u=`https://api.open-meteo.com/v1/forecast?latitude=${L.lat}&longitude=${L.lon}&current=temperature_2m,apparent_temperature,weather_code,is_day,relative_humidity_2m,wind_speed_10m,precipitation&hourly=temperature_2m,precipitation_probability,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=America%2FArgentina%2FBuenos_Aires&forecast_days=5`;
  const j=await fetch(u).then(r=>r.json());if(j&&j.current){WX={k:L.lat+','+L.lon,ts:Date.now(),c:j.current,h:j.hourly,d:j.daily};try{localStorage.setItem('fin-wx',JSON.stringify(WX))}catch(e){}const el=$('#wxl');if(el)el.outerHTML=wxLine();if($('.sheet[data-wxs]'))wxSheet()}}catch(e){}wxBusy=false}
function wxLine(){const L=S&&S.wx;if(!L)return`<button class="wxl" id="wxl" data-wxcfg="1" aria-label="Agregar el clima">＋ clima</button>`;
 if(!WX||!WX.c){wxFetch();return`<span class="wxl" id="wxl">…</span>`}if(Date.now()-WX.ts>15*60e3)setTimeout(()=>wxFetch(),50);
 const c=WX.c,i=wxI(c.weather_code,c.is_day),d=WX.d;return`<button class="wxl" id="wxl" data-wx="1" aria-label="Clima en ${esc(L.n)}: ${Math.round(c.temperature_2m)} grados, ${i[1]}"><span class="wxi">${i[0]}</span><span class="wxtx"><b>${Math.round(c.temperature_2m)}°</b><small>${esc(i[1])}${d?' · '+Math.round(d.temperature_2m_max[0])+'°/'+Math.round(d.temperature_2m_min[0])+'°':''}</small></span></button>`}
function wxSheet(){const L=S.wx;if(!WX||!WX.c)return wxFetch(true);const c=WX.c,i=wxI(c.weather_code,c.is_day),H=WX.h,D=WX.d,now=Date.now();mfn=null;
 const hs=[];for(let k=0;k<H.time.length&&hs.length<12;k++){const t=Date.parse(H.time[k]+':00-03:00');if(t<now-36e5)continue;hs.push(k)}
 const DN=['dom','lun','mar','mié','jue','vie','sáb'];
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" data-wxs="1" role="dialog" aria-modal="true" aria-label="Clima"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:0">${esc(L.n)}</h2><button class="btn" data-wxcfg="1">Cambiar ciudad</button></div>
 <div class="wxnow"><span class="wxbig">${i[0]}</span><div><div class="wxt">${Math.round(c.temperature_2m)}°</div><div class="mutc">${i[1]} · sensación ${Math.round(c.apparent_temperature)}°</div></div></div>
 <div class="wxk"><div class="card kpi"><div class="k">Humedad</div><div class="v" style="font-size:22px">${Math.round(c.relative_humidity_2m)}%</div></div><div class="card kpi"><div class="k">Viento</div><div class="v" style="font-size:22px">${Math.round(c.wind_speed_10m)} km/h</div></div><div class="card kpi"><div class="k">Lluvia hoy</div><div class="v" style="font-size:22px">${D.precipitation_probability_max[0]??0}%</div></div></div>
 <h3 class="csh">Próximas horas</h3><div class="wxh">${hs.map(k=>{const t=H.time[k].slice(11,16),ic=wxI(H.weather_code[k],H.is_day[k]);return`<div><small>${t}</small><span>${ic[0]}</span><b>${Math.round(H.temperature_2m[k])}°</b><small class="wxp">${H.precipitation_probability[k]?H.precipitation_probability[k]+'%':''}</small></div>`}).join('')}</div>
 <h3 class="csh">Próximos días</h3>${D.time.map((t,k)=>{const d=new Date(t+'T12:00:00'),ic=wxI(D.weather_code[k]);return`<div class="wxd"><span>${k?DN[d.getDay()]+' '+d.getDate():'Hoy'}</span><span>${ic[0]} <small class="mutc">${ic[1]}</small></span><span class="wxp">${D.precipitation_probability_max[k]?D.precipitation_probability_max[k]+'%':''}</span><b>${Math.round(D.temperature_2m_max[k])}° <span class="mutc">${Math.round(D.temperature_2m_min[k])}°</span></b></div>`}).join('')}
 <p class="note">Sol: ${D.sunrise[0].slice(11,16)} a ${D.sunset[0].slice(11,16)} · Datos de Open-Meteo, actualizados ${new Date(WX.ts).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',hour12:false})}</p>
 <div class="btns"><button data-close="1">Cerrar</button></div></div></div>`}
function wxCfg(){mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('cloud')}<div><h2>Ciudad del clima</h2><div class="m">Se guarda en tu cuenta. Escribí la ciudad y elegila de la lista.</div></div></div>
 <input class="inp" id="wxq" placeholder="Ej.: Belén de Escobar" value="${esc(S.wx?S.wx.n:'')}" oninput="wxSearch()"><div id="wxr" style="margin-top:8px"></div>
 ${S.wx?'<button class="dl2" data-wxoff="1">Quitar el clima</button>':''}
 <div class="btns"><button data-close="1">Cancelar</button></div></div></div>`;setTimeout(()=>{const q=$('#wxq');q&&q.focus();wxSearch()},50)}
let wxST=null;function wxSearch(){clearTimeout(wxST);wxST=setTimeout(async()=>{const q=($('#wxq')||{}).value||'';const box=$('#wxr');if(!box)return;if(q.trim().length<3){box.innerHTML='';return}
 try{const j=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=es&countryCode=AR&name='+encodeURIComponent(q.trim())).then(r=>r.json());
  box.innerHTML=(j.results||[]).map(r=>`<button class="li" data-wxpick="${esc(JSON.stringify({n:r.name,lat:+r.latitude.toFixed(3),lon:+r.longitude.toFixed(3)}))}"><div class="l1"><b>${esc(r.name)}</b><small>${esc([r.admin2,r.admin1].filter(Boolean).join(', '))}</small></div></button>`).join('')||'<p class="note">No encontré esa ciudad.</p>'}catch(e){box.innerHTML='<p class="note">No pude buscar ahora.</p>'}},300)}

/* ---------- noticias: tu cartera (Google Noticias vía tu función de Supabase), mercado (rendimientos.co) y el resumen del día ---------- */
const NEWSQ={IBIT:'Bitcoin',SPY:'S&P 500 Wall Street',BRKB:'Berkshire Hathaway',GOOGL:'Alphabet Google',GOGL:'Alphabet Google',AMZN:'Amazon',MELI:'Mercado Libre',NU:'Nubank',BABA:'Alibaba',VST:'Vistra',MU:'Micron',NVDA:'Nvidia',UBER:'Uber',AAPL:'Apple',MSFT:'Microsoft',TSLA:'Tesla',META:'Meta Facebook'};
function newsQ(){let P=null;try{P=port()}catch(e){return[]}const Q=[],seen=new Set();
 if(S.inv&&S.inv.rsu&&RTK()){Q.push({t:RTK(),q:RCO()});seen.add(RCO())}
 for(const x of P.items.filter(x=>x.c!='lq'&&x.c!='es'&&x.v>0).sort((a,b)=>b.v-a.v)){let t=String(x.u||x.t).toUpperCase(),q=null;
  if(x.c=='rf'){const e=ONEMI.find(([p])=>t.startsWith(p));if(!e)continue;q=e[1];t=e[1]}
  else q=NEWSQ[t]?NEWSQ[t]:String(x.n||t).replace(/\b(Inc|Corp|Corporation|Holdings?|Ltd|Group|Co|Class [AB]|CEDEAR|ADR|S\.?A\.?)\b\.?/gi,'').replace(/\s+/g,' ').trim();
  if(!q||seen.has(q))continue;seen.add(q);Q.push({t,q:x.c=='rv'&&!/Bitcoin|S&P/.test(q)?q+' acciones':q});if(Q.length>=15)break}
 return Q}
let NEWS=null,MNEWS=null,BRIEF=null;try{NEWS=JSON.parse(localStorage.getItem('fin-news')||'null');MNEWS=JSON.parse(localStorage.getItem('fin-mnews')||'null')}catch(e){}
const agoS=d=>{const m=(Date.now()-Date.parse(d))/6e4;if(!isFinite(m))return'';return m<60?`hace ${Math.max(1,Math.round(m))} min`:m<1440?`hace ${Math.round(m/60)} h`:`hace ${Math.round(m/1440)} d`};
let newsBusy=false;
let BRIEFT=0;
async function newsFetch(force){if(newsBusy)return;const now=Date.now(),jobs=[];
 if(force||!MNEWS||Date.now()-MNEWS.ts>15*60e3)jobs.push(fetch('https://rendimientos.co/api/news').then(r=>r.json()).then(j=>{MNEWS={ts:Date.now(),items:(j.data||[]).map(n=>({title:n.title,source:n.source,link:n.link,date:n.date}))};try{localStorage.setItem('fin-mnews',JSON.stringify(MNEWS))}catch(e){}}).catch(()=>{MNEWS={ts:Date.now(),items:(MNEWS&&MNEWS.items)||[]}}));
 if(SESSION&&SB&&S&&S.inv&&(force||!NEWS||Date.now()-NEWS.ts>20*60e3))jobs.push(fnCallN('alertas',{op:'news',q:newsQ()}).then(r=>{if(r&&Array.isArray(r.items)){NEWS={ts:Date.now(),items:r.items};try{localStorage.setItem('fin-news',JSON.stringify(NEWS))}catch(e){}}else NEWS={ts:Date.now(),items:(NEWS&&NEWS.items)||[],err:'upd'}}).catch(e=>{NEWS={ts:Date.now(),items:(NEWS&&NEWS.items)||[],err:e.message}}));
 if(force||now-BRIEFT>10*60e3){BRIEFT=now;jobs.push(fetch('./data/brief.json?x='+Math.floor(now/6e5),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{BRIEF=j}).catch(()=>{}))}
 if(!jobs.length)return;newsBusy=true;await Promise.all(jobs);newsBusy=false;if((sec=='w'||sec=='h')&&!$('.sheet')){const y=scrollY;render();scrollTo(0,y)}}
const briefOk=()=>BRIEF&&BRIEF.date&&(Date.parse(TODAY)-Date.parse(BRIEF.date))/864e5<=3&&Array.isArray(BRIEF.bullets)&&BRIEF.bullets.length;
function briefCard(n){if(!briefOk())return'';const d=new Date(BRIEF.date+'T12:00:00'),lbl=BRIEF.date==TODAY?'hoy':d.toLocaleDateString('es-AR',{weekday:'long',day:'numeric'});
 return`<div class="card brief" style="margin-top:12px"><div class="hoyt"><b>Lo que tenés que saber ${esc(lbl)}</b><span class="mutc" style="font:500 14px var(--mono)">Wall Street</span></div>${BRIEF.title?`<p class="brt">${esc(BRIEF.title)}</p>`:''}<ul class="brl">${BRIEF.bullets.slice(0,n||9).map(b=>`<li><b>${esc(b.h||'')}</b>${b.h?' ':''}${esc(b.t||'')}</li>`).join('')}</ul>${n&&BRIEF.bullets.length>n?'':BRIEF.src&&BRIEF.src.length?`<p class="note" style="margin:6px 0 0">Fuentes: ${BRIEF.src.slice(0,5).map(x=>`<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.n)}</a>`).join(' · ')}</p>`:''}</div>`}
function newsRow(n,pl){const lg=n.t&&!pl?logoHTML({t:n.t,u:n.t,c:/^[A-Z.]{1,5}$/.test(n.t)?'rv':'rf'}):'';return`<a class="nwi" href="${esc(n.link)}" target="_blank" rel="noopener">${lg||(pl?'':'<span class="tlg" style="--lc:var(--mut)"><b>•</b></span>')}<span class="nwt"><b>${esc(n.title)}</b><small>${n.t&&!pl?`<span class="nwk">${esc(n.t)}</span> `:''}${esc(n.source||'')} · ${agoS(n.date)}</small></span></a>`}
function vNews(){newsFetch(false);const its=((NEWS&&NEWS.items)||[]).filter(n=>!/^Precio de acciones, noticias, cotizaci|^Stock Price, News, Quote/i.test(n.title||'')),M=(MNEWS&&MNEWS.items)||[],tks=[...new Set(its.map(n=>n.t))],nN=n=>n+(n==1?' noticia':' noticias'),last=L=>agoS(L.map(n=>n.date).filter(d=>isFinite(Date.parse(d))).sort((a,b)=>Date.parse(b)-Date.parse(a))[0]);
 const grp=(k,t,L)=>lstG('nw:'+k,esc(t),nN(L.length)+(last(L)?', la última '+last(L):''),'',()=>`<div class="nwl">${L.map(n=>newsRow(n,1)).join('')}</div>`);let h='';
 if(briefOk()){const d=new Date(BRIEF.date+'T12:00:00'),lbl=BRIEF.date==TODAY?'de hoy':'del '+d.toLocaleDateString('es-AR',{weekday:'long',day:'numeric'});
  h+=`<div class="hero hy1 mrhero"><div class="k">Wall Street, resumen ${esc(lbl)}</div><p class="nwbt">${esc(BRIEF.title||'')}</p></div><div class="sec"><div class="sh"><h2>Lo que tenés que saber</h2>${lstX()}</div><div class="card iol">${BRIEF.bullets.map((b,i)=>lstG('br:'+i,esc(String(b.h||'Más').replace(/\.$/,'')),'','',()=>`<div class="anb nwbp">${esc(b.t||'')}</div>`)).join('')}</div></div>`}
 h+=`<div class="sec"><div class="sh"><h2>Noticias</h2>${briefOk()?'':lstX()}</div>`;
 if(NEWS&&NEWS.err=='upd'&&!its.length)h+=`<div class="card"><p class="note" style="margin:0">Para ver las noticias de tus tenencias, actualizá la función <b>alertas</b> en Supabase: campanita → ⚙ Configurar → Copiar código de la función, y desplegala de nuevo.</p></div>`;
 else if(!its.length)h+=`<div class="card">${NEWS?'<p class="note" style="margin:0">No hay noticias de tus tenencias en los últimos 3 días.</p>':skel(4)}</div>`;
 const G=tks.map(t=>grp(t,t,its.filter(n=>n.t==t))).join('')+(M.length?grp('mkt','Mercado argentino',M):'');if(G)h+=`<div class="card iol"${its.length?'':' style="margin-top:12px"'}>${G}</div>`;
 return h+`</div><div class="ntd" data-nt="De dónde salen los datos"><div class="note">Tus tenencias: Google Noticias en español, últimos 3 días, de tus ${newsQ().length} posiciones más grandes${NEWS&&NEWS.ts?', actualizado '+agoS(new Date(NEWS.ts).toUTCString()):''}. Mercado argentino: titulares de rendimientos.co (Ámbito, La Nación, Infobae y otros).</div>${briefOk()&&BRIEF.src&&BRIEF.src.length?`<div class="note">Resumen de Wall Street: ${BRIEF.src.slice(0,5).map(x=>`<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.n)}</a>`).join(' · ')}.</div>`:''}</div><div class="hrow2" style="margin-top:12px"><button class="btn" data-newsr="1">Actualizar noticias</button></div>`}
function hoyNews(){newsFetch(false);const its=((NEWS&&NEWS.items)||[]).slice(0,3);let h=briefCard(3);
 if(its.length)h+=`<div class="card" style="margin-top:12px;padding-bottom:6px"><div class="hoyt"><b>Noticias de tu cartera</b><button class="btn" data-sec="w">Ver todas</button></div>${its.map(newsRow).join('')}</div>`;
 if(briefOk()&&!its.length)h+=`<div style="margin-top:8px"><button class="btn" data-sec="w">Ver noticias</button></div>`;
 return h}

/* ---------- personal doméstico: alta, baja, modificación; el mensual de quien está activa va a su concepto en Gastos ---------- */
const WPM=52/12;
const domS=()=>{if(!S.dom)S.dom={row:'Empleada Domestica',emps:[]};return S.dom};
const domRate=(E,k)=>{const R=(E.r||[]).filter(r=>r.f<=k).sort((a,b)=>a.f<b.f?-1:1);return R.length?R[R.length-1]:null};
const domAct=(E,k)=>E.from<=k&&(!E.to||k<=E.to);
const domMon=r=>r?r.hd*r.dw*WPM*r.ph+(r.vd||0)*r.dw*WPM:0;
function domAt(k){const D=domS();return D.emps.filter(E=>domAct(E,k)).reduce((a,E)=>a+domMon(domRate(E,k)),0)}
/* el primer valor de la hora siempre arranca en el alta (si se mueve el alta, se mueve con ella) */
function domNorm(e){if(!e||!e.from)return false;e.r=(e.r||[]).slice().sort((a,b)=>a.f<b.f?-1:1);let ch=false;const pre=e.r.filter(x=>x.f<e.from);
 if(pre.length){const keep=pre[pre.length-1],has=e.r.some(x=>x.f==e.from);e.r=e.r.filter(x=>x.f>=e.from);if(!has)e.r.unshift({...keep,f:e.from});ch=true}
 else if(e.r.length&&e.r[0].f>e.from){e.r[0].f=e.from;ch=true}return ch}
function domAuto(){const D=S.dom;if(!D||!D.emps||!D.emps.length||!D.row)return false;let ch=false;D.emps.forEach(e=>{if(domNorm(e))ch=true});const first=D.emps.map(E=>E.from).sort()[0];
 Object.keys(S.y).forEach(y=>{for(let m=0;m<12;m++){const k=ymK(+y,m);if(k<first)continue;const [x,nw]=rowIn(y,D.row,{s:'out',c:'sm'});if(!x)return;if(nw)ch=true;x.dom=1;if(x.p[m])continue;
  const v=Math.round(domAt(k));if((x.a[m]||0)!=v){x.a[m]=v;ch=true}}});return ch}
/* inflación mensual INDEC (argentinadatos) para saber cuándo hace falta un aumento */
let INFM=null;try{INFM=JSON.parse(localStorage.getItem('fin-infm')||'null')}catch(e){}
async function infmFetch(){if(INFM&&Date.now()-INFM.ts<12*36e5)return;try{const a=await fetch('https://api.argentinadatos.com/v1/finanzas/indices/inflacion').then(r=>r.json());const m={};a.forEach(x=>{m[x.fecha.slice(0,7)]=+x.valor});INFM={ts:Date.now(),m};try{localStorage.setItem('fin-infm',JSON.stringify(INFM))}catch(e){}try{if(S)loanAuto()}catch(e){}if(sec=='g'&&(tab=='dom'||tab=='mes'))render()}catch(e){}}
const infM=k=>INFM&&INFM.m[k]!=null?[INFM.m[k]/100,1]:[infl(),0];
function infAcc(from,to){let f=1,est=0;for(let k=mAdd(from,1);k<=to;k=mAdd(k,1)){const [v,real]=infM(k);f*=1+v;if(!real)est++}return{f,est}}
/* conceptos que ajustan todos los meses por IPC: cada mes, desde el primero, suma el IPC de 2 meses antes (el último publicado al momento del aumento); sin dato del INDEC usa la inflación estimada */
const IPCLAG=2;
function ipcCfg(){if(!S.ipc)S.ipc=[];return S.ipc}
function ipcAuto(){if(!S||!S.y)return false;let ch=false;const L=ipcCfg();if(!L.length)return false;
 const ys=Object.keys(S.y).map(Number).sort((a,b)=>a-b),last=ys[ys.length-1];
 L.forEach(c=>{const k0=mAdd(c.from,-1),y0=+k0.slice(0,4),R0=S.y[y0],b=R0&&R0.find(z=>z.n==c.n);let prev=b?b.a[+k0.slice(5,7)-1]||0:0;if(!prev)return;
  for(let k=c.from;+k.slice(0,4)<=last;k=mAdd(k,1)){const y=+k.slice(0,4),m=+k.slice(5,7)-1;if(!S.y[y])continue;const [x,nw]=rowIn(y,c.n);if(!x)break;if(nw)ch=true;
   if(!x.ipc){x.ipc=1;ch=true}
   if(x.p[m]||isMan(x,m)||(x.bl&&x.bl[k]&&S.bills&&S.bills.list.some(b=>b.id==x.bl[k])&&x.a[m])){prev=(isMan(x,m)?x.man[m]:x.a[m])||prev;continue}
   const v=Math.round(prev*(1+infM(mAdd(k,-IPCLAG))[0]));if((x.a[m]||0)!=v){x.a[m]=v;ch=true}prev=v}});
 return ch}
function ipcDesc(x,k){const c=(S.ipc||[]).find(z=>z.n==x.n);if(!c||k<c.from)return'';const r=mAdd(k,-IPCLAG),[v,real]=infM(r);return`Estimado · +${String((v*100).toFixed(1)).replace('.',',')}% IPC ${MES[+r.slice(5,7)-1].toLowerCase()}${real?' (INDEC)':' (estimado)'}`}
function domNeed(e){const r=domRate(e,NOWK);if(!r)return null;const A=infAcc(r.f,NOWK),acc=(A.f-1)*100,lvl=acc>=10?['dn','Requiere aumento']:acc>=5?['w','Conviene revisar']:['up','Al día'];
 return{r,acc,est:A.est,lvl,sug:Math.ceil(r.ph*A.f/100)*100,sugV:r.vd?Math.ceil(r.vd*A.f/100)*100:0,months:mDiff(r.f,NOWK)}}
function domChart(){const D=domS();if(!D.emps.length)return'';const first=D.emps.map(e=>e.from).sort()[0],start=mDiff(first,NOWK)>5?mAdd(NOWK,-5):first<NOWK?first:NOWK,end=mAdd(first>NOWK?first:NOWK,6),ks=[];for(let k=start;k<=end;k=mAdd(k,1))ks.push(k);
 const paid=k=>{const y=+k.slice(0,4),m=+k.slice(5,7)-1,x=S.y[y]&&S.y[y].find(z=>z.n==D.row);return x&&x.p[m]?x.a[m]||0:null};
 const pay=ks.map(k=>{const p=paid(k);return p!=null?p:Math.round(domAt(k))});
 // pago "empatado" con la inflación desde el último aumento vigente en cada mes
 const keep=ks.map(k=>{if(k<NOWK)return 0;let v=0;D.emps.filter(e=>domAct(e,k)).forEach(e=>{const r=domRate(e,k);if(r)v+=domMon(r)*infAcc(r.f,k).f});return Math.round(v)});
 const raises=new Set();D.emps.forEach(e=>(e.r||[]).forEach((r,i)=>{if(i||r.f!=e.from)raises.add(r.f)}));
 const W=Math.round(Math.max(300,Math.min(760,(($('#app')||{}).clientWidth||400)-56))),H=128,L=44,Rr=6,T=10,B=20,mx0=Math.max(1,...pay,...keep),tk=ticks(0,mx0),mx=tk[tk.length-1],Y=q=>T+(1-q/mx)*(H-T-B),bw=(W-L-Rr)/ks.length,bW=Math.min(16,bw*.55);
 let s='';tk.forEach(q=>{s+=`<line class="gl" x1="${L}" x2="${W-Rr}" y1="${Y(q)}" y2="${Y(q)}"/><text class="ax" x="${L-8}" y="${Y(q)+3}" text-anchor="end">${short(q)}</text>`});
 ks.forEach((k,i)=>{const cx=L+bw*i+bw/2,v=pay[i],past=k<NOWK,cur=k==NOWK;const tip={t:mFull(k)+(raises.has(k)?' · aumento':''),r:[['var(--c1)',paid(k)!=null?'Pagado':'Estimado',money(v)],['var(--c2)','Para empatar inflación',money(keep[i])]].concat(keep[i]>v&&v?[['','Atraso',pc0((keep[i]/v-1)*100)]]:[])};
  s+=`<g class="bc" data-tip="${tipA(tip)}"><rect class="band" x="${cx-bw/2+1}" y="${T}" width="${bw-2}" height="${H-T-B}" rx="6"/>${v?`<path d="${rtop(cx-bW/2,Y(v),bW,Y(0)-Y(v),4)}" style="fill:var(--c1)" opacity="${past?.55:cur?1:.8}"/>`:''}${raises.has(k)?`<text x="${cx}" y="${Y(v)-5}" text-anchor="middle" style="font:700 11px var(--mono);fill:var(--up)">▲</text>`:''}${i%Math.ceil(ks.length/(W/46))==0||k==NOWK?`<text class="ax" x="${cx}" y="${H-5}" text-anchor="middle"${k==NOWK?' style="font-weight:700"':''}>${mLab(k)}</text>`:''}</g>`});
 const pts=keep.map((v,i)=>v?[L+bw*i+bw/2,Y(v)]:null).filter(Boolean);if(pts.length>1)s+=`<path d="M${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L')}" fill="none" style="stroke:var(--c2)" stroke-width="2" stroke-dasharray="5 4" pointer-events="none"/>`;
 const nx=L+bw*ks.indexOf(NOWK);s+=`<line x1="${nx}" x2="${nx}" y1="${T}" y2="${H-B}" style="stroke:var(--fg)" opacity=".25" stroke-dasharray="2 3"/>`;
 const sv=`<svg class="dch" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%;height:auto" role="img" aria-label="Pagos mensuales al personal doméstico y valor para empatar la inflación">${s}</svg>`;
 const iN=Math.max(0,ks.indexOf(NOWK)),i6=Math.min(ks.length-1,iN+6),gap=pay[i6]?keep[i6]/pay[i6]-1:0;
 return`<div class="chart dchw" style="margin-top:12px"><h3>Pagos mensuales</h3><div class="dsum"><div><small>Este mes</small><b>${pay[iN]?money(pay[iN]):'—'}</b></div><div><small>${mLab(ks[i6])}</small><b>${money(pay[i6])}</b></div><div><small>Atraso en ${mLab(ks[i6])}</small><b class="${gap>=.1?'neg':gap>=.05?'':'pos'}">${gap>0?pc0(gap*100):'—'}</b></div></div>${sv}${legend([['var(--c1)','Pago'],['var(--c2)','Para empatar inflación']])}</div>`}
function domRaise(i,f0){const e=domS().emps[i],last=domRate(e,'9999-12'),f=f0||mAdd(NOWK,1),base=domRate(e,mAdd(f,-1))||last,N=domNeed(e);mfn=null;
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('up')}<div><h2>Aumento · ${esc(e.n)}</h2><div class="m">Rige desde el mes que elijas; los meses siguientes de “${esc(domS().row)}” se actualizan solos.</div></div></div>
 <div class="grid g2" style="gap:10px"><div><label for="ra1">Desde</label><input class="inp" type="month" id="ra1" value="${f}"></div><div><label for="ra2">Aumento %</label><input class="inp" inputmode="decimal" id="ra2" value="${N&&N.acc>0?String(Math.ceil(N.acc*10)/10).replace('.',','):''}"></div>
 <div><label for="ra3">Nuevo valor de la hora $</label><input class="inp" inputmode="decimal" id="ra3" value="${N&&N.acc>0?N.sug:base.ph}"></div><div><label for="ra5">Nuevo viático por día $</label><input class="inp" inputmode="decimal" id="ra5" value="${N&&N.acc>0&&base.vd?N.sugV:(base.vd||'')}" placeholder="0"></div><div><label for="ra4">Horas × días (opcional)</label><input class="inp" id="ra4" value="${base.hd} × ${base.dw}"></div><div style="display:flex;align-items:flex-end"><label class="tci" style="margin:0 0 10px"><input type="checkbox" id="ra6" checked><span>Mismo % al viático</span></label></div></div>
 <div id="raprev" class="stat pvl"></div><p class="note">Valor actual: ${money(base.ph)} la hora${base.vd?' + '+money(base.vd)+' de viático por día':''}${N?` · inflación desde el último aumento ${pc0(N.acc)}${N.est?' (con '+N.est+' mes'+(N.est>1?'es':'')+' estimado'+(N.est>1?'s':'')+')':''}`:''}.</p>
 <div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-domrsave="${i}">Guardar aumento</button></div></div></div>`;
 const hdw=()=>{const m=/([\d.,]+)\s*[×x*]\s*([\d.,]+)/.exec($('#ra4').value);return m?[retNum(m[1]),retNum(m[2])]:[base.hd,base.dw]};
 const pv=()=>{const ph=retNum($('#ra3').value),vd=retNum($('#ra5').value)||0,[hd,dw]=hdw(),nm=domMon({hd,dw,ph,vd});$('#raprev').innerHTML=ph?`<span>Nuevo mensual (antes ${money(domMon(base))})</span><b>${money(nm)} <span class="pos">+${pc0((nm/domMon(base)-1)*100)}</span></b>`:''};
 const vSync=()=>{if(!$('#ra6').checked||!base.vd)return;const ph=retNum($('#ra3').value);if(ph)$('#ra5').value=Math.round(base.vd*ph/base.ph/10)*10};
 $('#ra2').addEventListener('input',()=>{const pc=retNum($('#ra2').value);if(pc!=null)$('#ra3').value=Math.round(base.ph*(1+pc/100)/10)*10;vSync();pv()});$('#ra3').addEventListener('input',()=>{const ph=retNum($('#ra3').value);if(ph)$('#ra2').value=String(Math.round((ph/base.ph-1)*1000)/10).replace('.',',');vSync();pv()});$('#ra4').addEventListener('input',pv);$('#ra5').addEventListener('input',pv);$('#ra6').addEventListener('change',()=>{vSync();pv()});pv();
 domRaise.hdw=hdw}
const domRel=f=>relMan(domS().row,f>NOWK?f:NOWK,{all:1});
function domRSave(i){const e=domS().emps[i],f=$('#ra1').value,ph=retNum($('#ra3').value),vd=retNum($('#ra5').value)||0,[hd,dw]=domRaise.hdw();if(!/^\d{4}-\d{2}$/.test(f))return toast('Elegí desde qué mes.');if(f<e.from)return toast('Es anterior al alta.');if(!ph||!hd||!dw)return toast('Revisá el valor de la hora.');
 e.r=(e.r||[]).filter(x=>x.f!=f);e.r.push({f,hd,dw,ph,vd});e.r.sort((a,b)=>a.f<b.f?-1:1);domRel(f);domAuto();save();closeSheet();render();toast('Aumento cargado desde '+mFull(f))}

function vDom(){infmFetch();const D=domS(),E=D.emps;if(!E.length)return`<div class="card">${emptyS(EIC.doc,'Sin personal cargado','Dá de alta a quien trabaja en tu casa con horas, días y valor hora: la app calcula el sueldo de cada mes, las vacaciones y los aumentos sugeridos.','<button class="btn pr" data-domed="-1">+ Dar de alta</button>')}</div>`;const k=ymK(yr,mo),cur=domAt(k),act=E.filter(e=>domAct(e,k));
 mchDraw();
 const nxt=E.map(e=>e.from).filter(f=>f>k).sort()[0],x0=S.y[yr]&&S.y[yr].find(z=>z.n==D.row),pdk=x0&&x0.p[mo];
 let h=`<div class="hero" style="margin-top:4px"><div class="k" style="display:flex;justify-content:space-between;gap:10px;align-items:center"><span>Personal doméstico · ${esc(mFull(k))}</span>${cur?`<span class="pill ${pdk?'up':'wr'}">${pdk?'Pagado':'A pagar'}</span>`:''}</div><div class="big"><small>$</small>${HV(nfu.format(Math.round(cur)))}</div><div class="s">${act.length?act.map(e=>{const r=domRate(e,k);return`${esc(e.n)}: ${r?r.hd+' h × '+r.dw+' días · '+money(r.ph)+'/h'+(r.vd?' + viático '+money(r.vd)+'/día':''):'sin valor'}`}).join(' · '):nxt?'Sin personal este mes · empieza '+mFull(nxt):'Nadie activo este mes'}</div><div class="s mutc" style="margin-top:6px">Se carga solo en “${esc(D.row)}” (los meses pagados no se tocan)</div></div>`;
 h+=domChart();
 h+=`<div class="sec"><div class="sh"><h2>Personas</h2><span class="m">${E.length?act.length+' activa'+(act.length==1?'':'s')+' de '+E.length:'todavía no cargaste a nadie'}</span></div>`;
 if(!E.length)h+=`<div class="card"><p class="note" style="margin-top:0">Dala de alta con las horas por día, los días por semana y el valor de la hora. El mensual se calcula con ${String(WPM.toFixed(2)).replace('.',',')} semanas por mes y se carga solo en “${esc(D.row)}”. Solo cuenta quien esté activa cada mes.</p></div>`;
 E.map((e,i)=>[e,i]).sort((a,b)=>(domAct(b[0],NOWK)-domAct(a[0],NOWK))||(a[0].from<b[0].from?1:-1)).forEach(([e,i])=>{const r=domRate(e,k)||domRate(e,NOWK)||domRate(e,e.from)||(e.r||[])[0],on=domAct(e,NOWK),fut=e.from>NOWK;
  const st=on?['up','Activa']:fut?['nt','Empieza '+mLab(e.from)]:['dn','Baja '+(e.to?mLab(e.to):'')];
  h+=`<div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:16px">${esc(e.n)}</b><span class="pill ${st[0]}">${st[1]}</span></div>
  <div class="mutc" style="font:500 14px var(--mono);margin-top:4px">Alta ${mFull(e.from)}${e.to?' · baja '+mFull(e.to):''}</div>
  ${r?`<div class="stat" style="margin-top:10px"><span>Horario</span><b>${r.hd} h por día × ${r.dw} días por semana</b></div><div class="stat"><span>Valor de la hora</span><b>${money(r.ph)}</b></div>${r.vd?`<div class="stat"><span>Viático por día</span><b>${money(r.vd)}</b></div>`:''}<div class="stat"><span>Por mes${k!=NOWK?' en '+mLab(k):''} (≈ ${nfu.format(Math.round(r.hd*r.dw*WPM))} h)</span><b>${money(domMon(r))}</b></div>`:''}
  ${on?(()=>{const N=domNeed(e);return N?`<div class="dneed ${N.lvl[0]}"><div><b>${N.lvl[1]}</b><small>Último aumento ${mFull(N.r.f)} · inflación desde entonces ${pc0(N.acc)}${N.est?' ('+N.est+' estimado'+(N.est>1?'s':'')+')':''}</small></div>${N.acc>=5?`<button class="btn" data-domraise="${i}">Aumentar a ${money(N.sug)}/h</button>`:''}</div>`:''})():''}
  <details class="cdet"${(e.r||[]).length>1?' open':''}><summary><span>Aumentos (${(e.r||[]).length-1})</span><b></b></summary>${(e.r||[]).slice().sort((a,b)=>a.f<b.f?1:-1).map((x,j,A)=>{const prev=A[j+1];return`<div class="stat"><span>${j==A.length-1?'Alta':'Desde'} ${mFull(x.f)}${prev?` <span class="pos">+${pc0((domMon(x)/domMon(prev)-1)*100)}</span>`:''}</span><b>${money(x.ph)}/h${x.vd?' + '+money(x.vd)+'/día':''} · ${money(domMon(x))}${j<A.length-1?` <button class="lnk" data-domrdel="${i}|${x.f}">quitar</button>`:''}</b></div>`}).join('')}
  <div class="hrow2"><button class="btn" data-domraise="${i}">+ Cargar aumento</button></div></details>
  ${e.nota?`<p class="note" style="margin:8px 0 0">${esc(e.nota)}</p>`:''}
  <div class="hrow2"><button class="btn" data-domed="${i}">Modificar</button>${on||fut?`<button class="btn" data-dombaja="${i}">Dar de baja</button>`:`<button class="btn" data-domre="${i}">Reactivar</button>`}</div></div>`});
 h+=`<button class="add" data-domed="-1" style="margin-top:12px">+ Dar de alta</button>
 <div class="card" style="margin-top:12px"><label class="lab" for="domrow">Concepto de Gastos donde se carga</label><input class="inp" id="domrow" list="domrl" value="${esc(D.row)}"><datalist id="domrl">${[...new Set(Object.values(S.y).flat().filter(x=>x.s!='in').map(x=>x.n))].map(n=>`<option value="${esc(n)}">`).join('')}</datalist></div>
 <p class="note">Los meses ya pagados en Gastos no se tocan. No incluye aguinaldo, vacaciones ni aportes a ARCA.</p></div>`;
 return h}
function domEdit(i){const D=domS(),e=i>=0?D.emps[i]:{n:'',from:NOWK,to:'',r:[]},r=i>=0?(domRate(e,NOWK)||domRate(e,e.from)||e.r[0]||{}):{};mfn=null;
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('user')}<div><h2>${i>=0?'Modificar':'Dar de alta'}</h2><div class="m">${i>=0?'Si cambiás horas o valor, se aplica desde el mes que elijas; lo anterior queda igual.':'El mensual se carga solo en Gastos mientras esté activa.'}</div></div></div>
 <label for="dm0">Nombre</label><input class="inp" id="dm0" value="${esc(e.n)}" placeholder="Nombre y apellido" autocomplete="off">
 <div class="grid g2" style="gap:10px"><div><label for="dm1">Alta</label><input class="inp" type="month" id="dm1" value="${e.from}"></div><div><label for="dm2">Baja (opcional)</label><input class="inp" type="month" id="dm2" value="${e.to||''}"></div>
 <div><label for="dm3">Horas por día</label><input class="inp" inputmode="decimal" id="dm3" value="${r.hd!=null?String(r.hd).replace('.',','):''}"></div><div><label for="dm4">Días por semana</label><input class="inp" inputmode="decimal" id="dm4" value="${r.dw!=null?String(r.dw).replace('.',','):''}"></div>
 <div><label for="dm5">Valor de la hora $</label><input class="inp" inputmode="decimal" id="dm5" value="${r.ph||''}"></div><div><label for="dm8">Viático por día $</label><input class="inp" inputmode="decimal" id="dm8" value="${r.vd||''}" placeholder="0"></div>${i>=0?`<div><label for="dm6">Cambios vigentes desde</label><input class="inp" type="month" id="dm6" value="${NOWK>e.from?NOWK:e.from}"></div>`:''}</div>
 <div id="dmprev" class="stat pvl"></div>
 <label for="dm7">Notas (opcional)</label><input class="inp" id="dm7" value="${esc(e.nota||'')}" placeholder="Ej.: categoría, día de pago">
 ${i>=0?`<button class="dl2" data-domdel="${i}">Eliminar</button>`:''}
 <div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-domsave="${i}">Guardar</button></div></div></div>`;
 const pv=()=>{const hd=retNum($('#dm3').value),dw=retNum($('#dm4').value),ph=retNum($('#dm5').value),vd=retNum($('#dm8').value)||0;$('#dmprev').innerHTML=hd&&dw&&ph?`<span>Por mes (≈ ${nfu.format(Math.round(hd*dw*WPM))} h${vd?' + '+nfu.format(Math.round(dw*WPM))+' días de viático':''})</span><b>${money(domMon({hd,dw,ph,vd}))}</b>`:''};['dm3','dm4','dm5','dm8'].forEach(id=>$('#'+id).addEventListener('input',pv));pv()}
function domSave(i){const D=domS(),v=id=>$('#'+id).value,n=v('dm0').trim(),from=v('dm1'),to=v('dm2'),hd=retNum(v('dm3')),dw=retNum(v('dm4')),ph=retNum(v('dm5')),vd=retNum(v('dm8'))||0;
 if(!n)return toast('Falta el nombre.');if(!/^\d{4}-\d{2}$/.test(from))return toast('Falta el mes de alta.');if(to&&to<from)return toast('La baja es anterior al alta.');
 if(!hd||hd>24||!dw||dw>7||!ph)return toast('Revisá horas por día, días por semana y valor de la hora.');
 const R={hd,dw,ph,vd};if(i<0){D.emps.push({n,from,to:to||'',r:[{f:from,...R}],nota:v('dm7').trim()});domRel(from)}
 else{const e=D.emps[i];if(e.from!=from||(e.to||'')!=(to||''))domRel(NOWK);e.n=n;e.from=from;e.to=to||'';e.nota=v('dm7').trim();e.r=e.r||[];const f=(v('dm6')||NOWK)<from?from:(v('dm6')||NOWK),cur=domRate(e,f);
  if(!cur||cur.hd!=hd||cur.dw!=dw||cur.ph!=ph||(cur.vd||0)!=vd){e.r=e.r.filter(x=>x.f!=f);e.r.push({f,...R});domRel(f)}domNorm(e)}
 domAuto();save();closeSheet();render();toast('Guardado')}

/* ---------- tarjetas: resúmenes en PDF leídos en el dispositivo; el total va a Gastos y los meses siguientes se proyectan ---------- */
let PDFJS=null;
function pdfLib(){if(PDFJS)return PDFJS;PDFJS=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.integrity='sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e';s.crossOrigin='anonymous';s.onload=()=>{try{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';ok(window.pdfjsLib)}catch(e){ko(e)}};s.onerror=()=>{PDFJS=null;ko(new Error('No pude cargar el lector de PDF (¿sin conexión?)'))};document.head.appendChild(s)});return PDFJS}
/* out.pos: cada texto con su página y posición, para leer los gráficos */
async function pdfLines(buf){const lib=await pdfLib(),doc=await lib.getDocument({data:new Uint8Array(buf)}).promise,out=[];out.pos=[];
 for(let p=1;p<=doc.numPages;p++){const pg=await doc.getPage(p),tc=await pg.getTextContent(),rows=[];
  tc.items.forEach(it=>{if(!it.str||!it.str.trim())return;const x=it.transform[4],y=it.transform[5];out.pos.push({p,x:x+it.width/2,y,s:it.str.trim()});let r=rows.find(r=>Math.abs(r.y-y)<2.5);if(!r){r={y,it:[]};rows.push(r)}r.it.push({x,s:it.str,w:it.width})});
  rows.sort((a,b)=>b.y-a.y).forEach(r=>{r.it.sort((a,b)=>a.x-b.x);let s='',end=null;r.it.forEach(i=>{if(end!=null)s+=(i.x-end>12?'  ':(i.x-end>1?' ':''));s+=i.s;end=i.x+i.w});out.push(s.replace(/\s+$/,''))})}
 return out}
/* lectura de resúmenes de tarjeta: recibe las líneas de texto del PDF y devuelve totales, fechas, cuotas y consumos */
const TC_MES={ene:1,enero:1,feb:2,febrero:2,mar:3,marzo:3,abr:4,abril:4,may:5,mayo:5,jun:6,junio:6,jul:7,julio:7,ago:8,agosto:8,set:9,sep:9,setiem:9,septiem:9,setiembre:9,septiembre:9,oct:10,octubre:10,nov:11,noviem:11,noviembre:11,dic:12,diciem:12,diciembre:12};
const tcMes=s=>{s=String(s||'').toLowerCase().replace(/\.$/,'');return TC_MES[s]||TC_MES[s.slice(0,3)]||null};
function tcNum(s){if(s==null)return null;s=String(s).trim().replace(/U\$S|US\$|\$|\s/g,'');if(!s)return null;const neg=/-$/.test(s)||/^-/.test(s);s=s.replace(/-/g,'');
 if(/,\d{1,2}$/.test(s))s=s.replace(/\./g,'').replace(',','.');else if(/\.\d{3}$/.test(s)&&!/\.\d{1,2}$/.test(s))s=s.replace(/\./g,'');else s=s.replace(/,/g,'');
 const n=parseFloat(s);return isFinite(n)?(neg?-n:n):null}
const tcPad=n=>String(n).padStart(2,'0');
/* año para fechas sin año: el más cercano a la fecha de referencia */
function tcYear(m,d,ref){const r=new Date(ref+'T12:00:00');let best=null;for(const y of [r.getFullYear()-1,r.getFullYear(),r.getFullYear()+1]){const t=new Date(y,m-1,d,12),df=Math.abs(t-r);if(!best||df<best[1])best=[y,df]}return best[0]}
function tcDate(s,ref){s=String(s||'').trim();let m;
 if((m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s)))return m[0];
 if((m=/^(\d{1,2})[\s-]+([A-Za-zéÉ]+)\.?[\s-]+(\d{2,4})\b/.exec(s))){const mo=tcMes(m[2]);if(mo){let y=+m[3];if(y<100)y+=2000;return`${y}-${tcPad(mo)}-${tcPad(+m[1])}`}}
 if((m=/^(\d{1,2})\s+(?:de\s+)?([A-Za-zéÉ]+)\.?$/.exec(s))){const mo=tcMes(m[2]);if(mo){const d=+m[1];return`${tcYear(mo,d,ref)}-${tcPad(mo)}-${tcPad(d)}`}}
 if((m=/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/.exec(s))){let y=+m[3];if(y<100)y+=2000;return`${y}-${tcPad(+m[2])}-${tcPad(+m[1])}`}
 return null}
const tcMAdd=(k,n)=>{let y=+k.slice(0,4),m=+k.slice(5,7)-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return`${y}-${tcPad(m+1)}`};
const TC_FIJO=/\bSEG(URO)?S?\b|CIA SEG|LA MERCANT|STARLINK|NETFLIX|SPOTIFY|DISNEY|HBO|\bMAX\b|PARAMOUNT|PRIME VIDEO|AMAZON PRIME|YOUTUBE|APPLE\.COM|ICLOUD|GOOGLE ?(ONE|PLAY|\*)|OPENAI|CHATGPT|CLAUDE|ANTHROPIC|MICROSOFT|ADOBE|UNICEF|TELEPASE|PERSONAL|MOVISTAR|CLARO|TELECENTRO|FLOW\b|DIRECTV|CUOTA SOCIAL|GIMNASIO|SPORTCLUB|MEGATLON|OSDE|SWISS MEDICAL|GALENO|MEDIFE|ARCA|AFIP/i;

function tcDetect(T){if(/brubank/i.test(T))return'bru';if(/mercado ?pago|tarjeta de cr[eé]dito[\s\S]{0,200}consolidado|Este es tu resumen de/i.test(T)&&/Consolidado/.test(T))return'mp';
 if(/ESTADO DE CUENTA AL/i.test(T))return'master';if(/Ual[aá]/i.test(T))return'uala';if(/VISA|Visa/.test(T)&&/CIERRE\s+\d/.test(T))return'visa';return'gen'}

/* día y mes de un consumo ("21/nov", "21/11/26", "3 dic 2026"): si no trae año, el último antes del cierre */
function tcDay(t,cie){const m=/^(\d{1,2})[\/\s-]+([A-Za-zé]+|\d{1,2})\.?(?:[\/\s-]+(\d{2,4}))?$/.exec(String(t||'').trim());if(!m)return null;const mo=/^\d/.test(m[2])?+m[2]:tcMes(m[2]);if(!mo||mo>12)return null;
 let y=m[3]?(m[3].length==2?2000+ +m[3]:+m[3]):null;const md='-'+tcPad(mo)+'-'+tcPad(+m[1]);if(!y){if(!cie)return null;y=+cie.slice(0,4);if(y+md>cie)y--}return y+md}
function tcParse(L,ref){L=L.map(s=>s.replace(/\s+$/,'')).filter(s=>s.trim());const T=L.join('\n'),iss=tcDetect(T),R={iss,cierre:null,vto:null,ars:null,usd:0,perc:0,min:null,cuotas:{},items:[],tax:0};
 const find=re=>{for(const l of L){const m=re.exec(l);if(m)return m}return null};
 const nums=l=>(l.match(/-?\$?\s?-?[\d.]+,\d{2}-?|-?\$?\s?\d{4,}(?:\.\d{2})?/g)||[]).map(tcNum);
 // percepciones (no se pagan si cancelás los dólares con dólares); las devoluciones no cuentan
 L.forEach(l=>{if(/PERCEP|RG\s*(4815|5617|5272|5232)/i.test(l)&&!/DEV/i.test(l)){const n=nums(l).filter(x=>x!=null);const v=n[n.length-1];if(v>0&&!/\d+%\s*$/.test(l))R.perc+=v}if(/IMPUESTO DE SELLOS|Impuesto al sello|Impuesto de Sellos/i.test(l)&&!/^Total/i.test(l)){const n=nums(l).filter(x=>x!=null);if(n.length)R.tax=Math.max(R.tax,n[0])}});
 if(iss=='visa'){let m=find(/CIERRE\s+(\d{1,2}\s+\w+\.?\s+\d{2})\s+VENCIMIENTO\s+(\d{1,2}\s+\w+\.?\s+\d{2})/);if(m){R.cierre=tcDate(m[1],ref);R.vto=tcDate(m[2],ref)}
  const i=L.findIndex(l=>/^TNA\s+[\d,]+\s+TEM/.test(l));if(i>=0){const n=nums(L[i].replace(/^TNA\s+[\d,]+\s+TEM\s+[\d,]+\s+TNA\s+[\d,]+\s+TEM\s+[\d,]+/,''));if(n.length>=2){R.ars=n[n.length-2];R.usd=n[n.length-1]}for(let j=i+1;j<Math.min(L.length,i+4);j++){if(/^[\d.]+,\d{2}$/.test(L[j].trim())){R.min=tcNum(L[j]);break}}}
  const c=L.findIndex(l=>/^Cuotas a vencer/i.test(l.trim()));if(c>=0){const ms=(L[c+1].match(/([A-Za-zé]+)\/(\d{2})/g)||[]),vs=(L[c+2]||'').match(/\$\s?[\d.]+,\d{2}/g)||[];ms.forEach((x,j)=>{const [mn,yy]=x.split('/'),mo=tcMes(mn);if(mo&&vs[j]!=null)R.cuotas[`20${yy}-${tcPad(mo)}`]=tcNum(vs[j])})}
  let vym=null;L.forEach(l=>{const m=/^(?:\d{2}\s+[A-Za-zé]+\.?\s+)?(\d{2})\s+(\d{6})\s*[*K]?\s+(.+?)\s+(?:C\.(\d{2})\/(\d{2})\s+)?([\d.]+,\d{2})(-)?$/.exec(l);{/* año y mes vienen solo en el primer consumo de cada mes */const h=/^(\d{2})\s+([A-Za-zé]+)\.?\s+\d{2}\s+\d{6}/.exec(l),hm=h&&tcMes(h[2]);if(hm)vym='20'+h[1]+'-'+tcPad(hm)}if(!m)return;const v=tcNum(m[6])*(m[7]?-1:1),usd=/USD|U\$S/.test(m[3]);R.items.push({t:m[3].replace(/\s+/g,' ').trim(),ars:usd?0:v,usd:usd?v:0,c:m[4]?[+m[4],+m[5]]:null,d:vym?vym+'-'+m[1]:null})})}
 else if(iss=='master'){let m=find(/ESTADO DE CUENTA AL:\s+(\d{2}-\w{3}-\d{2})\s+SALDO ACTUAL\s+\$\s+([\d.,]+)\s+U\$S\s+([\d.,]+)/);if(m){R.cierre=tcDate(m[1],ref);R.ars=tcNum(m[2]);R.usd=tcNum(m[3])}
  m=find(/VENCIMIENTO ACTUAL\s+(\d{2}-\w{3}-\d{2})\s+PAGO MINIMO\s+\$\s+([\d.,]+)/);if(m){R.vto=tcDate(m[1],ref);R.min=tcNum(m[2])}
  const c=L.findIndex(l=>/^CUOTAS A VENCER:/i.test(l));if(c>=0){const ms=L[c].match(/([A-Za-zé]+)-(\d{2})/g)||[],vs=(L[c+1]||'').match(/\$\s+[\d.,]+/g)||[];ms.forEach((x,j)=>{const [mn,yy]=x.split('-'),mo=tcMes(mn);if(mo&&vs[j]!=null)R.cuotas[`20${yy}-${tcPad(mo)}`]=tcNum(vs[j])})}
  L.forEach(l=>{const m=/^(\d{2}-\w{3}-\d{2})\s+(.+?)\s+(?:(\d{2})\/(\d{2})\s+)?\d{5}\s+([\d.,]+)$/.exec(l);if(!m)return;const usd=/USD/.test(m[2]);R.items.push({t:m[2].replace(/\(.*\)/,'').replace(/\s+/g,' ').trim(),ars:usd?0:tcNum(m[5]),usd:usd?tcNum(m[5]):0,c:m[3]?[+m[3],+m[4]]:null,d:tcDate(m[1],ref)})})}
 else if(iss=='mp'){let m=find(/^Total a pagar\s+\$\s?([\d.,]+)\s+US\$\s?([\d.,]+)/);if(m){R.ars=tcNum(m[1]);R.usd=tcNum(m[2])}
  m=find(/Cierre actual\s+(\d{1,2} de \w+)\s+Vencimiento actual\s+(\d{1,2} de \w+)/i);if(m){R.cierre=tcDate(m[1],ref);R.vto=tcDate(m[2],ref)}
  m=find(/m[ií]nimo a pagar es \$\s?([\d.]+)/i);if(m)R.min=tcNum(m[1]);
  L.forEach(l=>{const m=/^(\d{1,2}\/[a-z]{3})\s+(.+?)\s+(?:(\d+) de (\d+)\s+)?\d{6}\s+(US\$|\$)\s?([\d.,]+)$/.exec(l);if(!m)return;const v=tcNum(m[6]),usd=m[5]=='US$';R.items.push({t:m[2].trim(),ars:usd?0:v,usd:usd?v:0,c:m[3]?[+m[3],+m[4]]:null,d:tcDay(m[1],R.cierre)})});
  if(R.vto){const k0=R.vto.slice(0,7);R.items.forEach(it=>{if(it.c&&it.ars){R.cuotas[k0]=(R.cuotas[k0]||0)+it.ars;for(let k=1;k<=it.c[1]-it.c[0];k++){const kk=tcMAdd(k0,k);R.cuotas[kk]=(R.cuotas[kk]||0)+it.ars}}})}}
 else if(iss=='bru'){const i=L.findIndex(l=>/^Cierre anterior\s+Vencimiento anterior/i.test(l));if(i>0){const ds=L[i-1].match(/\d{1,2}\s+[a-z]{3}/gi)||[];if(ds.length>=4){R.cierre=tcDate(ds[2],ref);R.vto=tcDate(ds[3],ref)}}
  const b=L.findIndex(l=>/^Balance total pesos/i.test(l));if(b>=0){const m=/\$\s?([\d.,]+)\s+U\$S\s?([\d.,]+)/.exec(L[b+1]||'');if(m){R.ars=tcNum(m[1]);R.usd=tcNum(m[2])}}
  let m=find(/Pago m[ií]nimo de\s+\$\s?([\d.,]+)/i);if(m)R.min=tcNum(m[1]);
  const c=L.findIndex(l=>/^Cuotas a vencer/i.test(l));if(c>=0)for(let j=c+1;j<L.length&&j<c+40;j++){const m=/^(\d{4}-\d{2})\s+\$\s?([\d.,]+)$/.exec(L[j].trim());if(m)R.cuotas[m[1]]=tcNum(m[2]);else if(/^Pagos$/i.test(L[j].trim()))break}
  L.forEach(l=>{const m=/^(\d{4}-\d{2}-\d{2})\s+\d{8,}\s+(.+?)\s+(U\$S|\$)\s?([\d.,]+)$/.exec(l);if(!m)return;const cm=/ - Cuota (\d+) de (\d+)$/i.exec(m[2]),usd=m[3]=='U$S',v=tcNum(m[4]);R.items.push({t:m[2].replace(/ - Cuota.*$/i,'').trim(),ars:usd?0:v,usd:usd?v:0,c:cm?[+cm[1],+cm[2]]:null,d:m[1]})})}
 else if(iss=='uala'){const at=(re,j0=1,n=3)=>{const i=L.findIndex(l=>re.test(l));if(i<0)return null;for(let j=i+j0;j<Math.min(L.length,i+j0+n);j++){const m=/\$\s?(-?[\d.]+,\d{2})\s+USD\s?(-?[\d.]+,\d{2})(?:\s+(\d{1,2}\s+[A-Za-zé]{3,}\.?\s+\d{4}))?/.exec(L[j]);if(m)return m}return null};
  let m=at(/Tu deuda en pesos/i);if(m){R.ars=tcNum(m[1]);R.usd=tcNum(m[2])}
  m=at(/Pago m[ií]nimo\s+Pago m[ií]nimo\s+Fecha de cierre/i);if(m){R.min=tcNum(m[1]);if(m[3])R.cierre=tcDate(m[3],ref)}
  m=at(/Resumen anterior\s+Resumen anterior\s+Fecha de vencimiento/i);if(m&&m[3])R.vto=tcDate(m[3],ref);
  const c0=L.findIndex(l=>/^Consumos$/i.test(l.trim()));if(c0>=0)for(let j=c0+1;j<L.length;j++){const l=L[j].trim();if(/^Total\b/i.test(l))break;
   const r=/^(\d{1,2}\s+[A-Za-zé]{3,}\.?\s+\d{4}|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\s+(.+?)\s+\$\s?(-?[\d.]+,\d{2})(?:\s+USD\s?(-?[\d.]+,\d{2}))?$/.exec(l);if(!r)continue;
   let t=r[2].replace(/\s+\d{4,}$/,'').trim();const cm=/(?:cuota|c\.?)\s*(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})/i.exec(t)||/\b(\d{1,2})\/(\d{1,2})$/.exec(t);if(cm)t=t.replace(cm[0],'').replace(/\s*[-–]\s*$/,'').trim();
   const a=tcNum(r[3])||0,u=r[4]?tcNum(r[4])||0:0;R.items.push({t,ars:a,usd:u,c:cm?[+cm[1],+cm[2]]:null,d:tcDay(r[1],R.cierre)})}
  if(R.vto){const k0=R.vto.slice(0,7);R.items.forEach(it=>{if(it.c&&it.ars){R.cuotas[k0]=(R.cuotas[k0]||0)+it.ars;for(let k=1;k<=it.c[1]-it.c[0];k++){const kk=tcMAdd(k0,k);R.cuotas[kk]=(R.cuotas[kk]||0)+it.ars}}})}}
 if(R.ars==null){// genérico: total a pagar / saldo actual
  for(const l of L){if(/total a pagar|saldo actual|saldo a pagar|total del resumen/i.test(l)){const n=nums(l).filter(x=>x!=null&&x>0);if(n.length){R.ars=n[0];if(n[1]!=null&&/US|U\$S|d[oó]lar/i.test(l))R.usd=n[1];break}}}
  for(const l of L){const m=/vencimiento[^\d]{0,20}(\d{1,2}[\/\s-]+\w+\.?(?:[\/\s-]+\d{2,4})?)/i.exec(l);if(m&&!R.vto){R.vto=tcDate(m[1].replace(/\//g,' ').trim(),ref)||tcDate(m[1],ref)}}}
 R.items.forEach(it=>{if(it.c&&/UNICEF/i.test(it.t))it.c=null});R.items.forEach(it=>{it.fijo=!it.c&&TC_FIJO.test(it.t);/* fecha dudosa: mejor sin fecha */if(!it.d||!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(it.d)||(R.vto&&it.d>R.vto)||(R.cierre&&!it.c&&tcMD(it.d.slice(0,7),R.cierre.slice(0,7))>3))delete it.d});
 R.ok=R.ars!=null&&!!R.vto;return R}
/* cuotas por mes de pago (ICBC y Brubank las listan por mes de cierre) y la parte fija/variable del resumen */
const tcMD=(a,b)=>(+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5,7)-+a.slice(5,7));
function tcNorm(R){const k0=R.vto.slice(0,7),V={};const now=R.items.filter(i=>i.c).reduce((a,i)=>a+(i.ars||0),0);
 if(R.iss=='mp'||R.iss=='uala'){Object.entries(R.cuotas).forEach(([k,v])=>{if(k>k0)V[k]=v})}
 else{const off=R.cierre?Math.max(0,tcMD(R.cierre.slice(0,7),k0)):1;Object.entries(R.cuotas).forEach(([k,v])=>{const kk=tcMAdd(k,off);if(kk>k0&&v)V[kk]=(V[kk]||0)+v})}
 R.cv=V;R.cnow=Math.round(now);return R}
const tcCfg=()=>{if(!S.tc)S.tc={cards:[],res:{}};const T=S.tc;if(!T.cards.length){const seen=new Set();Object.keys(S.y).sort().reverse().forEach(y=>S.y[y].forEach(x=>{if(/^tarjeta\s/i.test(x.n)&&!seen.has(x.n)){seen.add(x.n);T.cards.push({id:'c'+T.cards.length,n:x.n.replace(/^tarjeta\s+/i,''),row:x.n,usdUsd:true,mode:'full'})}}))}return T};
const tcLast=id=>{const L=(S.tc&&S.tc.res[id])||[];return L.length?L[L.length-1]:null};
function tcParts(R,mep){const fijA=R.items.filter(i=>i.fijo&&!i.c).reduce((a,i)=>a+(i.ars||0),0),fijU=R.items.filter(i=>i.fijo&&!i.c).reduce((a,i)=>a+(i.usd||0),0),pay=R.ars-(R.usdUsd===false?0:R.perc);
 const varA=Math.max(0,pay-(R.cnow||0)-fijA),varU=Math.max(0,(R.usd||0)-fijU);return{pay,fijA,fijU,varA,varU,m:mep||R.mep||mepE()}}
/* los dólares del resumen solo cuentan en pesos si la tarjeta está configurada para pagarlos en pesos */
const tcUsdIn=C=>C&&C.usdUsd===false;
function tcEst(C,R,k){const P=tcParts(R);const cu=(R.cv&&R.cv[k])||0,uk=tcUsdIn(C)?P.m:0;return Math.round((C.mode=='fix'?P.fijA+P.fijU*uk:P.varA+P.fijA+(P.varU+P.fijU)*uk)+cu)}
function tcAuto(){const T=S.tc;if(!T||!T.cards||!T.cards.length)return false;let ch=false;
 T.cards.forEach(C=>{Object.keys(S.y).forEach(y=>{const x=S.y[y].find(z=>z.n==C.row);if(x&&x.tc!==C.id){x.tc=C.id;ch=true}});const R=tcLast(C.id);if(!R||!R.vto)return;const k0=R.vto.slice(0,7);
  Object.keys(S.y).forEach(y=>{for(let m=0;m<12;m++){const k=ymK(+y,m);if(k<k0)continue;const [x,nw]=rowIn(y,C.row,{s:'out',c:'tc'});if(!x)return;if(nw)ch=true;if(x.tc!==C.id){x.tc=C.id;ch=true}if(x.p[m])continue;
   const v=k==k0?Math.round(R.ars-(tcUsdIn(C)?0:R.perc)+(tcUsdIn(C)?(R.usd||0)*(R.mep||mepE()):0)):tcEst(C,R,k);if((x.a[m]||0)!=v){x.a[m]=v;ch=true}}})});return ch}
function tcDesc(x,k){const C=S.tc&&S.tc.cards.find(c=>c.id==x.tc),R=C&&tcLast(C.id);if(!R)return'Sin resumen cargado · subilo en Tarjetas';const k0=R.vto.slice(0,7);if(k<k0)return'';
 if(k==k0)return`Resumen · vence ${fd(R.vto).slice(0,5)}${R.usd?(tcUsdIn(C)?` · incluye US$ ${f2u(R.usd)} × MEP`:` · US$ ${f2u(R.usd)} aparte, en dólares`):''}`;const cu=(R.cv&&R.cv[k])||0;return`Estimado · último resumen${cu?' + cuotas '+short(cu):' sin cuotas'}`}
let TCUP=null;
function tcUpload(id){TCUP=id;let f=$('#tcfile');if(!f){f=document.createElement('input');f.type='file';f.id='tcfile';f.accept='application/pdf,.pdf';f.hidden=true;document.body.appendChild(f);
 f.addEventListener('change',async()=>{const file=f.files&&f.files[0];f.value='';if(!file)return;toast('Leyendo el resumen…');try{const L=await pdfLines(await file.arrayBuffer());const R=tcParse(L,TODAY);R.file=file.name;if(R.vto)tcNorm(R);tcConfirm(TCUP,R)}catch(e){toast('No pude leer el PDF: '+e.message);tcConfirm(TCUP,{iss:'gen',items:[],cuotas:{},usd:0,perc:0,ars:null,vto:null})}})}
 f.click()}
const TCISS={visa:'VISA ICBC',master:'Mastercard ICBC',mp:'Mercado Pago',bru:'Brubank',uala:'Ualá',gen:'otro formato'};
function tcConfirm(id,R,inb){const C0=tcCfg().cards.find(c=>c.id==id);if(!C0)return;TCPEND={id,R,inb};const v=x=>x==null?'':String(Math.round(x*100)/100).replace('.',',');mfn=null;const has=R.items&&R.items.length;
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet dcsh" role="dialog" aria-modal="true" aria-label="Confirmar resumen de tarjeta"><div class="shhd"><span id="tcart">${ccArt(tcBrand(C0),'cc-lg')}</span><div><h2 id="tcnm">${esc(C0.n)}</h2><div class="m">${R.ok?`Resumen · ${R.items.length} consumos`:has?'Resumen incompleto':'Cargar resumen a mano'}</div></div></div>
 <div class="shbig" id="dcbig"><small>A pagar</small><b></b><span></span></div>
 ${inb?`<label for="tc0">¿De qué tarjeta es?</label><select class="inp" id="tc0">${tcCfg().cards.map(c=>`<option value="${c.id}"${c.id==id?' selected':''}>${esc(c.n)}</option>`).join('')}</select>`:''}
 <div id="tcprev"></div>
 <details class="cdet"${R.ok?'':' open'}><summary><span>${R.ok?'Corregir datos':has?'Completá lo que falta':'Datos del resumen'}</span><b></b></summary><div class="grid g2"><div><label for="tc3">Total en pesos</label><input class="inp" inputmode="decimal" id="tc3" value="${v(R.ars)}"></div><div><label for="tc4">Total en dólares</label><input class="inp" inputmode="decimal" id="tc4" value="${v(R.usd)}"></div>
 <div><label for="tc2">Vencimiento</label><input class="inp" type="date" id="tc2" value="${R.vto||''}"></div><div><label for="tc1">Cierre</label><input class="inp" type="date" id="tc1" value="${R.cierre||''}"></div>
 <div><label for="tc5">Percepción 30%</label><input class="inp" inputmode="decimal" id="tc5" value="${v(R.perc)}"></div><div><label for="tc6">Pago mínimo</label><input class="inp" inputmode="decimal" id="tc6" value="${v(R.min)}"></div></div></details>
 ${docFt(inb,'tcindel','tcsave','Cargar')}</div></div>`;
 const pv=()=>{const C=tcCfg().cards.find(c=>c.id==($('#tc0')?$('#tc0').value:id))||C0,r=tcRead(),bg=$('#dcbig');$('#tcnm').textContent=C.n;$('#tcart').innerHTML=ccArt(tcBrand(C),'cc-lg');
  if(!r){bg.querySelector('b').textContent='—';bg.querySelector('span').textContent='faltan el total en pesos o el vencimiento';$('#tcprev').innerHTML='';$('#dcok').textContent='Cargar';return}
  const uin=tcUsdIn(C),a=r.ars-(uin?0:r.perc)+(uin?(r.usd||0)*mepE():0),k0=r.vto.slice(0,7),now=rowNow(C.row,k0);
  bg.querySelector('b').textContent=money(a);bg.querySelector('span').textContent='vence el '+fd(r.vto)+(r.usd&&!uin?' · más US$ '+f2u(r.usd):'');
  $('#tcprev').innerHTML=pvBox([['Va a Gastos',esc(C.row)],['Mes',MESL[+k0.slice(5,7)-1]+' '+k0.slice(0,4)],r.usd&&(uin?['Dólares, pasados al MEP','US$ '+f2u(r.usd)]:['Aparte, en dólares','US$ '+f2u(r.usd)]),r.perc&&!uin&&['Percepción ya descontada','−'+money(r.perc)],r.min&&['Pago mínimo',money(r.min)],now&&now.p&&['Ese mes ya figura pagado: el monto de Gastos no cambia.']])
   +`<h3 class="sth">Próximos meses, estimado</h3>`+pvBox([1,2,3].map(i=>tcMAdd(k0,i)).map(k=>[MESL[+k.slice(5,7)-1],money(tcEst(C,r,k))]));
  $('#dcok').textContent='Cargar '+money(a)};
 ['tc1','tc2','tc3','tc4','tc5','tc6'].forEach(i=>$('#'+i).addEventListener('input',pv));if($('#tc0'))$('#tc0').addEventListener('change',pv);pv()}
let TCPEND=null;
function tcRead(){if(!TCPEND)return null;const R=JSON.parse(JSON.stringify(TCPEND.R)),g=i=>$('#'+i)&&$('#'+i).value;R.cierre=g('tc1')||null;R.vto=g('tc2')||null;R.ars=retNum(g('tc3'));R.usd=retNum(g('tc4'))||0;R.perc=retNum(g('tc5'))||0;R.min=retNum(g('tc6'));if(!R.vto||R.ars==null)return null;R.items=R.items||[];R.cuotas=R.cuotas||{};tcNorm(R);return R}
function tcSave(){const R=tcRead();if(!R)return toast('Faltan el vencimiento o el total.');const T=tcCfg(),id=$('#tc0')?$('#tc0').value:TCPEND.id,inb=TCPEND.inb;R.mep=Math.round(mepE()*100)/100;R.at=Date.now();
 const L=(T.res[id]=T.res[id]||[]).filter(x=>x.vto!=R.vto);L.push(R);L.sort((a,b)=>a.vto<b.vto?-1:1);T.res[id]=L;
 {const C=T.cards.find(c=>c.id==id);if(C&&L[L.length-1]===R)relMan(C.row,R.vto.slice(0,7),{run:1})}
 TCPEND=null;loanAuto();save();closeSheet();sec='g';tab=docBk('tc',inb);TCO=id;TCOK=1;if(tab=='mes'){yr=+R.vto.slice(0,4);mo=+R.vto.slice(5,7)-1}render();setTimeout(tcArch,2500);if(inb)tcInDel(inb).then(()=>{if(TCIN.length)toast('Guardado. '+(TCIN.length==1?'Queda 1 resumen':'Quedan '+TCIN.length+' resúmenes')+' por cargar');else toast('Resumen guardado: Gastos actualizado')});else toast('Resumen guardado: Gastos actualizado')}
/* ---------- resúmenes recibidos desde Compartir (Atajo del iPhone) ---------- */
/* historial de consumo impreso en la factura. Luz: kWh por día de los últimos meses, con cada valor arriba de su mes; gas: m³ por bimestre */
function histLuz(P){if(!P)return[];const lb=P.filter(z=>/^\d{2}\/(0[1-9]|1[0-2])$/.test(z.s)),rows=[];lb.forEach(z=>{const r=rows.find(r=>r[0].p==z.p&&Math.abs(r[0].y-z.y)<2.5);r?r.push(z):rows.push([z])});
 const R=rows.sort((a,b)=>b.length-a.length)[0];if(!R||R.length<3)return[];R.sort((a,b)=>a.x-b.x);const w=(R[1].x-R[0].x)/2,V=P.filter(z=>z.p==R[0].p&&/^\d{1,3},\d{2}$/.test(z.s)&&z.y>R[0].y&&z.y-R[0].y<140),out=[];
 for(const l of R){const k='20'+l.s.slice(0,2)+'-'+l.s.slice(3),pr=out[out.length-1];if(pr&&k<=pr[0])break;/* la última columna es del año anterior */const v=V.filter(z=>Math.abs(z.x-l.x)<w).sort((a,b)=>Math.abs(a.x-l.x)-Math.abs(b.x-l.x))[0];if(!v)return[];out.push([k,+v.s.replace(',','.')])}
 return out}
function histGas(T){const i=T.search(/Gr[aá]fico de consumo en m/i);if(i<0)return[];const re=/\b(\d{2})\/(0[1-6])\s+\S*@@\S*\s+([\d.]+,\d{2})/g,out=[];let m;while((m=re.exec(T.slice(i))))out.push(['20'+m[1]+'-'+m[2],+m[3].replace(/\./g,'').replace(',','.')]);return out}
/* ---------- Gestión · Facturas › Consumo: luz y gas según cada factura ---------- */
let FACV='fac';
const facSeg=()=>`<div class="seg mvw">${[['fac','Facturas'],['luz','Luz'],['gas','Gas']].map(([k,l])=>`<button class="${FACV==k?'on':''}" data-facv="${k}">${l}</button>`).join('')}</div>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-facv]');if(!b||!S)return;e.stopPropagation();FACV=b.dataset.facv;render();scrollTo(0,0)});
/* gas: el medidor se lee cada dos meses. El bimestre 05 va de la lectura de agosto a la de octubre: agosto y septiembre */
const gasMs=k=>{const b=+k.slice(5,7),m=(b*2-3+12)%12;return[m,(m+1)%12]};
/* cada período: k, v (consumo del mes), d (por día, solo luz), ap (aproximado: sale del gráfico de la factura, no de una factura cargada), a (total), id */
function conSer(u){let miss=null;const M=new Map(),L=billS().list.filter(b=>b.prov==(u=='luz'?'edenor':'naturgy')).slice().sort((a,b)=>(a.v1||'')<(b.v1||'')?-1:1),nm=x=>+x.replace(/\./g,'').replace(',','.');
 L.forEach(b=>(b.hist||[]).forEach(([k,v])=>M.set(k,u=='luz'?{k,v:v*30,d:v,ap:1}:{k,v:v/2,ap:1})));
 L.forEach(b=>{const pl=b.pl||'';if(u=='luz'){const m=/(\d{2})\/(\d{2}) al (\d{2})\/(\d{2}) · ([\d.]+) kWh/.exec(pl);if(!m||!b.v1)return;const y=+b.v1.slice(0,4)-(m[4]>b.v1.slice(5,7)?1:0),k=b.hist&&b.hist.length?b.hist[b.hist.length-1][0]:y+'-'+m[4],z=Date.UTC(y,m[4]-1,m[3])-Date.UTC(y-(m[2]>m[4]?1:0),m[2]-1,m[1]),n=Math.round(z/864e5),v=nm(m[5]);M.set(k,{k,v,d:v/n,n,a:billPay(b).a,b})}
  else{const m=/Bimestre (\d{2})\/(\d{4})/.exec(pl),q=/([\d.,]+) m³/.exec(pl);if(!m||!q)return;const k=m[2]+'-'+m[1],h=M.get(k);/* sin el gráfico no se puede confirmar el bimestre: falta volver a subirla */if(!h){miss=k;return}M.set(k,{k,v:h.v,a:billPay(b).a,b})}});
 const D=[...M.values()].sort((a,b)=>a.k<b.k?-1:1);D.miss=miss&&!M.has(miss)?miss:null;return D}
function vCon(){const luz=FACV=='luz',D0=conSer(FACV),D=D0.slice(luz?-12:-7),U=luz?'kWh':'m³',l=D[D.length-1],ms=(k,f)=>luz?(f?MESL:MES)[+k.slice(5,7)-1].toLowerCase():gasMs(k).map(i=>(f?MESL:MES)[i].toLowerCase()).join(f?' y ':'-');
 let h='';
 if(D0.miss)h+=`<button class="card tcinb" data-blup="1"><span><b>Falta el gas de ${ms(D0.miss,1)}</b><small>Volvé a subir esa factura para leer el consumo</small></span><span class="pill up">Subir</span></button>`;
 if(!l)return h+`<div class="card">${emptyS(EIC.doc,'Todavía no hay consumo de '+FACV,'Aparece cuando subís la factura.','<button class="btn pr" data-blup="1">Subir factura</button>')}</div>`;
 /* contra el mismo período del año anterior si está; si no, contra el anterior */
 const ya=D.find(x=>x.k==(+l.k.slice(0,4)-1)+l.k.slice(4)),pv=D[D.length-2],q=ya||pv,w=x=>luz?x.d:x.v,rt=q&&w(q)?w(l)/w(q):null,pc=rt!=null?Math.round(Math.abs(rt-1)*100):0,
  qn=q?(ya?`que en ${ms(q.k)} de ${q.k.slice(0,4)}`:`que en ${ms(q.k,1)}`):'',em=q?(luz?`${nfu.format(l.d)} kWh por día contra ${nfu.format(q.d)}`:`${nfu.format(l.v)} m³ por mes contra ${nfu.format(q.v)}`):'';
 h+=`<div class="hero hy1 mrhero"><div class="k">${luz?'Luz':'Gas'} de ${ms(l.k,1)}</div><div class="hyb">${nfu.format(l.v)} <small class="conu">${U}${luz?'':' por mes'}</small></div><div class="hyx">${luz?(l.n?`en ${l.n} días`:'aproximado'):`${nfu.format(l.v*2)} m³ en el bimestre`}${l.a?` · ${HIDE?'$ •••':'$ '+nfu.format(l.a/l.v)} por ${U}`:''}</div>${rt==null?'':pc<3?svm('z','eq','Usaste lo mismo '+qn,'','',em):svm(rt>1?'us':'up',rt>1?'up':'dn','Usaste',pc+'% '+(rt>1?'más':'menos'),qn,em)}</div>`;
 h+=`<div class="chart dchw" style="margin-top:12px"><h3>${U} por mes</h3>${paySvg(D,{kind:'bar',h:160,val:d=>d.v,fmt:v=>nfu.format(v),bc:d=>d.ap?'color-mix(in srgb,var(--c1) 40%,transparent)':'var(--c1)',xl:luz?d=>ms(d.k):(d,x,y)=>gasMs(d.k).map((i,n)=>`<tspan x="${x}" y="${y-12+n*12}">${MES[i].toLowerCase()}</tspan>`).join(''),b:luz?20:32,aria:U+' por mes',lab:d=>({t:nfu.format(d.v),c:'var(--fg)'}),tip:d=>({t:ms(d.k,1)+' '+d.k.slice(0,4),r:[['',luz?'Total':'Por mes',(d.ap&&luz?'≈ ':'')+nfu.format(d.v)+' '+U]].concat(luz?[['','Por día',nfu.format(d.d)+' kWh']]:[['','Bimestre',nfu.format(d.v*2)+' m³']])})})}${legend([['var(--c1)','Factura cargada'],['color-mix(in srgb,var(--c1) 40%,transparent)','Según el historial de la factura']])}</div>`;
 /* la diferencia en pesos entre las dos últimas facturas, partida en consumo y precio */
 if(pv&&pv.a&&l.a){const p0=pv.a/pv.v,p1=l.a/l.v,dc=(l.v-pv.v)*p0,dp=l.v*(p1-p0),dt=l.a-pv.a,sg=x=>(x<0?'−':'+')+money(Math.abs(x)).replace('−',''),cl=x=>x>0?'iow':'pos';
  h+=`<div class="card" style="margin-top:12px"><div class="hoyt"><b>Por qué ${dt>=0?'subió':'bajó'} la factura</b></div><div class="stat"><span>Por lo que usaste</span><b class="${cl(dc)}">${sg(dc)}</b></div><div class="stat"><span>Por el precio de cada ${U}</span><b class="${cl(dp)}">${sg(dp)}</b></div><div class="stat"><span><b>Diferencia con ${ms(pv.k,1)}</b></span><b>${sg(dt)}</b></div></div>`}
 if(!luz)h+='<p class="note">Naturgy lee el medidor cada dos meses y lo cobra en dos cuotas iguales, por eso cada barra es el promedio de dos meses.</p>';
 return h}
/* ---------- Facturas de servicios (PDF): monto y vencimiento → fila de Gastos ---------- */
const emptyS=(ic,t,sub,btn)=>`<div class="est"><div class="esi">${ic}</div><b>${t}</b>${sub?`<span>${sub}</span>`:''}${btn||''}</div>`;
const EIC={doc:'<svg viewBox="0 0 24 24"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg>',usd:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.8 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.5 0-2.6-.6-3.1-1.6M12 6.5V8M12 16.9v1.6"/></svg>',cal:'<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',card:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/></svg>'};
const skel=(n=3)=>`<div class="skw">${Array.from({length:n},(_,i)=>`<div class="sk" style="width:${[92,70,84,60,78][i%5]}%"></div>`).join('')}</div>`;
const BILLP={gabsa:{n:'Expensas',row:'Expensas',sec:'sm',c:'sm352',det:/Gesti[oó]n de Barrios|BARRIO CERRADO/i,lg:{bg:'#2e7d5b',t:'EXP'},l1:'1º vencimiento',l2:'2º vencimiento',pk:'Siempre pago en el 1º vencimiento'},
 edenor:{n:'Luz Edenor',row:'Edenor',sec:'sm',c:'sm352',det:/edenor/i,lg:{bg:'#00a651',t:'LUZ'},l1:'1º vencimiento',l2:'2º vencimiento',pk:'Siempre pago en el 1º vencimiento'},
 naturgy:{n:'Gas Naturgy',row:'Naturgy',sec:'sm',c:'sm352',det:/naturgy\.com\.ar|FonoGas/i,lg:{bg:'#e87722',t:'GAS'},l1:'Vencimiento',l2:'Vencimiento',pk:'Pago al vencimiento'},
 arba:{n:'Patente (ARBA)',row:'Patente Auto',sec:'gv',c:'auto',det:/app\.arba\.gov\.ar[\s\S]*Datos del dominio|Datos del dominio[\s\S]*arba\.gov/i,lg:{bg:'#0b5ca8',t:'PAT'},l1:'Vencimiento',l2:'Vencimiento',pk:'Pago al vencimiento'},
 col:{n:'Cuota del colegio',row:'Colegio',sec:'gv',c:'chicos',det:/CARGOS ARANCELARIOS|ARANCEL EDUCATIVO/i,lg:{bg:'#1d3f7a',t:'COL'},l1:'Pronto pago',l2:'1er vencimiento',pk:'Siempre pago con pronto pago'}};
const billS=()=>{if(!S.bills)S.bills={list:[],cfg:{}};const B=S.bills;B.list=B.list||[];B.cfg=B.cfg||{};
 /* proveedores renombrados: la config guarda a qué formato corresponde (kind) */
 Object.keys(B.cfg).forEach(k=>{const c=B.cfg[k];if(BILLP[k]||!c||!c.kind||!BILLP[c.kind])return;B.list.forEach(b=>{if(b.prov==k)b.prov=c.kind});const n={...c};delete n.kind;B.cfg[c.kind]={...(B.cfg[c.kind]||{}),...n};delete B.cfg[k]});return B};
const billNm=pv=>((S.bills&&S.bills.cfg&&S.bills.cfg[pv])||{}).n||(BILLP[pv]||{}).n||'Factura';
const billCfg=pv=>Object.assign({pick:1,row:BILLP[pv].row},(S.bills&&S.bills.cfg&&S.bills.cfg[pv])||{});
function billDetect(L){const T=L.join('\n');return Object.keys(BILLP).find(k=>BILLP[k].det.test(T))||null}
function billParse(L,pv){const T=L.join('\n'),num=x=>x?+x.replace(/\./g,'').replace(',','.'):null,dt=x=>{const m=/(\d{2})\/(\d{2})\/(\d{4})/.exec(x||'');return m?`${m[3]}-${m[2]}-${m[1]}`:null};
 const B={prov:pv,parts:[]};
 if(pv=='edenor'){const dt2=x=>{const m=/(\d{2})\/(\d{2})\/(\d{4})/.exec(x||'');return m?`${m[3]}-${m[2]}-${m[1]}`:null};
  const v1=/Total AL VENCIMIENTO\s+(\d{2}\/\d{2}\/\d{4})\s+\$\s*([\d.]+,\d{2})/i.exec(T),v2=/Total AL 2do\.?\s*VENCIMIENTO\s+(\d{2}\/\d{2}\/\d{4})\s+\$\s*([\d.]+,\d{2})/i.exec(T);
  if(v1){B.v1=dt2(v1[1]);B.a1=num(v1[2])}if(v2){B.v2=dt2(v2[1]);B.a2=num(v2[2])}
  if(!B.a1){const t=/TOTAL A PAGAR\s+\$\s*([\d.]+,\d{2})/i.exec(T),h=/Hasta el (\d{2}\/\d{2}\/\d{4})/.exec(T);if(t)B.a1=num(t[1]);if(h)B.v1=dt2(h[1])}
  const nr=/Liquidaci[oó]n de Servicio P[uú]blico N[°º]\s*([\d-]+)/i.exec(T);B.per=nr?'E'+nr[1]:(B.v1?'V'+B.v1:null);
  const pc=/Per[ií]odo de consumo:\s*(\d{2})\/(\d{2})\/\d{4}\s+AL\s+(\d{2})\/(\d{2})\/\d{4}/i.exec(T),kw=/Total Consumo\s+([\d.]+)\s*kWh/i.exec(T);
  B.pl=(pc?`Consumo ${pc[1]}/${pc[2]} al ${pc[3]}/${pc[4]}`:'')+(kw?(pc?' · ':'')+kw[1]+' kWh':'');
  [['Energía',/^Conceptos El[eé]ctricos\s+\$\s*(-?[\d.]+,\d{2})/m],['Impuestos y contribuciones',/^Impuestos y Contribuciones(?:\s*\(\d\))?\s+\$\s*(-?[\d.]+,\d{2})/m],['Ajustes',/^Ajustes y otros conceptos\s+\$\s*(-?[\d.]+,\d{2})/m]].forEach(([n,re])=>{const m=re.exec(T);if(m&&num(m[1]))B.parts.push([n,num(m[1])])});
  const hs=histLuz(L.pos);if(hs.length)B.hist=hs;
  const sa=/^Saldo anterior\s+\$\s*(-?[\d.]+,\d{2})/m.exec(T);B.deuda=sa?num(sa[1]):0;return B}
 if(pv=='naturgy'){const v=/Vencimiento\s+(\d{2})\/(\d{2})\/(\d{2})\b/.exec(T),t=/TOTAL A PAGAR\s+\$\s*([\d.]+,\d{2})/i.exec(T),nr=/\b(\d{9})\s+\d{2}\/\d{2}\/\d{2}\s+(\d{2})\/(\d{2})-\d+\s+Mensual\s+\S+\s+(\d)\/(\d)/.exec(T);
  if(v){B.v1=`20${v[3]}-${v[2]}-${v[1]}`}if(t)B.a1=num(t[1]);if(nr){B.per='N'+nr[1];B.pl=`Bimestre ${nr[3]}/20${nr[2]} · cuota ${nr[4]}/${nr[5]}`}else if(B.v1)B.per='V'+B.v1;
  const hs=histGas(T);if(hs.length)B.hist=hs;const m3=/Consumo a facturar\s*\*?\s+([\d.]+,\d{2})/i.exec(T)||/\(\s*([\d.]+,\d{2})\s*m3/.exec(T);if(m3)B.pl=(B.pl?B.pl+' · ':'')+m3[1]+' m³';
  [['GAS',/^GAS\s+\$\s*([\d.]+,\d{2})/m],['Impuestos y tasas',/^IMPUESTOS - TASAS - CONTRIBUCIONES\s+\$\s*([\d.]+,\d{2})/m],['Percepciones judiciales',/^PERCEPCIONES POR MANDA JUDICIAL\s+\$\s*([\d.]+,\d{2})/m],['Cargos adicionales',/^CARGOS ADICIONALES\s+\$\s*([\d.]+,\d{2})/m]].forEach(([n,re])=>{const m=re.exec(T);if(m&&num(m[1]))B.parts.push([n,num(m[1])])});
  const dv=/Total por comprobantes vencidos[^$]*\$\s*([\d.]+,\d{2})/.exec(T);B.deuda=dv?num(dv[1]):0;return B}
 if(pv=='arba'){const v=/(\d{2}\/\d{2}\/\d{4})\s+\$\s*([\d.]+,\d{2})/.exec(T),liq=/LIQUIDACI[OÓ]N\s+\$\s*([\d.]+,\d{2})/i.exec(T),cu=/(\d{4})-\s[^\n]*\n[^\n]*\n\s*(\d{1,2})\s+Vencer/i.exec(T),dom=/Datos del dominio\s+([A-Z0-9]{6,7})/i.exec(T),mm=/Marca y modelo:\s*\S+\s+(.+)$/im.exec(T);
  if(v){B.v1=dt(v[1]);B.a1=num(v[2])}if(liq)B.a1=num(liq[1]);B.orig=B.a1;{const k=((S.bills&&S.bills.cfg&&S.bills.cfg.arba)||{}).k;if(B.a1&&k&&k>0.5&&k<1){B.a1=Math.round(B.a1*k*100)/100;B.dto=k}}B.per=cu?'P'+cu[1]+'-'+cu[2].padStart(2,'0'):(B.v1?'V'+B.v1:null);
  B.pl=[cu?`Cuota ${+cu[2]}/${cu[1]}`:'',dom?'dominio '+dom[1]:'',mm?mm[1].trim():'',B.dto?`con tu descuento (−${((1-B.dto)*100).toFixed(1).replace('.',',')}% sobre ${money(B.orig)})`:''].filter(Boolean).join(' · ');B.deuda=0;return B}
 if(pv=='col'){const MM={ENERO:1,FEBRERO:2,MARZO:3,ABRIL:4,MAYO:5,JUNIO:6,JULIO:7,AGOSTO:8,SEPTIEMBRE:9,SETIEMBRE:9,OCTUBRE:10,NOVIEMBRE:11,DICIEMBRE:12},pm=/\b(ENERO|FEBRERO|MARZO|ABRIL|MAYO|JUNIO|JULIO|AGOSTO|SEPTIEMBRE|SETIEMBRE|OCTUBRE|NOVIEMBRE|DICIEMBRE)\s*-\s*(\d{4})/i.exec(T);if(pm)B.per=pm[2]+'-'+String(MM[pm[1].toUpperCase()]).padStart(2,'0');
  const d1=s=>{const m=/(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s||'');return m?`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`:null};
  const pp=/Pronto Pago:\s*(\d{1,2}\/\d{1,2}\/\d{4})\s+\$\s*([\d.]+,\d{2})/i.exec(T),v1=/1er\.?\s*Vencimiento:\s*(\d{1,2}\/\d{1,2}\/\d{4})\s+\$\s*([\d.]+,\d{2})/i.exec(T);
  if(pp){B.v1=d1(pp[1]);B.a1=num(pp[2])}if(v1){if(!pp){B.v1=d1(v1[1]);B.a1=num(v1[2])}else{B.v2=d1(v1[1]);B.a2=num(v1[2])}}
  const sa=/Saldo Anterior:\s*\$\s*(-?[\d.]+,\d{2})/i.exec(T);B.deuda=sa?num(sa[1]):0;
  L.forEach(l=>{const m=/^(.+?)\s{2,}(-?[\d.]+,\d{2})$/.exec(l.trim());if(m&&!/^(total|saldo|pronto pago:|1er|conceptos)/i.test(m[1].trim()))B.parts.push([m[1].trim(),num(m[2])])});
  const who=/^(.+?)\s{2,}(Primaria|Secundaria|Inicial|Jard[ií]n)\b/m.exec(T);if(who)B.who=who[1].trim();/* el alumno solo distingue facturas del mismo mes; no se muestra: la cuota es de los dos chicos */return B}
 const per=/Per[ií]odo:\s*(\d{4})-(\d{2})/.exec(T);if(per)B.per=per[1]+'-'+per[2];
 const v1=/Total 1[º°o]\s*vto:?\s*(\d{2}\/\d{2}\/\d{4})\s+\$\s*([\d.]+,\d{2})/i.exec(T),v2=/Total 2[º°o]\s*vto:?\s*(\d{2}\/\d{2}\/\d{4})\s+\$\s*([\d.]+,\d{2})/i.exec(T);
 if(v1){B.v1=dt(v1[1]);B.a1=num(v1[2])}if(v2){B.v2=dt(v2[1]);B.a2=num(v2[2])}
 const dd=/^Deuda\s+\$\s*([\d.]+,\d{2})/m.exec(T);B.deuda=dd?num(dd[1]):0;
 ['Comunes','Extraordinarias','Tasa Municipal','Tramites PH','ARBA','A. Comunitario','Intereses','Otros gastos'].forEach(n=>{const m=new RegExp('^'+n.replace('.','\\.')+'\\s+\\$\\s*([\\d.]+,\\d{2})','m').exec(T);if(m&&num(m[1]))B.parts.push([n,num(m[1])])});
 return B}
const billPer=b=>b.pl||(b.per&&/^\d{4}-\d{2}$/.test(b.per)?'Período '+b.per.slice(5)+'/'+b.per.slice(0,4):'');
const billPay=b=>{const c=billCfg(b.prov);return c.pick==2&&b.v2?{d:b.v2,a:b.a2,n:2}:{d:b.v1,a:b.a1,n:1}};
function billAuto(){if(!S||!S.bills||!S.bills.list||!S.bills.list.length)return false;let ch=false;
 S.bills.list.forEach(b=>{const P=billPay(b),c=billCfg(b.prov),pv=BILLP[b.prov];if(!P.d||!P.a||!pv)return;const k=P.d.slice(0,7),y=k.slice(0,4),m=+k.slice(5,7)-1;if(!S.y[y])return;
  const [x,nw]=rowIn(y,c.row,{s:pv.sec,c:pv.c});if(!x)return;if(nw)ch=true;x.bl=x.bl||{};
  if(x.bl[k]!=b.id){x.bl[k]=b.id;ch=true}if(x.p[m])return;const v=Math.round(P.a);if((x.a[m]||0)!=v){x.a[m]=v;ch=true}});
 return ch}
function billDesc(x,k){const b=billS().list.find(z=>z.id==x.bl[k]);if(!b)return'';const P=billPay(b);const pv=BILLP[b.prov];return`Factura ${billPer(b)?billPer(b)+' · ':''}${(P.n==2?pv.l2:pv.l1).toLowerCase()} ${fd(P.d).slice(0,5)}`}
let BLUP=null;
/* ---------- Recibo de sueldo (PDF): neto al mes en que se cobra ---------- */
let PSUP=null;
const paysS=()=>{if(!S.pays)S.pays=[];return S.pays};
const nAny=x=>{if(x==null)return null;x=String(x).replace(/[^\d.,-]/g,'');if(!x)return null;const c=x.lastIndexOf(','),d=x.lastIndexOf('.');if(c>d)x=x.replace(/\./g,'').replace(',','.');else x=x.replace(/,/g,'');const n=+x;return isFinite(n)?n:null};
function payDetect(L){const T=L.join('\n');return /SUELDO NETO/i.test(T)&&/(Concepto|Haberes)/i.test(T)}
function payParse(L){const T=L.join('\n'),g=(re)=>{const m=re.exec(T);return m?nAny(m[1]):null};
 let per=null;const hi=L.findIndex(l=>/Q\.?\s*Mes\s+A[ñn]o/i.test(l));if(hi>=0){const m=/^\s*(?:\d{1,2}\s+)?(\d{1,2})\s+(\d{4})\b/.exec(L[hi+1]||'');if(m&&+m[1]>=1&&+m[1]<=12)per=m[2]+'-'+String(m[1]).padStart(2,'0')}
 if(!per){const m=/Per[ií]odo[^\d]*(\d{1,2})[\/.-](\d{4})/i.exec(T);if(m)per=m[2]+'-'+String(m[1]).padStart(2,'0')}
 let fp=null;{const m=/Fecha de Pago[^\n]*\n[^\n]*?,\s*(\d{2})[.\/](\d{2})[.\/](\d{4})/i.exec(T);if(m)fp=`${m[3]}-${m[2]}-${m[1]}`}
 const B={per,fp,neto:g(/SUELDO NETO\s*\$?\s*([\d.,]+)/i),bruto:g(/SUELDO BRUTO\s*\$?\s*([\d.,]+)/i),base:g(/^\S+\s+Sueldo\s+HC[AS]\s+([\d.,]+)\s*$/im),
  rem:g(/Remunerativo:\s*\$\s*([\d.,]+)/i),norem:g(/No Remunerativo:\s*\$\s*([\d.,]+)/i),desc:g(/Descuentos:\s*\$\s*([\d.,]+)/i),gan:(()=>{const m=/Impuesto pagado\/devuelto[ \t]+(DTO|HCA|HSA)[ \t]+(?:[\d.,]+[ \t]+)?([\d.,]+)(-?)[ \t]*$/im.exec(T);return m?((m[1]=='DTO')!=!!m[3]?1:-1)*nAny(m[2]):null})(),parts:[]};
 const seen=new Set();L.forEach(l=>{const m=/^\s*\/?[0-9A-Z]{3,4}\s+(?:R\s+)?(.+?)\s+(HCA|HSA|DTO)\s+(?:[\d.,]+\s+)?([\d.,]+)(-?)\s*$/.exec(l);if(!m)return;const k=m[1]+m[2]+m[3]+m[4];if(seen.has(k))return;seen.add(k);const v=nAny(m[3]);/* un monto con guion al final es devolución */if(v)B.parts.push([m[1].trim(),(m[2]=='DTO')!=!!m[4]?-v:v])});
 /* recibo solo de aguinaldo: tiene S.A.C. como haber y ningún concepto de sueldo */
 B.sac=B.parts.some(([n,a])=>a>0&&/^(S\.?\s*A\.?\s*C\.?|aguinaldo)\b/i.test(n))&&!B.parts.some(([n,a])=>a>0&&/^sueldo\b/i.test(n));
 return B}
const sacsS=()=>{if(!S.sacs)S.sacs=[];return S.sacs};
const sacRec=k=>(S.sacs||[]).find(q=>q.fp&&q.fp.slice(0,7)==k);
/* cada mes con recibo cargado tiene el neto de ese recibo (salvo que ya esté marcado cobrado) */
function payAuto(){if(!S||!S.y||!S.pays||!S.pays.length)return false;let ch=false;S.pays.forEach(q=>{if(!q.fp||!q.neto)return;const y=+q.fp.slice(0,4),m=+q.fp.slice(5,7)-1,R=S.y[y],x=R&&R.find(z=>z.n==payRow());if(!x||x.p[m])return;const v=Math.round(q.neto);if(Math.round(x.a[m]||0)!=v){x.a[m]=v;ch=true}});return ch}
function payRow(){return SAC_CFG.base}
function payMonth(B){return(B.fp||(B.per?mAdd(B.per,1)+'-01':TODAY)).slice(0,7)}
function payUpload(){let f=$('#psfile');if(!f){f=document.createElement('input');f.type='file';f.id='psfile';f.accept='application/pdf,.pdf';f.hidden=true;document.body.appendChild(f);
 f.addEventListener('change',async()=>{const file=f.files&&f.files[0];f.value='';if(!file)return;toast('Leyendo el recibo…');try{const L=await pdfLines(await file.arrayBuffer());if(!payDetect(L))return toast('No parece un recibo de sueldo');payConfirm(payParse(L),null)}catch(e){toast('No pude leer el PDF: '+(e.message||e))}})}f.click()}
function payConfirm(B,inb){PSUP={B,inb};mfn=null;const k0=payMonth(B),v=x=>x==null?'':String(Math.round(x*100)/100).replace('.',','),pl=B.per?MESL[+B.per.slice(5,7)-1]+' '+B.per.slice(0,4):'',row=B.sac?SAC_CFG.row:payRow(),ok=B.neto>0&&!!B.fp;
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet dcsh" role="dialog" aria-modal="true" aria-label="Confirmar recibo"><div class="shhd"><span class="shlg" style="--b:#0b8043">$</span><div><h2>${B.sac?'Recibo de aguinaldo':'Recibo de sueldo'}</h2><div class="m">${pl||'Revisá los datos'}</div></div></div>
 <div class="shbig" id="dcbig"><small>${B.sac?'Aguinaldo neto':'Sueldo neto'}</small><b class="pos"></b><span></span></div>
 <div id="dcpv"></div>
 ${B.sac||sueOn()?'':'<label class="opck"><input type="checkbox" id="ps3" checked><span><b>Usarlo como estimado</b><small>para los meses siguientes sin cobrar</small></span></label>'}
 ${B.parts.length?`<details class="cdet"><summary><span>Detalle del recibo</span><b></b></summary>${B.parts.map(([n,a])=>`<div class="stat"><span>${esc(n)}</span><b class="${a<0?'neg':''}">${a<0?'−':''}${money(Math.abs(a))}</b></div>`).join('')}${B.desc?`<div class="stat"><span>Total descuentos</span><b class="neg">−${money(B.desc)}</b></div>`:''}</details>`:''}
 <details class="cdet"${ok?'':' open'}><summary><span>${ok?'Corregir datos':'Completá lo que falta'}</span><b></b></summary><div class="grid g2"><div><label for="ps1">Neto</label><input class="inp" inputmode="decimal" id="ps1" value="${v(B.neto)}"></div><div><label for="ps2">Fecha de cobro</label><input class="inp" type="date" id="ps2" value="${B.fp||k0+'-01'}"></div></div></details>
 ${docFt(inb,'psdel','pssave','Cargar')}</div></div>`;
 const draw=()=>{const n=retNum($('#ps1').value),d=$('#ps2').value,k=d&&d.slice(0,7),bg=$('#dcbig'),pr=B.sac?null:(S.pays||[]).filter(q=>q.fp&&q.neto&&k&&q.fp.slice(0,7)<k).pop(),dv=pr&&n?(n/pr.neto-1)*100:null;
  bg.querySelector('b').textContent=n?money(n):'—';bg.querySelector('span').textContent=d?'se cobra el '+fd(d):'falta la fecha de cobro';
  $('#dcpv').innerHTML=pvBox([['Va a Gastos',esc(row)],k&&['Mes',MESL[+k.slice(5,7)-1]+' '+k.slice(0,4)],k&&manAt(row,k)!=null&&['Reemplaza lo que pusiste a mano',money(manAt(row,k))],dv!=null&&['Contra el recibo anterior',(dv>=0?'+':'−')+pcs(Math.abs(dv)),dv>=0?'pos':'neg'],B.bruto&&['Bruto',money(B.bruto)],B.gan&&['Ganancias',money(B.gan)],B.sac&&['Reemplaza el aguinaldo estimado. No cambia tu sueldo.']]);
  $('#dcok').textContent=n?'Cargar '+money(n):'Cargar'};
 ['ps1','ps2'].forEach(i=>$('#'+i).addEventListener('input',draw));draw()}
function paySave(){const {B,inb}=PSUP||{};if(!B)return;const n=retNum($('#ps1').value),fp=$('#ps2').value;if(!n||!fp)return toast('Faltan el neto o la fecha de cobro');B.neto=n;B.fp=fp;
 const k=fp.slice(0,7),y=+k.slice(0,4),m=+k.slice(5,7)-1;if(!S.y[y])return toast('No hay datos cargados para '+y);
 if(B.sac){const [x]=rowIn(y,SAC_CFG.row,{s:'in',c:'sue'});if(!x)return toast('No encontré la fila “'+SAC_CFG.row+'”');x.sac=1;relMan(SAC_CFG.row,k,{force:1});if(x.p[m]&&x.a[m]&&Math.round(x.a[m])!=Math.round(n))x.p[m]=0;x.a[m]=Math.round(n);
  const L=sacsS(),c={per:B.per,fp,neto:n,bruto:B.bruto,gan:B.gan,desc:B.desc,parts:B.parts,at:Date.now()},ex=L.findIndex(q=>q.per&&q.per==B.per);if(ex>=0)L[ex]=c;else L.push(c);L.sort((a,b)=>(a.fp||'')<(b.fp||'')?-1:1);if(L.length>40)L.splice(0,L.length-40);
  PSUP=null;loanAuto();save();closeSheet();sec='g';tab='mes';yr=y;mo=m;render();
  const done=()=>toast('Recibo guardado: SAC de '+MESL[m].toLowerCase()+' en '+money(n));if(inb)tcInDel(inb).then(done);else done();return}
 const [x]=rowIn(y,payRow(),{s:'in',c:'sue'});if(!x)return toast('No encontré la fila “'+payRow()+'”');
 if(x.p[m]&&x.a[m]&&Math.round(x.a[m])!=Math.round(n))x.p[m]=0;x.a[m]=Math.round(n);
 const latest=!paysS().some(q=>q.fp&&q.fp>fp&&q.per!=B.per);
 /* el recibo manda: suelta lo puesto a mano en ese mes y en los siguientes que repetían ese monto, y el aguinaldo del semestre se recalcula */
 relMan(payRow(),k,{force:1,run:(!$('#ps3')||$('#ps3').checked)&&latest});{const ks=ymK(y,m<6?6:11);if(!sacRec(ks))relMan(SAC_CFG.row,ks)}
 if($('#ps3')&&$('#ps3').checked&&latest)Object.keys(S.y).map(Number).filter(yy=>yy>=y).forEach(yy=>{const z=S.y[yy].find(q=>q.n==payRow());if(!z)return;for(let i=0;i<12;i++){const kk=ymK(yy,i);if(kk<=k||z.p[i]||paysS().some(q=>q.fp&&q.fp.slice(0,7)==kk))continue;z.a[i]=Math.round(n)}});
 const L=paysS(),c={per:B.per,fp,neto:n,bruto:B.bruto,base:B.base,gan:B.gan,desc:B.desc,rem:B.rem,norem:B.norem,parts:B.parts,at:Date.now()},ex=L.findIndex(q=>q.per&&q.per==B.per);if(ex>=0)L[ex]=c;else L.push(c);L.sort((a,b)=>(a.fp||'')<(b.fp||'')?-1:1);if(L.length>240)L.splice(0,L.length-240);
 PSUP=null;loanAuto();save();closeSheet();sec='g';tab='mes';yr=y;mo=m;render();
 const done=()=>toast('Recibo guardado: '+payRow()+' de '+MESL[m].toLowerCase()+' en '+money(n));if(inb)tcInDel(inb).then(done);else done()}
function payDesc(x,k){if(x.sac||x.n==SAC_CFG.row){const P=sacRec(k);return P?`Según recibo de SAC${P.bruto?' · bruto '+money(P.bruto):''}`:''}if(x.n!=payRow())return'';const P=(S.pays||[]).find(q=>q.fp&&q.fp.slice(0,7)==k);if(!P){const e=sueOn()&&k>=NOWK&&sueEst(k);return e?`Estimado · bruto ${money(e.br)}`:''}return`Según recibo de ${P.per?MESL[+P.per.slice(5,7)-1].toLowerCase():'sueldo'}${P.bruto?' · bruto '+money(P.bruto):''}${P.gan?' · ganancias '+money(P.gan):''}`}
/* ---------- Gestión · Sueldo: un año por vez ---------- */
let SUEY=null,SUEV='net';
/* lo cobrado en un mes (sueldo y aguinaldo): manda el recibo; sin recibo, lo marcado cobrado en Gastos */
function sueMonth(k){const y=S.y[k.slice(0,4)]||[],m=+k.slice(5,7)-1,g=n=>{const x=y.find(z=>z.n==n);return x&&x.p[m]?x.a[m]||0:0},p=(S.pays||[]).find(q=>q.fp&&q.fp.slice(0,7)==k),r=sacRec(k),
 v=p?p.neto||0:g(payRow()),sac=r?r.neto||0:g(SAC_CFG.row),G=[p,r].filter(q=>q&&q.gan!=null);return{k,p,r,v,sac,t:v+sac,gan:G.length?G.reduce((a,q)=>a+q.gan,0):null,br:G.reduce((a,q)=>a+(q.bruto||0),0)}}
const sueYear=y=>MES.map((_,i)=>sueMonth(ymK(y,i)));
const sueKey=(q,sac)=>(sac?'sac:':'')+(q.per||q.fp);
const sueRecs=()=>[...(S.pays||[]).map(q=>({q,sac:false})),...(S.sacs||[]).map(q=>({q,sac:true}))].filter(z=>z.q.fp).sort((a,b)=>a.q.fp<b.q.fp?1:-1);
const sueNm=z=>z.sac?'Aguinaldo':z.q.per?MESL[+z.q.per.slice(5,7)-1]:'Recibo';
/* contra lo cobrado el mes anterior */
function sueDv(z){if(z.sac)return null;const b=sueMonth(mAdd(z.q.fp.slice(0,7),-1)).v;return b&&z.q.neto?(z.q.neto/b-1)*100:null}
const sueRow=z=>{const p=sueDv(z);return`<button class="fxr" data-suerec="${esc(sueKey(z.q,z.sac))}"><span><b>${sueNm(z)}</b><small>cobrado el ${fd(z.q.fp).slice(0,5)}${p!=null&&Math.abs(p)>=1?` · <span class="${p>0?'pos':'iow'}">${p>0?'▲':'▼'} ${Math.round(Math.abs(p))}%</span>`:''}</small></span><em>${money(z.q.neto)}</em></button>`};
function sueSheet(key){const z=sueRecs().find(z=>sueKey(z.q,z.sac)==key);if(!z)return;const q=z.q,p=sueDv(z);mfn=null;const st=(n,a)=>`<div class="stat"><span>${esc(n)}</span><b class="${a<0?'neg':''}">${a<0?'−':''}${money(Math.abs(a))}</b></div>`;
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet dcsh" role="dialog" aria-modal="true" aria-label="Recibo"><div class="shhd"><span class="shlg" style="--b:#0b8043">$</span><div><h2>${z.sac?'Aguinaldo':'Recibo de '+(q.per?MESL[+q.per.slice(5,7)-1].toLowerCase()+' '+q.per.slice(0,4):'sueldo')}</h2><div class="m">cobrado el ${fd(q.fp)}</div></div></div>
 <div class="shbig"><small>${z.sac?'Aguinaldo neto':'Sueldo neto'}</small><b class="pos">${money(q.neto)}</b><span>${p!=null&&Math.abs(p)>=1?`${Math.round(Math.abs(p))}% ${p>0?'más':'menos'} que el mes anterior`:''}</span></div>
 ${[['Bruto',q.bruto],['Remunerativo',q.rem],['No remunerativo',q.norem],['Descuentos',q.desc&&-q.desc],['Ganancias',q.gan&&-q.gan]].filter(x=>x[1]).map(([n,a])=>st(n,a)).join('')}
 ${(q.parts||[]).length?`<details class="cdet"><summary><span>Conceptos</span><b></b></summary>${q.parts.map(([n,a])=>st(n,a)).join('')}</details>`:''}
 <button class="dl2" data-psrm="${esc(key)}">Eliminar recibo</button><div class="btns"><button data-close="1">Cerrar</button></div></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-suey],[data-suev],[data-suerec]');if(!b||!S)return;e.stopPropagation();const d=b.dataset;if(d.suerec)return sueSheet(d.suerec);haptic();if(d.suev)SUEV=d.suev;else SUEY=sueCur()+ +d.suey;const y=scrollY;render();scrollTo(0,y)});
/* años con algo cobrado; arranca en el último, así en enero no abre vacío */
const sueYs=()=>{const cy=now.getFullYear();return[...new Set([...Object.keys(S.y).map(Number),...sueRecs().map(z=>+z.q.fp.slice(0,4))])].filter(y=>y<=cy&&sueYear(y).some(d=>d.t)).sort()};
const sueCur=()=>SUEY||sueYs().pop()||now.getFullYear();
function paySvg(D,o){const W=Math.round(Math.max(300,Math.min(760,(($('#app')||{}).clientWidth||400)-56))),H=o.h||150,L=46,Rr=6,T0=o.lab?22:10,B=o.b||20,vals=D.map(o.val).filter(v=>v!=null),mx0=Math.max(1,...vals),tk=ticks(0,mx0),mx=tk[tk.length-1],Y=q=>T0+(1-q/mx)*(H-T0-B),bw=(W-L-Rr)/D.length,bW=Math.min(18,bw*.6),X=i=>L+bw*i+bw/2;
 let s='';tk.forEach(q=>{s+=`<line class="gl" x1="${L}" x2="${W-Rr}" y1="${Y(q)}" y2="${Y(q)}"/><text class="ax" x="${L-8}" y="${Y(q)+3}" text-anchor="end">${o.fmt?o.fmt(q):short(q)}</text>`});
 const pts=[];D.forEach((d,i)=>{const v=o.val(d),cx=X(i);s+=`<g class="bc" data-tip="${tipA(o.tip(d))}"><rect class="band" x="${cx-bw/2+1}" y="${T0}" width="${bw-2}" height="${H-T0-B}" rx="6"/>`;
  if(v!=null&&v<=0&&o.lab){const l=o.lab(d);if(l)s+=`<text x="${cx}" y="${Y(0)-6}" text-anchor="middle" style="font:600 9px var(--sans);fill:${l.c}">${l.t}</text>`}
  if(v!=null&&v>0){if(o.kind=='bar')s+=`<path d="${rtop(cx-bW/2,Y(v),bW,Y(0)-Y(v),4)}" style="fill:${o.bc?o.bc(d):o.bcol||(d.src=='gas'?'color-mix(in srgb,var(--c1) 40%,transparent)':'var(--c1)')}"/>`;else pts.push([cx,Y(v)]);const lo=o.low?o.low(d):0;if(o.kind=='bar'&&lo>0&&lo<v)s+=`<path d="M${cx-bW/2},${Y(0)}V${Y(lo)}H${cx+bW/2}V${Y(0)}Z" style="fill:${o.lowc}"/>`
   if(o.lab){const l=o.lab(d);if(l)s+=`<text x="${cx}" y="${Y(v)-6}" text-anchor="middle" style="font:600 9px var(--sans);letter-spacing:-.02em;fill:${l.c}">${l.t}</text>`}}
  s+=`<text class="ax" x="${cx}" y="${H-5}" text-anchor="middle">${o.xl?o.xl(d,cx,H-5):MES[+d.k.slice(5,7)-1].slice(0,1)}</text></g>`});
 if(pts.length>1)s+=`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${o.col}" stroke-width="2" stroke-linejoin="round" pointer-events="none"/>`;
 pts.forEach(q=>{s+=`<circle cx="${q[0]}" cy="${q[1]}" r="3.5" fill="${o.col}" stroke="var(--panel)" stroke-width="1.5" pointer-events="none"/>`});
 return`<svg class="dch" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%;height:auto" role="img" aria-label="${esc(o.aria)}">${s}</svg>`}
/* el último sueldo del año contra el del mes anterior, con lo que descontó Ganancias */
function sueTile(D){const d=D.filter(d=>d.v).pop();if(!d)return'';const b=sueMonth(mAdd(d.k,-1)).v,p=b?(d.v/b-1)*100:null,q=d.p,ga=q&&q.gan>0&&q.bruto?`Ganancias te descontó ${money(q.gan)}, el ${Math.round(q.gan/q.bruto*100)}% del bruto`:'',t='Tu último sueldo: '+money(d.v);
 return p==null?svm('z','eq',t,'','',ga):Math.abs(p)<1?svm('z','eq',t,'Igual','que el anterior',ga):svm(p>0?'up':'us',p>0?'up':'dn',t,Math.abs(p).toFixed(Math.abs(p)<10?1:0).replace('.',',')+'% '+(p>0?'más':'menos'),'que el anterior',ga)}
function vSue(){const y=sueCur(),D=sueYear(y),R=sueRecs().filter(z=>+z.q.fp.slice(0,4)==y),sum=f=>D.reduce((a,d)=>a+(f(d)||0),0),n=D.filter(d=>d.v).length,T=sum(d=>d.t),sac=sum(d=>d.sac),G=D.filter(d=>d.gan!=null),gv=SUEV=='gan'&&G.length,ml=k=>MESL[+k.slice(5,7)-1]+' '+k.slice(0,4);
 const AG='color-mix(in srgb,var(--c1) 45%,transparent)',PSI=tcInOf('sue');let h=PSI.length?`<button class="card tcinb" data-tcin="sue"><span><b>${PSI.length==1?'Llegó tu recibo de sueldo':'Llegaron '+PSI.length+' recibos de sueldo'} desde Compartir</b><small>Tocá para revisarlo y cargarlo en Gastos</small></span><span class="pill up">Cargar</span></button>`:'';
 h+=yBar(sueYs(),y,'data-suey');
 const rec=(t,b)=>`<div class="sec suer"><div class="sh"><h2>${t}</h2><button class="suadd" data-psup="1">+ Cargar PDF</button></div><div class="card iol">${b}</div></div>`;
 if(!T)return h+`<div class="card">${emptyS(EIC.doc,'Todavía no cobraste en '+y,'Cargá el PDF de tu recibo o compartilo desde el iPhone.','<button class="btn pr" data-psup="1" style="margin-top:12px">+ Cargar PDF</button>')}</div>`;
 h+=sumHero({k:'Cobrado en '+y,big:HIDE?'•••':money(T),sub:[n>1?`${money((T-sac)/n)} por mes de sueldo`:n?'en 1 mes':'',sac?`${money(sac)} de aguinaldo`:''].filter(Boolean).join('<br>'),box:sueTile(D)});
 const br=sum(d=>d.gan!=null?d.br:0),gt=sum(d=>d.gan);
 h+=`<div class="chart dchw" style="margin-top:12px">${G.length?`<div class="seg cmsg"><button class="${gv?'':'on'}" data-suev="net">Neto</button><button class="${gv?'on':''}" data-suev="gan">Ganancias</button></div>`:'<h3>Neto por mes</h3>'}`;
 h+=gv?`<div class="m" style="margin:0 0 6px">${gt<0?'Te devolvieron':'Te descontaron'} ${money(Math.abs(gt))}${gt>0&&br?`, el ${Math.round(gt/br*100)}% del bruto`:''}${G.length<n?` · ${G.length==1?'1 mes':G.length+' meses'} con recibo`:''}</div>${paySvg(D,{kind:'bar',bcol:'var(--c2)',val:d=>d.gan!=null?Math.max(0,d.gan):null,aria:'Ganancias retenidas por mes',tip:d=>({t:ml(d.k),r:d.gan!=null?[['var(--c2)',d.gan<0?'Devuelto':'Ganancias',money(Math.abs(d.gan))]].concat(d.br&&d.gan>0?[['','% del bruto',pc0(d.gan/d.br*100)]]:[]):[['','Sin recibo','—']]})})}`
  :`<div class="m" style="margin:0 0 6px">según el mes en que se cobra</div>${paySvg(D,{kind:'bar',low:d=>d.sac?d.v:0,lowc:'var(--c1)',bc:d=>d.sac?AG:'var(--c1)',val:d=>d.t||null,aria:'Sueldo neto por mes',tip:d=>({t:ml(d.k)+(d.p||d.r?' · según recibo':d.t?' · según Gastos':''),r:[['var(--c1)','Sueldo',d.v?money(d.v):'—']].concat(d.sac?[[AG,'Aguinaldo',money(d.sac)],['','Total',money(d.t)]]:[])})})}${sac?legend([['var(--c1)','Sueldo'],[AG,'Aguinaldo']]):''}`;
 h+='</div>';
 return h+(R.length?rec(R.length>1?'Último recibo':'Recibo',`<div class="fxl">${sueRow(R[0])}</div>${R.length>1?lstG('suer:'+y,'Recibos anteriores',null,R.length-1,()=>`<div class="fxl">${R.slice(1).map(sueRow).join('')}</div>`):''}`):rec('Recibos',`<p class="note">Sin recibos de ${y}. Los montos salen de lo cobrado en Gastos.</p>`))}
/* ---------- Sueldo · Aumentos: del bruto nuevo al neto estimado de cada mes ----------
   S.raises = [{f:'AAAA-MM-DD' (primer cobro con el bruto nuevo), br: sueldo bruto}]. Existe desde el primer aumento cargado y prende la estimación.
   Aportes: 17% con tope (base imponible máxima de ANSES, sube cada mes con el IPC de 2 meses antes).
   Ganancias: escala del art. 94 por semestre, con el doceavo del aguinaldo; lo que la tabla no explica (familia, guardería y otras deducciones) se aprende de los últimos 3 recibos.
   Aguinaldo: medio sueldo bruto menos aportes; Ganancias ya se fue reteniendo mes a mes. */
let SUET='cob',AUMV='est';
const sueOn=()=>!!(S&&S.raises&&(S.pays||[]).some(q=>q.base));
const AP=.17,TOPE0=['2027-01',5042685.15],
 /* enero a junio de 2026, anual: desde, monto fijo, alícuota. Los semestres siguientes van por el IPC del semestre anterior */
 GESC=[[0,0,.05],[2000030.09,100001.5,.09],[4000060.17,280004.21,.12],[6000090.26,520007.82,.15],[9000135.4,970014.59,.19],[18000270.8,2680040.32,.23],[27000406.2,4750071.46,.27],[40500609.3,8395126.3,.31],[60750913.96,14672720.74,.35]],GNI0=5151802.5,GNI2=6019671.36;
/* más allá del último año con aumento no se proyecta inflación: el sueldo tampoco sube */
const sueCap=k=>{const e=[NOWK,...(S.raises||[]).map(r=>r.f)].sort().pop().slice(0,4)+'-12';return k>e?e:k};
/* tope del mes trabajado w */
function topeAt(w){let v=TOPE0[1];for(let k=TOPE0[0];k<w;k=mAdd(k,1))v*=1+infM(mAdd(k,1-IPCLAG))[0];for(let k=TOPE0[0];k>w;k=mAdd(k,-1))v/=1+infM(mAdd(k,-IPCLAG))[0];return v}
function ganIdx(k){const sem=q=>q.slice(0,5)+(q.slice(5)<'07'?'01':'07'),K=sem(mAdd(k,-1))/* el sueldo de diciembre se cobra en enero, antes de que salga la tabla nueva */;if(K<'2026-07')return 1;let f=GNI2/GNI0;for(let q='2027-01';q<=K;q=mAdd(q,6))for(let j=-6;j<0;j++)f*=1+infM(mAdd(q,j))[0];return f}
/* base mensual sujeta al impuesto antes de las deducciones propias */
const ganBase=(br,ap,x)=>br-ap+br/12-Math.min(ap/12,br/12*AP)-4.5*GNI0*x*13/144;
const ganTax=(b,x)=>{if(b<=0)return 0;const a=b*12/x,t=GESC.filter(r=>r[0]<=a).pop();return(t[1]+(a-t[0])*t[2])*x/12};
const ganInv=(t,x)=>{const a=t*12/x,r=GESC.filter(r=>r[1]<=a).pop();return(r[0]+(a-r[1])/r[2])*x/12};
const med=L=>{L=[...L].sort((a,b)=>a-b);const n=L.length;return n?n%2?L[(n-1)/2]:(L[n/2-1]+L[n/2])/2:0};
/* lo que enseñan los recibos: conceptos fijos además del sueldo y deducciones propias (en valores de la tabla de 2026) */
function sueCal(){const vac=q=>(q.parts||[]).reduce((a,[n,v])=>a+(/vacac/i.test(n)?v:0),0),P=(S.pays||[]).filter(q=>q.fp&&q.base&&q.bruto&&q.gan!=null).slice(-3);if(!P.length)return{ex:0,x:0};
 /* el plus de vacaciones no es de todos los meses y su impuesto se reparte en otros: esos recibos no enseñan si hay uno normal */
 const G=P.filter(q=>q.gan>0),N=G.filter(q=>vac(q)<q.base*.03);
 return{ex:Math.max(0,med(P.map(q=>q.bruto-q.base-vac(q)))),x:med((N.length?N:G).map(q=>{const k=q.fp.slice(0,7),x=ganIdx(k);return(ganBase(q.bruto,Math.min(q.bruto,topeAt(mAdd(k,-1)))*AP,x)-ganInv(q.gan,x))/x}))}}
/* sueldo bruto vigente en el mes de cobro k: lo último entre recibos y aumentos; en el mismo mes manda el recibo */
function sueBr(k,R=S.raises||[]){const L=[...R.map(r=>[r.f.slice(0,7),0,r.br]),...(S.pays||[]).filter(q=>q.fp&&q.base).map(q=>[q.fp.slice(0,7),1,q.base])].filter(z=>z[0]<=k).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]).pop();return L?L[2]:0}
function sueEst(k,R,C=sueCal()){const b=sueBr(k,R);if(!b)return null;const br=b+C.ex,q=sueCap(k),x=ganIdx(q),ap=Math.min(br,topeAt(mAdd(q,-1)))*AP,gan=ganTax(ganBase(br,ap,x)-C.x*x,x);return{b,br,ex:C.ex,ap,gan,neto:br-ap-gan}}
/* aguinaldo cobrado en k (julio o diciembre): mejor bruto de los sueldos del semestre ya trabajados */
function sueSac(k,R){const C=sueCal(),jul=k.slice(5)=='07',L=[];for(let q=mAdd(k,jul?-5:-4);q<=k;q=mAdd(q,1)){const p=(S.pays||[]).find(z=>z.fp&&z.fp.slice(0,7)==q);L.push(p&&p.bruto?p.bruto:(sueBr(q,R)||0)+C.ex)}
 const h=Math.max(...L)/2;return Math.round(h-Math.min(h,topeAt(mAdd(sueCap(k),jul?-1:0))/2)*AP)}
const sueFree=(x,k)=>k>=NOWK&&!x.p[+k.slice(5,7)-1]&&!(S.pays||[]).some(q=>q.fp&&q.fp.slice(0,7)==k);
function sueAuto(){if(!sueOn())return false;let ch=false;const C=sueCal();Object.keys(S.y).forEach(y=>{const x=S.y[y].find(z=>z.n==payRow());if(!x)return;for(let m=0;m<12;m++){const k=ymK(+y,m);if(!sueFree(x,k)||isMan(x,m))continue;const e=sueEst(k,undefined,C),v=e&&Math.round(e.neto);if(v&&x.a[m]!=v){x.a[m]=v;ch=true}}});return ch}
/* neto del año con la lista de aumentos R: lo cobrado o con recibo queda, el resto se estima */
function sueTot(y,R){const C=sueCal(),W=S.y[y]||[],x=W.find(z=>z.n==payRow()),s=W.find(z=>z.n==SAC_CFG.row);let t=0;for(let m=0;m<12;m++){const k=ymK(y,m);if(x){const e=sueFree(x,k)&&sueEst(k,R,C);t+=e?e.neto:x.a[m]||0}if(m==6||m==11){const r=sacRec(k);t+=r?r.neto:s&&s.p[m]&&s.a[m]?s.a[m]:k<NOWK?0:sueSac(k,R)}}return t}
const sueSeg=()=>`<div class="seg mvw">${[['cob','Cobrado'],['aum','Aumentos']].map(([k,l])=>`<button class="${SUET==k?'on':''}" data-suet="${k}">${l}</button>`).join('')}</div>`;
/* historia del bruto: aumentos cargados (S.raisesH = los anteriores al último recibo, no tocan la estimación) y lo que dicen los recibos; solo los cambios */
const aumLast=()=>(S.pays||[]).filter(q=>q.base&&q.fp).map(q=>q.fp.slice(0,7)).sort().pop()||'';
function aumH(skip){const L=[...(S.raises||[]),...(S.raisesH||[])].filter(r=>r.f!=skip).map(r=>({k:r.f.slice(0,7),f:r.f,br:r.br,o:0})).concat((S.pays||[]).filter(q=>q.base&&q.fp).map(q=>({k:q.fp.slice(0,7),br:q.base,o:1}))).sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:a.o-b.o),H=[];
 L.forEach(z=>{const u=H[H.length-1];if(u&&Math.abs(u.br-z.br)<1)return;H.push({...z,p:u?(z.br/u.br-1)*100:null})});return H}
/* bruto vigente justo antes del mes k */
const aumPrev=(k,skip)=>{const u=aumH(skip).filter(z=>z.k<k).pop();return u?u.br:0};
const pcS=p=>(p<0?'−':'+')+pcs(Math.abs(p));
function vAum(){infmFetch();const add='<button class="btn pr" data-aumed="new" style="margin-top:12px">+ Cargar aumento</button>';
 if(!(S.pays||[]).some(q=>q.base))return`<div class="card">${emptyS(EIC.doc,'Falta un recibo','Con un recibo de sueldo aprendo tus descuentos y puedo pasar de bruto a neto.','<button class="btn pr" data-psup="1" style="margin-top:12px">+ Cargar PDF</button>')}</div>`;
 const H=aumH(),on=sueOn(),ml=k=>MESL[+k.slice(5,7)-1]+' '+k.slice(0,4),cy=NOWK.slice(0,4);let h='';
 if(!on)h+=`<div class="card">${emptyS(EIC.doc,H.length>1?'Cargá tu próximo aumento':'Todavía no cargaste aumentos',`Hoy tu sueldo bruto es ${money(sueBr(NOWK)||sueBr('9999-12'))}. Poné el nuevo y desde cuándo lo cobrás: calculo el neto, el aguinaldo y el año. También podés cargar los de años anteriores.`,add)}</div>`;
 const ch=H.length>1,hv=ch&&(AUMV=='his'||!on);
 if(on){const A=[...S.raises].sort((a,b)=>a.f<b.f?-1:1),y=Math.max(now.getFullYear(),...A.map(r=>+r.f.slice(0,4)).filter(q=>S.y[q])),g=n=>(S.y[y].find(z=>z.n==n)||{a:[]}).a,sv=g(payRow()),sc=g(SAC_CFG.row),D=MES.map((_,m)=>({k:ymK(y,m),v:sv[m]||0,sac:sc[m]||0,t:(sv[m]||0)+(sc[m]||0)})),T=D.reduce((a,d)=>a+d.t,0),sac=D.reduce((a,d)=>a+d.sac,0),AG='color-mix(in srgb,var(--c1) 45%,transparent)',up=k=>A.find(r=>r.f.slice(0,7)==k),L=A[A.length-1];
  let box='';if(L){const k=L.f.slice(0,7),e=sueEst(k),o=sueEst(k,A.slice(0,-1)),df=e.neto-o.neto,p=aumPrev(k,L.f);box=svm(df<0?'us':'up',df<0?'dn':'up',`Desde ${ml(k).toLowerCase()}: ${money(e.neto)}`,`${df<0?'−':'+'}${money(Math.abs(df))}`,'por mes en mano',p?`${pcS((L.br/p-1)*100)} de bruto es ${pcS((e.neto/o.neto-1)*100)} de neto`:'')}
  h+=sumHero({k:'Estimo que vas a cobrar en '+y,big:HIDE?'•••':money(T),sub:`${money((T-sac)/12)} por mes de sueldo<br>${money(sac)} de aguinaldo`,box});
  h+=`<div class="chart dchw" style="margin-top:12px">${ch?`<div class="seg cmsg"><button class="${hv?'':'on'}" data-aumv="est">Neto ${y}</button><button class="${hv?'on':''}" data-aumv="his">Historia</button></div>`:'<h3>Neto por mes</h3>'}`;
  h+=(hv?aumChart(H):`<div class="m" style="margin:0 0 6px">según el mes en que se cobra</div>${paySvg(D,{kind:'bar',low:d=>d.sac?d.v:0,lowc:'var(--c1)',bc:d=>d.sac?AG:'var(--c1)',val:d=>d.t||null,lab:d=>up(d.k)?{t:'▲',c:'var(--up)'}:null,aria:'Sueldo neto estimado por mes',tip:d=>({t:ml(d.k)+(up(d.k)?' · aumento':''),r:[['var(--c1)','Sueldo',money(d.v)]].concat(d.sac?[[AG,'Aguinaldo',money(d.sac)]]:[])})})}${legend([['var(--c1)','Sueldo'],[AG,'Aguinaldo']])}`)+'</div>'}
 else if(ch)h+=`<div class="chart dchw" style="margin-top:12px"><h3>Historia</h3>${aumChart(H)}</div>`;
 const row=z=>{const t=`<span><b>${ml(z.k)}${z.p!=null?` <span class="${z.p<0?'iow':'pos'}">${pcS(z.p)}</span>`:''}</b><small>${z.o?'según tu recibo':z.p==null?'primer bruto cargado':z.k>aumLast()?'neto estimado '+money(sueEst(z.k).neto):'sueldo bruto'}</small></span><em>${money(z.br)}</em>`;return z.o?`<div class="fxr">${t}</div>`:`<button class="fxr" data-aumed="${z.f}">${t}</button>`},R=H.slice().reverse(),a=R.filter(z=>z.k.slice(0,4)>=cy),b=R.filter(z=>z.k.slice(0,4)<cy),vis=a.length?a:b.splice(0,1);
 return h+`<div class="sec suer"><div class="sh"><h2>Aumentos</h2><button class="suadd" data-aumed="new">+ Cargar aumento</button></div><div class="card iol"><div class="fxl">${vis.map(row).join('')}</div>${b.length?lstG('aumh','Años anteriores',null,b.length,()=>`<div class="fxl">${b.map(row).join('')}</div>`):''}</div></div>`}
/* bruto de cada aumento, y si en total le ganó a la inflación */
function aumChart(H){const P=H.slice(-10),p0=P[0],u=P[P.length-1],to=u.k>NOWK?u.k:NOWK,g=(u.br/p0.br-1)*100,A=infAcc(mAdd(p0.k,-1),mAdd(to,-1)),inf=(A.f-1)*100,rl=((u.br/p0.br)/A.f-1)*100,ok=rl>=0;
 return`<div class="m" style="margin:0 0 6px">sueldo bruto en cada aumento</div>${paySvg(P,{kind:'bar',val:d=>d.br,lab:d=>d.p!=null?{t:(d.p<0?'−':'+')+Math.round(Math.abs(d.p))+'%',c:d.p<0?'var(--dn)':'var(--up)'}:null,xl:(d,x,yy)=>P.length>7?MES[+d.k.slice(5,7)-1].slice(0,1)+d.k.slice(2,4):MES[+d.k.slice(5,7)-1].toLowerCase()+' '+d.k.slice(2,4),aria:'Sueldo bruto en cada aumento',tip:d=>({t:MESL[+d.k.slice(5,7)-1]+' '+d.k.slice(0,4),r:[['var(--c1)','Bruto',money(d.br)]].concat(d.p!=null?[['','Aumento',pcS(d.p)]]:[])})})}
 ${svm(ok?'up':'us',ok?'up':'dn','Desde '+MESL[+p0.k.slice(5,7)-1].toLowerCase()+' '+p0.k.slice(0,4)+': '+pcS(g),pcs(Math.abs(rl))+(ok?' más':' menos'),'que la inflación','La inflación fue '+pcs(inf)+(A.est?' (en parte estimada)':''))}`}
function aumSheet(f0){const r0=[...(S.raises||[]),...(S.raisesH||[])].find(r=>r.f==f0),R=(S.raises||[]).filter(r=>r!=r0),now1=mAdd(NOWK,1)+'-01',br=b=>b?Math.round(b).toLocaleString('es-AR'):'';mfn=null;
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet dcsh" role="dialog" aria-modal="true" aria-label="Aumento de sueldo"><div class="shhd">${shI('up')}<div><h2>${r0?'Aumento':'Nuevo aumento'}</h2><div class="m" id="aub"></div></div></div>
 <div class="grid g2" style="gap:10px"><div><label for="au1">Nuevo sueldo bruto</label><input class="inp" inputmode="decimal" id="au1" value="${r0?br(r0.br):''}" placeholder="$"></div><div><label for="au2">o aumento %</label><input class="inp" inputmode="decimal" id="au2" placeholder="%"></div></div>
 <div style="margin-top:10px"><label for="au3">Primer cobro con el aumento</label><input class="inp" type="date" id="au3" value="${r0?r0.f:now1}"></div>
 <div class="shbig" id="aubig" style="margin-top:12px"><small>Neto por mes</small><b class="pos"></b><span></span></div><div id="aupv"></div>
 ${r0?`<button class="dl2" data-aumrm="${r0.f}">Eliminar aumento</button>`:''}<div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-aumsave="${r0?r0.f:'new'}">Guardar</button></div></div></div>`;
 const base=()=>aumPrev(($('#au3').value||now1).slice(0,7),r0&&r0.f),pc=()=>{const n=retNum($('#au1').value),b=base();$('#au2').disabled=!b;$('#au2').value=n&&b?String(Math.round((n/base()-1)*1000)/10).replace('.',','):''};
 const draw=()=>{const n=retNum($('#au1').value),f=$('#au3').value,k=f&&f.slice(0,7),big=$('#aubig'),b0=base();$('#aub').textContent=b0?'Antes: '+money(b0)+' de bruto':'Es el bruto más antiguo que cargás';if(k&&k<=aumLast()){big.hidden=true;$('#aupv').innerHTML=`<p class="note">Es anterior a tu último recibo: queda en la historia y no cambia la estimación.</p>`;return}if(!n||!k||!S.y[k.slice(0,4)]){big.hidden=true;$('#aupv').innerHTML='';return}big.hidden=false;
  const N=[...R.filter(r=>r.f.slice(0,7)!=k),{f,br:n}],e=sueEst(k,N),o=sueEst(k,R),y=+k.slice(0,4),d=e.neto-o.neto,t=sueTot(y,N),dt=t-sueTot(y,R),mk=[];for(let q=NOWK;S.y[q.slice(0,4)];q=mAdd(q,1)){const v=manAt(payRow(),q);if(v!=null&&!mk.includes(v))mk.push(v)}
  big.querySelector('b').textContent=money(e.neto);big.querySelector('span').textContent=`${d<0?'−':'+'}${money(Math.abs(d))} en mano, ${pcS((e.neto/o.neto-1)*100)}`;
  const sk=k.slice(5)<='07'?y+'-07':y+'-12';
  $('#aupv').innerHTML=pvBox([['Sueldo bruto',money(n)],e.ex>=1&&['Otros conceptos fijos','+'+money(e.ex)],['Jubilación, PAMI y obra social','−'+money(e.ap),'neg'],['Ganancias, estimado','−'+money(e.gan),'neg'],['Aguinaldo de '+MESL[+sk.slice(5)-1].toLowerCase(),money(sueSac(sk,N))],['Total '+y,money(t)+(Math.abs(dt)>=1?` <small class="${dt<0?'iow':'pos'}">${dt<0?'−':'+'}${money(Math.abs(dt))}</small>`:'')],mk.length&&['Reemplaza lo puesto a mano',mk.length==1?money(mk[0]):'varios montos']])};
 $('#au1').addEventListener('input',()=>{pc();draw()});$('#au2').addEventListener('input',()=>{const p=retNum($('#au2').value);$('#au1').value=p==null||!base()?'':br(base()*(1+p/100));draw()});$('#au3').addEventListener('input',()=>{pc();draw()});pc();draw()}
/* un cambio en los aumentos recalcula todo lo que falta cobrar, también lo que estaba puesto a mano */
function aumDone(t){relMan(payRow(),NOWK,{all:1});relMan(SAC_CFG.row,NOWK,{all:1});loanAuto();save();closeSheet();render();toast(t)}
function aumSave(f0){const br=retNum($('#au1').value),f=$('#au3').value;if(!br||br<=0)return toast('Poné el nuevo sueldo bruto');if(!f)return toast('Falta la fecha de cobro');const k=f.slice(0,7),old=k<=aumLast(),was=(S.raises||[]).some(r=>r.f==f0),no=r=>r.f!=f0&&r.f.slice(0,7)!=k;
 if(old){S.raisesH=(S.raisesH||[]).filter(no);S.raisesH.push({f,br});if(was){S.raises=S.raises.filter(no);return aumDone('Aumento guardado en la historia')}save();closeSheet();render();return toast('Aumento guardado en la historia')}
 if(!S.y[f.slice(0,4)])return toast('No hay datos cargados para '+f.slice(0,4));S.raisesH=(S.raisesH||[]).filter(no);
 S.raises=(S.raises||[]).filter(r=>r.f!=f0&&r.f.slice(0,7)!=f.slice(0,7));S.raises.push({f,br});S.raises.sort((a,b)=>a.f<b.f?-1:1);aumDone('Aumento guardado desde '+mFull(f.slice(0,7)))}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-suet],[data-aumv],[data-aumed],[data-aumsave],[data-aumrm]');if(!b||!S)return;e.stopPropagation();const d=b.dataset;if(d.aumed)return aumSheet(d.aumed);if(d.aumsave)return aumSave(d.aumsave);if(d.aumv){haptic();AUMV=d.aumv;const y=scrollY;render();return scrollTo(0,y)}if(d.aumrm){if((S.raisesH||[]).some(r=>r.f==d.aumrm)){S.raisesH=S.raisesH.filter(r=>r.f!=d.aumrm);save();closeSheet();render();return toast('Aumento eliminado')}S.raises=S.raises.filter(r=>r.f!=d.aumrm);return aumDone('Aumento eliminado')}haptic();SUET=d.suet;render();scrollTo(0,0)});
/* ---------- Resumen de cuenta de la comitente (PDF del broker): actualiza tenencias y saldos ---------- */
let CCUP=null;
function ccDetect(L){const T=L.join('\n');return /POSICION AL CIERRE/i.test(T)&&/INSTRUMENTO\s+CANTIDAD\s+MONEDA\s+PRECIO/i.test(T)}
const ccN=x=>{if(x==null)return null;x=String(x).replace(/\*/g,'').trim();if(!x)return null;const n=+x.replace(/\./g,'').replace(',','.');return isFinite(n)?n:null};
function ccParse(L){let st=-1,date=null;L.forEach((l,i)=>{const m=/POSICION AL CIERRE DEL\s+(\d{2})-(\d{2})-(\d{4})/i.exec(l);if(m){st=i;date=`${m[3]}-${m[2]}-${m[1]}`}});
 const R={date,rows:[],cash:[],total:null,mep:null,mv:[]};try{R.mv=ccMovs(L)}catch(e){}{const mm=/D[oó]lar MEP\s+([\d.]+,\d+)/i.exec(L.join('\n'));if(mm)R.mep=ccN(mm[1])}if(st<0)return R;
 const NUM='([\\d.]+,\\d+\\**)',rx=new RegExp('^(.*?)\\s+'+NUM+'\\s+(ARS|USD(?: CABLE| MEP)?)\\s+'+NUM+'\\s+'+NUM+'\\s+'+NUM+'\\s*$'),rxS=new RegExp('^(.*?)\\s+'+NUM+'\\s+SIN PRECIO');
 for(let i=st+1;i<L.length;i++){const l=L[i].trim();if(/^Total Posici[oó]n/i.test(l)){const m=/([\d.]+,\d+)\s*$/.exec(l);if(m)R.total=ccN(m[1]);break}
  if(!l||/^(INSTRUMENTO|RESUMEN DE CUENTA|Datos del cliente|CUIT|Nro de comitente|Desde |Fecha reporte|Cocos Capital|Le informamos|\*)/i.test(l))continue;
  const sm=/^Saldo\s+(ARS|USD CABLE|USD MEP)\s+([\d.]+,\d+)/i.exec(l);if(sm){R.cash.push({fx:/CABLE/i.test(sm[1])?'cable':/MEP/i.test(sm[1])?'mep':'ars',u:ccN(sm[2])});continue}
  let m=rx.exec(l),nopx=false;if(!m){m=rxS.exec(l);nopx=!!m}if(!m)continue;
  let name=m[1].trim();/* el nombre puede seguir en varios renglones: se suman hasta llegar al ticker entre paréntesis, que siempre va al final */
  for(let j=0;j<4&&!(j&&/\([^()]*\)$/.test(name));j++){const nx=(L[i+1]||'').trim();if(!nx||rx.test(nx)||rxS.test(nx)||/^Saldo|^Total|^Cocos|^Le informamos|^\*/i.test(nx)||!/\(|[A-Z]/.test(nx)||(!j&&/^\d/.test(nx)))break;name+=' '+nx;i++}
  const {tk,nm}=ccName(name);
  const q=ccN(m[2]),px=nopx?null:ccN(m[4]),totM=nopx?null:ccN(m[5]),tot=nopx?null:ccN(m[6]),cur=nopx?null:m[3].toUpperCase();
  /* la lámina sale del total en la moneda del precio (en los fondos en dólares el total en ARS está pasado al MEP) */
  const base=/^USD/.test(cur||'')?totM:tot;
  R.rows.push({tk:tk.trim(),nm,q,px,tot,totM,nopx,cur,per:ccPer(q,px,base)})}
 return R}
/* "NOMBRE (TICKER)" → ticker y nombre; lámina: cuántas unidades cubre el precio (1, 100 o 1000) */
function ccName(s){return{tk:(s.match(/\(([^()]*)\)\s*$/)||[])[1]||'',nm:s.replace(/\s*\([^()]*\)\s*(\([^()]*\))?\s*$/,'').replace(/\s*\([^()]*\)\s*$/,'').trim()}}
const ccPer=(q,px,tot)=>q&&px&&tot?Math.pow(10,Math.round(Math.log10(q*px/tot))):null;
/* ---------- Tenencias de Cocos en Excel (CSV separado por punto y coma): una fila por instrumento y los saldos al final ---------- */
const ccCsvIs=t=>/^\uFEFF?"?instrumento"?;"?cantidad"?;"?precio"?;/i.test(t);
function ccCsvParse(t,fname){const n=x=>{x=String(x||'').trim();return x?x.includes(',')?ccN(x):isFinite(+x)?+x:null:null};
 const W=t.replace(/^\uFEFF/,'').split(/\r?\n/).filter(l=>l.trim()).map(l=>l.split(';').map(c=>c.trim().replace(/^"|"$/g,''))),C={};W[0].forEach((h,i)=>C[h.toLowerCase()]=i);
 const R={date:null,rows:[],cash:[],total:0,mep:mepE(),mv:[],csv:1},cb=(Q&&Q.ccl)||(S.inv&&S.inv.cable)||R.mep,CX={ARS:['ars',1],USD:['mep',R.mep],EXT:['cable',cb]};let last='';
 W.slice(1).forEach(c=>{const g=k=>c[C[k]],q=n(c[1]);if(CX[c[0]]&&c.length<W[0].length){if(q!=null){const [fx,m]=CX[c[0]];R.cash.push({fx,u:q});R.total+=q*m}return}
  if(!c[0]||!(q>0))return;const {tk,nm}=ccName(c[0]),px0=n(g('precio')),nopx=g('missingprice')=='1'||!(px0>0),px=nopx?null:px0,tot=nopx?null:n(g('total')),cur=nopx?null:String(g('moneda')||'').toUpperCase(),d=g('precioasof')||'';if(d>last)last=d;
  if(tot)R.total+=tot*(cur=='USD'?R.mep:1);
  R.rows.push({tk:tk.trim(),nm,q,px,tot,totM:tot,nopx,cur,old:g('usedfallbackprice')=='1'?d||1:0,per:ccPer(q,px,tot)})});
 const m=/(20\d{2})(\d{2})(\d{2})/.exec(fname||'');R.date=m?`${m[1]}-${m[2]}-${m[3]}`:/^\d{4}-\d{2}-\d{2}$/.test(last)?last:TODAY;
 /* el archivo trae todos los saldos: el que no figura quedó en cero */
 if(R.cash.length)((S.inv&&S.inv.cash)||[]).forEach(z=>{if(z.u&&!R.cash.some(c=>c.fx==z.fx))R.cash.push({fx:z.fx,u:0})});
 return R}
/* devuelve true si el archivo era el Excel de Cocos (o una planilla que no se puede leer) y ya se ocupó */
async function ccSheetFile(file,buf){if(/\.xlsx?$/i.test(file.name)){toast('No pude leer esa planilla: subí el archivo de Cocos tal como lo bajás (.csv)');return true}
 const u=new Uint8Array(buf);if(u[0]==0x25&&u[1]==0x50)return false;let t=new TextDecoder().decode(u);if(t.includes('\uFFFD'))t=new TextDecoder('windows-1252').decode(u);
 if(ccCsvIs(t)){const R=ccCsvParse(t,file.name);if(R.rows.length)ccConfirm(R,null);else toast('No encontré tenencias en el archivo');return true}
 if(/\.csv$/i.test(file.name)){toast('No reconozco esa planilla: sirve la de tenencias de Cocos');return true}return false}
const CCACC='application/pdf,.pdf,.csv,text/csv,text/comma-separated-values,application/vnd.ms-excel';
const ccKey=t=>String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function ccKind(nm){return /^CEDEAR/i.test(nm)?'ced':/^FCI/i.test(nm)?'fci':/^ON\b/i.test(nm)?'on':/^(BONO|BOPREAL|LETRA|LECAP|BONTE)/i.test(nm)?'bono':'on'}
function ccMatch(R){const P=(S.inv&&S.inv.pos)||[],used=new Set(),H=new Map();
 /* 1) por ticker; 2) sin ticker (estructurados sin precio): misma cantidad y tipo estructurado */
 R.rows.forEach((r,i)=>{const k=ccKey(r.tk);if(!k)return;const h=P.find(x=>!used.has(x)&&ccKey(x.t)==k)||P.find(x=>!used.has(x)&&ccKey(x.t).length>=4&&k.startsWith(ccKey(x.t)));if(h){used.add(h);H.set(i,h)}});
 R.rows.forEach((r,i)=>{if(ccKey(r.tk))return;const c=P.filter(x=>!used.has(x)&&x.k=='est'&&x.q==r.q);if(c.length==1){used.add(c[0]);H.set(i,c[0])}});
 /* 3) las que un PDF anterior cargó sin ticker (X + nombre): mismo nombre; al aplicar recuperan el ticker */
 R.rows.forEach((r,i)=>{if(H.has(i))return;const h=P.find(x=>!used.has(x)&&x.t=='X'+ccKey(r.nm).slice(0,10));if(h){used.add(h);H.set(i,h)}});
 const out=R.rows.map((r,i)=>({r,h:H.get(i)||null})),miss=P.filter(x=>!used.has(x));return{out,miss}}
/* tenencia que quedó sin ticker: lo recupera, junto con el costo de la que se cerró por error en el mismo momento, y corrige las fotos anteriores */
const ccLost=(r,h)=>!!(h&&r.tk&&h.t=='X'+ccKey(r.nm).slice(0,10));
function ccRetag(r,h){const I=S.inv,old=h.t.slice(1),t=r.tk.replace(/\//g,'-'),k=(I.closed||[]).findIndex(z=>!z.real&&ccKey(z.t)==ccKey(r.tk)&&/^Ya no figura en el resumen/.test(z.nota||'')&&z.q==h.q);h.t=t;
 if(k>=0){const z=I.closed[k].h||{};if(z.cq>0&&!(h.cq>0)){h.cq=z.cq;h.cu=z.cu}I.closed.splice(k,1)}
 (S.ccs||[]).forEach(z=>{if(z.q&&z.q[old]!=null&&z.q[r.tk]==null){z.q[r.tk]=z.q[old];delete z.q[old]}})}
async function ccUpload(){let f=$('#ccfile');if(!f){f=document.createElement('input');f.type='file';f.id='ccfile';f.accept=CCACC;f.hidden=true;document.body.appendChild(f);
 f.addEventListener('change',async()=>{const file=f.files&&f.files[0];f.value='';if(!file)return;toast('Leyendo el resumen…');try{const buf=await file.arrayBuffer();if(await ccSheetFile(file,buf))return;const L=await pdfLines(buf);if(!ccDetect(L))return toast('No parece un resumen de cuenta de la comitente');ccConfirm(ccParse(L),null)}catch(e){toast('No pude leer el archivo: '+(e.message||e))}})}f.click()}
function ccConfirm(R,inb){if(!S.inv)S.inv={pos:[],cash:[]};const M=ccMatch(R),m=mepE();CCUP={R,M,inb};mfn=null;
 const fq=q=>q.toLocaleString('es-AR',{maximumFractionDigits:2});
 M.out.forEach((o,i)=>o.i=i);const chg=M.out.filter(o=>o.h&&o.h.q!=o.r.q),nw=M.out.filter(o=>!o.h),eq=M.out.filter(o=>o.h&&o.h.q==o.r.q);
 const seen=(S.inv&&S.inv.mvs)||{},MVN=(R.mv||[]).filter(v=>!seen[v.n]),OPS=MVN.filter(v=>v.ty=='buy'||v.ty=='sell'),INF=MVN.filter(v=>v.ty!='buy'&&v.ty!='sell'),fx2=v=>v.cur=='ARS'?money(Math.abs(v.x)):'US$ '+f2u(Math.abs(v.x));
 const grp=(t,n,cls,sub,body)=>n?`<div class="ckh"><div><b>${t} (${n})</b>${sub?`<small>${sub}</small>`:''}</div>${cls&&n>1?`<button class="btn" data-ccall="${cls}">Todas / ninguna</button>`:''}</div><div class="ckl">${body}</div>`:'';
 const ck=(cls,at,on,t,sub,val,vc)=>`<label class="opck"><input type="checkbox" class="${cls}" ${at}${on?' checked':''}><span><b>${t}</b><small>${sub}</small></span>${val?`<em class="${vc||''}">${val}</em>`:''}</label>`;
 const mvT=v=>v.ty=='buy'?(/suscrip/i.test(v.c)?'Suscripción':'Compra'):(/rescate/i.test(v.c)?'Rescate':'Venta'),px=v=>v.cur=='ARS'?'$ '+f2u(v.px):'US$ '+f2u(v.px);
 const LST=M.out.filter(o=>ccLost(o.r,o.h)),NP=R.csv?M.out.filter(o=>o.r.nopx||o.r.old):[];
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet dcsh" role="dialog" aria-modal="true" aria-label="Confirmar resumen de Cocos"><div class="shhd"><span class="shlg" style="--b:#2563eb">C</span><div><h2>Resumen de Cocos</h2><div class="m">${R.date?'al '+fd(R.date)+' · ':''}${R.rows.length} instrumentos</div></div></div>
 <div class="shbig"><small>Total de la posición</small><b>${R.total?money(R.total):'—'}</b><span>${R.total&&m?'US$ '+f2u(R.total/m)+' al MEP de hoy':''}</span></div>
 <p class="note">Lo que destildes queda como está.${R.csv?' El Excel no trae compras ni ventas: para el precio promedio, subí también el PDF.':''}</p>
 ${grp('Recuperan su ticker',LST.length,'','Un PDF anterior las cargó sin ticker',LST.map(o=>`<div class="stat"><span>${esc(o.r.nm)}</span><b>${esc(o.r.tk)}</b></div>`).join(''))}
 ${grp('Cambian de cantidad',chg.length,'ccch','',chg.map(o=>ck('ccch',`data-i="${o.i}"`,1,esc(o.h.t),fq(o.h.q)+' → '+fq(o.r.q),(o.r.q>o.h.q?'+':'−')+fq(Math.abs(o.r.q-o.h.q)),o.r.q>o.h.q?'pos':'neg')).join(''))}
 ${grp('Nuevas en tu cartera',nw.length,'ccnw','',nw.map(o=>ck('ccnw',`data-i="${o.i}"`,1,esc(o.r.tk||o.r.nm),esc(o.r.tk?o.r.nm:'sin ticker'),fq(o.r.q))).join(''))}
 ${grp('Compras y ventas',OPS.length,'ccmv','Arman tu precio promedio y tus tenencias cerradas',OPS.map(v=>ck('ccmv',`data-n="${esc(v.n)}"`,1,mvT(v)+' · '+esc(v.tk||v.esp||''),fd(v.d).slice(0,5)+' · '+fq(v.q)+' a '+px(v),fx2(v))).join(''))}
 ${grp('Ya no figuran',M.miss.length,'','Tildalas para pasarlas a cerradas',M.miss.map((x,i)=>ck('ccrm',`data-i="${i}"`,0,esc(x.t),esc(x.n||''),fq(x.q))).join(''))}
 <h3 class="sth">Saldos que se actualizan</h3>${pvBox(R.cash.length?R.cash.map(c=>[c.fx=='ars'?'Pesos':c.fx=='mep'?'USD MEP':'USD Cable',c.fx=='ars'?money(c.u):'US$ '+f2u(c.u)]):[['El resumen no trae saldos.']])}
 <label class="opck"><input type="checkbox" id="ccpx" checked><span><b>Usar los precios del resumen</b><small>solo donde no haya precio en vivo</small></span></label>
 ${NP.length?`<details class="cdet"><summary><span>Sin precio al día (${NP.length})</span><b></b></summary>${NP.map(o=>`<div class="stat"><span>${esc(o.h?o.h.n||o.h.t:o.r.nm)}</span><b>${o.r.nopx?'Cocos no informa':'precio del '+fd(o.r.old)}</b></div>`).join('')}<p class="note">Conservan el precio que ya tenías en la app.</p></details>`:''}
 ${INF.length?`<details class="cdet"><summary><span>Otros movimientos (${INF.length})</span><b></b></summary>${INF.map(v=>`<div class="stat"><span>${fd(v.d).slice(0,5)} · ${v.ty=='out'?'Retiro a tu banco':v.ty=='in'?'Ingreso':esc(v.c||'')+(v.tk?' '+esc(v.tk):'')}</span><b>${fx2(v)}</b></div>`).join('')}</details>`:''}
 ${eq.length?`<details class="cdet"><summary><span>Sin cambios (${eq.length})</span><b></b></summary>${eq.map(o=>`<div class="stat"><span>${esc(o.h.t)}</span><b>${fq(o.r.q)}</b></div>`).join('')}</details>`:''}
 ${docFt(inb,'ccdel','ccsave','Actualizar')}</div></div>`;
 const cnt=()=>{const e=$('#dcok');if(!e)return;const n=document.querySelectorAll('.ccch:checked,.ccnw:checked,.ccmv:checked,.ccrm:checked').length;e.textContent=n?`Aplicar ${n} ${n==1?'cambio':'cambios'}`:'Actualizar saldos'};
 const sh1=$('.dcsh');sh1.addEventListener('change',cnt);sh1.addEventListener('click',()=>setTimeout(cnt,0));cnt()}
/* ---------- Movimientos del resumen de Cocos: compras y ventas → precio promedio y tenencias cerradas ---------- */
const MVNOISE=/^(Cocos Capital|RESUMEN DE CUENTA|Datos del cliente|CUIT|Nro de comitente|Desde |Fecha reporte|FECHA|CONC|Saldo al|Le informamos|MOVIMIENTOS|INCREMENTOS|INSTRUMENTO|POSICION|\*)/i;
function ccMovs(L){const st=L.findIndex(l=>/^MOVIMIENTOS\s*$/i.test(l.trim()));if(st<0)return[];const out=[];const NUM='(-?[\\d.]+,\\d+)';
 const rx=new RegExp('^(\\d{2}-\\d{2}-\\d{4})\\s+(\\d{2}-\\d{2}-\\d{4})\\s+(.+?)\\s+-\\s+(?:(\\d{5,})\\s+)?(.*?)\\s+'+NUM+'\\s+'+NUM+'\\s+'+NUM+'\\s*$');
 const rxP=new RegExp('^(\\d{2}-\\d{2}-\\d{4})\\s+(\\d{2}-\\d{2}-\\d{4})\\s+(.+?)\\s+-\\s+(\\d+)\\s+(ARS|USD(?: MEP| CABLE)?)\\s+'+NUM+'\\s*$','i');
 const iso=d=>d.slice(6)+'-'+d.slice(3,5)+'-'+d.slice(0,2);
 for(let i=st+1;i<L.length;i++){const l=L[i].trim();if(/^MOVIMIENTOS POR ESPECIE/i.test(l))break;
  let m=rxP.exec(l);if(m){out.push({liq:iso(m[1]),d:iso(m[2]),c:m[3].trim(),n:m[4],cur:m[5].toUpperCase(),x:ccN(m[6]),ty:/orden de pago|transferencia/i.test(m[3])?'out':/dep[oó]sito|ingreso/i.test(m[3])?'in':'otro'});continue}
  m=rx.exec(l);if(!m)continue;let esp=m[5],nro=m[4]||'';for(let j=i+1;j<L.length;j++){const nx=L[j].trim();if(!nx||/^\d{2}-\d{2}-\d{4}/.test(nx)||/^MOVIMIENTOS POR/i.test(nx))break;if(MVNOISE.test(nx))continue;const nm=/^(\d{5,})\s*(.*)$/.exec(nx);if(nm&&!nro){nro=nm[1];esp+=' '+nm[2]}else esp+=' '+nx;i=j}
  const c=m[3].trim(),tk=((esp.match(/\(([^()]*)\)\s*$/)||[])[1]||'').trim(),cur=/cable/i.test(c)?'USD CABLE':/d[oó]lar mep|\busd\b/i.test(c)?'USD MEP':'ARS';
  const ty=/^compra|suscrip/i.test(c)?'buy':/^venta|rescate/i.test(c)?'sell':/renta|amortiz|dividend|cup[oó]n/i.test(c)?'inc':'otro';
  out.push({liq:iso(m[1]),d:iso(m[2]),c,n:nro||(m[2]+c+m[6]),esp:esp.replace(/\s*\([^()]*\)\s*$/,'').trim(),tk,q:Math.abs(ccN(m[6])),px:ccN(m[7]),x:ccN(m[8]),cur,ty})}
 return out}
/* aplica compras y ventas nuevas (cada comprobante una sola vez): costo promedio en US$ y ventas al historial con el precio real */
function ccMovApply(R,only){const I=S.inv,MV=R.mv||[];if(!MV.length)return null;I.mvs=I.mvs||{};const mep=R.mep||mepE(),res={b:0,s:0,cl:[],out:0};
 const usdOf=v=>v.cur=='ARS'?Math.abs(v.x)/mep:Math.abs(v.x),find=tk=>I.pos.find(h=>ccKey(h.t)==ccKey(tk)||ccKey(dtk(h))==ccKey(tk));
 MV.slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0).forEach(v=>{if(I.mvs[v.n])return;if(only&&(v.ty=='buy'||v.ty=='sell')&&!only.has(v.n))return;I.mvs[v.n]=v.d;
  if(v.ty=='out'){res.out+=Math.abs(v.x);return}if(!v.tk||(v.ty!='buy'&&v.ty!='sell'))return;const h=find(v.tk),u=usdOf(v),mn=opMatch(v);I.mlog=I.mlog||[];I.mlog.push({d:v.d,t:v.tk,ty:v.ty,q:v.q,u:Math.round(u*100)/100});if(I.mlog.length>400)I.mlog.splice(0,I.mlog.length-400);
  if(v.ty=='buy'){if(h){if(mn){if(h.cq>0)h.cu=Math.max(0,h.cu+u-mn.u)}else{h.cq=(h.cq||0)+v.q;h.cu=(h.cu||0)+u}}res.b++;return}
  // venta o rescate: sale al costo promedio
  let avg=null;if(mn)avg=mn.c!=null?mn.c/((h&&h.per)||((I.closed||[]).find(r=>ccKey(r.t)==ccKey(v.tk))||{}).per||1):null;else if(h&&h.cq>0){avg=h.cu/h.cq;const q=Math.min(v.q,h.cq);h.cu=Math.max(0,h.cu-avg*q);h.cq=Math.max(0,h.cq-q)}
  res.s++;if(/rescate/i.test(v.c))return; // los rescates de fondos son liquidez, no van al historial
  const per=(h&&h.per)||((I.closed||[]).find(r=>r.t&&ccKey(r.t)==ccKey(v.tk))||{}).per||(/^(ON|BONO|BOPREAL|LETRA)/i.test(v.esp)?100:1);
  const px=v.cur=='ARS'?v.px/mep:v.px,uu=Math.round(u*100)/100,cost=avg!=null?Math.round(avg*per*1e4)/1e4:null;
  I.closed=I.closed||[];const ex=I.closed.find(r=>ccKey(r.t)==ccKey(v.tk)&&!r.real&&Math.abs(Date.parse(r.d)-Date.parse(v.d))<20*864e5);
  if(ex){ex.q=v.q;ex.px=Math.round(px*1e4)/1e4;ex.d=v.d;ex.u=uu;ex.real=1;if(cost!=null)ex.cost=cost;ex.nota='Venta del '+fd(v.d)+' tomada del resumen de Cocos (precio real).'}
  else I.closed.unshift({id:Date.now()+res.s,t:(h&&h.t)||v.tk,tk:h?dtk(h):v.tk,n:(h&&h.n)||v.esp,k:(h&&h.k)||ccKind(v.esp),per,q:v.q,px:Math.round(px*1e4)/1e4,d:v.d,cost,nota:'Venta del '+fd(v.d)+' tomada del resumen de Cocos.',u:uu,cash:0,all:!h||!(h.q>0),real:1,h:h?{...h}:null});
  res.cl.push(v.tk)});
 return res}
/* costo promedio y resultado de una tenencia (solo si el costo cubre toda la cantidad) */
function costOf(h){if(!(h.cq>0)||!(h.cu>0))return null;const avg=h.cu/h.cq,full=h.cq>=h.q*0.999,e=pq(h),v=e.pu!=null?h.q*e.pu/(h.per||1):null,c=avg*h.q;
 return{avg:avg*(h.per||1),full,cq:h.cq,res:full&&v!=null?v-c:null,pct:full&&v!=null&&c?(v/c-1)*100:null}}
function ccSave(){const {R,M:M0,inb}=CCUP||{};if(!R)return;if(!S.inv)S.inv={pos:[],cash:[]};const I=S.inv,mep0=R.mep||mepE(),usePx=$('#ccpx')&&$('#ccpx').checked;
 /* se vuelve a emparejar contra la cartera actual: mientras revisabas, la sincronización pudo haber recargado los datos y las tenencias viejas ya no son las que se guardan */
 const M=ccMatch(R),rm=[...document.querySelectorAll('.ccrm:checked')].map(c=>M0.miss[+c.dataset.i]).map(x=>x&&(I.pos.includes(x)?x:I.pos.find(z=>z.t==x.t))).filter(x=>x&&M.miss.includes(x));
 const pick=(cls,i)=>{const e=document.querySelector(`.${cls}[data-i="${i}"]`);return !e||e.checked};
 let nAdd=0,nChg=0;const nTk=[];M.out.forEach(({r,h},oi)=>{if(!h&&!pick('ccnw',oi))return;if(h){if(ccLost(r,h)){ccRetag(r,h);nTk.push(h.t)}if(h.q!=r.q&&pick('ccch',oi)){h.q=r.q;nChg++}/* fondos en dólares: el valor de la cuotaparte del resumen va tal cual, en US$ (no se convierte al MEP) */if(r.px&&/^USD/.test(r.cur||'')&&(h.k=='fci'||/^FCI/i.test(r.nm))){h.pu=Math.round(r.px*(h.per||1)/(r.per||1)*1e6)/1e6;h.mt=Date.now();h.pusrc='resumen';h.pud=R.date||TODAY}else if(usePx&&r.px&&!r.old&&(h.stale||!h.p||!pq(h).live)&&h.pu==null){h.p=r.px*(h.per||1)/(r.per||h.per||1);h.pp=null;h.stale=0}if(r.px)h.pb=r.px}else{const usdF=r.px&&/^USD/.test(r.cur||'')&&/^FCI/i.test(r.nm);const t=r.tk?r.tk.replace(/\//g,'-'):'X'+ccKey(r.nm).slice(0,10);const np={t,k:ccKind(r.nm),n:r.nm,q:r.q,per:r.per||(/^(ON|BONO|BOPREAL)/i.test(r.nm)?100:1),p:usdF?null:(r.px||0),pp:usdF?null:(r.px||0)};if(usdF){np.pu=Math.round(r.px/(r.per||1)*np.per*1e6)/1e6;np.mt=Date.now();np.pusrc='resumen';np.pud=R.date||TODAY}I.pos.push(np);nAdd++}});
 if(rm.length){I.closed=I.closed||[];rm.forEach((x,j)=>{const per=x.per||1,px=pq(x).pu||0,snap={...x};delete snap.pu;delete snap.mt;delete snap.man;I.closed.unshift({id:Date.now()+j,t:x.t,tk:dtk(x),n:x.n||'',k:x.k,per,q:x.q,px,d:R.date||TODAY,cost:null,nota:'Ya no figura en el resumen del '+fd(R.date||TODAY)+(px?'; precio de venta estimado con la última cotización, corregilo si querés':''),u:Math.round(x.q*px/per*100)/100,cash:0,all:true,h:snap})});I.pos=I.pos.filter(x=>!rm.includes(x))}
 if(R.cash.length){I.cash=I.cash||[];R.cash.forEach(c=>{const x=I.cash.find(z=>z.fx==c.fx);if(x)x.u=c.u;else I.cash.push({fx:c.fx,n:'Saldo '+(c.fx=='ars'?'ARS':c.fx=='mep'?'USD MEP':'USD Cable'),u:c.u})})}
 const mvOk=new Set([...document.querySelectorAll('.ccmv')].filter(c=>c.checked).map(c=>c.dataset.n)),mvAll=!document.querySelector('.ccmv');let mr=null;try{mr=ccMovApply(R,mvAll?null:mvOk)}catch(e){logErr&&logErr('ccMovApply: '+e.message)}
 /* el MEP del resumen: sin esto, hasta la próxima cotización todo se pasaba con uno viejo */
 I.mep=mep0;I.asof=R.date||TODAY;I.mt=Date.now();
 if(!S.ccs)S.ccs=[];const snap={d:R.date,tot:R.total,mep:mep0,q:Object.fromEntries(R.rows.map(r=>[r.tk||ccKey(r.nm).slice(0,10),r.q])),cash:R.cash};const ex=S.ccs.findIndex(z=>z.d==R.date);if(ex>=0)S.ccs[ex]=snap;else S.ccs.push(snap);S.ccs.sort((a,b)=>a.d<b.d?-1:1);
 CCUP=null;save();closeSheet();sec='i';render();const msg=`Cartera actualizada: ${nChg} cambios${nTk.length?', '+nTk.join(', ')+' con su ticker':''}${nAdd?', '+nAdd+' nuevas':''}${rm.length?', '+rm.length+' quitadas':''}${mr&&(mr.b||mr.s)?` · movimientos: ${mr.b} compras, ${mr.s} ventas/rescates${mr.cl.length?' ('+mr.cl.join(', ')+' al historial con precio real)':''}`:''}`;if(inb)tcInDel(inb).then(()=>toast(msg));else toast(msg)}
/* ---------- Gestión · Historial de la comitente ---------- */
function ccDiffs(){const C=S.ccs||[],out=[];for(let i=1;i<C.length;i++){const a=C[i-1].q||{},b=C[i].q||{},ks=new Set([...Object.keys(a),...Object.keys(b)]),ch=[];
 ks.forEach(k=>{const x=a[k]||0,y=b[k]||0;if(Math.abs(y-x)>1e-6)ch.push({k,x,y,d:y-x})});ch.sort((p,q)=>Math.abs(q.d)-Math.abs(p.d));out.push({d:C[i].d,from:C[i-1].d,ch})}return out.reverse()}
function vCom(){const C=S.ccs||[],u=z=>z&&z.tot&&z.mep?z.tot/z.mep:0,CCI=tcInOf('cart');
 let h=CCI.length?`<button class="card tcinb" data-tcin="cart"><span><b>Llegó el resumen de tu comitente desde Compartir</b><small>Tocá para revisar los cambios y actualizar la cartera</small></span><span class="pill up">Revisar</span></button>`:'';
 if(!C.length)return h+emptyS(EIC.doc,'Todavía no cargaste resúmenes','Cada vez que cargues el resumen de cuenta de tu comitente se guarda una foto: total y cantidades.')+`<button class="btn pr" data-ccup="1" style="width:100%;margin-top:10px">+ Cargar tenencias (Excel o PDF)</button>`;
 const l=C[C.length-1],pr=C[C.length-2],dv=pr?u(l)-u(pr):null,age=Math.round((new Date(TODAY)-new Date(l.d))/864e5);
 h+=sumHero({k:'Total de la comitente',big:'US$ '+nfu.format(Math.round(u(l))),sub:`resumen al ${fd(l.d)}${age>0?' · hace '+age+(age==1?' día':' días'):''} · ${money(l.tot)}`,st:[['vs resumen anterior',dv==null?'—':(dv>=0?'+':'−')+usd(Math.abs(dv))+' · '+((dv>=0?'+':'−')+Math.abs(dv/u(pr)*100).toFixed(1).replace('.',',')+'%'),dv==null?'':dv>=0?'pos':'neg'],['Resúmenes cargados',String(C.length)],['Primer resumen',fd(C[0].d)]]});
 if(age>30)h+=`<div class="card" style="margin-top:10px"><b>Pasó más de un mes del último resumen.</b> <span class="mutc">Cargá uno nuevo para mantener las cantidades al día.</span></div>`;
 h+=`<button class="btn pr" data-ccup="1" style="width:100%;margin:10px 0 0">+ Cargar tenencias (Excel o PDF)</button>`;
 /* gráfico: total en USD por resumen */
 const D=C.slice(-12),W=Math.round(Math.max(300,Math.min(760,(($('#app')||{}).clientWidth||400)-56))),H=150,L=46,Rr=6,T0=18,B=20,mx0=Math.max(1,...D.map(u)),tk=ticks(0,mx0),mx=tk[tk.length-1],Y=q=>T0+(1-q/mx)*(H-T0-B),bw=(W-L-Rr)/Math.max(D.length,6),bW=Math.min(22,bw*.6),X=i=>L+bw*i+bw/2;
 let sv='';tk.forEach(q=>{sv+=`<line class="gl" x1="${L}" x2="${W-Rr}" y1="${Y(q)}" y2="${Y(q)}"/><text class="ax" x="${L-8}" y="${Y(q)+3}" text-anchor="end">${short(q)}</text>`});
 D.forEach((z,i)=>{const v=u(z),cx=X(i),p=D[i-1],dd=p&&u(p)?(v/u(p)-1)*100:null;sv+=`<g class="bc" data-tip="${tipA({t:'Resumen al '+fd(z.d),r:[['var(--c1)','Total','US$ '+nfu.format(Math.round(v))],['','En pesos',money(z.tot)]].concat(dd!=null?[['','vs anterior',(dd>=0?'+':'−')+Math.abs(dd).toFixed(1).replace('.',',')+'%']]:[])})}"><rect class="band" x="${cx-bw/2+1}" y="${T0}" width="${bw-2}" height="${H-T0-B}" rx="6"/><path d="${rtop(cx-bW/2,Y(v),bW,Y(0)-Y(v),4)}" style="fill:var(--c1)"/>${i==D.length-1?`<text x="${cx}" y="${Y(v)-6}" text-anchor="middle" style="font:600 11px var(--sans);fill:var(--fg)">${short(v)}</text>`:''}<text class="ax" x="${cx}" y="${H-5}" text-anchor="middle">${fd(z.d).slice(0,5)}</text></g>`});
 h+=`<div class="chart dchw" style="margin-top:12px"><h3>Total por resumen · USD</h3><div class="m" style="margin:0 0 6px">valuado al MEP que informa cada resumen</div><svg class="dch" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%;height:auto" role="img" aria-label="Total de la comitente por resumen">${sv}</svg></div>`;
 /* operaciones detectadas */
 const Df=ccDiffs(),fq=q=>Math.abs(q).toLocaleString('es-AR',{maximumFractionDigits:2}),nm=k=>{const x=(S.inv.pos||[]).find(p=>p.t==k||ccKey(p.t)==ccKey(k));return x&&x.n?x.n:''};
 h+=`<div class="sec" style="margin-top:12px"><h3 style="margin:0 0 4px">Compras y ventas detectadas</h3><div class="m" style="margin:0 0 8px">Diferencias de cantidad entre un resumen y el siguiente</div>${Df.length?Df.map(p=>`<details class="cdet"${p===Df[0]?' open':''}><summary><span>${fd(p.from).slice(0,5)} → ${fd(p.d).slice(0,5)}</span><b>${p.ch.length?p.ch.length+(p.ch.length==1?' cambio':' cambios'):'sin cambios'}</b></summary>${p.ch.map(c=>`<div class="stat"><span>${esc(c.k)}${nm(c.k)?` <small class="mutc">· ${esc(nm(c.k))}</small>`:''}${!c.x?' <span class="pill up">nueva</span>':!c.y?' <span class="pill dn">salió</span>':''}</span><b class="${c.d>0?'pos':'neg'}">${c.d>0?'+':'−'}${fq(c.d)}</b></div>`).join('')||'<div class="m">Mismas cantidades.</div>'}</details>`).join(''):'<div class="m">Aparecen cuando cargues el segundo resumen.</div>'}</div>`;
 return h}
/* ---------- Agua (Debitia): la función lee el total el 1° de cada mes; acá se vuelca en Gastos ---------- */
let AG=(()=>{try{return JSON.parse(localStorage.getItem('fin-agua')||'null')}catch(e){return null}})();
const aguaRow=()=>(S&&S.agua&&S.agua.row)||'Agua Natural y Soda';
async function aguaLoad(){if(!SB||!SESSION||!S||!S.agua||!S.agua.url)return;try{const r=await qs(SB.from('docs').select('data').eq('id','agua').maybeSingle());const d=r&&r.data&&r.data.data;if(d&&d.v&&(!AG||AG.at!=d.at)){AG=d;try{localStorage.setItem('fin-agua',JSON.stringify(AG))}catch(e){}if(loanAuto())render()}}catch(e){}}
function aguaAuto(){if(!S||!S.y||!AG||!AG.v||!AG.m||!S.agua||!S.agua.url)return false;let ch=false;const n=aguaRow(),v=Math.round(AG.v),at=+new Date(AG.at)||0;
 if(at&&at>(S.agAt||0)){if(S.agAt)relMan(n,AG.m,{run:1});S.agAt=at;ch=true}
 Object.keys(S.y).map(Number).sort().forEach(y=>{const x=S.y[y].find(z=>z.n==n);if(!x)return;for(let i=0;i<12;i++){const k=ymK(y,i);if(k<AG.m||x.p[i])continue;if(Math.round(x.a[i]||0)!=v){x.a[i]=v;ch=true}}});return ch}
function aguaDesc(x,k){if(!AG||!S.agua||!S.agua.url||x.n!=aguaRow()||k<AG.m)return'';return k==AG.m?`Según Debitia · leído el ${fd(new Date(AG.at).toISOString().slice(0,10)).slice(0,5)}${AG.from&&AG.to?' · '+fd(AG.from).slice(0,5)+' al '+fd(AG.to).slice(0,5):''}`:'Estimado · igual al último de Debitia'}
async function aguaNow(){toast('Consultando Debitia…');let r=null;try{r=await fnCallN('alertas',{op:'agua'})}catch(e){return toast('No pude leer Debitia: actualizá la función de alertas (Estado → función)')}if(r&&r.v){AG=r;try{localStorage.setItem('fin-agua',JSON.stringify(AG))}catch(e){}loanAuto();render();toast('Agua: '+money(r.v))}else toast('No pude leer Debitia'+(r&&r.err?': '+r.err:'')+'. ¿Actualizaste la función?')}
function aguaCard(){const A=S.agua||{};return`<div class="card" style="margin-top:12px"><div class="hrow2" style="margin:0"><div><b>Agua · Debitia</b><div class="m" style="margin:2px 0 0">${A.url?(AG&&AG.v?`${money(AG.v)} · leído el ${fd(new Date(AG.at).toISOString().slice(0,10))} → va a “${esc(aguaRow())}” desde ${MESL[+AG.m.slice(5,7)-1].toLowerCase()}`:'Todavía no se leyó. Se lee solo el 1° de cada mes.'):'Sin link cargado'}</div></div>${A.url?'<button class="btn" data-aguanow="1">↻ Leer ahora</button>':''}</div>
 <div class="m" style="margin:8px 0 0">El 1° de cada mes se toma el total de tu cuenta y los meses siguientes se estiman con ese mismo monto. <button class="spl-l" style="display:inline;margin:0" data-aguaset="1">${A.url?'Cambiar link':'Cargar link'}</button></div></div>`}
function billUpload(){let f=$('#blfile');if(!f){f=document.createElement('input');f.type='file';f.id='blfile';f.accept='application/pdf,.pdf';f.hidden=true;document.body.appendChild(f);
 f.addEventListener('change',async()=>{const file=f.files&&f.files[0];f.value='';if(!file)return;toast('Leyendo la factura…');try{const L=await pdfLines(await file.arrayBuffer()),pv=billDetect(L);if(!pv)return toast('No reconozco esta factura todavía. Mandámela y la agrego.');const B=billParse(L,pv);B.file=file.name;billConfirm(B,null)}catch(e){toast('No pude leer el PDF: '+(e.message||e))}})}f.click()}
function billConfirm(B,inb){const pv=BILLP[B.prov],c=billCfg(B.prov),v=x=>x==null?'':String(x).replace('.',','),two=pv.l1!=pv.l2;BLUP={B,inb,pick:c.pick==2?2:1};
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet dcsh" role="dialog" aria-modal="true" aria-label="Confirmar factura"><div class="shhd"><span class="shlg" style="--b:${pv.lg.bg}">${pv.lg.t}</span><div><h2>${esc(billNm(B.prov))}</h2><div class="m">${billPer(B)||'Factura'}</div></div></div>
 <div class="shbig" id="dcbig"><small>A pagar</small><b></b><span></span></div>
 <div class="pks" id="blpk"></div><div id="dcpv"></div>
 ${B.parts.length?`<details class="cdet"><summary><span>Detalle de la factura</span><b></b></summary>${B.parts.map(([n,a])=>`<div class="stat"><span>${esc(n)}</span><b>${money(a)}</b></div>`).join('')}</details>`:''}
 <details class="cdet"${B.v1&&B.a1?'':' open'}><summary><span>${B.v1&&B.a1?'Corregir datos':'Completá lo que falta'}</span><b></b></summary>
 <div class="grid g2"><div><label for="bl1">${pv.l1}</label><input class="inp" type="date" id="bl1" value="${B.v1||''}"></div><div><label for="bl2">Monto</label><input class="inp" inputmode="decimal" id="bl2" value="${v(B.a1)}"></div>
 <div${two?'':' hidden'}><label for="bl3">${pv.l2}</label><input class="inp" type="date" id="bl3" value="${B.v2||''}"></div><div${two?'':' hidden'}><label for="bl4">Monto</label><input class="inp" inputmode="decimal" id="bl4" value="${v(B.a2)}"></div></div></details>
 ${docFt(inb,'blindel','blsave','Cargar')}</div></div>`;
 const draw=()=>{const g=i=>$('#'+i).value,v1=g('bl1'),a1=retNum(g('bl2')),v2=g('bl3'),a2=retNum(g('bl4')),dos=two&&!!v2&&a2>0,n=dos&&BLUP.pick==2?2:1,d=n==2?v2:v1,a=n==2?a2:a1,k=d&&d.slice(0,7),bg=$('#dcbig'),now=k&&rowNow(c.row,k);
  bg.querySelector('b').textContent=a?money(a):'—';bg.querySelector('span').textContent=d?'vence el '+fd(d):'falta el vencimiento';
  $('#blpk').hidden=!dos;$('#blpk').innerHTML=dos?[[1,pv.l1,v1,a1],[2,pv.l2,v2,a2]].map(([i,l,dd,m])=>`<button type="button" class="pk${n==i?' on':''}" data-pk="${i}" aria-pressed="${n==i}"><small>${l}</small><b>${m?money(m):'—'}</b><span>${dd?fd(dd):'sin fecha'}</span></button>`).join(''):'';
  $('#dcpv').innerHTML=pvBox([['Va a Gastos',esc(c.row)],k&&['Mes',MESL[+k.slice(5,7)-1]+' '+k.slice(0,4)],!B.who&&now&&now.a>0&&!now.p&&Math.round(now.a)!=Math.round(a||0)&&['Reemplaza el estimado de',money(now.a)],now&&now.p&&['Ese mes ya figura pagado: el monto de Gastos no cambia.'],B.deuda&&['Deuda anterior',money(B.deuda),'neg'],dos&&['La fecha que elijas queda para las próximas facturas.']]);
  $('#dcok').textContent=a?'Cargar '+money(a):'Cargar'};
 $('#blpk').addEventListener('click',e=>{const b=e.target.closest('[data-pk]');if(b){BLUP.pick=+b.dataset.pk;draw()}});
 ['bl1','bl2','bl3','bl4'].forEach(i=>$('#'+i).addEventListener('input',draw));draw()}
function billSave(){const {B,inb}=BLUP||{};if(!B)return;const n=x=>retNum(x);B.v1=$('#bl1').value||null;B.a1=n($('#bl2').value);B.v2=$('#bl3').value||null;B.a2=n($('#bl4').value);
 if(!B.v1||!B.a1)return toast('Faltan el vencimiento o el total');const L=billS();L.cfg[B.prov]=Object.assign(L.cfg[B.prov]||{},{pick:BLUP.pick==2?2:1});
 if(B.prov=='arba'&&B.orig){const k=B.a1/B.orig;if(k>0.5&&k<1)L.cfg.arba.k=Math.round(k*1e5)/1e5;else if(Math.abs(k-1)<1e-4)delete L.cfg.arba.k}
 const ex=L.list.find(z=>z.prov==B.prov&&z.per&&z.per==B.per&&(z.who||'')==(B.who||''));B.id=ex?ex.id:'b'+Date.now().toString(36);B.at=Date.now();if(ex)L.list[L.list.indexOf(ex)]=B;else L.list.push(B);
 L.list.sort((a,b)=>(a.v1||'')<(b.v1||'')?-1:1);
 {const P=billPay(B),c=billCfg(B.prov);if(P.d)relMan(c.row,P.d.slice(0,7),{run:(S.ipc||[]).some(z=>z.n==c.row)})}
 BLUP=null;loanAuto();save();closeSheet();FACV='fac';sec='g';tab=docBk('fac',inb);const P=billPay(B);yr=+P.d.slice(0,4);mo=+P.d.slice(5,7)-1;render();
 if(inb)tcInDel(inb).then(()=>toast(TCIN.length?'Guardada. Quedan '+TCIN.length+' por cargar':'Factura guardada: Gastos actualizado'));else toast('Factura guardada: Gastos actualizado')}
function vFac(){mchDraw();const L=billS().list,k=ymK(yr,mo),M=L.filter(b=>{const P=billPay(b);return P.d&&P.d.slice(0,7)==k}),tot=M.reduce((a,b)=>a+(billPay(b).a||0),0);
 const paid=b=>{const c=billCfg(b.prov),P=billPay(b),x=S.y[P.d.slice(0,4)]&&S.y[P.d.slice(0,4)].find(z=>z.n==c.row);return!!(x&&x.p[+P.d.slice(5,7)-1])};
 const FI=tcInOf('fac');let h=FI.length?`<button class="card tcinb" data-tcin="fac"><span><b>${FI.length==1?'Llegó 1 factura':'Llegaron '+FI.length+' facturas'} desde Compartir</b><small>Tocá para revisarla y cargarla en Gastos</small></span><span class="pill up">Cargar</span></button>`:'';
 const mn=MESL[mo].toLowerCase(),dn=M.filter(paid).reduce((a,b)=>a+(billPay(b).a||0),0),nx=M.filter(b=>!paid(b)).sort((a,b)=>billPay(a).d<billPay(b).d?-1:1)[0],late=nx&&billPay(nx).d<TODAY,
  prv=b=>L.filter(q=>q.prov==b.prov&&(q.who||'')==(b.who||'')&&billPay(q).d&&billPay(q).d<billPay(b).d).sort((a,c)=>billPay(a).d<billPay(c).d?1:-1)[0];
 if(!M.length)h+=`<div class="card">${emptyS(EIC.doc,'Sin facturas en '+mn,'Subí el PDF o compartilo desde el iPhone y se carga solo en Gastos.','<button class="btn pr" data-blup="1">Subir factura</button>')}</div>`;
 else{const ch=M.map(b=>{const q=prv(b);return q?{n:billNm(b.prov),d:billPay(b).a-billPay(q).a,p:(billPay(b).a/billPay(q).a-1)*100}:null}).filter(z=>z&&z.d>0&&z.p>=5).sort((a,b)=>b.d-a.d)[0];
  h+=payHero('Falta pagar en facturas de '+mn,'Pagaste en facturas de '+mn,tot,dn,'',nx?svm(late?'dn':subDd(TODAY,billPay(nx).d)<=7?'us':'z big','cal',late?`Venció ${fd(billPay(nx).d).slice(0,5)} y no está marcada`:'La próxima vence '+dLab(billPay(nx).d),esc(billNm(nx.prov)),money(billPay(nx).a)):ch?svm('us','up','La que más subió',esc(ch.n),Math.round(ch.p)+'% más',money(ch.d)+' más que la anterior'):svm('up','ok','Ninguna subió más del 5%'));
  h+='<div class="sec"><div class="card iol">'+M.slice().sort((a,b)=>paid(a)-paid(b)||(billPay(a).d<billPay(b).d?-1:1)).map(b=>{const pv=BILLP[b.prov],P=billPay(b),pd=paid(b),c=billCfg(b.prov),q=prv(b),p=q&&billPay(q).a?(P.a/billPay(q).a-1)*100:null,key='fac:'+b.id,op=GOPS.includes(key);
   return`<div class="gsec${op?'':' closed'}${pd?' ok':''}"><button class="gsh" data-lst="${esc(key)}" aria-expanded="${op}"><span class="rlg fcl" style="--b:${pv.lg.bg}">${pv.lg.t}</span><span class="gn2"><b>${esc(billNm(b.prov))}</b><small>${pd?'✓ pagada':P.d<TODAY?`<span class="neg">venció ${fd(P.d).slice(0,5)}</span>`:'vence '+dLab(P.d).replace(/^el /,'')}${p!=null&&Math.abs(p)>=1?` · <span class="${p>0?'iow':'pos'}">${p>0?'▲':'▼'} ${Math.round(Math.abs(p))}%</span>`:''}</small></span><span class="gv2"><b>${money(P.a)}</b></span><svg class="gch" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${op?`<div class="list fcd">${billPer(b)?`<div class="mutc" style="font-size:14px;padding:10px 0 2px">${esc(billPer(b))}</div>`:''}<div class="stat"><span>${pv.l1} ${fd(b.v1)}${c.pick!=2&&b.v2?' · <b>el que pagás</b>':''}</span><b>${money(b.a1)}</b></div>${b.v2?`<div class="stat"><span>${pv.l2} ${fd(b.v2)}${c.pick==2?' · <b>el que pagás</b>':''}</span><b>${money(b.a2)}</b></div>`:''}${b.deuda?`<div class="stat"><span class="neg">Deuda anterior</span><b class="neg">${money(b.deuda)}</b></div>`:''}${q?`<div class="stat"><span>La anterior, ${fd(billPay(q).d).slice(0,5)}</span><b>${money(billPay(q).a)}</b></div>`:''}${(b.parts||[]).length?`<details class="cdet"><summary><span>Detalle</span><b></b></summary>${b.parts.map(([n,a])=>`<div class="stat"><span>${esc(n)}</span><b>${money(a)}</b></div>`).join('')}</details>`:''}${b.prov=='edenor'||b.prov=='naturgy'?`<button class="lnk" style="padding:10px 0 0" data-facv="${b.prov=='edenor'?'luz':'gas'}">Ver consumo ›</button>`:''}<div class="mutc" style="font-size:14px;padding:8px 0 12px">Va a “${esc(c.row)}”${pd?'':'. Marcala pagada en Egresos cuando la pagues'}.</div></div>`:''}</div>`}).join('')+'</div></div>'}
 h+=`<div class="hrow2" style="margin-top:12px"><button class="btn" data-blup="1">Subir factura (PDF)</button><button class="btn" data-tcshare="1">Compartir desde el iPhone</button></div>
 <p class="note">Formatos que reconoce: ${Object.values(BILLP).map(x=>x.n).join(', ')}. El mismo atajo de “Compartir” sirve para resúmenes de tarjeta y facturas: la app se da cuenta sola de qué es. ¿Pagás otro servicio? Mandame una factura y lo agrego.</p>`+aguaCard();return h}
let TCIN=[];
/* cada archivo recibido se clasifica una vez (resumen de tarjeta o factura) para avisar en la solapa que corresponde */
let TCK={};try{TCK=JSON.parse(localStorage.getItem('fin-tck')||'{}')}catch(e){}
const tcInOf=k=>TCIN.filter(id=>TCK[id]==k);
/* lo que llegó desde Compartir, arriba de todo en Inicio (la notificación trae acá) */
const INK={tc:['resumen de tarjeta','resúmenes de tarjeta','revisarlo y cargarlo en Gastos'],fac:['factura','facturas','revisarla y cargarla en Gastos'],sue:['recibo de sueldo','recibos de sueldo','revisarlo y cargarlo en Gastos'],cart:['resumen de la comitente','resúmenes de la comitente','revisar los cambios y actualizar la cartera']};
function inCard(){if(!inCard.at||Date.now()-inCard.at>60000){inCard.at=Date.now();setTimeout(tcInList,0)}if(!TCIN.length)return'';
 const ic='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>';
 return Object.keys(INK).map(k=>{const n=tcInOf(k).length;if(!n)return'';const L=INK[k];return`<button class="hyin" data-tcin="${k}"><span class="hyi">${ic}</span><span class="t"><b>${n==1?(k=='fac'?'Llegó una ':'Llegó un ')+L[0]:'Llegaron '+n+' '+L[1]}</b><small>Tocá para ${L[2]}</small></span><span class="pill up">Revisar</span></button>`}).join('')+(TCIN.some(id=>!TCK[id])?`<button class="hyin" data-tcin="tc"><span class="hyi">${ic}</span><span class="t"><b>Llegó un archivo desde Compartir</b><small>Tocá para revisarlo</small></span><span class="pill up">Revisar</span></button>`:'')}
async function tcInKind(id){try{const {data}=await SB.from('docs').select('data').eq('id',id).maybeSingle();if(!data)return;const bin=atob(data.data.f),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
 let k='tc';try{const L=await pdfLines(u8.buffer);if(payDetect(L))k='sue';else if(ccDetect(L))k='cart';else if(billDetect(L))k='fac'}catch(e){}TCK[id]=k;try{localStorage.setItem('fin-tck',JSON.stringify(TCK))}catch(e){}}catch(e){}}
async function tcInList(){if(!SB||!SESSION||SESSION.offline)return;try{const {data}=await SB.from('docs').select('id').like('id','tcin:%').order('id');const n=(data||[]).map(r=>r.id);
 for(const id of n)if(!TCK[id])await tcInKind(id);Object.keys(TCK).forEach(id=>{if(!n.includes(id))delete TCK[id]});
 const sig=n.map(id=>id+TCK[id]).join();if(sig!=tcInList.sig){tcInList.sig=sig;TCIN=n;tcInBadge();if((sec=='h'||sec=='i'||sec=='g'&&(tab=='tc'||tab=='fac'||tab=='mes'||tab=='sue'))&&!$('#ov').innerHTML)render()}}catch(e){}}
/* Web: submenús dentro del menú lateral */
function navSub(){const nv=$('#nav');if(!nv)return;
 if(!nv.dataset.sb){nv.dataset.sb=1;Object.keys(GRP).forEach(g=>{const b=nv.querySelector(':scope>button[data-grp="'+g+'"]');if(!b)return;const L=g=='g'?[['g','mes','Mes'],['g','anio','Año']]:g=='x'?[['g','gest','Resumen']].concat(GSUBL.map(([k,n])=>['g',k,n]),[['p','','Patrimonio'],['j','','Retiro']]):GRP[g].map(x=>[x,'',SUBL[x]]);if(L.length<2)return;const d=document.createElement('div');d.className='nsub';d.innerHTML=L.map(([x,t,l])=>`<button data-nv="${x}|${t}">${l}</button>`).join('');b.after(d)});
  nv.addEventListener('click',e=>{const b=e.target.closest('[data-nv]');if(!b||!S||LOCKED)return;e.stopPropagation();const [x,t]=b.dataset.nv.split('|');sec=x;if(t)tab=t;lastSub[grpOf(x)]=x;try{localStorage.setItem('fin-sub',JSON.stringify(lastSub));localStorage.setItem('gastos-sec',sec)}catch(z){}render();scrollTo(0,0)})}
 const gd=document.querySelector('#nav>button[data-grp="x"]');
 nv.querySelectorAll('[data-nv]').forEach(b=>{const [x,t]=b.dataset.nv.split('|');b.classList.toggle('on',x==sec&&(!t||t==tab))})}
function tcInBadge(){const b=document.querySelector('#nav>button[data-grp="x"]');if(b&&(TCIN.length>0||gDue().length>0))b.classList.add('ndot')}
async function tcInDel(id){try{await SB.from('docs').delete().eq('id',id)}catch(e){}TCIN=TCIN.filter(x=>x!=id);tcInBadge();render()}
function tcGuess(R){const T=tcCfg();if(R.iss&&R.iss!='gen'){const by=T.cards.find(C=>{const L=T.res[C.id]||[];return L.length&&L[L.length-1].iss==R.iss});if(by)return by.id}
 const re={visa:/visa/i,master:/master/i,mp:/meli|mercado/i,bru:/bru|burbank/i,uala:/uala|ualá/i}[R.iss];const c=re&&T.cards.find(C=>re.test(C.n));return(c||T.cards[0]).id}
async function tcInLoad(kind){const Lq=kind?tcInOf(kind):TCIN;if(!Lq.length)return toast('No hay archivos nuevos');const id=Lq[0];toast('Leyendo el archivo…');
 try{const {data,error}=await SB.from('docs').select('data').eq('id',id).maybeSingle();if(error||!data)throw new Error('no lo encontré');const bin=atob(data.data.f),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  {let L0=null;try{L0=await pdfLines(u8.buffer.slice(0))}catch(e){}if(L0&&payDetect(L0))return payConfirm(payParse(L0),id);if(L0&&ccDetect(L0))return ccConfirm(ccParse(L0),id);const bp=L0&&billDetect(L0);if(bp){const B=billParse(L0,bp);B.file=data.data.n||'factura.pdf';return billConfirm(B,id)}}
  let R;try{R=tcParse(await pdfLines(u8.buffer),TODAY);if(R.vto)tcNorm(R)}catch(e){R={iss:'gen',items:[],cuotas:{},usd:0,perc:0,ars:null,vto:null}}R.file=data.data.n||'resumen.pdf';tcConfirm(tcGuess(R),R,id)}
 catch(e){toast('No pude abrir el resumen: '+(e.message||e))}}
function tcShareSheet(){mfn=null;let k='';try{k=localStorage.getItem('fin-tckey')||''}catch(e){}const url=(sbConf()||{}).url+'/functions/v1/alertas';
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('share')}<div><h2>Compartir resúmenes desde el iPhone</h2><div class="m">El iPhone no deja que una web app aparezca en Compartir, pero un Atajo sí. Lo armás una vez y después compartís el PDF desde Mail, WhatsApp o el banco y elegís “Enviar a Finanzas Gonzo”. La próxima vez que abras la app te espera para revisarlo.</div></div></div>
 <ol class="nsteps">
 <li><b>Tu clave del atajo.</b> ${k?`<br><code style="word-break:break-all">${esc(k)}</code><br><button class="btn" data-tccopy="k">Copiar clave</button> <button class="btn" data-tckey="1">Generar otra</button>`:`Generala acá: sirve solo para mandar resúmenes a tu cuenta.<br><button class="btn" data-tckey="1">Generar clave</button>`}</li>
 <li><b>Creá el atajo.</b> App Atajos → <b>+</b> → nombre <b>Enviar a Finanzas Gonzo</b>. Tocá <b>ⓘ</b> y activá <b>Mostrar en la hoja para compartir</b>; en los tipos dejá solo <b>PDF</b>.</li>
 <li><b>Acción “Codificar en Base64”</b> con la <b>Entrada del atajo</b>. Tocá la flechita y en <b>Saltos de línea</b> elegí <b>Ninguno</b>.</li>
 <li><b>Acción “Obtener contenido de URL”.</b> URL:<br><code style="word-break:break-all">${esc(url)}</code><br><button class="btn" data-tccopy="u">Copiar URL</button><br>Tocá <b>Mostrar más</b>: Método <b>POST</b>. En <b>Encabezados</b> agregá uno: <code>apikey</code> = la clave pública de tu Supabase <button class="btn" data-tccopy="a">Copiar clave pública</button><br>En Cuerpo elegí <b>JSON</b> y agregá 3 campos de tipo Texto:<br><code>op</code> = <code>tcin</code> · <code>k</code> = tu clave · <code>f</code> = la variable <b>Texto codificado en Base64</b>.</li>
 <li><b>Acción “Mostrar notificación”</b> con <b>Contenido de la URL</b>, así ves si llegó bien.</li></ol>
 <p class="note">Necesita la función <b>alertas</b> actualizada (Ajustes → Notificaciones → Copiar código de la función). El PDF queda guardado en tu Supabase hasta que lo cargues o lo descartes; los números se leen en tu dispositivo.</p>
 <div class="btns"><button data-close="1">Cerrar</button></div></div></div>`}
async function tcKeyGen(){const a=new Uint8Array(24);crypto.getRandomValues(a);const k='fg_'+[...a].map(b=>b.toString(16).padStart(2,'0')).join('');
 const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(k)))].map(b=>b.toString(16).padStart(2,'0')).join('');
 try{await SB.from('docs').upsert({user_id:SESSION.user.id,id:'tckey',data:{h,at:Date.now()},updated_at:new Date().toISOString()},{onConflict:'user_id,id'});try{localStorage.setItem('fin-tckey',k)}catch(e){}tcShareSheet();toast('Clave nueva lista. Si ya tenías el atajo, actualizale la clave.')}catch(e){toast('No pude guardar la clave')}}
/* ---------- Apple Watch: un Atajo pide el resumen a la función "reloj" con una clave propia, que solo sirve para leerlo ---------- */
const watchUrl=()=>(sbConf()||{}).url+'/functions/v1/reloj';
function watchSheet(){mfn=null;let k='';try{k=localStorage.getItem('fin-wkey')||''}catch(e){}
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('bolt')}<div><h2>Apple Watch</h2><div class="m">El total de la cartera, cuánto varió hoy y lo que queda del mes. Lo armás una vez en el iPhone, con la app Atajos.</div></div></div>
 <ol class="nsteps">
 <li><b>Tu clave.</b> Solo permite ver esos tres datos.${k?'':' Si ya tenías otra, deja de andar.'}<br>${k?`<button class="btn" data-watch="k">Copiar clave</button>`:`<button class="btn" data-watch="gen">Generar clave</button>`}</li>
 <li><b>Creá el atajo.</b> En Atajos tocá <b>+</b> y ponele <b>Mis finanzas</b>.</li>
 <li><b>Agregá “Obtener contenido de URL”</b> y pegá esta dirección.<br><button class="btn" data-watch="u">Copiar URL</button><br>Abrí la flechita: en Método elegí <b>POST</b> y en Cuerpo, <b>JSON</b>. Agregá un campo de texto llamado <code>k</code> y pegá tu clave como valor.</li>
 <li><b>Agregá “Mostrar resultado”</b> con <b>Contenido de URL</b>. Probalo con ▶.</li>
 <li><b>Pasalo al reloj.</b> Tocá <b>ⓘ</b> y activá <b>Mostrar en Apple Watch</b>.</li>
 <li><b>Botón de Acción.</b> En el reloj: <b>Configuración › Botón de acción › Acción › Atajo</b>, y elegí Mis finanzas.</li></ol>
 <p class="note">Con la clave cualquiera puede ver esos tres datos: no la compartas. Si perdés el reloj o el iPhone, apagala acá.</p>
 ${k?'<div class="hrow2"><button class="btn" data-watch="gen">Generar otra clave</button><button class="btn" data-watch="off">Apagar</button></div>':'<div class="hrow2"><button class="btn" data-watch="off">Apagar la clave de otro dispositivo</button></div>'}
 <div class="btns"><button data-close="1">Cerrar</button></div></div></div>`}
async function watchAct(a){let k='';try{k=localStorage.getItem('fin-wkey')||''}catch(e){}
 if(a=='open')return watchSheet();if(a=='k')return copyTxt(k,'Clave');if(a=='u')return copyTxt(watchUrl(),'URL');
 if(!SB||!SESSION||SESSION.offline)return toast('Necesitás conexión y la sesión iniciada');
 if(a=='off'){const {error}=await SB.from('docs').delete().eq('id','wkey');if(error)return toast('No pude apagarla, probá de nuevo');try{localStorage.removeItem('fin-wkey')}catch(e){}watchSheet();return toast('Listo: el atajo del reloj ya no puede ver tus datos')}
 if(a=='gen'){const hex=u=>[...new Uint8Array(u)].map(b=>b.toString(16).padStart(2,'0')).join(''),n='fgw_'+hex(crypto.getRandomValues(new Uint8Array(24)));
  try{const h=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(n))),{error}=await SB.from('docs').upsert({user_id:SESSION.user.id,id:'wkey',data:{h,at:Date.now()},updated_at:new Date().toISOString()},{onConflict:'user_id,id'});if(error)throw error;
   try{localStorage.setItem('fin-wkey',n)}catch(e){}watchSheet();toast(k?'Clave nueva lista. Cambiala también en el atajo.':'Clave lista')}catch(e){toast('No pude guardar la clave')}}}
let TCO=null;
function tcNext(C,R){if(!R)return null;const P=tcParts(R);
 if(R.vto>=TODAY)return{real:true,k:R.vto.slice(0,7),vto:R.vto,a:P.pay,u:R.usd||0};
 const k=tcMAdd(R.vto.slice(0,7),1),u=C.mode=='fix'?P.fijU:P.varU+P.fijU;return{real:false,k,a:tcEst(C,R,k)-(tcUsdIn(C)?Math.round(u*P.m):0),u}}
/* tarjeta en miniatura: color del banco (o de la billetera) y la red escrita; sin logos de marca */
const TCBK=[[/galicia/i,'Galicia','#f26a21','#b8420e'],[/bbva|franc[eé]s/i,'BBVA','#1464a5','#072146'],[/santander/i,'Santander','#e60000','#8f0000'],[/icbc/i,'ICBC','#c4161c','#6e0b0f'],[/macro/i,'Macro','#2f6db5','#14305f'],[/naci[oó]n|bna/i,'Nación','#2a77b8','#0d3b66'],[/hsbc/i,'HSBC','#d8001a','#7a000c'],[/supervielle/i,'Supervielle','#d0103a','#7d0a23'],[/patagonia/i,'Patagonia','#0f6cbd','#073b66'],[/ciudad/i,'Ciudad','#2b8a3e','#155224'],[/credicoop/i,'Credicoop','#1f9d55','#0f5c30'],[/provincia|bapro/i,'Provincia','#00843d','#004d24'],[/naranja/i,'Naranja','#ff6a13','#c24600'],[/meli|mercado/i,'Mercado Pago','#00b1ea','#0066a8'],[/bru|burbank/i,'Brubank','#7b4cf0','#3b1fa8'],[/uala|ualá/i,'Ualá','#3a67ff','#1636b8'],[/cocos/i,'Cocos','#2c2f8f','#15174a']];
function tcBrand(C){const L=(S.tc.res&&S.tc.res[C.id])||[],iss=(L[L.length-1]||{}).iss,n=C.n;
 const net=iss=='visa'||/visa/i.test(n)?'VISA':iss=='master'||/master/i.test(n)?'MASTER':/amex|american/i.test(n)?'AMEX':/cabal/i.test(n)?'CABAL':'';
 const bk=TCBK.find(([re])=>re.test(n))||(iss=='mp'?TCBK.find(x=>x[1]=='Mercado Pago'):iss=='bru'?TCBK.find(x=>x[1]=='Brubank'):iss=='uala'?TCBK.find(x=>x[1]=='Ualá'):null);
 const bg=bk?bk[2]:'#4b5874',bg2=bk?bk[3]:'#1e2535',bank=bk?bk[1]:n.replace(/^tarjeta\s*/i,'').replace(/visa|master(card)?|amex|american express/ig,'').trim()||'Tarjeta';
 return{bg,bg2,bank,net,t:bk?bk[1].replace(/[^A-Za-zÁ-ú]/g,'').slice(0,2).toUpperCase():(net?net[0]:n.replace(/[^A-Za-z]/g,'').slice(0,2).toUpperCase())}}
function ccArt(B,sz){return`<span class="ccard ${sz||''}" style="--b1:${B.bg};--b2:${B.bg2}" aria-hidden="true"><i class="cchip"></i><em>${esc(B.bank)}</em>${B.net?`<b>${B.net}</b>`:''}</span>`}
function tcRow(C,k){const y=S.y[k.slice(0,4)],x=y&&y.find(z=>z.n==C.row),i=+k.slice(5,7)-1;return{v:x?x.a[i]||0:0,paid:!!(x&&x.p[i]),has:!!x}}
function tcMonth(C,k){const L=(S.tc.res&&S.tc.res[C.id])||[],R=L.find(r=>r.vto&&r.vto.slice(0,7)==k),W=tcRow(C,k);
 if(R){const P=tcParts(R);return{kind:'real',R,P,a:P.pay,u:R.usd||0,paid:W.paid,row:W.v}}
 const B=L.filter(r=>r.vto&&r.vto.slice(0,7)<k).pop();
 if(B&&k>=NOWK){const P=tcParts(B),u=C.mode=='fix'?P.fijU:P.varU+P.fijU,cu=(B.cv&&B.cv[k])||0;return{kind:'est',R:B,P,a:tcEst(C,B,k)-(tcUsdIn(C)?Math.round(u*P.m):0),u,cu,paid:W.paid,row:W.v}}
 return{kind:'row',a:W.v,u:0,paid:W.paid,row:W.v,none:!W.v}}
function tcChart(){const T=tcCfg();if(!T.cards.length)return'';const ks=MES.map((_,i)=>ymK(yr,i)),PAL=['var(--c1)','var(--c2)','var(--c7)','var(--c5)','var(--c3)','var(--c4)'];
 const CC=T.cards.map((C,i)=>({C,col:PAL[i%PAL.length],v:ks.map(k=>tcRow(C,k).v)})).filter(z=>z.v.some(Boolean));
 const D=ks.map(k=>{const per=T.cards.map(C=>[C,tcRow(C,k)]).filter(([C,W])=>W.v);return{k,tot:per.reduce((a,[C,W])=>a+W.v,0),per,paid:per.length&&per.every(([C,W])=>W.paid)}});
 const W=Math.round(Math.max(300,Math.min(760,(($('#app')||{}).clientWidth||400)-56))),H=160,L=44,Rr=6,T0=10,B=20,mx0=Math.max(1,...D.map(d=>d.tot)),tk=ticks(0,mx0),mx=tk[tk.length-1],Y=q=>T0+(1-q/mx)*(H-T0-B),bw=(W-L-Rr)/12,bW=Math.min(18,bw*.6),X=i=>L+bw*i+bw/2;
 let s='';tk.forEach(q=>{s+=`<line class="gl" x1="${L}" x2="${W-Rr}" y1="${Y(q)}" y2="${Y(q)}"/><text class="ax" x="${L-8}" y="${Y(q)+3}" text-anchor="end">${short(q)}</text>`});
 D.forEach((d,i)=>{const cx=X(i),sel=i==mo,tip={t:mFull(d.k)+(d.paid?' · pagado':d.tot?' · a pagar':''),r:d.per.map(([C,W])=>[(CC.find(z=>z.C==C)||{}).col||'',esc(C.n),money(W.v)+(W.paid?' ✓':'')]).concat(d.per.length>1?[['','Total',money(d.tot)]]:[])};
  s+=`<g class="bc" data-mo="${i}" data-tip="${tipA(tip)}" style="cursor:pointer"><rect class="band" x="${cx-bw/2+1}" y="${T0}" width="${bw-2}" height="${H-T0-B}" rx="6"${sel?' style="opacity:1"':''}/>${d.tot?`<path d="${rtop(cx-bW/2,Y(d.tot),bW,Y(0)-Y(d.tot),4)}" style="fill:color-mix(in srgb,var(--fg) ${sel?22:d.paid?10:15}%,transparent)"/>`:''}<text class="ax" x="${cx}" y="${H-5}" text-anchor="middle"${sel?' style="font-weight:700;fill:var(--fg)"':''}>${MES[i].slice(0,1)}</text></g>`});
 CC.forEach(z=>{let seg=[],paths=[];z.v.forEach((v,i)=>{if(v)seg.push([X(i),Y(v)]);else{if(seg.length)paths.push(seg);seg=[]}});if(seg.length)paths.push(seg);
  paths.forEach(P=>{if(P.length>1)s+=`<polyline points="${P.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${z.col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" pointer-events="none"/>`;P.forEach(q=>{s+=`<circle cx="${q[0]}" cy="${q[1]}" r="3" fill="${z.col}" stroke="var(--panel)" stroke-width="1.5" pointer-events="none"/>`})})});
 const sv=`<svg class="dch" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%;height:auto" role="img" aria-label="Total de tarjetas por mes en ${yr}, con una línea por tarjeta">${s}</svg>`;
 const yt=D.reduce((a,d)=>a+d.tot,0),pend=D.reduce((a,d)=>a+d.per.filter(([C,W])=>!W.paid).reduce((b,[C,W])=>b+W.v,0),0),nz=D.filter(d=>d.tot),avg=nz.length?yt/nz.length:0;
 return`<div class="chart dchw" style="margin-top:12px"><h3>Tarjetas por mes · ${yr}</h3><div class="dsum"><div><small>Total del año</small><b>${money(yt)}</b></div><div><small>Promedio por mes</small><b>${money(avg)}</b></div><div><small>Falta pagar</small><b>${money(pend)}</b></div></div>${sv}${legend([['color-mix(in srgb,var(--fg) 18%,transparent)','Total']].concat(CC.map(z=>[z.col,z.C.n])))}</div>`}
function vTc(){const T=tcCfg();if(!T.cards.length)return`<div class="card">${emptyS(EIC.card,'Sin tarjetas','Agregá en Gastos un concepto que empiece con “Tarjeta” (por ejemplo “Tarjeta VISA”) y aparece acá.')}</div>`;
 const k=ymK(yr,mo),cur=k==NOWK;
 /* slider de meses: el mismo de Gastos */
 mchDraw();
 const ls=T.cards.map(C=>[C,tcMonth(C,k)]),totA=ls.reduce((a,[C,M])=>a+M.a,0),totU=ls.reduce((a,[C,M])=>a+M.u,0),nR=ls.filter(x=>x[1].kind=='real').length,nE=ls.filter(x=>x[1].kind=='est').length,nT=ls.filter(x=>x[1].paid||x[1].row||x[1].a||x[1].u).length,nP=ls.filter(x=>x[1].paid).length;
 const amt=M=>M.a||M.u?`${money(M.a)}${M.u?`<i>+ US$ ${f2u(M.u)}</i>`:''}`:'<span class="mutc">—</span>';
 const when=M=>M.kind=='real'?(M.paid?`<em class="tcp">pagado</em> · venció ${fd(M.R.vto).slice(0,5)}`:M.R.vto<TODAY?`<em class="tcv">venció ${fd(M.R.vto).slice(0,5)}</em>`:`<em class="tcv">vence ${fd(M.R.vto).slice(0,5)}</em>`):M.kind=='est'?(M.paid?'<em class="tcp">pagado</em>':'estimado'):M.paid?'<em class="tcp">pagado</em>':M.none?'sin pagos':'según Gastos';
 const pill=M=>M.paid?'<span class="pill up">pagado</span>':M.kind=='real'?(()=>{const dd=Math.round((Date.parse(M.R.vto)-Date.parse(TODAY))/864e5);return`<span class="pill dn">${dd<0?'vencido':dd==0?'vence hoy':'en '+dd+' d'}</span>`})():M.kind=='est'?'<span class="pill nt">estimado</span>':M.none?'':'<span class="pill nt">Gastos</span>';
 const TI=tcInOf('tc');let h=TI.length?`<button class="card tcinb" data-tcin="tc"><span><b>${TI.length==1?'Llegó 1 resumen':'Llegaron '+TI.length+' resúmenes'} desde Compartir</b><small>Tocá para revisarlo y cargarlo en Gastos</small></span><span class="pill up">Cargar</span></button>`:'';
  {const dn=ls.reduce((a,[C,M])=>a+(M.paid?M.a:0),0),pk=mAdd(k,-1),pa=T.cards.reduce((a,C)=>a+tcRow(C,pk).v,0),pn=MESL[+pk.slice(5,7)-1].toLowerCase(),mn=MESL[mo].toLowerCase(),
   nx=ls.filter(([C,M])=>M.kind=='real'&&!M.paid&&(M.a||M.u)).sort((a,b)=>a[1].R.vto<b[1].R.vto?-1:1)[0],late=nx&&nx[1].R.vto<TODAY,
   df=T.cards.map(C=>({n:C.n,d:tcRow(C,k).v-tcRow(C,pk).v})).filter(z=>totA>=pa?z.d>0:z.d<0).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d))[0];
   h+=payHero('Falta pagar en '+mn,'Pagaste en '+mn,totA,dn,totU?` · más US$ ${HIDE?'•••':f2u(totU)}`:'',
    nx?svm(late?'dn':subDd(TODAY,nx[1].R.vto)<=7?'us':'z big','cal',late?`Venció ${fd(nx[1].R.vto).slice(0,5)} y no está marcada`:'La próxima vence '+dLab(nx[1].R.vto),esc(nx[0].n),HIDE?'•••':money(nx[1].a)):vsMes(totA,pa,k<NOWK?'Pagaste':'Vas a pagar',pn,df?`sobre todo por ${esc(df.n)}: ${money(Math.abs(df.d))} ${totA>=pa?'más':'menos'}`:''))}
 h+='<div class="sec"><div class="sh"><h2>Tus tarjetas</h2></div><div class="card iol tcl">';
 ls.forEach(([C,M])=>{const op=TCO==C.id,R=M.R,P=M.P;
  h+=`<div class="gsec${op?'':' closed'}${M.paid?' ok':''}" id="tc-${C.id}"><button class="gsh" data-tcopen="${C.id}" aria-expanded="${op}">${ccArt(tcBrand(C),'cc-sm')}<span class="gn2"><b>${esc(C.n)}</b><small>${M.paid?'✓ pagada':M.kind=='real'?(M.R.vto<TODAY?`<span class="neg">venció ${fd(M.R.vto).slice(0,5)}</span>`:'vence '+dLab(M.R.vto).replace(/^el /,'')):M.kind=='est'?'estimado':M.none?'sin pagos':'según Gastos'}</small></span><span class="gv2"><b>${M.a?money(M.a):'—'}</b>${M.u?`<small>+ US$ ${HIDE?'•••':f2u(M.u)}</small>`:''}</span><svg class="gch" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  if(op){h+=`<div class="tcb">`;
   if(M.kind=='real'){const k0=R.vto.slice(0,7),nxt=[1,2,3].map(i=>tcMAdd(k0,i)),IT=tcItems(C,R),old=!!R.ar&&!(R.items||[]).length;
    h+=`<div class="mutc" style="font:500 14px var(--mono)">Cierre ${fd(R.cierre||R.vto).slice(0,5)} · ${!M.paid&&R.vto>=TODAY?`<em class="tcv">vence ${fd(R.vto)}</em>`:`venció ${fd(R.vto)}`}${R.min?' · mínimo '+money(R.min):''}</div>
    <div class="stat" style="margin-top:10px"><span>A pagar en pesos${R.perc&&C.usdUsd!==false?' (sin percepción)':''}</span><b>${money(P.pay)}</b></div>${R.usd?`<div class="stat"><span>A pagar en dólares</span><b>US$ ${f2u(R.usd)}</b></div>`:''}
    <div class="stat"><span>Cuotas en este resumen</span><b>${money(R.cnow||0)}</b></div><div class="stat"><span>Fijos (seguros, servicios)</span><b>${money(P.fijA)}${P.fijU?' + US$ '+f2u(P.fijU):''}</b></div>
    <div class="tcn">${nxt.map(x=>{const cu=(R.cv&&R.cv[x])||0;return`<div><small>${mLab(x)}</small><b>${short(tcEst(C,R,x))}</b><span class="mutc">${cu?'cuotas '+short(cu):'sin cuotas'}</span></div>`}).join('')}</div>
    ${IT.filter(i=>!i.c).length?`<details class="cdet"><summary><span>Consumos del resumen${old?'':' · marcá los fijos'}</span><b></b></summary>${IT.map((it,j)=>it.c?'':old?`<div class="stat"><span>${esc(it.t)}</span><b>${it.usd?'US$ '+f2u(it.usd):money(it.ars)}</b></div>`:`<label class="tci"><input type="checkbox" data-tcfix="${C.id}|${j}|${R.vto}"${it.fijo?' checked':''}><span>${esc(it.t)}</span><b>${it.usd?'US$ '+f2u(it.usd):money(it.ars)}</b></label>`).join('')}${old?'':'<p class="note" style="margin:6px 0 0">Los fijos se repiten todos los meses aunque cambies la proyección a “solo cuotas y fijos”.</p>'}</details>`:IT.length?'':`<p class="note" style="margin:8px 0 0">${tcWait(C,R)?(SESSION&&!SESSION.offline?'Buscando el detalle de consumos…':'Necesitás conexión para ver el detalle de este resumen.'):'Este resumen se cargó sin detalle de consumos.'}</p>`}
    ${IT.some(i=>i.c)?`<details class="cdet"><summary><span>Cuotas (${IT.filter(i=>i.c).length})</span><b></b></summary>${IT.filter(i=>i.c).map(it=>`<div class="stat"><span>${esc(it.t)} <span class="mutc">${it.c[0]}/${it.c[1]}</span></span><b>${money(it.ars)}</b></div>`).join('')}</details>`:''}`}
   else if(M.kind=='est'){const vA=C.mode=='fix'?0:P.varA,vU=C.mode=='fix'?0:P.varU;
    h+=`<div class="mutc" style="font:500 14px var(--mono)">Estimado con el resumen que venció el ${fd(R.vto)}</div>
    ${C.mode!='fix'?`<div class="stat" style="margin-top:10px"><span>Consumos (igual que ese resumen)</span><b>${money(vA)}${vU?' + US$ '+f2u(vU):''}</b></div>`:''}
    <div class="stat"${C.mode=='fix'?' style="margin-top:10px"':''}><span>Fijos (seguros, servicios)</span><b>${money(P.fijA)}${P.fijU?' + US$ '+f2u(P.fijU):''}</b></div>
    <div class="stat"><span>Cuotas de ${MESL[mo]}</span><b>${money(M.cu)}</b></div>
    <div class="stat"><span>En Gastos</span><b>${money(M.row)}</b></div>
    <p class="note" style="margin:8px 0 0">Cuando llegue el resumen de ${MESL[mo]}, subilo y reemplaza este estimado.</p>`}
   else h+=`<p class="note" style="margin:0">${M.none?'No hay pagos de esta tarjeta en '+MESL[mo]+'.':'No hay resumen cargado para '+MESL[mo]+'. El valor es el de Gastos: '+money(M.row)+'.'}</p>`;
   h+=`<div class="hrow2"><button class="btn" data-tcup="${C.id}">Subir resumen (PDF)</button><button class="btn" data-tcman="${C.id}">Cargar a mano</button><button class="btn" data-tccfg="${C.id}">Ajustes</button></div></div>`}
  h+=`</div>`});h+='</div></div>';
 h+=`<div class="hrow2" style="margin-top:12px"><button class="btn" data-tcshare="1">Compartir resúmenes desde el iPhone</button></div>${tcChart()}<p class="note">Elegí el mes arriba. Tocá una tarjeta para ver el detalle. Los PDF se leen en tu dispositivo: solo se guardan los números. Formatos probados: VISA y Mastercard ICBC, Mercado Pago, Brubank y Ualá; otros se pueden cargar a mano.</p>`;return h}
function tcCfgSheet(id){const C=tcCfg().cards.find(c=>c.id==id);mfn=null;const rows=[...new Set(Object.values(S.y).flat().filter(x=>x.s!='in').map(x=>x.n))];
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('card')}<div><h2>Ajustes · ${esc(C.n)}</h2></div></div>
 <label for="tq1">Nombre</label><input class="inp" id="tq1" value="${esc(C.n)}"><label for="tq2">Concepto de Gastos</label><select class="inp" id="tq2">${rows.map(n=>`<option${n==C.row?' selected':''}>${esc(n)}</option>`).join('')}</select>
 <label for="tq3">¿Cómo pagás los dólares?</label><select class="inp" id="tq3"><option value="1"${C.usdUsd!==false?' selected':''}>Con dólares, sin percepción</option><option value="0"${C.usdUsd===false?' selected':''}>En pesos, con percepción</option></select>
 <label for="tq4">Meses siguientes</label><select class="inp" id="tq4"><option value="full"${C.mode!='fix'?' selected':''}>Repetir y sumar las cuotas</option><option value="fix"${C.mode=='fix'?' selected':''}>Solo cuotas y fijos</option></select>
 <div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-tccsave="${id}">Guardar</button></div></div></div>`}

/* ---------- copias de seguridad diarias (en tu Supabase) ---------- */
async function backupDaily(force){if(!SB||!SESSION||!S||!S.y)return;const id='bk:'+TODAY;
 try{if(!force){const {data}=await SB.from('docs').select('id').eq('id',id).maybeSingle();if(data)return}
  await SB.from('docs').upsert({user_id:SESSION.user.id,id:force&&force!==true?force:id,data:{at:Date.now(),s:cp(S)},updated_at:new Date().toISOString()},{onConflict:'user_id,id'});
  const {data:L}=await SB.from('docs').select('id').like('id','bk:%').order('id',{ascending:false});bkPrune((L||[]).map(r=>r.id)).forEach(id=>SB.from('docs').delete().eq('id',id).then(()=>{}))}catch(e){}}
/* se quedan las últimas 40 copias y, del último año, la más nueva de cada semana: lo demás se borra */
function bkPrune(ids){const keep=new Set(ids.slice(0,40)),wk=new Set();ids.forEach(id=>{const d=id.slice(3,13);if(!/^\d{4}-\d\d-\d\d$/.test(d))return;const t=new Date(d+'T12:00:00');if((Date.now()-t)/864e5>371)return;t.setDate(t.getDate()-((t.getDay()+6)%7));const w=t.toISOString().slice(0,10);if(!wk.has(w)){wk.add(w);keep.add(id)}});return ids.filter(id=>!keep.has(id))}
async function openBackups(){mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('safe')}<div><h2>Copias de seguridad</h2></div></div>${skel(4)}</div></div>`;
 let L=[];try{const r=await SB.from('docs').select('id,updated_at').like('id','bk:%').order('id',{ascending:false});L=r.data||[]}catch(e){}
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('safe')}<div><h2>Copias de seguridad</h2><div class="m">Una copia automática por día de todos tus datos, guardada en tu Supabase. Quedan las de los últimos 40 días y una por semana del último año.</div></div></div>
 <div class="hrow2"><button class="btn" data-bk="now">Crear copia ahora</button></div>
 <div class="list" style="margin-top:10px">${L.map(r=>{const k=r.id.slice(3),dd=k.slice(0,10),tm=new Date(r.updated_at).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',hour12:false});return `<div class="stat" style="padding:10px 14px"><span><b>${fd(dd)}</b>${k.length>10?' <small class="mutc">'+esc(k.slice(11))+'</small>':''}<br><small class="mutc">guardada ${tm}</small></span><button class="btn" data-bkr="${esc(r.id)}">Restaurar</button></div>`}).join('')||'<p class="note" style="padding:12px">Todavía no hay copias. La primera se crea sola al abrir la app.</p>'}</div>
 <p class="note">Restaurar reemplaza tus datos actuales (gastos, cartera, crédito, autos…) por los de esa copia en todos tus dispositivos. Antes de restaurar se guarda una copia de lo actual, por si te arrepentís.</p>
 <div class="btns"><button data-close="1">Cerrar</button></div></div></div>`}
async function restoreBackup(id){if(restoreBackup.arm!==id){restoreBackup.arm=id;toast('Tocá Restaurar de nuevo para confirmar');return}restoreBackup.arm=null;
 try{const {data}=await SB.from('docs').select('data').eq('id',id).maybeSingle();if(!data||!data.data||!data.data.s)throw new Error('Copia vacía');
  await backupDaily('bk:'+TODAY+'-antes-de-restaurar-'+new Date().toTimeString().slice(0,5).replace(':',''));
  S=data.data.s;S.u=Date.now();save();closeSheet();render();toast('Datos restaurados al '+fd(id.slice(3,13)))}catch(e){toast('No se pudo restaurar: '+(e.message||e))}}
/* feriados de la Bolsa de Nueva York (AAAA-MM-DD) */
function nyHol(y){const iso=d=>d.toISOString().slice(0,10),U=(m,d)=>new Date(Date.UTC(y,m,d,12)),nth=(m,w,n)=>{const f=U(m,1);return iso(U(m,1+(w-f.getUTCDay()+7)%7+(n-1)*7))},fix=(m,d)=>{const x=U(m,d),w=x.getUTCDay();if(w==6){if(m==0)return'';return iso(U(m,d-1))}return iso(w==0?U(m,d+1):x)};
 const a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451),q=h+l-7*m+114,last=U(4,31);
 return[fix(0,1),nth(0,1,3),nth(1,1,3),iso(U(Math.floor(q/31)-1,q%31+1-2)),iso(U(4,31-(last.getUTCDay()+6)%7)),fix(5,19),fix(6,4),nth(8,1,1),nth(10,4,4),fix(11,25)]}
/* ¿ya abrió hoy Wall Street? Si no, los datos son de la última rueda */
function nyToday(t){try{const o={};new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(t||new Date()).forEach(p=>o[p.type]=p.value);const d=o.year+'-'+o.month+'-'+o.day,w=new Date(d+'T12:00:00Z').getUTCDay();return w>0&&w<6&&!nyHol(+o.year).includes(d)&&o.hour+':'+o.minute>='09:30'}catch(e){return false}}
/* lo que mueve a tus tenencias: cada referencia con las que dependen de ella */
const OILT='XOM CVX COP OXY SLB HAL EOG BP SHEL TTE PBR PETR VIST YPF YPFD',GOLDT='GLD GOLD NEM AEM HMY';
const MDRV=[['nasdaq','Nasdaq',x=>x.c=='rv'&&(x.sec=='Tecnología'||/Nasdaq/.test(x.sec)),'tus tecnológicas'],
 ['oil','Petróleo',x=>x.c=='rv'&&OILT.split(' ').includes(x.u),'tus petroleras'],
 ['gold','Oro',x=>x.c=='rv'&&GOLDT.split(' ').includes(x.u),'tu oro'],
 ['btc','Bitcoin',x=>x.c=='cr'&&x.sec=='Bitcoin','tu Bitcoin'],['eth','Ethereum',x=>x.c=='cr'&&x.sec=='Ethereum','tu Ethereum'],
 ['tnx','Tasa de EE.UU. a 10 años',x=>x.c=='rf','tus bonos y ONs','Cuando esta tasa sube, los bonos y ONs suelen bajar.']];
/* variación con flecha; nt = sin color, cuando subir no es bueno ni malo */
const chg=(c,nt)=>c==null?'—':Math.abs(c)<.005?'0,00%':`<span class="${nt?'mutc':sgn(c)}">${c>0?'▲':'▼'} ${Math.abs(c).toFixed(2).replace('.',',')}%</span>`;
function vMon(){
 if(!MON||!MON.w||!MON.w.length)return LIVE.st=='err'?none('Sin conexión con rendimientos.co. Tirá hacia abajo para reintentar.'):'<div class="card">'+skel(6)+'</div>';
 const W=[...MON.w].sort((a,b)=>(MORD.indexOf(a.id)+99*(MORD.indexOf(a.id)<0))-(MORD.indexOf(b.id)+99*(MORD.indexOf(b.id)<0))),w=id=>W.find(x=>x.id==id),hoy=nyToday(),sp=w('spx');
 let P=null;try{P=S.inv&&port()}catch(e){}const vis=P&&P.T>0?P.items.filter(x=>x.v>0):[],sx=L=>L.reduce((a,x)=>a+x.v,0),mv=c=>Math.abs(c)<.005?'Sin cambios':(c>0?'Sube ':'Baja ')+Math.abs(c).toFixed(2).replace('.',',')+'%',mp=c=>Math.abs(c)<.005?'Sin cambios':(c>0?'Subió ':'Bajó ')+Math.abs(c).toFixed(2).replace('.',',')+'%';
 let h='';
 if(sp&&sp.c!=null){/* tus acciones contra el S&P 500, en la misma rueda */
  const A=vis.filter(x=>x.c=='rv'&&x.ch!=null),v0=A.reduce((a,x)=>a+x.v-x.dU,0),my=v0>0?A.reduce((a,x)=>a+x.dU,0)/v0*100:null,top=my==null?null:A.slice().sort((a,b)=>my>=0?b.ch-a.ch:a.ch-b.ch)[0],up=my>=0,z=my!=null&&Math.abs(my)<.005,df=my==null?0:my-sp.c;
  h+=`<div class="hero hy1 mrhero"><div class="k">Wall Street ${hoy?'hoy':'en la última rueda'}</div><div class="hyb">${(hoy?mv:mp)(sp.c)}</div><div class="hyx">S&amp;P 500 en ${mfmt(sp,sp.p)} puntos · ${hhmm(MON.ts).slice(6)}</div>${my==null?'':svm(z?'z':up?'up':'dn',z?'eq':up?'up':'dn',z?'Tus acciones, sin cambios':`Tus acciones ${hoy?(up?'suben':'bajan'):(up?'subieron':'bajaron')}`,z?'':Math.abs(my).toFixed(2).replace('.',',')+'%','',`${Math.abs(df)<.05?'igual que el S&amp;P 500':df>0?'mejor que el S&amp;P 500':'peor que el S&amp;P 500'}${!z&&top&&A.length>1&&(top.ch>0)==up?`. La que más ${up?(hoy?'sube':'subió'):(hoy?'baja':'bajó')}: ${esc(top.u||top.t)}, ${n1(top.ch)}%`:''}`)}</div>`}
 /* lo que mueve tus tenencias */
 const used=[],D=MDRV.map(([id,n,f,q,nt])=>{const x=w(id),L=vis.filter(f).sort((a,b)=>b.v-a.v),rs=id=='oil'&&OILT.split(' ').includes(RTK());if(!x||(!L.length&&!rs))return'';used.push(id);const pw=L.length?sx(L)/P.T*100:0;
  return lstG('mo:'+id,n,(L.length?q+', '+pc0(pw)+' de tu cartera':'')+(rs?(L.length?' y ':'')+'tus RSU':''),chg(x.c,id=='tnx'),()=>`<div class="anb">${monChart(x)}<p class="note">${L.length?'Te toca por '+[...new Set(L.map(z=>z.u||z.t))].slice(0,8).map(esc).join(', ')+(L.length>8?' y otras':'')+'.':''}${nt?' '+nt:''}</p></div>`)}).join(''),
  rf=vis.filter(x=>x.c=='rf'&&x.geo=='Argentina'),rp=MON.cot&&MON.cot.rp;
 const rpH=rp!=null&&rf.length?`<div class="mrp"><span class="gn2"><b>Riesgo país</b><small>para tus bonos y ONs argentinos</small></span><span class="gv2"><b>${nfu.format(rp)}</b></span></div>`:'';
 if(D||rpH)h+=`<div class="sec"><div class="sh"><h2>Lo que mueve tus tenencias</h2></div><div class="card iol mol">${D}${rpH}</div></div>`;
 /* el resto, por grupo: contraído muestra lo que más se mueve */
 const li=x=>`<button class="li mol1${msel==x.id?' on':''}" data-mrow="${esc(x.id)}" aria-expanded="${msel==x.id}"><div class="l1"><b>${esc(x.n||MLAB[x.id]||x.id)}</b><small>${mfmt(x,x.p)}</small></div>${spark(x.sp&&x.sp.slice(-40),60,22,(p28(x)||0)>=0?'var(--up)':'var(--dn)')}<div class="r1"><b>${chg(x.c,x.g=='Tasas')}</b></div></button>${msel==x.id?`<div class="anb">${monChart(x)}</div>`:''}`;
 const f2=n=>n==null?'—':n.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2}),hot=MON.hot||[],big=L=>L.filter(x=>x.c!=null).sort((a,b)=>Math.abs(b.c)-Math.abs(a.c))[0];
 let r='';if(rp!=null&&!rpH)r+=`<div class="mrp"><span class="gn2"><b>Riesgo país</b><small>puntos básicos</small></span><span class="gv2"><b>${nfu.format(rp)}</b></span></div>`;
 [...new Set([...MG,...W.map(x=>x.g)])].forEach(g=>{const xs=W.filter(x=>x.g==g&&!used.includes(x.id));if(!xs.length)return;const t=big(xs);r+=lstG('mg:'+g,esc(g=='Crypto'?'Cripto':g),t?(xs.length>1?'lo que más se mueve: ':'')+esc(t.n||MLAB[t.id]||t.id):'',t?chg(t.c,g=='Tasas'):'—',()=>xs.map(li).join(''))});
 if(hot.length){const t=big(hot);r+=lstG('mg:hot','Acciones de EE.UU.',t?'la que más se mueve: '+esc(t.s):'',t?chg(t.c):'—',()=>hot.map(x=>`<div class="li"><div class="l1"><b>${esc(x.s)}</b><small>${esc(x.n||'')}</small></div><div class="r1"><b>${chg(x.c)}</b><small>US$ ${f2(x.p)}</small></div></div>`).join(''))}
 h+=`<div class="sec"><div class="sh"><h2>${D?'El resto del mundo':'El mundo'}</h2>${lstX()}</div><div class="card iol mol">${r}</div></div>`;
 return h+`<div class="ntd" data-nt="De dónde salen los datos"><div class="note">Mismas fuentes que rendimientos.co/#monitor. “Tus acciones” suma tus CEDEARs y acciones, según cuánto pesa cada una, con su precio en dólares en Buenos Aires: puede diferir de Nueva York. Lo que mueve a cada tenencia es una referencia general, no una regla.</div></div>`}
/* ---------- Earnings: calendario de resultados de EE.UU. (mismos datos que rendimientos.co/earnings) ---------- */
let EARNR={by:{},at:{}},EARNP={},EKRbusy=false,EKPbusy={},EKPerr={};try{EARNR=JSON.parse(localStorage.getItem('fin-earnr')||'null')||EARNR;EARNP=JSON.parse(localStorage.getItem('fin-earnp')||'{}')}catch(e){}
let EARN=null,EARNbusy=false,EKV='w',EKD=null,EKW=0,EKM=0,EKALL=false;
try{EARN=JSON.parse(localStorage.getItem('fin-earn')||'null');if(EARN&&!EARN.ts)EARN=null}catch(e){}
const EKMES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],EKDW=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'],EKDWL=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const ekISO=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const ekD=k=>new Date(k+'T12:00:00');
const ekAdd=(k,n)=>{const d=ekD(k);d.setDate(d.getDate()+n);return ekISO(d)};
const ekMon=k=>{const d=ekD(k);d.setDate(d.getDate()-(d.getDay()+6)%7);return ekISO(d)};
const ekN=s=>String(s||'').toUpperCase().replace(/[.\-\/ ]/g,'');
const ekCap=c=>!c?'':c>=1e6?'US$ '+(c/1e6).toLocaleString('es-AR',{maximumFractionDigits:1})+' T':c>=1e3?'US$ '+Math.round(c/1e3)+' B':'US$ '+c+' M';
/* horario: antes de la apertura (BMO), durante la rueda, después del cierre (AMC) — la hora viene en hora de Nueva York */
const ekSes=t=>!t||t=='00:00'?'tbd':t<'09:30'?'bmo':t>='16:00'?'amc':'dur';
const EKSES={bmo:['Antes de la apertura','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'],dur:['Durante la rueda','<svg viewBox="0 0 24 24"><path d="M3 17l5-5 4 4 8-8"/><path d="M15 8h5v5"/></svg>'],amc:['Después del cierre','<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'],tbd:['Sin horario confirmado','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>']};
const ekOff=k=>{try{const p=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',timeZoneName:'shortOffset'}).formatToParts(ekD(k)).find(x=>x.type=='timeZoneName').value;const m=/GMT([+-]\d+)/.exec(p);return m?+m[1]:-5}catch(e){return -5}};
const ekART=(k,t)=>{if(!t||t=='00:00')return'';const [h,m]=t.split(':').map(Number);const x=((h-3-ekOff(k))%24+24)%24;return String(x).padStart(2,'0')+':'+String(m).padStart(2,'0')};
const ekQ=q=>{const [y,p]=String(q||'').split(' ');if(!y)return'';const P=/^q(\d)$/i.exec(p),H=/^h(\d)$/i.exec(p);return (P?'T'+P[1]:H?'S'+H[1]:/fy/i.test(p)?'Anual':String(p||'').toUpperCase())+' · ejercicio '+y};
const ekFd=k=>{const d=ekD(k);return EKDW[d.getDay()].toLowerCase()+' '+d.getDate()+' '+MES[d.getMonth()].toLowerCase()};
/* lo que tenés: CEDEARs y acciones de la cartera, subyacentes de las notas y la acción de tus RSU */
function ekOwn(){const o={},I=S&&S.inv;if(RTK())o[ekN(RTK())]=1;if(I){(I.pos||[]).forEach(h=>{const t=String(h.t||'').toUpperCase();if(t)o[ekN(LOGO_FIX[t]||t)]=1});(I.est||[]).forEach(e=>(e.u||[]).forEach(x=>{if(x&&x.tk)o[ekN(x.tk)]=1}))}return o}
async function earnFetch(force){if(EARNbusy||!SB||!SESSION)return;const a=ekMon(TODAY);
 if(!force&&EARN&&EARN.from==a&&Date.now()-(EARN.ts||0)<6*36e5)return;if(!force&&EARN&&EARN.et&&Date.now()-EARN.et<12e4)return;
 EARNbusy=true;try{const by={},b=ekAdd(TODAY,95);
  /* rendimientos.co no deja leer su calendario desde otra web: lo trae tu función "earnings" de Supabase, ya compacto */
  const r=await fnCallN('earnings',{start:a,end:b});
  Object.keys((r&&r.by)||{}).forEach(k=>{if(!/^\d{4}-\d\d-\d\d$/.test(k)||!Array.isArray(r.by[k]))return;by[k]=r.by[k].map(x=>({s:String(x[0]),t:String(x[1]||''),c:+x[2]||0,q:String(x[3]||''),ok:!!x[4]}))});
  EARN={ts:Date.now(),from:a,to:b,by};try{localStorage.setItem('fin-earn',JSON.stringify(EARN))}catch(e){}
 }catch(e){EARN=EARN||{ts:0,by:{}};EARN.et=Date.now();EARN.em=String((e&&e.message)||e)}
 EARNbusy=false;if(sec=='k'&&!$('.sheet')){const y=scrollY;render();scrollTo(0,y)}}
/* resultados (Nasdaq): EPS real vs estimado. Hoy se refresca cada 15 min (antes y después de cada rueda), los días pasados hasta que estén todos */
const ekSave=()=>{try{localStorage.setItem('fin-earnr',JSON.stringify(EARNR));localStorage.setItem('fin-earnp',JSON.stringify(EARNP))}catch(e){}};
function ekResNeed(k){const a=EARNR.at[k]||0,age=Date.now()-a;if(k>TODAY)return age>6*36e5;if(k==TODAY)return age>15*6e4;if(!a)return true;
 const R=EARNR.by[k]||{},miss=((EARN&&EARN.by[k])||[]).some(x=>x.c>=1e3&&(!R[x.s]||R[x.s][0]==null));return miss&&age>30*6e4&&k>=ekAdd(TODAY,-21)}
async function resFetch(ks){if(EKRbusy||!SB||!SESSION)return;ks=[...new Set(ks)].filter(ekResNeed).slice(0,12);if(!ks.length)return;EKRbusy=true;
 try{const r=await fnCallN('earnings',{op:'res',dates:ks});const B=(r&&r.by)||{};ks.forEach(k=>{if(B[k]){EARNR.by[k]=B[k];EARNR.at[k]=Date.now()}else EARNR.at[k]=Date.now()});
  const lim=ekAdd(TODAY,-40);Object.keys(EARNR.by).forEach(k=>{if(k<lim){delete EARNR.by[k];delete EARNR.at[k]}});ekSave()}catch(e){ks.forEach(k=>EARNR.at[k]=Date.now())}
 EKRbusy=false;if(sec=='k'&&!$('.sheet')){const y=scrollY;render();scrollTo(0,y)}}
/* reacción del precio (Yahoo): antes del reporte → después; si todavía no hubo rueda, pre o after-market */
async function pxFetch(k,xs){if(EKPbusy[k]||Date.now()-(EKPerr[k]||0)<5*6e4||!SB||!SESSION||k>TODAY)return;const P=EARNP[k]||{};xs=xs.filter(x=>{const v=P[x.s];return !v||(!v.fin&&Date.now()-(v.at||0)>5*6e4)}).slice(0,30);if(!xs.length)return;EKPbusy[k]=1;
 try{const r=await fnCallN('earnings',{op:'px',d:k,items:xs.map(x=>({s:x.s,w:ekSes(x.t)=='amc'?'a':'b'}))});const Q=EARNP[k]=EARNP[k]||{};((r&&r.data)||[]).forEach(v=>{if(v&&v.s)Q[v.s]={...v,at:Date.now()}});
  const lim=ekAdd(TODAY,-40);Object.keys(EARNP).forEach(z=>{if(z<lim)delete EARNP[z]});ekSave()}catch(e){EKPerr[k]=Date.now()/* si falló, no reintentar en cada redibujo */}
 delete EKPbusy[k];if(sec=='k'){const sh=$('.ekst');if(sh&&sh.dataset.k==k)ekOpen(k,sh.dataset.s);else if(!$('.sheet')){const y=scrollY;render();scrollTo(0,y)}}}
const ekR=(k,s)=>(EARNR.by[k]||{})[s]||null,ekP=(k,s)=>{const v=(EARNP[k]||{})[s];return v&&v.p!=null?v:null};
/* ya pasó la hora del reporte (en hora argentina; sin horario: antes de la apertura → 11:30, después del cierre → 18:00) */
const ekPast=(k,x)=>{if(k<TODAY)return true;if(k>TODAY)return false;const ss=ekSes(x.t),t=ekART(k,x.t)||(ss=='amc'?ekART(k,'16:00'):ekART(k,'09:30')),n=new Date();return String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0')>=t};
const ekDone=(k,x)=>{const r=ekR(k,x.s);return !!(r&&r[0]!=null)};
const f2d=n=>n==null?'—':(n<0?'−':'')+'US$ '+Math.abs(n).toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2});
const ekLogo=s=>logoHTML({t:s,c:'rv'});
const ekTile=(x,k,own)=>{const r=ekR(k,x.s),p=ekP(k,x.s),dn=r&&r[0]!=null;
 const sm=p?`<small class="ekpx ${sgn(p.p)}">${pct(p.p,1)}${p.fin?'':'<i>·</i>'}</small>`:dn&&r[2]!=null?`<small class="ekpx ${sgn(r[2])}">EPS ${r[2]>=0?'▲':'▼'}</small>`:`<small>${ekCap(x.c)}</small>`;
 return `<button class="ekt${own[ekN(x.s)]?' own':''}${dn?' done':''}" data-ekx="${k}|${esc(x.s)}">${ekLogo(x.s)}${dn?`<span class="ekok ${r[2]==null?'':r[2]>=0?'up':'dn'}" aria-label="ya reportó">${r[2]==null?'✓':r[2]>=0?'▲':'▼'}</span>`:''}<b>${esc(x.s)}</b>${sm}</button>`};
function ekDefDay(){const by=EARN.by,k0=ekAdd(ekMon(TODAY),EKW*7);let k=EKW?k0:TODAY;for(let i=0;i<7;i++){const d=ekD(k).getDay();if(d&&d<6&&(by[k]||[]).length)return k;k=ekAdd(k,1)}return EKW?k0:TODAY}
function vEarn(){earnFetch(false);
 if(!EARN||!EARN.by||!Object.keys(EARN.by).length)return EARN&&EARN.et?none('No pude traer el calendario'+(EARN.em?' ('+esc(EARN.em)+')':'')+'. Probá de nuevo en un rato.')+'<div style="margin-top:10px"><button class="btn" data-ekr="1">Reintentar</button></div>':'<div class="card">'+skel(6)+'</div>';
 const by=EARN.by,own=ekOwn(),wk0=ekMon(TODAY);if(!EKD)EKD=ekDefDay();
 {const ks=[];for(let i=-10;i<=6;i++){const k=ekAdd(TODAY,i),w=ekD(k).getDay();if(w&&w<6&&by[k])ks.push(k)}const wk=EKV=='w'?[0,1,2,3,4].map(i=>ekAdd(ekAdd(wk0,EKW*7),i)):[];resFetch([EKD,...wk.filter(k=>by[k]),...ks.filter(k=>k<=TODAY).reverse(),...ks.filter(k=>k>TODAY)])}
 if(EKD<=TODAY)pxFetch(EKD,(by[EKD]||[]).filter(x=>(x.c>=1e3||own[ekN(x.s)])&&(ekDone(EKD,x)||ekPast(EKD,x))));
 let h='';
 /* tus tenencias que reportan */
 const mine=[],past=[];Object.keys(by).sort().forEach(k=>{if(k<ekAdd(TODAY,-7))return;by[k].forEach(x=>{if(!own[ekN(x.s)])return;(ekPast(k,x)||ekDone(k,x)?past:mine).push([k,x])})});
 past.reverse();[...new Set(past.map(z=>z[0]))].forEach(k=>pxFetch(k,past.filter(z=>z[0]==k).map(z=>z[1])));
 {const nx=mine[0],lr=past.find(([k,x])=>{const p=ekP(k,x.s);return p||ekDone(k,x)}),p=lr&&ekP(lr[0],lr[1].s),r=lr&&ekR(lr[0],lr[1].s),nd=k=>{const n=subDd(TODAY,k);return n==0?'hoy':n==1?'mañana':'el '+EKDWL[ekD(k).getDay()].toLowerCase()+' '+ekD(k).getDate()+' de '+EKMES[ekD(k).getMonth()]};
  const eps=r&&r[2]!=null?(Math.abs(r[2])<.05?'ganó lo que se esperaba':r[2]>0?'ganó más de lo esperado':'ganó menos de lo esperado'):'';
  h+=`<div class="hero hy1 mrhero"><div class="k">${nx?'De lo tuyo, el próximo en reportar':'Reportes de tus tenencias'}</div><div class="hyb">${nx?esc(nx[1].s):'Ninguno cerca'}</div><div class="hyx">${nx?nd(nx[0])+' · '+EKSES[ekSes(nx[1].t)][0].toLowerCase()+(nx[1].ok?'':' · fecha estimada'):'no hay fechas en los próximos 3 meses'}</div>${lr?(p?svm(p.p>=0?'up':'dn',p.p>=0?'up':'dn',`${esc(lr[1].s)} ya reportó y ${p.p>=0?'subió':'bajó'}`,Math.abs(p.p).toFixed(1).replace('.',',')+'%','',eps):svm(!r||r[2]==null?'z':r[2]>=0?'up':'dn','ok',`${esc(lr[1].s)} ya reportó`,'','',eps)):''}</div>`;
  if(mine.length||past.length)h+=`<div class="card iol" style="margin-top:12px">${past.length?lstG('ek:past','Ya reportaron','en los últimos 7 días',past.length,()=>`<div class="ekl">${past.map(([k,x])=>{const r=ekR(k,x.s),p=ekP(k,x.s);
   return `<button class="ekmr" data-ekx="${k}|${esc(x.s)}">${ekLogo(x.s)}<span class="l"><b>${esc(x.s)}</b><small>${ekFd(k)}${r&&r[0]!=null?' · EPS '+f2d(r[0])+(r[1]!=null?' vs '+f2d(r[1]):''):' · esperando el dato'}</small></span>${p?`<span class="ekin ${sgn(p.p)}">${pct(p.p,1)}${p.fin?'':' · '+(p.live=='after'?'after':p.live=='pre'?'pre':'en vivo')}</span>`:r&&r[2]!=null?`<span class="ekin ${sgn(r[2])}">EPS ${pct(r[2],0)}</span>`:''}</button>`}).join('')}</div>`):''}${mine.length?lstG('ek:next','Van a reportar','tus tenencias, notas y RSU',mine.length,()=>`<div class="ekl">${mine.map(([k,x])=>{const n=Math.round((ekD(k)-ekD(TODAY))/864e5),s=ekSes(x.t);
   return `<button class="ekmr" data-ekx="${k}|${esc(x.s)}">${ekLogo(x.s)}<span class="l"><b>${esc(x.s)}</b><small>${ekFd(k)} · ${EKSES[s][0].toLowerCase()}${x.ok?'':' · estimada'}</small></span><span class="ekin${n<=1?' hot':''}">${n==0?'hoy':n==1?'mañana':'en '+n+' días'}</span></button>`}).join('')}</div>`):''}</div>`}
 /* semana o mes */
 const per=EKV=='w'?(()=>{const a=ekAdd(wk0,EKW*7),b=ekAdd(a,4),A=ekD(a),B=ekD(b);return A.getMonth()==B.getMonth()?A.getDate()+' – '+B.getDate()+' '+MES[B.getMonth()].toLowerCase():A.getDate()+' '+MES[A.getMonth()].toLowerCase()+' – '+B.getDate()+' '+MES[B.getMonth()].toLowerCase()})():(()=>{const d=ekD(TODAY);d.setDate(1);d.setMonth(d.getMonth()+EKM);return EKMES[d.getMonth()].replace(/^./,c=>c.toUpperCase())+' '+d.getFullYear()})();
 const mx=EKV=='w'?13:3,cur=EKV=='w'?EKW:EKM;
 h+=`<div class="ekbarr"><div class="seg ekseg"><button class="${EKV=='w'?'on':''}" data-ekv="w">Semana</button><button class="${EKV=='m'?'on':''}" data-ekv="m">Mes</button></div>
 <div class="mbar ekmb"><button class="mnb" data-eknav="-1" aria-label="Anterior"${cur<=0?' disabled':''}><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><span class="mbt"><b>${per}</b></span><button class="mnb nx" data-eknav="1" aria-label="Siguiente"${cur>=mx?' disabled':''}><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button></div></div>`;
 if(EKV=='w'){const a=ekAdd(wk0,EKW*7),ks=[0,1,2,3,4].map(i=>ekAdd(a,i)),cs=ks.map(k=>(by[k]||[]).reduce((s,x)=>s+x.c,0)),M=Math.max(...cs.map(c=>Math.sqrt(c)),1);
  h+=`<div class="card ekwk">${ks.map((k,i)=>{const L=by[k]||[],d=ekD(k),hv=L.some(x=>own[ekN(x.s)]);
   return `<button class="ekdy${k==EKD?' on':''}${k<TODAY?' past':''}${k==TODAY?' td':''}" data-ekd="${k}"><span>${EKDW[d.getDay()]}</span><b>${d.getDate()}</b><i class="ekbt"><i style="height:${L.length?Math.max(6,Math.round(Math.sqrt(cs[i])/M*100)):0}%"></i></i><small>${L.length||'–'}</small>${hv?'<em aria-label="reporta una tenencia"></em>':''}</button>`}).join('')}</div>`}
 else{const d0=ekD(TODAY);d0.setDate(1);d0.setMonth(d0.getMonth()+EKM);const y=d0.getFullYear(),m=d0.getMonth(),n=new Date(y,m+1,0).getDate(),cells=[];
  for(let i=1;i<=n;i++){const d=new Date(y,m,i,12),w=d.getDay();if(w==0||w==6)continue;if(!cells.length)for(let j=1;j<w;j++)cells.push(null);cells.push(ekISO(d))}
  const cs=cells.map(k=>k?(by[k]||[]).reduce((s,x)=>s+x.c,0):0),M=Math.max(...cs.map(c=>Math.sqrt(c)),1);
  h+=`<div class="card ekmo"><div class="ekmh">${['L','M','M','J','V'].map(x=>`<span>${x}</span>`).join('')}</div><div class="ekmg">${cells.map((k,i)=>{if(!k)return'<span></span>';const L=by[k]||[],p=L.length?Math.round(8+Math.sqrt(cs[i])/M*52):0,hv=L.some(x=>own[ekN(x.s)]);
   return `<button class="ekc${k==EKD?' on':''}${k<TODAY?' past':''}${k==TODAY?' td':''}" data-ekd="${k}" style="${p?`background:color-mix(in srgb,var(--acc) ${p}%,var(--panel2))`:''}"><span>${+k.slice(8)}</span>${L.length?ekLogo(L[0].s):''}<small>${L.length||''}</small>${hv?'<em></em>':''}</button>`}).join('')}</div></div>`}
 /* el día elegido */
 const L=by[EKD]||[],d=ekD(EKD),big=L.filter(x=>x.c>=1e3||own[ekN(x.s)]),sh=EKALL?L:big,nb=L.filter(x=>x.c>=1e4).length;
 h+=`<div class="card ekday"><div class="ekdh"><div><span class="eyebrow">${EKD==TODAY?'Hoy':EKD==ekAdd(TODAY,1)?'Mañana':EKDWL[d.getDay()]}</span><h3>${d.getDate()} de ${EKMES[d.getMonth()]}</h3></div><div class="r"><b>${L.length}</b><small>${(()=>{const n=L.filter(x=>ekDone(EKD,x)).length;return n?(n==L.length?'ya reportaron todas':'ya reportaron '+n):(L.length==1?'empresa':'empresas')+(nb?' · '+nb+' de +US$ 10 B':'')})()}</small></div></div>`;
 if(!L.length)h+='<p class="note" style="margin:6px 0 0">Ese día no reporta ninguna empresa.</p>';
 else{['bmo','dur','amc','tbd'].forEach(s=>{const xs=sh.filter(x=>ekSes(x.t)==s);if(!xs.length)return;h+=`<div class="eksh"><span class="ekic">${EKSES[s][1]}</span>${EKSES[s][0]}<small>${xs.length}</small></div><div class="ekg">${xs.map(x=>ekTile(x,EKD,own)).join('')}</div>`});
  if(!sh.length)h+='<p class="note" style="margin:6px 0 0">Ese día solo reportan empresas chicas.</p>';
  if(L.length>big.length)h+=`<button class="lnk ekmore" data-ekall="1">${EKALL?'Ver solo las de más de US$ 1 B':'Ver también las '+(L.length-big.length)+' más chicas'}</button>`}
 h+='</div>';
 return h+`<div class="note">Mismos datos que rendimientos.co/earnings: empresas de EE.UU. que presentan resultados en los próximos 3 meses, ordenadas por capitalización (sin las de menos de US$ 50 M). La barra de cada día muestra cuánto pesa lo que reporta. Con borde dorado, las que tenés (cartera, notas y RSU). Las que ya reportaron muestran ▲/▼ (EPS mejor o peor que lo esperado) y cuánto se movió el precio: del cierre previo al cierre del día si reportó antes de la apertura, o del cierre del día al de la rueda siguiente si reportó después (mientras tanto, el pre o after-market; el punto indica que todavía no es el cierre). Resultados de Nasdaq, precios de Yahoo. Tocá una empresa para ver el detalle. <button class="lnk" data-ekr="1">Actualizar</button></div>`}
function ekOpen(k,s){const x=((EARN&&EARN.by[k])||[]).find(z=>z.s==s);if(!x)return;mfn=null;const own=ekOwn()[ekN(s)],ss=ekSes(x.t),ar=ekART(k,x.t),d=ekD(k),n=Math.round((d-ekD(TODAY))/864e5),r=ekR(k,s),pv=(EARNP[k]||{})[s];
 const dn=r&&r[0]!=null;
 if((dn||ekPast(k,x))&&(!pv||!pv.fin))setTimeout(()=>pxFetch(k,[x]),0);
 const st=(a,b,c)=>`<div class="stat"><span>${a}</span><b${c?` class="${c}"`:''}>${b}</b></div>`;
 let res='';
 if(dn)res=`<div class="eksub">Resultado</div><div class="list">${st('EPS real',f2d(r[0]),r[1]!=null?sgn(r[0]-r[1]):'')}${r[1]!=null?st('EPS esperado',f2d(r[1])+(r[3]?' <small class="mutc">· '+r[3]+' analistas</small>':'')):''}${r[2]!=null?st('Sorpresa',(r[2]>=0?'Mejor':'Peor')+' de lo esperado · '+pct(r[2],1),sgn(r[2])):''}${r[4]!=null?st('Hace un año',f2d(r[4])+(r[0]!=null&&r[4]?' <small class="mutc">· '+pct((r[0]/Math.abs(r[4])-Math.sign(r[4]))*100,0)+'</small>':'')):''}</div>`;
 else if(r&&(r[1]!=null||r[4]!=null))res=`<div class="eksub">${ekPast(k,x)?'Esperando el dato':'Lo que espera el mercado'}</div><div class="list">${r[1]!=null?st('EPS esperado',f2d(r[1])+(r[3]?' <small class="mutc">· '+r[3]+' analistas</small>':'')):''}${r[4]!=null?st('EPS hace un año',f2d(r[4])):''}</div>`;
 let pxh='';
 if(pv&&pv.b!=null){const wl=ss=='amc'?['Cierre del día del reporte',pv.fin?'Cierre de la rueda siguiente':pv.live=='after'?'After-market ahora':pv.live=='pre'?'Pre-market ahora':'Rueda siguiente, ahora']:['Cierre anterior',pv.fin?'Cierre del día del reporte':pv.live=='pre'?'Pre-market ahora':'En la rueda, ahora'];
  pxh=`<div class="eksub">Reacción del precio</div><div class="ekrx"><div><small>${wl[0]}</small><b>${f2d(pv.b)}</b></div><span class="ar">→</span><div><small>${wl[1]}</small><b>${pv.a!=null?f2d(pv.a):'—'}</b></div>${pv.p!=null?`<span class="ekin ${sgn(pv.p)}">${pct(pv.p,2)}</span>`:''}</div>`}
 else if(dn||ekPast(k,x))pxh=`<div class="eksub">Reacción del precio</div><p class="note" style="margin:4px 0 0">${pv&&pv.pend?'Todavía no hay precio después del reporte.':'Buscando precios…'}</p>`;
 $('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet ekst" data-k="${k}" data-s="${esc(s)}" role="dialog" aria-modal="true"><div class="ekhd">${ekLogo(s)}<div><h2>${esc(s)}</h2><div class="m">${ekQ(x.q)}</div></div>${own?'<span class="ekown">En tu cartera</span>':''}</div>
 ${pxh}${res}
 <div class="eksub">Cuándo</div><div class="list">${st('Fecha',EKDWL[d.getDay()]+' '+d.getDate()+' de '+EKMES[d.getMonth()]+(n>=0&&n<=1?' · '+(n?'mañana':'hoy'):n>1?' · en '+n+' días':''))}${st('Momento',EKSES[ss][0])}${ar?st('Hora',x.t+' en Nueva York · '+ar+' en Argentina'):''}${st('Capitalización',ekCap(x.c)||'—')}${st('Estado',x.ok?'Confirmada':'Estimada',x.ok?'pos':'mutc')}</div>
 ${dn?'':`<p class="note">${ss=='bmo'?'Publica antes de que abra Wall Street (a las '+ekART(k,'09:30')+' en Argentina): el precio reacciona desde la apertura.':ss=='amc'?'Publica después del cierre: el movimiento se ve en el after-market y al día siguiente en la apertura (y en el CEDEAR).':ss=='dur'?'Publica con el mercado abierto.':'La empresa todavía no confirmó el horario.'}</p>`}
 <div class="btns"><button data-close="1">Cerrar</button></div></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ekv],[data-ekd],[data-eknav],[data-ekx],[data-ekall],[data-ekr]');if(!b)return;e.preventDefault();e.stopPropagation();const v=b.dataset,y=scrollY;
 if(v.ekx){const i=v.ekx.indexOf('|');ekOpen(v.ekx.slice(0,i),v.ekx.slice(i+1));return}
 if(v.ekr){earnFetch(true);toast('Actualizando el calendario…');return}
 if(v.ekv){if(EKV==v.ekv)return;EKV=v.ekv;if(EKV=='m'){const a=ekD(TODAY),b=ekD(EKD);EKM=Math.max(0,Math.min(3,(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth()))}else{EKW=Math.max(0,Math.min(13,Math.round((ekD(ekMon(EKD))-ekD(ekMon(TODAY)))/(7*864e5))))}}
 else if(v.ekd){EKD=v.ekd;EKALL=false}
 else if(v.eknav){const s=+v.eknav;if(EKV=='w'){EKW=Math.max(0,Math.min(13,EKW+s));EKD=ekDefDay()}else{EKM=Math.max(0,Math.min(3,EKM+s));const d=ekD(TODAY);d.setDate(1);d.setMonth(d.getMonth()+EKM);let k=EKM?ekISO(d):TODAY;for(let i=0;i<31&&!((EARN.by[k]||[]).length);i++)k=ekAdd(k,1);EKD=(EARN.by[k]||[]).length?k:EKM?ekISO(d):TODAY}EKALL=false}
 else if(v.ekall)EKALL=!EKALL;
 try{haptic()}catch(x){}render();scrollTo(0,y)});

/* ---------- vista Análisis ---------- */
function donut(parts,tot){let a=-Math.PI/2,s='';const R=66,r=46,cx=75,cy=75;
 parts.forEach(p=>{const f=p.v/tot;if(f<=0)return;const a2=a+f*2*Math.PI,lg=f>.5?1:0;
  const P=(rr,an)=>`${(cx+rr*Math.cos(an)).toFixed(2)},${(cy+rr*Math.sin(an)).toFixed(2)}`,tip=` data-tip="${tipA({t:p.lab||'',r:[[p.col,'Peso',pc0(f*100)],['','Valor',(p.fmt||usd)(p.v)]]})}"`;
  s+=f>=.999?`<circle class="ds"${tip} cx="${cx}" cy="${cy}" r="${(R+r)/2}" fill="none" style="stroke:${p.col}" stroke-width="${R-r}"/>`:`<path class="ds"${tip} d="M${P(R,a)}A${R},${R} 0 ${lg} 1 ${P(R,a2)}L${P(r,a2)}A${r},${r} 0 ${lg} 0 ${P(r,a)}Z" style="fill:${p.col};stroke:var(--panel)" stroke-width="2.5" stroke-linejoin="round"/>`;a=a2});
 return s}
function hbars(rows,tot,col){return '<div class="hb">'+rows.map((r,i)=>`<span class="lb">${esc(r[0])}</span><span class="tr"><i style="width:${Math.max(1,r[1]/rows[0][1]*100)}%;background:${typeof col=='function'?col(r,i):col}"></i></span><span class="vl">${pc0(r[1]/tot*100)} · ${usdS(r[1])}</span>`).join('')+'</div>'}
const grpSum=(items,f)=>{const o={};items.forEach(x=>{const k=f(x);o[k]=(o[k]||0)+x.v});return Object.entries(o).sort((a,b)=>b[1]-a[1])};
/* período de Análisis: el año o desde que hay historial */
let ANAR='all';
/* ---------- rendimiento real de la cartera (método Modified Dietz) ----------
   aportes = lo pagado en filas de “Ahorro e inversión” que mencionan Cocos; retiros = ingresos “Rescate Cocos”.
   Cada mes se toma a mitad de mes y se pasa a dólares al MEP de ese día; en el mes en que arranca el historial se toma a fin de mes, para no dejar afuera un aporte hecho después del punto de partida. Valor de la cartera: historial diario de la app. */
const mepAt=d=>{const L=(LD&&LD.ser)||[];let v=null;for(const x of L){if(x[0]>d)break;v=x[2]}return v||mepE()};
function rendFlows(from,to){const o=[];Object.keys(S.y||{}).forEach(y=>(S.y[y]||[]).forEach(x=>{const inv=x.s!='in'&&catOf(x).id=='aho'&&/cocos/i.test(x.n),out=x.s=='in'&&/rescate.*cocos|cocos.*rescate/i.test(x.n);if(!inv&&!out)return;
 for(let m=0;m<12;m++){const a=x.a[m]||0;if(!a||!x.p[m])continue;let d=y+'-'+String(m+1).padStart(2,'0')+'-15';const ym=d.slice(0,7);if(d<=from&&ym==from.slice(0,7)){const e=new Date(+y,m+1,0).getDate();d=ym+'-'+String(e).padStart(2,'0');if(d>to)d=to}if(d>to&&ym==to.slice(0,7))d=to;if(d<=from||d>to)continue;o.push({d,usd:(inv?1:-1)*a/mepAt(d),ars:(inv?1:-1)*a})}}));return o.sort((a,b)=>a.d<b.d?-1:1)}
/* t: último punto del historial hasta esa fecha (un cierre de año) */
function rendCalc(t){const P=(HIST&&HIST.pts)||{},ks=Object.keys(P).sort();if(!ks.length)return null;const R0=S.rend||{};
 let d0,v0;if(R0.d&&R0.v!=null){d0=R0.d;v0=R0.v}else{d0=ks[0];v0=P[ks[0]][0]}if(t){const k=ks.filter(z=>z<=t&&z>d0).pop();if(k){d0=t;v0=P[k][0]}}
 let v1=null;try{v1=port().T}catch(e){}if(v1==null)v1=P[ks[ks.length-1]][0];const d1=TODAY,T=Math.max(1,(Date.parse(d1)-Date.parse(d0))/864e5);
 const F=rendFlows(d0,d1),net=F.reduce((a,f)=>a+f.usd,0),wf=F.reduce((a,f)=>a+f.usd*(Date.parse(d1)-Date.parse(f.d))/864e5/T,0),g=v1-v0-net,den=v0+wf;
 const pts=[[d0,v0,v0]];let acc=v0;const fl=F.slice();ks.filter(k=>k>d0).forEach(k=>{while(fl.length&&fl[0].d<=k)acc+=fl.shift().usd;pts.push([k,P[k][0],acc])});while(fl.length)acc+=fl.shift().usd;pts.push([d1,v1,acc]);
 return{d0,v0,d1,v1,F,net,ins:F.filter(f=>f.usd>0).reduce((a,f)=>a+f.usd,0),outs:-F.filter(f=>f.usd<0).reduce((a,f)=>a+f.usd,0),g,pc:den>0?g/den*100:null,days:T,pts,man:!!(R0.d&&R0.v!=null)}}
/* S&P 500 en el mismo período: cierres del SPY */
function spRet(d0){const H=MAH&&MAH.data&&MAH.data.SPY;if(!H||!H.c||!H.c.length)return null;let a=null;for(let i=0;i<H.d.length&&H.d[i]<=d0;i++)a=H.c[i];const b=H.c[H.c.length-1];return a&&H.d[H.d.length-1]>d0?(b/a-1)*100:null}
const n1=x=>Math.abs(x).toFixed(1).replace('.',',');
function rendCard(){const ks=Object.keys((HIST&&HIST.pts)||{}).sort(),R0=S.rend||{},st=R0.d&&R0.v!=null?R0.d:ks[0]||TODAY,py=(+TODAY.slice(0,4)-1)+'-12-31',OP=[['anio','Este año',py]].filter(z=>ks.some(k=>k>st&&k<=z[2]));/* sin vista por mes: de los aportes se sabe el mes, no el día, y en un período tan corto la cuenta engaña */
 if(!OP.some(z=>z[0]==ANAR))ANAR='all';const op=OP.find(z=>z[0]==ANAR),r=rendCalc(op&&op[2]);if(!r||r.pts.length<3)return`<div class="card">${emptyS(EIC.doc,'Todavía no hay historial','Se guarda el valor de tu cartera cada día que abrís la app. Volvé en unos días.')}</div>`;
 maFetch(false);const pos=r.g>=0,sp=spRet(r.d0),df=sp!=null&&r.pc!=null?r.pc-sp:null,yr0=r.days/365,ann=r.pc!=null&&yr0>=1?(Math.pow(1+r.pc/100,1/yr0)-1)*100:null,mv=x=>Math.abs(x)<.05?'quedó igual':(x>0?'subió ':'bajó ')+n1(x)+'%';
 const cuando=ANAR=='anio'?'en '+TODAY.slice(0,4):'desde el '+fd(r.d0);
 let h=(OP.length?`<div class="seg anar">${OP.concat([['all','Todo']]).map(z=>`<button data-anag="${z[0]}"${ANAR==z[0]?' class="on"':''}>${z[1]}</button>`).join('')}</div>`:'')+
 `<div class="hero hy1 mrhero"><div class="k">${pos?'Ganaste':'Perdiste'} con tu cartera ${cuando}</div><div class="hyb">${HV(usd(Math.abs(r.g)))}</div><div class="hyx">${r.pc!=null?n1(r.pc)+'%'+(ann!=null?' ('+n1(ann)+'% anual)':'')+' · ':''}sin contar la plata que pusiste</div>${df!=null?(Math.abs(df)<.1?svm('z','eq','Rendiste igual que el S&amp;P 500','','',`tu cartera ${mv(r.pc)}`):svm(df>0?'up':'us',df>0?'up':'dn',df>0?'Le ganás al S&amp;P 500 por':'El S&amp;P 500 te gana por',n1(df)+(n1(df)=='1,0'?' punto':' puntos'),'',`tu cartera ${mv(r.pc)}, el S&amp;P ${mv(sp)}`)):''}</div>`;
 const W=370,H=150,L=8,Rr=8,T=10,B=20,pts=r.pts,lo=Math.min(...pts.map(p=>Math.min(p[1],p[2]))),hi=Math.max(...pts.map(p=>Math.max(p[1],p[2]))),pd=(hi-lo)*.08||1,t0=Date.parse(pts[0][0]),t1=Date.parse(pts[pts.length-1][0])||t0+1,
  X=d=>L+(Date.parse(d)-t0)/Math.max(1,t1-t0)*(W-L-Rr),Y=v=>T+(1-(v-lo+pd)/(hi-lo+2*pd))*(H-T-B),ln=i=>pts.map((p,j)=>(i==2&&j&&p[2]!=pts[j-1][2]?X(p[0]).toFixed(1)+','+Y(pts[j-1][2]).toFixed(1)+' ':'')+X(p[0]).toFixed(1)+','+Y(p[i]).toFixed(1)).join(' ');
 h+=`<div class="card" style="margin-top:12px"><div class="hoyt"><b>Evolución</b><button class="btn" data-rendcfg="1">Punto de partida</button></div>
 <svg class="rends" viewBox="0 0 ${W} ${H}" role="img" aria-label="Valor de la cartera contra lo que pusiste"><polyline points="${ln(2)}" fill="none" style="stroke:var(--mut)" stroke-width="1.6" stroke-dasharray="4 4"/><polyline class="lnp" pathLength="1" points="${ln(1)}" fill="none" style="stroke:var(--c1)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>${pts.map(p=>`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="9" fill="transparent" data-tip="${tipA({t:fd(p[0]),r:[['var(--c1)','Vale',usd(p[1])],['var(--mut)','Tenías + aportes',usd(p[2])]]})}"/>`).join('')}<text class="ax" x="${L}" y="${H-4}">${fds(r.d0)}</text><text class="ax" x="${W-Rr}" y="${H-4}" text-anchor="end">hoy</text></svg>
 <div class="dsum rend2"><div><small><i class="cdot" style="background:var(--mut)"></i>Tenías + aportes</small><b>${usd(r.v0+r.net)}</b></div><div><small><i class="cdot" style="background:var(--c1)"></i>Vale hoy</small><b>${usd(r.v1)}</b></div></div></div>`;
 return h}
function rendCfg(){const r0=S.rend||{};mod('Punto de partida','Valor de tu cartera en Cocos en una fecha, por ejemplo el resumen del 31/12 del año pasado. Desde ahí se calcula el rendimiento.',[['f0','Fecha',r0.d||(+TODAY.slice(0,4)-1)+'-12-31','date'],['f1','Valor total en US$',r0.v!=null?String(r0.v):'','num','ej. 210000']],v=>{const d=String(v[0]).trim(),x=parse(v[1]);if(!/^\d{4}-\d\d-\d\d$/.test(d)||!(x>0)){if(!String(v[1]).trim()){delete S.rend;return}toast('Revisá la fecha y el valor.');return false}S.rend={d,v:x}},S.rend?'<p class="note" style="margin-top:8px">Dejá el valor vacío y guardá para volver a usar el historial de la app.</p>':'')}
function vAna(){const I=S.inv;if(!I)return none('Todavía no hay datos de inversiones.');if(!LD)try{loanFetch(false)}catch(e){}
 const P=port(),{T,items}=P,vis=items.filter(x=>x.v>0),sx=L=>L.reduce((a,x)=>a+x.v,0);let h='';try{h=rendCard()}catch(e){}if(!T)return h;
 const srt=[...vis].sort((a,b)=>b.v-a.v),rv=vis.filter(x=>x.c=='rv'||x.c=='cr'),rt=sx(rv),pw=v=>pc0(v/T*100),col=(r,i)=>SER[i%SER.length],sec=grpSum(rv,x=>x.sec),geo=grpSum(vis,x=>x.geo),cur=grpSum(vis,x=>x.cur=='USD'?'Dólares':'Pesos'),us=(cur.find(z=>z[0]=='Dólares')||[0,0])[1],ar=(geo.find(z=>z[0]=='Argentina')||[0,0])[1],bx=b=>`<div class="anb">${b}</div>`;
 h+=`<div class="sec"><div class="sh"><h2>De qué depende tu plata</h2>${lstX()}</div><div class="card iol">`+
  lstG('ana:geo','País','de emisores argentinos',pw(ar),()=>bx(hbars(geo,T,col)+'<p class="note">Argentina incluye bonos, ONs, BOPREAL, fondos y efectivo locales.</p>'))+
  lstG('ana:cur','Moneda','en dólares',pw(us),()=>bx(hbars(cur,T,col)))+
  (rt?lstG('ana:sec','Sector',esc(sec[0][0])+', lo que más pesa en acciones',pc0(sec[0][1]/rt*100),()=>bx(hbars(sec,rt,col))):'')+
  lstG('ana:top','Concentración','en tus 5 tenencias más grandes',pw(sx(srt.slice(0,5))),()=>bx(hbars(srt.slice(0,10).map(x=>[x.t,x.v]),T,r=>CL[(vis.find(x=>x.t==r[0])||{c:'lq'}).c][1])))+'</div></div>';
 try{h+=maCard()}catch(e){}
 return h+`<div class="ntd" data-nt="Cómo se calcula"><div class="note">Lo que ganaste es cuánto cambió el valor de tu cartera, menos lo que pusiste (“Inversión Cocos” pagada en Gastos) y más lo que sacaste (“Rescate Cocos”), al MEP de cada mes. El porcentaje tiene en cuenta cuánto tiempo estuvo invertida cada parte. El S&amp;P 500 se mide con el SPY entre las mismas fechas, sin dividendos.</div><div class="note">${S.rend?'':'El historial de la app arranca con el primer día que la usaste: en “Punto de partida” podés cargar un valor anterior. '}Tendencia: en alza si el precio y su promedio de 50 días están arriba del de 200; en baja si están los dos abajo. Los promedios llegan tarde a los cambios: sirven de contexto, no son una señal para comprar o vender.</div></div>`}
/* ---------- tendencia: medias de 50 y 200 días y EMA de 100 semanas (en US$, sobre la acción subyacente; función "hist" de Supabase) ---------- */
const USTK={BRKB:'BRK-B',DISN:'DIS',GOGL:'GOOGL',BRKA:'BRK-A'};
let MAH=(()=>{try{return JSON.parse(localStorage.getItem('fin-ma')||'null')}catch(e){return null}})(),MAHST='',MAOPEN=null,MAERR=0;
function maTks(){const o={};try{port().items.filter(x=>(x.c=='rv'||x.c=='cr')&&x.v>0).forEach(x=>{o[USTK[x.u]||x.u]=x.u})}catch(e){}if(RTK())o[RTK()]=o[RTK()]||'RSU';return o}
async function maFetch(force){const tk=[...new Set([...Object.keys(maTks()),'SPY'])];if(MAHST=='run')return;
 if(!force&&MAH&&MAH.day==TODAY&&tk.every(t=>MAH.data[t]))return;
 if(!force&&Date.now()-MAERR<5*6e4)return;/* si falló, no reintentar en cada redibujo */
 MAHST='run';try{const r=await fnCallN('hist',{tickers:tk}),D={};(r.data||[]).forEach(x=>{if(x.c&&x.c.length)D[x.tk]={d:x.d,c:x.c};else D[x.tk]={err:x.err||'sin datos'}});
  MAH={day:TODAY,at:Date.now(),data:D};try{localStorage.setItem('fin-ma',JSON.stringify(MAH))}catch(e){}MAHST='';MAERR=0}catch(e){MAHST='err:'+(e.message||e);MAERR=Date.now()}
 if(sec=='a')render()}
const maS=(c,n,i=c.length-1)=>{if(i+1<n)return null;let s=0;for(let k=i-n+1;k<=i;k++)s+=c[k];return s/n};
function wkCloses(d,c){const o=[];let wk=null;d.forEach((x,i)=>{const t=new Date(x+'T12:00:00Z'),mon=new Date(t-((t.getUTCDay()+6)%7)*864e5).toISOString().slice(0,10);if(mon!=wk){o.push({d:x,c:c[i]});wk=mon}else o[o.length-1]={d:x,c:c[i]}});return o}
function emaSer(v,n){if(v.length<n)return[];const a=2/(n+1),o=Array(v.length).fill(null);let e=v.slice(0,n).reduce((p,q)=>p+q,0)/n;o[n-1]=e;for(let i=n;i<v.length;i++){e=v[i]*a+e*(1-a);o[i]=e}return o}
function maCalc(H){const c=H.c,d=H.d,n=c.length,px=c[n-1],m50=maS(c,50),m200=maS(c,200),W=wkCloses(d,c),E=emaSer(W.map(w=>w.c),100),e100=E.length?E[E.length-1]:null;
 let cx=null;for(let i=n-1;i>=Math.max(200,n-20);i--){const a=maS(c,50,i)-maS(c,200,i),b=maS(c,50,i-1)-maS(c,200,i-1);if(a>0&&b<=0){cx={t:'up',d:d[i]};break}if(a<0&&b>=0){cx={t:'dn',d:d[i]};break}}
 const tr=m50==null||m200==null?null:px>m200&&m50>m200?'up':px<m200&&m50<m200?'dn':'mx';
 return{px,m50,m200,e100,cx,tr,W,E,d:d[n-1]}}
const maPct=(px,m)=>m?(px/m-1)*100:null;
const maChip=(l,p)=>p==null?`<span class="mac"><small>${l}</small><b class="mutc">—</b></span>`:`<span class="mac"><small>${l}</small><b class="${p>=0?'pos':'neg'}">${p>=0?'+':'−'}${Math.abs(p).toFixed(1).replace('.',',')}%</b></span>`;
function maSpark(H,M){const n=H.c.length,k0=Math.max(0,n-260),c=H.c.slice(k0),L=c.length,s50=c.map((_,i)=>maS(H.c,50,k0+i)),s200=c.map((_,i)=>maS(H.c,200,k0+i));
 const eMap={};M.W.forEach((w,i)=>{if(M.E[i]!=null)eMap[w.d]=M.E[i]});let le=null;const e=H.d.slice(k0).map(x=>{if(eMap[x]!=null)le=eMap[x];return le});
 const all=[...c,...s50,...s200,...e].filter(v=>v!=null),lo=Math.min(...all),hi=Math.max(...all),W=320,Hh=110,X=i=>(i/(L-1)*W).toFixed(1),Y=v=>(4+(hi-v)/(hi-lo||1)*(Hh-8)).toFixed(1);
 const pl=(a,col,w,da)=>{let p='',on=false;a.forEach((v,i)=>{if(v==null){on=false;return}p+=(on?'L':'M')+X(i)+','+Y(v);on=true});return`<path d="${p}" fill="none" stroke="${col}" stroke-width="${w}"${da?` stroke-dasharray="${da}"`:''} stroke-linejoin="round" stroke-linecap="round"/>`};
 return`<svg class="masp" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" role="img" aria-label="Precio y medias, último año">${pl(e,'var(--c2)',1.4,'4 3')}${pl(s200,'var(--dn)',1.4)}${pl(s50,'var(--warn)',1.4)}${pl(c,'var(--fg)',1.8)}</svg>
 <div class="calk" style="justify-content:flex-start"><span><i style="background:var(--fg)"></i>Precio</span><span><i style="background:var(--warn)"></i>50 d</span><span><i style="background:var(--dn)"></i>200 d</span><span><i style="background:var(--c2)"></i>EMA 100 sem</span></div>`}
function maCard(){const tk=maTks(),K=Object.keys(tk);if(!K.length)return'';maFetch(false);
 const D=MAH&&MAH.data||{},rows=K.map(t=>({t,lab:tk[t]=='RSU'?t+' · RSU':tk[t],H:D[t]})).filter(r=>r.H),hd=`<div class="sec"><div class="sh"><h2>Tendencia de tus acciones</h2>${MAH&&MAH.at||MAERR?`<button class="btn" data-mare="1">${MAHST=='run'?'…':MAERR?'Reintentar':'Actualizar'}</button>`:''}</div>`;
 if(!rows.length)return hd+`<div class="card"><p class="note" style="margin:0">${MAHST.startsWith('err:')?'No pude traer los precios históricos: '+esc(MAHST.slice(4)):'Trayendo precios históricos…'}</p></div></div>`;
 const G={up:[],dn:[],mx:[],no:[]};rows.forEach(r=>{if(r.H.err)return G.no.push(r);r.M=maCalc(r.H);G[r.M.tr||'no'].push(r)});
 const row=r=>{if(!r.M)return`<div class="mar"><div class="mat"><b>${esc(r.lab)}</b><small class="mutc">sin historial</small></div></div>`;const M=r.M,o=MAOPEN==r.t,p=maPct(M.px,M.m200);
  return`<div class="mar${o?' on':''}"><button class="mat" data-maopen="${esc(r.t)}" aria-expanded="${o}"><span><b>${esc(r.lab)}</b><small class="mutc">${M.cx?`<em class="${M.cx.t=='up'?'pos':'neg'}">${M.cx.t=='up'?'cruce al alza':'cruce a la baja'} el ${fd(M.cx.d).slice(0,5)}</em>`:p!=null?`${n1(p)}% ${p>=0?'arriba':'abajo'} del promedio`:'poco historial'}</small></span><b>US$ ${f2u(M.px)}</b></button>${o?`<div class="maex">${maSpark(r.H,M)}<div class="mags">${maChip('vs 50 días',maPct(M.px,M.m50))}${maChip('vs 200 días',p)}${maChip('vs 100 semanas',maPct(M.px,M.e100))}</div></div>`:''}</div>`};
 const nm=L=>L.slice(0,3).map(r=>esc(r.lab)).join(', ')+(L.length>3?' y '+(L.length-3)+' más':'');
 return hd+'<div class="card iol">'+[['up','En alza','pos'],['dn','En baja','neg'],['mx','Sin tendencia clara',''],['no','Sin historial suficiente','mutc']].filter(z=>G[z[0]].length).map(([k,t,c])=>lstG('ma:'+k,t,nm(G[k]),`<span class="${c}">${G[k].length}</span>`,()=>G[k].map(row).join(''))).join('')+'</div></div>'}
const addY=(s,n)=>(+s.slice(0,4)+n)+s.slice(4);
const yrs=d=>(Date.parse(d)-Date.parse(TODAY))/(365.25*864e5);

/* ---------- flujos ---------- */
function flows(since){since=since||TODAY;const I=S.inv,o=[];
 I.cf.forEach(c=>{const h=I.pos.find(x=>x.t==c.t);if(!h||c.d<since)return;const t=dtk(h);if(c.i)o.push({t,d:c.d,x:h.q*c.i/100,ty:'r'});if(c.a)o.push({t,d:c.d,x:h.q*c.a/100,ty:'k'})});
 I.est.forEach(e=>{const h=I.pos.find(x=>x.t==e.t);if(!h)return;e.cp.forEach(c=>{if(c[1]>=since)o.push({t:e.t,d:c[1],x:h.q*e.rate/100,ty:'p'})});if(e.mat>=since)o.push({t:e.t,d:e.mat,x:h.q,ty:'q'})});
 return o}
/* RSU: vestings y dividendos netos de retención */
const DIVM=[3,6,9,12];
function rsuFlows(since){since=since||TODAY;const R=S.inv.rsu,px=rsuPx(),nt=1-R.tax/100,div=R.div||0,o=[];
 R.g.forEach((g,gi)=>{if(g.vd>=since)o.push({t:RTK(),d:g.vd,ty:'v',q:g.q,g:g.q*px,x:g.q*px*nt,gi})});
 const last=R.g.reduce((a,g)=>g.vd>a?g.vd:a,TODAY);let y=+since.slice(0,4);
 for(;y<=+last.slice(0,4);y++)for(const m of DIVM){const pd=y+'-'+String(m).padStart(2,'0')+'-10';if(pd<since)continue;
  const rd=new Date(Date.parse(pd)-25*864e5).toISOString().slice(0,10),q=R.g.filter(g=>g.vd>rd).reduce((a,g)=>a+g.q,0);
  if(q)o.push({t:RTK(),d:pd,ty:'d',q,g:q*div,x:q*div*nt})}
 return o.sort((a,b)=>a.d<b.d?-1:1)}

/* cobros ya ocurridos: historial público de flujos (rendimientos.co/config) escalado a tu nominal */
let PCF=null,PCFrun=false;try{const c=JSON.parse(localStorage.getItem('fin-pcf')||'null');if(c&&Date.now()-c.ts<24*3600e3)PCF=c.d}catch(e){}
async function pcfFetch(){if(PCF||PCFrun)return;PCFrun=true;try{const j=await fetch(API+'config').then(r=>r.json()),d={};
 Object.values(j||{}).forEach(o=>{if(o&&typeof o=='object')Object.entries(o).forEach(([k,v])=>{if(v&&Array.isArray(v.flujos))d[k]=v.flujos.map(f=>[f.fecha,+f.monto])})});
 PCF=d;try{localStorage.setItem('fin-pcf',JSON.stringify({ts:Date.now(),d}))}catch(e){}if(sec=='c')render()}catch(e){}PCFrun=false}
const pcfKey=t=>PCF&&[t,t.slice(0,4),t.slice(0,-1)].find(x=>PCF[x]);
const dNear=(a,b)=>Math.abs(Date.parse(a)-Date.parse(b))<=6*864e5;
function pastFlows(since){if(!PCF){pcfFetch();return[]}const I=S.inv,o=[];
 [...new Set(I.cf.map(c=>c.t))].forEach(t=>{const h=I.pos.find(x=>x.t==t),k=pcfKey(t);if(!h||!k)return;const F=PCF[k],fut=I.cf.filter(c=>c.t==t);let sc=null;
  for(const c of fut){const m=F.find(f=>dNear(f[0],c.d));if(m&&m[1]){sc=((c.i||0)+(c.a||0))/m[1];break}}if(!sc)return;
  const maxI=Math.max(0,...fut.map(c=>c.i||0));
  F.forEach(([d,m])=>{if(d<since||d>=TODAY||!m||fut.some(c=>dNear(c.d,d)))return;const pc=m*sc;o.push({t:dtk(h),d,x:h.q*pc/100,ty:maxI&&pc>maxI*2.5?'k':'r',past:1})})});
 return o}
/* renta cobrada → liquidez de la comitente (cupones de bonos y ONs, el día de pago) */
function rcAuto(){const I=S&&S.inv,R=I&&I.rc;if(!R||!R.on||!I.cash)return false;let ch=false;R.done=R.done||{};
 flows(R.from).filter(f=>f.ty=='r'&&f.d>=R.from&&f.d<=TODAY).forEach(f=>{const k=f.t+'|'+f.d;if(R.done[k]!=null)return;
  let c=I.cash.find(x=>x.fx==(R.to||'mep'));if(!c){c={n:R.to=='cable'?'Saldo USD Cable':'Saldo USD MEP',u:0,fx:R.to||'mep'};I.cash.push(c)}
  const x=Math.round(f.x*100)/100;c.u=Math.round((c.u+x)*100)/100;R.done[k]=x;ch=true});
 const lim=addY(TODAY,-1);Object.keys(R.done).forEach(k=>{if(k.split('|')[1]<lim){delete R.done[k];ch=true}});return ch}
function rcCard(){const R=S.inv.rc||{};if(!R.on)return rcFull();return`<button class="rcok" data-rcsheet="1"><span class="pos">✓</span><span>La renta se suma a tu ${R.to=='cable'?'USD Cable':'USD MEP'}</span><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>`}
function rcFull(){const I=S.inv,R=I.rc||{},on=!!R.on,to=R.to||'mep',nx=flows().filter(f=>f.ty=='r').sort((a,b)=>a.d<b.d?-1:1)[0],
 L=Object.entries(R.done||{}).map(([k,x])=>{const [t,d]=k.split('|');return{t,d,x}}).sort((a,b)=>a.d<b.d?1:-1).slice(0,4);
 return`<div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><b>Sumar la renta a la liquidez</b><div class="mutc" style="font-size:14px;margin-top:2px">${on?`Desde el ${fd(R.from)}, cada cupón se suma a tu saldo ${to=='cable'?'USD Cable':'USD MEP'} el día de pago.`:'Los cupones de bonos y ONs se suman solos a tu saldo en dólares de la comitente el día que se cobran.'}</div></div><button class="btn${on?'':' pr'}" data-rc="${on?'off':'on'}" style="flex:none">${on?'Desactivar':'Activar'}</button></div>
 ${on?`<div class="chipr" style="margin-top:10px"><span class="mutc" style="font-size:14px">Acreditar en</span><button class="chip${to=='mep'?' on':''}" data-rcto="mep">USD MEP</button><button class="chip${to=='cable'?' on':''}" data-rcto="cable">USD Cable</button></div>
 ${L.length?`<div style="margin-top:8px">${L.map(r=>`<div class="stat"><span>${fd(r.d).slice(0,5)} · ${esc(r.t)}</span><b class="pos">+ ${usd(r.x)}</b></div>`).join('')}</div>`:''}
 ${nx?`<div class="mutc" style="font-size:14px;margin-top:6px">Próximo: ${esc(nx.t)} el ${fd(nx.d).slice(0,5)} · + ${usd(nx.x)}</div>`:''}`:''}</div>`}
/* ---------- Cobros: renta de ONs y bonos, cupones de notas, dividendos de RSU y capital que vuelve (cobrado y por venir) ---------- */
let CMX={},CI='',CSEL='';
function vCash(){const I=S.inv;if(!I)return none('Todavía no hay datos de inversiones.');
 const m=mepE(),Y0=TODAY.slice(0,4)+'-01-01',y1=addY(TODAY,-1),lim=addY(TODAY,1),since=y1<Y0?y1:Y0,hasR=!!(I.rsu&&I.rsu.g),DV='Dividendos '+RTK(),VS='Vesting '+RTK();
 // RSU: dividendos siempre (son ingreso pasivo); vestings solo con el chip “+ vestings”
 let RF=[];try{if(hasR){const rp=rsuPaid().L.filter(f=>f.ty=='d'&&f.d>=since&&f.d<TODAY).map(f=>({t:DV,d:f.d,x:f.x,ty:'d'}));
  RF=rp.concat(rsuFlows(TODAY).filter(f=>f.ty=='d'||cr).map(f=>({t:f.ty=='v'?VS:DV,d:f.d,x:f.x,ty:f.ty})));
  if(cr)RF=RF.concat(rsuFlows(since).filter(f=>f.ty=='v'&&f.d<TODAY).map(f=>({t:VS,d:f.d,x:f.x,ty:'v'})))}}catch(e){}
 const AP0=flows(since).concat(pastFlows(since)).concat(RF),INS=[...new Set(AP0.map(f=>f.t))].sort(),_ci=(CI&&!INS.includes(CI))?(CI=''):0,AP=CI?AP0.filter(f=>f.t==CI):AP0,A=AP.filter(f=>f.d>=TODAY);
 const isR=f=>f.ty=='r'||f.ty=='p'||f.ty=='d',isK=f=>f.ty=='k'||f.ty=='q'||f.ty=='v',sumX=L=>L.reduce((a,f)=>a+f.x,0);
 const F12=A.filter(f=>f.d<=lim),P12=AP.filter(f=>f.d>=y1&&f.d<TODAY),r12=sumX(F12.filter(isR)),p12=sumX(P12.filter(isR)),k12=sumX(F12.filter(f=>f.ty=='k'||f.ty=='q')),ch=p12?(r12/p12-1)*100:null;
 const nx=[...A].filter(f=>f.ty!='q').sort((a,b)=>a.d<b.d?-1:1)[0];
 const F=AP.filter(f=>cm=='all'||isR(f)),ys=[...new Set(F.map(f=>+f.d.slice(0,4)))].sort();
 if(cy&&!ys.includes(cy))cy=0;
 const ks=cy?Array.from({length:12},(_,k)=>cy+'-'+String(k+1).padStart(2,'0')):Array.from({length:12},(_,i)=>mAdd(NOWK,i));
 const mt=ks.map(k=>F.filter(f=>f.d.slice(0,7)==k)),tots=mt.map(a=>sumX(a));
 /* tipos de cobro con su color: renta, capital, dividendos y vestings */
 const CT=[['rn','Renta','var(--up)',f=>f.ty=='r'||f.ty=='p'],['kp','Capital','var(--c1)',f=>f.ty=='k'||f.ty=='q'],['dv','Dividendos','var(--c2)',f=>f.ty=='d'],['vs','Vestings','var(--c8)',f=>f.ty=='v']];
 const insSel=`<label class="cins2${CI?' on':''}"><select id="cins" aria-label="Filtrar por instrumento"><option value="">Todos</option>${INS.map(t=>`<option value="${esc(t)}"${t==CI?' selected':''}>${esc(t)}</option>`).join('')}</select><span>${CI?esc(CI):'Todos'}</span><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></label>`;
 let h='';
 if(CI){const rr=sumX(A.filter(f=>!isK(f))),kk=sumX(A.filter(isK)),nd=new Set(A.map(f=>f.d)).size,last=A.reduce((a,f)=>f.d>a?f.d:a,''),ya=sumX(AP.filter(f=>f.d>=Y0&&f.d<TODAY));
  h+=sumHero({k:'Te queda por cobrar de '+esc(CI),big:HV(usd(rr+kk)),cls:'',sub:`${HV(money((rr+kk)*m))} · ${nd} ${nd==1?'pago':'pagos'}${last?' hasta el '+fd(last):''}`,st:[['Renta',usd(rr),'pos'],['Capital',usd(kk)],['Ya cobrado este año',usd(ya)]]})}
 else{const N=nx?A.filter(f=>f.d==nx.d&&f.ty!='q'):[],nt=[...new Set(N.map(f=>f.t))];
  h+=`<div class="hero hy1 mrhero"><div class="k">Vas a cobrar en los próximos 12 meses</div><div class="hyb">${HV(usd(r12))}</div><div class="hyx">≈ ${HV(money(r12*m))} · ${HV(usd(r12/12))} por mes</div>${nx?svm('up','cal','Lo próximo, '+dLab(nx.d),HV(usd(sumX(N))),esc(nt[0])+(nt.length>1?' y '+(nt.length-1)+' más':''),PCF&&ch!=null&&isFinite(ch)&&Math.abs(ch)>=3?`en 12 meses, ${Math.round(Math.abs(ch))}% ${ch>0?'más':'menos'} que en los 12 anteriores`:''):svm('z','eq','No hay cobros por venir')}</div>`}
 if(!CI)h+=rcCard();
 if(!ks.includes(CSEL))CSEL=ks.includes(NOWK)?NOWK:(ks.find((k,i)=>mt[i].length)||ks[0]);
 const mx=Math.max(1,...tots),tot=tots.reduce((a,b)=>a+b,0),ya=sumX(mt.flat().filter(f=>f.d<TODAY));
 /* período: próximos 12 meses o un año, con flechas */
 const PO=[0,...ys],pi=Math.max(0,PO.indexOf(cy)),ch2='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
 h+=`<div class="sec cbcal"><div class="sh"><h2>Calendario</h2>${insSel}</div>
 <div class="mbar"><button class="mnb" data-cy="${PO[pi-1]!=null?PO[pi-1]:PO[pi]}" aria-label="Período anterior"${pi?'':' disabled'}>${ch2}</button><span class="mbt"><b>${cy?cy:'Próximos 12 meses'}</b></span><button class="mnb nx" data-cy="${PO[pi+1]!=null?PO[pi+1]:PO[pi]}" aria-label="Período siguiente"${pi<PO.length-1?'':' disabled'}>${ch2}</button></div>
 <div class="cbtot"><b>${HV(usd(tot))}</b><span>${cm=='all'&&F.some(isK)?'con el capital que vuelve'+(cr?' y los vestings':''):'renta y dividendos'}${ya?' · ya cobraste '+HV(usd(ya)):''}</span></div><div class="cbch" role="group" aria-label="Cobros por mes">${ks.map((k,i)=>{const a=mt[i],mm=+k.slice(5,7)-1,past=k<NOWK;
  const seg=CT.map(([id,,c,fn])=>{const v=sumX(a.filter(fn));return v?`<i style="height:${v/(tots[i]||1)*100}%;background:${c}"></i>`:''}).join('');
  const tv=tots[i],tl=!tv?'':HIDE?'•':tv>=1e4?Math.round(tv/1e3)+'k':tv>=1e3?(tv/1e3).toFixed(1).replace('.',',')+'k':Math.round(tv);
  return`<button class="cbc${k==CSEL?' on':''}${past?' past':''}${k==NOWK?' now':''}" data-csel="${k}" aria-label="${mFull(k)}: ${a.length?usd(tots[i]):'sin cobros'}"><span class="cbcv">${tl}</span><span class="cbcb"><span class="cbcf" style="height:${tv/mx*100}%">${seg}</span></span><small>${MES[mm].slice(0,1)}</small></button>`}).join('')}</div>
 <div class="cleg">${CT.map(([id,n,c,fn])=>{const any=AP0.some(fn);if(!any)return'';
   if(id=='kp')return`<button class="${cm=='all'?'':'off'}" data-cm="${cm=='all'?'r':'all'}"><i style="background:${c}"></i>${n}</button>`;
   if(id=='vs')return hasR?`<button class="${cr?'':'off'}" data-cr="1"><i style="background:${c}"></i>${n}</button>`:'';
   return`<span><i style="background:${c}"></i>${n}</span>`}).join('')}${hasR&&!AP0.some(f=>f.ty=='v')?`<button class="${cr?'':'off'}" data-cr="1"><i style="background:var(--c8)"></i>Vestings</button>`:''}</div></div>`;
 {const nmT=L=>{const n=[...new Set(L.map(f=>f.t))];return n.slice(0,2).map(esc).join(', ')+(n.length>2?' y '+(n.length-2)+' más':'')},Q0=ks.map((k,i)=>({k,a:mt[i],t:tots[i]})).filter(z=>z.a.length);
  h+=`<div class="sec"><div class="sh"><h2>Mes a mes</h2>${lstX()}</div><div class="card iol">`+(Q0.map(z=>lstG('cob:'+z.k,mFull(z.k),(z.a.every(f=>f.d<TODAY)?'✓ cobrado · ':'')+nmT(z.a),usd(z.t),()=>z.a.slice().sort((p,q)=>p.d<q.d?-1:p.d>q.d?1:0).map(f=>{const ct=CT.find(c=>c[3](f));return`<div class="li">${lgT(f.t)}<div class="l1"><b>${esc(f.t)}${I.nv.some(n=>f.t.startsWith(n.slice(0,4)))&&(f.ty=='r'||f.ty=='k')?' ≈':''}</b><small><i class="cdot" style="background:${ct?ct[2]:'var(--mut)'}"></i>${TY[f.ty]} · ${fd(f.d).slice(0,5)}${f.d<=TODAY&&I.rc&&I.rc.done&&I.rc.done[f.t+'|'+f.d]!=null?' · <em class="tcp">sumado a liquidez</em>':f.d<TODAY?(f.ty=='p'?' · <em class="mutc" style="font-style:normal">si se cumplió la barrera</em>':' · <em class="tcp">cobrado</em>'):''}</small></div><div class="r1"><b>${usd(f.x)}</b><small>${money(f.x*m)}</small></div></div>`}).join(''),z.a.every(f=>f.d<TODAY)?'ok':'')).join('')||'<p class="note" style="padding:14px">Sin cobros en este período.</p>')+'</div></div>'}
 return h+'<div class="ntd" data-nt="Cómo se calcula"><div class="note">Ingresos pasivos = renta de ONs y bonos, cupones de notas y dividendos de las RSU (neto de '+(I.rsu?I.rsu.tax:35)+'%). El capital que vuelve (amortizaciones y vencimientos) y los vestings no suman al total pasivo. Montos en USD sobre tu nominal; pesos al MEP. ≈ = cronograma estimado. Los cupones de los estructurados se cobran solo si se cumple la barrera. Lo ya cobrado se estima con tu tenencia actual y el historial público de pagos: si compraste o vendiste, puede no coincidir exacto.'+(()=>{const n=[...new Set(S.inv.cf.map(c=>c.t))].filter(t=>PCF&&!pcfKey(t));return n.length?' Sin historial público de pagos pasados: '+n.join(', ')+'.':''})()+'</div></div>'}

/* ---------- vista RSU ---------- */
function vRsu(){const I=S.inv,R=I&&I.rsu;if(!R)return none('Todavía no hay datos de RSU.');
 const px=rsuPx(),m=mepE(),nt=1-R.tax/100,div=R.div||0,q=R.g.filter(g=>g.vd>=TODAY).reduce((a,g)=>a+g.q,0),ch=rsuCh();
 const F=rsuFlows(),lim=addY(TODAY,1),f12=F.filter(f=>f.d<=lim),v12=f12.filter(f=>f.ty=='v').reduce((a,f)=>a+f.x,0),d12=f12.filter(f=>f.ty=='d').reduce((a,f)=>a+f.x,0);
 const nd=F.find(f=>f.ty=='d'),v0=F.find(f=>f.ty=='v'),NV=v0?F.filter(f=>f.ty=='v'&&f.d.slice(0,7)==v0.d.slice(0,7)):[],sx=L=>L.reduce((a,f)=>a+f.x,0),sq=L=>L.reduce((a,f)=>a+f.q,0),mv=v0?MESL[+v0.d.slice(5,7)-1].toLowerCase()+(v0.d.slice(0,4)!=TODAY.slice(0,4)?' de '+v0.d.slice(0,4):''):'';
 let h=`<div class="hero hy1 mrhero"><div class="k">Tus RSU de ${esc(RCO())}, netas</div><div class="hyb">${HV(usd(q*px*nt))}</div><div class="hyx">${nfu.format(q)} acciones sin vestear · ≈ ${HV(money(q*px*nt*m))}</div>${v0?svm('up','cal','El próximo vesting es en '+mv,HV(usd(sx(NV))),sq(NV)+' acciones',NV.length>1?'en '+NV.length+' fechas: '+NV.map(f=>fd(f.d).slice(0,5)).join(' y '):'el '+fd(v0.d).slice(0,5)):''}</div>
 <button class="card rspx" data-rp="1"><span class="gn2"><b>${esc(RTK())}</b><small>precio de la acción</small></span><span class="gv2"><b>${usd2(px)}</b>${ch!=null?`<small class="${sgn(ch)}">${ch>=0?'subió':'bajó'} ${String(Math.abs(ch).toFixed(2)).replace('.',',')}%</small>`:''}</span><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
 <div class="tctl"><div class="card"><small>Próximo dividendo</small><b>${nd?usd(nd.x):'—'}</b><span>${nd?'el '+fd(nd.d).slice(0,5)+(nd.d.slice(0,4)!=TODAY.slice(0,4)?'/'+nd.d.slice(0,4):''):'sin fecha'}</span></div><div class="card"><small>En 12 meses cobrás</small><b>${usd(v12+d12)}</b><span>${d12?usd(d12)+' son dividendos':'todo vestings'}</span></div></div>`;
 const yk=[...new Set(F.map(f=>f.d.slice(0,4)))].sort();
 h+=`<div class="sec"><div class="sh"><h2>Por cobrar</h2>${lstX()}</div><div class="card iol">${yk.map(y=>{const L=F.filter(f=>f.d.startsWith(y)),V=L.filter(f=>f.ty=='v'),D=L.filter(f=>f.ty=='d');return lstG('rsu:'+y,y,[V.length?sq(V)+' acciones':'',D.length?D.length+(D.length==1?' dividendo':' dividendos'):''].filter(Boolean).join(' · '),usd(sx(L)),()=>L.map(f=>rsuLi(f,f.ty=='v'?`${f.q} acciones${gdISO(R.g[f.gi].gd)?' · otorgadas '+fds(gdISO(R.g[f.gi].gd)):''}`:`por ${f.q} acciones`)).join(''))}).join('')||'<p class="note" style="padding:14px">Nada por cobrar.</p>'}</div><button class="btn sbadd" data-rsuadd="1">+ Agregar RSU</button></div>`;
 try{h+=rsuPaidHTML()}catch(e){}
 return h+`<div class="ntd" data-nt="Cómo se calcula"><div class="note">Vestings valuados al precio actual de ${RTK()}. Dividendos: ${usd2(div)} por acción por trimestre (último declarado), pagados alrededor del 10 de marzo, junio, septiembre y diciembre sobre las RSU sin vestear a la fecha de registro. Supone que después de cada vesting las acciones dejan de cobrar dividendos dentro del plan. Todo está neto de ${R.tax}% de retención. Tocá el precio para cambiar precio, dividendo o retención, y un vesting para editarlo.</div><div class="note">Lo ya cobrado: ${rsuPaidNote()}</div></div>`}
const rsuLi=(f,sm)=>`<${f.ty=='v'?'button data-rsued="'+f.gi+'"':'div'} class="li"><span class="tag" style="--ac:${f.ty=='v'?'var(--c1)':'var(--c2)'}">${f.ty=='v'?'VEST':'DIV'}</span><div class="l1"><b>${fd(f.d)}</b><small>${sm}</small></div><div class="r1"><b>${f.x!=null?usd(f.x):'—'}</b></div></${f.ty=='v'?'button':'div'}>`;

/* RSU ya cobradas: vestings pasados y dividendos cobrados mientras las acciones estaban restringidas */
const XOMDIV=[['2021-12-10','2021-11-10',.88],['2022-03-10','2022-02-09',.88],['2022-06-10','2022-05-12',.88],['2022-09-09','2022-08-11',.88],['2022-12-09','2022-11-14',.91],
 ['2023-03-10','2023-02-13',.91],['2023-06-09','2023-05-15',.91],['2023-09-11','2023-08-15',.91],['2023-12-11','2023-11-14',.95],['2024-03-11','2024-02-13',.95],['2024-06-10','2024-05-14',.95],['2024-09-10','2024-08-15',.95],['2024-12-10','2024-11-14',.99],
 ['2025-03-10','2025-02-12',.99],['2025-06-10','2025-05-15',.99],['2025-09-10','2025-08-15',.99],['2025-12-10','2025-11-14',1.03],['2026-03-10','2026-02-12',1.03],['2026-06-10','2026-05-15',1.03],['2026-09-10','2026-08-17',1.03],['2026-12-10','2026-11-16',1.07]];
const MESX={JAN:1,ENE:1,FEB:2,MAR:3,APR:4,ABR:4,MAY:5,JUN:6,JUL:7,AUG:8,AGO:8,SEP:9,SET:9,OCT:10,NOV:11,DEC:12,DIC:12};
const gdISO=s=>{s=String(s||'').trim();if(/^\d{4}-\d\d-\d\d$/.test(s))return s;const m=s.match(/^(\d{1,2})[-\/ ]([A-Za-z]{3})[-\/ ](\d{4})$/);if(m&&MESX[m[2].toUpperCase()])return m[3]+'-'+String(MESX[m[2].toUpperCase()]).padStart(2,'0')+'-'+m[1].padStart(2,'0');return null};
/* tipo de cambio de un día: el que quedó registrado en el historial de patrimonio; si no hay, el actual */
const fxOn=d=>{const P=(HIST&&HIST.pts)||{},ks=Object.keys(P).filter(k=>k<=d).sort(),k=ks[ks.length-1],adj=mepE()>0?cclE()/mepE():1;/* el historial guarda el MEP; los RSU se pasan a pesos al CCL */if(k&&addDays0(k,7)>=d&&P[k][0]>0)return[P[k][1]/P[k][0]*adj,1];return[cclE(),1]};
function rsuPaid(){const R=S.inv.rsu,nt=1-R.tax/100,o=[],G=R.g.map(g=>({...g,g0:gdISO(g.gd)}));
 // vestings: precio al vestear guardado; si no, lo que quedó registrado en Gastos ese mes
 const vd=[...new Set(G.filter(g=>g.vd<=TODAY).map(g=>g.vd))];
 vd.forEach(d=>{const Gs=G.filter(g=>g.vd==d),qt=Gs.reduce((a,g)=>a+g.q,0);let ars=0;const y=d.slice(0,4),mm=+d.slice(5,7)-1;
  const dm=[...new Set(R.g.filter(g=>g.vd.slice(0,7)==d.slice(0,7)).map(g=>g.vd))].sort(),ix=dm.indexOf(d),rn=RSUV()[Math.min(ix,RSUV().length-1)],rows=(S.y&&S.y[y])||[];
  let rw=rows.find(x=>x.n==rn&&x.p[mm]&&x.a[mm]);if(!rw&&ix==0)rw=rows.find(x=>x.n==RSU_ROWS.v.n&&x.p[mm]&&x.a[mm]);if(rw)ars=rw.a[mm]||0;
  Gs.forEach(g=>{let ps=g.pxv!=null?g.pxv:null,est=false;if(ps==null&&ars>0){const [fx,fe]=fxOn(d);ps=ars/fx/nt/qt;est=!!fe}
   o.push({ty:'v',d,q:g.q,ps,g:ps!=null?g.q*ps:null,x:ps!=null?g.q*ps*nt:null,est,gi:R.g.indexOf(R.g.find(z=>z.vd==g.vd&&z.q==g.q&&z.gd==g.gd))})})});
 // dividendos: solo sobre las acciones restringidas a la fecha de registro (otorgadas antes y sin vestear)
 const first=G.map(g=>g.g0).filter(Boolean).sort()[0];if(!first)return{L:o.sort((a,b)=>a.d<b.d?1:-1),nogd:true};
 const tab=RTK()=='XOM'?XOMDIV:(()=>{const L=[];let y=+first.slice(0,4);for(;y<=+TODAY.slice(0,4);y++)for(const m of DIVM){const pd=y+'-'+String(m).padStart(2,'0')+'-10';L.push([pd,addDays0(pd,-25),R.div||0])}return L})();
 tab.filter(([pd])=>pd<=TODAY&&pd>first).forEach(([pd,ex,dv])=>{const q=G.filter(g=>g.g0&&g.g0<=ex&&g.vd>ex).reduce((a,g)=>a+g.q,0);if(q&&dv)o.push({ty:'d',d:pd,q,ps:dv,g:q*dv,x:q*dv*nt,est:RTK()!='XOM'})});
 return{L:o.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:a.ty=='v'?-1:1)}}
function rsuPaidHTML(){const {L}=rsuPaid();if(!L.length)return'';const sx=A=>A.reduce((a,f)=>a+(f.x||0),0),sq=A=>A.reduce((a,f)=>a+f.q,0);
 return`<div class="sec"><div class="sh"><h2>Ya cobraste</h2><span class="m">${usd(sx(L))}</span></div><div class="card iol">${[...new Set(L.map(f=>f.d.slice(0,4)))].sort().reverse().map(y=>{const A=L.filter(f=>f.d.startsWith(y)),V=A.filter(f=>f.ty=='v'),D=A.filter(f=>f.ty=='d');
  return lstG('rsp:'+y,y,[V.length?sq(V)+' acciones':'',D.length?D.length+(D.length==1?' dividendo':' dividendos'):''].filter(Boolean).join(' · ')+(V.some(f=>f.x==null)?' · <span class="iow">falta un precio</span>':''),usd(sx(A)),()=>A.map(f=>rsuLi(f,f.ty=='v'?f.q+' acciones'+(f.ps!=null?' a '+usd2(f.ps)+(f.est?' ≈':''):' · tocá para cargar el precio'):`por ${f.q} acciones`)).join(''))}).join('')}</div></div>`}
const rsuPaidNote=()=>{let n=false;try{n=rsuPaid().nogd}catch(e){}return`los dividendos son ${RTK()=='XOM'?'los que pagó ExxonMobil en cada fecha':'el dividendo actual en cada trimestre (estimado)'}, solo sobre las RSU otorgadas y sin vestear a la fecha de registro. Los vestings usan el precio cargado o, si no hay, el monto que quedó en Gastos ese mes (≈ = convertido con el dólar de ese día o, si falta, el de hoy). Solo cuenta las RSU cargadas acá${n?'; para los dividendos falta la fecha de otorgamiento':''}.`};
function addRsu(gi){const R=S.inv.rsu,g=gi!=null&&gi!==''?R.g[+gi]:null;
 mod(g?'Editar vesting':'Agregar RSU','Acciones de '+(RTK()||'la empresa')+' que se liberan en una fecha',[['f0','Cantidad de acciones',g?g.q:'','num'],['f1','Fecha de vesting',g?g.vd:'','date'],['f2','Fecha de otorgamiento (opcional)',g?(gdISO(g.gd)||''):'','date'],['f3','Precio al vestear US$ (opcional, para lo cobrado)',g&&g.pxv!=null?String(g.pxv).replace('.',','):'','num']],
  v=>{const q=parse(v[0]),vd=String(v[1]).trim();if(!q||!/^\d{4}-\d{2}-\d{2}$/.test(vd)){toast('Completá la cantidad y la fecha de vesting.');return false}
   const o={gd:String(v[2]).trim()||(g?g.gd:'Manual'),num:g?g.num:'',q,vd};const pv=String(v[3]).trim();if(pv)o.pxv=parse(pv);else if(g&&g.pxv!=null&&g.vd==vd)o.pxv=g.pxv;if(g)R.g[+gi]=o;else R.g.push(o);R.g.sort((a,b)=>a.vd<b.vd?-1:1)},
  g?`<button class="dl2" data-rsudel="${gi}">Eliminar vesting</button>`:'')}
/* ---------- vista Notas ---------- */
function uPx(u){const I=S.inv,mt=I.upt&&I.upt[u.tk],s=qS(u.tk);if(I.up&&I.up[u.tk]!=null&&(!s||(mt&&mt>Q.ts)))return[I.up[u.tk],0];if(s)return[s[0],0];if(u.ced){const h=I.pos.find(x=>x.t==u.ced),p=h&&pq(h).pu;if(p)return[p*u.r,1]}return[null,0]}
function vEst(){const I=S.inv;if(!I)return none('Todavía no hay datos de inversiones.');
 const tn=I.est.reduce((a,e)=>{const h=I.pos.find(x=>x.t==e.t);return a+(h?h.q:0)},0);
 let h=`<div class="grid g3"><div class="card kpi"><div class="k">Nominal total</div><div class="v">${usd(tn)}</div><div class="s">${I.est.length} notas</div></div><div class="card kpi"><div class="k">Cupones próx. 12 meses</div><div class="v">${usd(flows().filter(f=>f.ty=='p'&&f.d<=addY(TODAY,1)).reduce((a,f)=>a+f.x,0))}</div><div class="s">si se cumplen las barreras</div></div><div class="card kpi"><div class="k">Último vencimiento</div><div class="v">${fds(I.est.reduce((a,e)=>e.mat>a?e.mat:a,''))}</div><div class="s">salvo rescate anticipado</div></div></div>`;
 return h+I.est.map((e,ei)=>{const ph=I.pos.find(x=>x.t==e.t),nom=ph?ph.q:0;
  const us=e.u.map(u=>{const[p,ap]=uPx(u);return{u,p,ap,pf:p==null?null:p/u.ini*100}}),ok=us.every(x=>x.pf!=null),w=ok?Math.min(...us.map(x=>x.pf)):null;
  let st='Cargá los precios de los subyacentes para ver el estado.',cl='nt';
  if(ok){if(w>=e.ac){st=`Zona de rescate anticipado · peor ${pc0(w)}`;cl='up'}else if(w>=e.cb){st=`Sobre barrera · colchón ${(w-e.cb).toFixed(0)} pts`;cl='up'}else{st=`Bajo barrera de ${e.cb}% · sin cupón`;cl='dn'}}
  const nx=e.cp.filter(c=>c[1]>=TODAY),amt=nom*e.rate/100,show=xp[e.t]?nx:nx.slice(0,4),na=e.aer.find(a=>a[1]>=TODAY);
  return `<div class="sec"><div class="sh"><h2><span class="tag" style="--ac:var(--es)">${ei+1}</span>${esc(e.n)}</h2><span class="pill ${cl}">${ok?(cl=='dn'?'Riesgo':'OK'):'Sin datos'}</span></div><div class="list">
  <div class="fm"><div><div class="t mono">${usd(nom)} VN</div><div class="s">${esc(e.iss)} · ${e.isin}</div><div class="s">Vence ${fd(e.mat)} · ${e.rate}% ${e.fr} con memoria</div></div><div class="r"><div class="t">${ph&&pq(ph).pu!=null?usd(valU(ph)):'s/p'}</div><div class="s">valuación</div></div></div>
  ${us.map(x=>`<div class="fm" style="display:block"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span><b class="mono">${x.u.tk}</b> <span class="s">${x.u.n} · strike ${x.u.ini.toLocaleString('es-AR')}</span></span><button class="btn" data-up="${ei}:${x.u.tk}">${x.p==null?'Cargar precio':usd2(x.p)+(x.ap?' ≈':'')}</button></div>${x.pf==null?'':`<div class="pb"><i style="width:${Math.min(x.pf,130)/1.3}%;background:${x.pf>=e.cb?'var(--up)':'var(--dn)'}"></i><u style="left:${e.cb/1.3}%"></u></div><div class="s">${pc0(x.pf)} del strike · barrera ${e.cb}% · autocall ${e.ac}%</div>`}</div>`).join('')}
  <div class="fm"><div class="t ${cl=='dn'?'dn':cl=='up'?'up':''}">${st}</div></div>
  ${na?`<div class="fm"><div class="s">Próxima observación de rescate: ${fd(na[0])} si el peor subyacente ≥ ${e.ac}%</div></div>`:''}
  ${show.map(c=>`<div class="fm"><div><div class="t mono">${fd(c[1])}</div><div class="s">observación ${fd(c[0])}</div></div><div class="r"><div class="t">${usd(amt)}</div></div></div>`).join('')}
  ${nx.length>4?`<button class="add" data-ex="${e.t}">${xp[e.t]?'Ver menos':'Ver los '+nx.length+' cupones restantes'}</button>`:''}
  <div class="fm"><div class="s">${e.cp.length-nx.length} cupones ya observados: confirmá en tu broker cuáles pagaron.</div></div></div></div>`}).join('')
 +'<div class="note">≈ = estimado desde el CEDEAR y el MEP. Resumen de los term sheets; vale el documento legal.</div>'}

/* ---------- shell ---------- */

/* antes de cada acción que cambia datos: guardo una copia para poder deshacer; los borrados piden un segundo toque */
/* montos: si lo escrito no es un número, se marca en rojo y no se guarda (antes se guardaba como 0 sin avisar) */
const numOk=v=>{const t=String(v).replace(/[\s$%]/g,'').replace(/^US/i,'');return !t||/^(undefined|null|NaN)$/.test(t)||(/^[+\-]?\d[\d.,]*$/.test(t)&&(t.match(/,/g)||[]).length<=1)};
const numBad=el=>!!(el&&el.matches&&el.matches('input[inputmode=decimal],input[inputmode=numeric]')&&!numOk(el.value));
const numMark=el=>{const b=numBad(el);el.classList.toggle('inpbad',b);if(b)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');return b};
const NUMMSG='No entiendo ese monto: usá solo números, con coma para los decimales';
document.addEventListener('input',e=>{if(e.target.classList&&e.target.classList.contains('inpbad'))numMark(e.target)});
window.addEventListener('change',e=>{if(numMark(e.target)){e.stopImmediatePropagation();toast(NUMMSG,{type:'warn'})}},true);
document.addEventListener('focusout',e=>{numMark(e.target)});
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.pr,[data-save],[data-fxsave],[data-blsave],[data-tcsave],[data-domsave],[data-domrsave],[data-msave]');if(!b)return;
 const box=b.closest('.sheet,.card,form')||document;const bad=[...box.querySelectorAll('input[inputmode=decimal],input[inputmode=numeric]')].filter(numMark);
 if(bad.length){e.preventDefault();e.stopImmediatePropagation();const dt=bad[0].closest('details');if(dt)dt.open=true;bad[0].focus();toast(NUMMSG,{type:'warn'})}},true);
const UNDOSEL='[data-closedre],[data-closeddel],[data-chk],[data-save],[data-fxsave],[data-fxdel],[data-blsave],[data-tcsave],[data-domdel],[data-domrdel],[data-nwdel],[data-rentdel],[data-oncdel],[data-del],[data-delpos],[data-rsudel],[data-tcfix],[data-domsave],[data-domrsave],[data-msave],[data-rc],[data-blindel],[data-tcindel]';
const ARMSEL='[data-delpos],[data-rsudel],[data-closeddel],[data-ccdel],[data-psrm],[data-psdel],[data-fxdel],[data-tcindel],[data-blindel],[data-domdel],[data-domrdel],[data-nwdel],[data-rentdel],[data-oncdel]';
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest(ARMSEL);
 if(a&&!a.dataset.arm2){e.preventDefault();e.stopImmediatePropagation();a.dataset.arm2=1;a._tx=a.textContent;a.textContent='¿Seguro? Tocá de nuevo';a.classList.add('armed');haptic();setTimeout(()=>{if(a.isConnected){delete a.dataset.arm2;a.textContent=a._tx;a.classList.remove('armed')}},3000);return}
 const u=e.target.closest&&e.target.closest(UNDOSEL);if(u&&S){UNDO={s:JSON.stringify(S),at:Date.now()};if(u.dataset.chk!==undefined)setTimeout(()=>{const x=R()[+u.dataset.chk];if(x){haptic();toast(x.falt?'Listo: sumado a tu rescate del mes':x.p[mo]?'Marcado como pagado':'Marcado como pendiente')}},0)}
 if(e.target.closest&&e.target.closest('[data-undo]')){e.preventDefault();e.stopImmediatePropagation();doUndo()}},true);

/* hojas: manija arriba y deslizar hacia abajo para cerrar (como iOS) */
new MutationObserver(()=>{const sh=document.querySelector('#ov .sheet');if(!sh||sh._dr)return;sh._dr=1;const g=document.createElement('div');g.className='grab';g.setAttribute('aria-hidden','true');sh.prepend(g);
 let y0=null,dy=0,t0=0;sh.addEventListener('touchstart',e=>{if(e.target.closest('input,select,textarea,.chips,.tcn'))return;if(sh.scrollTop>0)return;y0=e.touches[0].clientY;dy=0;t0=Date.now();sh.style.transition='none'},{passive:true});
 sh.addEventListener('touchmove',e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy>0&&sh.scrollTop<=0){e.preventDefault();sh.style.transform=`translateY(${dy}px)`;const ov=sh.parentElement;if(ov)ov.style.background=`rgba(3,6,14,${Math.max(.1,.6-dy/600)})`}else if(dy<0){y0=null;sh.style.transform=''}},{passive:false});
 sh.addEventListener('touchend',()=>{if(y0==null)return;const v=dy/Math.max(1,Date.now()-t0);sh.style.transition='transform .25s cubic-bezier(.2,.8,.3,1)';if(dy>110||v>.6){sh.style.transform='translateY(110%)';setTimeout(()=>{if(sh.isConnected)closeSheet()},220)}else{sh.style.transform='';const ov=sh.parentElement;if(ov)ov.style.background=''}y0=null})}).observe(document.getElementById('ov')||document.body,{childList:true,subtree:true});

/* registro de errores técnicos (sin datos personales): se guarda en tu Supabase para poder diagnosticar */
let ERRQ=[],ERRT=null;
function logErr(m,x){try{m=String(m||'').slice(0,240);if(!m||/ResizeObserver|^Script error\.?$/i.test(m))return;const e={ts:Date.now(),m,w:String(x||'').slice(0,160),b:BUILD,s:(typeof sec!='undefined'?sec:'')+'/'+(typeof tab!='undefined'?tab:''),d:/iPhone|iPad/.test(navigator.userAgent)?'iPhone':/Android/.test(navigator.userAgent)?'Android':'Compu'};
 if(ERRQ.some(z=>z.m==e.m))return;ERRQ.push(e);clearTimeout(ERRT);ERRT=setTimeout(errFlush,4000)}catch(_){}}
async function errFlush(){if(!ERRQ.length||!SB||!SESSION||SESSION.offline)return;const q=ERRQ;ERRQ=[];try{const r=await SB.from('docs').select('data').eq('id','errlog').maybeSingle();const L=((r.data&&r.data.data&&r.data.data.items)||[]);
 const all=q.concat(L).filter((e,i,a)=>a.findIndex(z=>z.m==e.m&&z.b==e.b)==i).slice(0,40);await SB.from('docs').upsert({user_id:SESSION.user.id,id:'errlog',data:{items:all},updated_at:new Date().toISOString()},{onConflict:'user_id,id'})}catch(e){}}
addEventListener('error',e=>logErr(e.message,(e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno));
addEventListener('unhandledrejection',e=>{const r=e.reason;logErr(r&&r.message||r,r&&r.stack&&r.stack.split('\n')[1])});
document.addEventListener('securitypolicyviolation',e=>logErr('CSP bloqueó '+e.blockedURI,e.violatedDirective));

/* chequeo semanal: que los números cierren */
function selfCheck(){const out=[];try{
 Object.keys(S.y).forEach(y=>{const seen={};S.y[y].forEach(x=>{const k=x.s+'|'+x.n;if(seen[k])out.push(`${y}: “${x.n}” está repetido`);seen[k]=1;
  (x.a||[]).forEach((v,i)=>{if(v!=null&&!isFinite(v))out.push(`${y}: “${x.n}” tiene un valor inválido en ${MES[i]}`)});
  (x.a||[]).forEach((v,i)=>{const k2=ymK(+y,i);if(k2>NOWK&&x.p&&x.p[i]&&v>0&&!x.fxo&&!x.bl)out.push(`${MES[i]} ${y}: “${x.n}” está marcado pagado y todavía no llegó el mes`)})})});
 if(S.tc&&S.tc.cards){const lim=addDays0(TODAY,-40);tcCfg().cards.forEach(C=>{const R=tcLast(C.id),W=tcRow(C,NOWK);if(W.v>0&&(!R||R.vto<lim))out.push(`Tarjeta ${C.n}: el último resumen ${R?'venció el '+fd(R.vto):'no está cargado'} (subí el nuevo)`)})}
 const t=tot(+NOWK.slice(5,7)-1,+NOWK.slice(0,4));if(t&&t.e>t.i*3&&t.i>0)out.push('Este mes los gastos superan 3 veces los ingresos: revisá si falta cargar un ingreso');
}catch(e){logErr('selfCheck: '+(e.message||e))}return out.slice(0,12)}
async function weeklyCheck(force){let last=0;try{last=+localStorage.getItem('fin-chk')||0}catch(e){}if(!force&&Date.now()-last<7*864e5)return null;
 const L=selfCheck();try{localStorage.setItem('fin-chk',Date.now());localStorage.setItem('fin-chkr',JSON.stringify(L))}catch(e){}
 if(L.length&&SB&&SESSION&&!force){try{const r=await SB.from('docs').select('data').eq('id','alerts').maybeSingle();const A=(r.data&&r.data.data)||{items:[]};A.items=[{ts:Date.now(),t:'Chequeo semanal: '+L.length+(L.length==1?' cosa':' cosas')+' para revisar',b:L.slice(0,3).join(' · '),url:'#estado'}].concat(A.items||[]).slice(0,60);await SB.from('docs').upsert({user_id:SESSION.user.id,id:'alerts',data:A,updated_at:new Date().toISOString()},{onConflict:'user_id,id'});ALR=A;drawBell()}catch(e){}}
 return L}

/* copia cifrada: AES-GCM con una clave derivada de tu contraseña (PBKDF2, 250.000 vueltas). Sin la contraseña no se puede abrir */
const b64e=u=>btoa(String.fromCharCode(...new Uint8Array(u))),b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function ckey(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function exportEnc(pw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await ckey(pw,salt);
 const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify({at:Date.now(),b:BUILD,s:S})));
 const blob=new Blob([JSON.stringify({app:'finanzas-gonzo',v:1,salt:b64e(salt),iv:b64e(iv),ct:b64e(ct)})],{type:'application/octet-stream'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='finanzas-gonzo-'+TODAY+'.fgz';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
async function importEnc(file,pw){const j=JSON.parse(await file.text());if(j.app!='finanzas-gonzo')throw new Error('No es una copia de Finanzas Gonzo');const k=await ckey(pw,b64d(j.salt));
 let pt;try{pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(j.iv)},k,b64d(j.ct))}catch(e){throw new Error('Contraseña incorrecta')}return JSON.parse(new TextDecoder().decode(pt))}
let IMPF=null;

/* ---------- Estado y seguridad ---------- */
const qs=async p=>{try{return await p}catch(e){return {}}};
const fnLoad=async()=>{if(!FNCODE)try{FNCODE=await fetch('./supabase/functions/alertas/index.ts',{cache:'no-store'}).then(r=>r.ok?r.text():'')}catch(e){}return FNCODE};
async function openStatus(){fnLoad();const fs=await qs(SB.from('docs').select('data,updated_at').eq('id','fnstat').maybeSingle());const F=fs&&fs.data&&fs.data.data;
 const el=await qs(SB.from('docs').select('data').eq('id','errlog').maybeSingle());const E=((el&&el.data&&el.data.data&&el.data.data.items)||[]).slice(0,8);
 const sub=await mySub().catch(()=>null);let CR=[];try{CR=JSON.parse(localStorage.getItem('fin-chkr')||'[]')}catch(e){}let lc=0;try{lc=+localStorage.getItem('fin-chk')||0}catch(e){}
 const ok=(b,t,f)=>`<div class="stat"><span>${b?'<b class="pos">✓</b>':'<b class="neg">!</b>'} ${t}</span><b class="mutc" style="font-weight:500">${f||''}</b></div>`;
 const fnOk=F&&F.v==FNVER,secOk=F&&F.sec,ago=t=>{if(!t)return'nunca';const m=Math.round((Date.now()-t)/6e4);return m<1?'recién':m<60?'hace '+m+' min':m<1440?'hace '+Math.round(m/60)+' h':'hace '+Math.round(m/1440)+' d'};
 mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd"><span class="shlg" style="--b:#3b5bdb">✓</span><div><h2>Estado y seguridad</h2><div class="m" style="margin:0">Versión ${BUILD}</div></div></div>
 <h3 class="sth">Funcionamiento</h3>
 ${ok(SYNC=='db'&&!DIRTY,'Sincronización',SYNC=='db'?(DIRTY?'guardando…':'al día · '+(BASEAT?ago(Date.parse(BASEAT)):'')):SYNC=='err'?'error: '+esc(SYNCERR):'sin conexión')}
 ${ok(F&&Date.now()-F.at<75*6e4,'Revisión automática de avisos',F?ago(F.at):'nunca corrió')}
 ${ok(fnOk,'Función alertas',fnOk?'actualizada':F?'desactualizada ('+esc(F.v||'vieja')+')':'sin datos')}
 ${ok(!!sub,'Notificaciones en este dispositivo',sub?'activas':'no activadas')}
 ${ok(!TCIN.length,'Archivos esperando',TCIN.length?TCIN.length+' sin cargar':'ninguno')}
 <h3 class="sth">Seguridad</h3>
 ${ok(secOk,'Revisión automática protegida',secOk?'con clave secreta':'falta correr el SQL de seguridad')}
 ${ok(secOk,'Bloqueo de versiones viejas',secOk?'activo':'falta correr el SQL de seguridad')}
 ${ok(!!lockCfg(),'Bloqueo con Face ID / huella',lockCfg()?'activo':'apagado')}
 ${!fnOk||!secOk?`<ol class="nsteps" style="margin-top:10px">${!fnOk?'<li><b>Actualizá la función.</b> Supabase → Edge Functions → alertas → pegá el código → <b>Deploy</b>.<br><button class="btn" data-stx="fn">Copiar código de la función</button> <button class="btn" data-stx="fnv">Ver código</button></li>':''}${!secOk?'<li><b>Corré el SQL de seguridad.</b> Supabase → SQL Editor → pegá → <b>Run</b>. Protege la revisión automática y bloquea versiones viejas.<br><button class="btn" data-stx="sql">Copiar SQL de seguridad</button></li>':''}</ol>`:''}
 <h3 class="sth">Chequeo semanal</h3>
 ${CR.length?CR.map(x=>`<div class="stat"><span><b class="neg">!</b> ${esc(x)}</span></div>`).join(''):`<div class="stat"><span><b class="pos">✓</b> Todo cierra</span><b class="mutc" style="font-weight:500">${ago(lc)}</b></div>`}
 <button class="btn" data-stx="chk" style="margin-top:6px">Revisar ahora</button>
 <h3 class="sth">Errores recientes</h3>
 ${E.length?E.map(e=>`<div class="stat"><span style="min-width:0"><span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(e.m)}</span><small class="mutc">${new Date(e.ts).toLocaleString('es-AR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})} · ${esc(e.d)} · ${esc(e.s)}</small></span></div>`).join(''):'<div class="stat"><span><b class="pos">✓</b> Sin errores</span></div>'}
 <div class="stat"><span class="mutc">Medidas de pantalla</span><small class="mutc">${esc((VPL.seen||[]).join(' · ')||'—')}</small></div>
 <h3 class="sth">Copia cifrada</h3>
 <p class="note" style="margin:0 0 8px">Un archivo protegido con tu contraseña para guardar en tu Mac o en iCloud. Sin la contraseña nadie lo puede abrir (ni vos: anotala).</p>
 <label class="lab" for="stpw">Contraseña de la copia</label><input class="inp" type="password" id="stpw" autocomplete="new-password" placeholder="mínimo 8 caracteres">
 <div class="hrow2" style="margin-top:8px"><button class="btn" data-stx="exp">Descargar copia cifrada</button><button class="btn" data-stx="imp">Restaurar desde archivo</button></div>
 <div class="btns"><button data-stx="upd">Actualizar la app ahora</button><button class="pr" data-close="1">Listo</button></div></div></div>`}
async function stAction(k){const pw=()=>($('#stpw')||{}).value||'';
 if(k=='fn'){if(FNCODE)return copyTxt(FNCODE,'Código');toast('Cargando el código… tocá de nuevo en un segundo');fnLoad();return}
 if(k=='fnv'){const c=FNCODE||await fnLoad();$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('safe')}<div><h2>Código de la función alertas</h2><div class="m">Tocá el texto, elegí Seleccionar todo y Copiar. O usá el botón.</div></div></div><textarea id="fntx" readonly style="width:100%;height:46vh;font:11px/1.35 var(--mono);border-radius:10px;border:1px solid var(--line2);background:var(--bg);color:var(--fg);padding:10px">${esc(c)}</textarea><div class="btns"><button data-stx="back">Volver</button><button class="pr" data-stx="fnc">Copiar todo</button></div></div></div>`;setTimeout(()=>{const t=$('#fntx');if(t){t.focus();t.select();t.setSelectionRange(0,t.value.length)}},100);return}
 if(k=='fnc'){const t=$('#fntx');if(t){t.focus();t.select();t.setSelectionRange(0,t.value.length)}let ok=false;try{ok=document.execCommand('copy')}catch(e){}if(ok)return toast('Código copiado');if(navigator.clipboard)return navigator.clipboard.writeText(FNCODE).then(()=>toast('Código copiado'),()=>toast('No pude copiar: con el texto seleccionado, tocá Copiar'));return}
 if(k=='back')return openStatus();if(k=='sql')return copyTxt(secSQL(),'SQL de seguridad');
 if(k=='chk'){await weeklyCheck(true);return openStatus()}
 if(k=='exp'){if(pw().length<8)return toast('Falta una contraseña de al menos 8 caracteres');try{await exportEnc(pw());toast('Copia cifrada descargada: guardala junto con la contraseña')}catch(e){toast('No pude crear la copia: '+(e.message||e))}return}
 if(k=='imp'){if(pw().length<8)return toast('Falta la contraseña con la que la cifraste');let f=$('#impf');if(!f){f=document.createElement('input');f.type='file';f.id='impf';f.hidden=true;document.body.appendChild(f)}
  f.onchange=async()=>{const file=f.files&&f.files[0];f.value='';if(!file)return;try{const d=await importEnc(file,pw());IMPF=d;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('safe')}<div><h2>Restaurar copia</h2></div></div><div class="shbig"><small>Copia del</small><b style="font-size:22px">${new Date(d.at).toLocaleString('es-AR')}</b><span>Reemplaza todos tus datos actuales. Antes guardo una copia de lo que tenés hoy.</span></div><div class="btns"><button data-close="1">Cancelar</button><button class="pr" data-stx="impok">Restaurar</button></div></div></div>`}catch(e){toast(e.message||'No pude abrir la copia')}};f.click();return}
 if(k=='impok'){if(!IMPF)return;try{await backupDaily('bk:'+TODAY+'-antes-de-restaurar')}catch(e){}S=IMPF.s;IMPF=null;S.sv=2;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}loanAuto();save();closeSheet();render();return toast('Copia restaurada')}
 if(k=='upd'){try{if(window.caches){const K=await caches.keys();await Promise.all(K.filter(x=>x!='fin-meta').map(x=>caches.delete(x)))}const r=await navigator.serviceWorker?.getRegistration();if(r)await r.update()}catch(e){}try{sessionStorage.setItem('fin-unl',Date.now())}catch(e){}location.replace(location.pathname+'?v='+Date.now())}}
document.addEventListener('input',e=>{if(e.target&&e.target.id=='iqi'){IQ=e.target.value;const pos=e.target.selectionStart;render();const q=$('#iqi');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(_){}}return}if(e.target&&e.target.id=='mqi'){MQ=e.target.value;const pos=e.target.selectionStart;render();const q=$('#mqi');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(_){}}}});
/* respetar el tamaño de letra elegido en el iPhone */
/* se vuelve a mirar al volver a la app, por si lo cambió en Ajustes */
function txtSize(){try{if(!/iPhone|iPad/.test(navigator.userAgent))return;const p=document.createElement('span');p.style.cssText='font:-apple-system-body;position:absolute;visibility:hidden;zoom:1';p.textContent='x';document.body.appendChild(p);const f=parseFloat(getComputedStyle(p).fontSize)||17,r=document.documentElement;p.remove();const z=+r.style.zoom||1,k=Math.min(1.25,Math.max(1,f/17)),n=k>1.03?k:1;if(n!=z){r.style.zoom=n==1?'':String(n);r.style.setProperty('--zm',n);r.classList.toggle('bigt',n>1.08);if(typeof setHH=='function')setHH()}}catch(e){}}
txtSize();document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')txtSize()});
/* encabezado fijo: siempre igual en todas las secciones (sin compactarse al bajar) */
function setHH(){const h=document.querySelector('header');if(h)document.documentElement.style.setProperty('--hh',h.offsetHeight+'px')}addEventListener('resize',setHH);
const GRP={h:['h'],g:['g'],i:['i','a','c','r','e'],m:['m','d','k','o','w'],x:['p','j']},SUBL={h:'Hoy',w:'Noticias',p:'Patrimonio',j:'Retiro',i:'Resumen',a:'Análisis',c:'Cobros',r:'RSU',e:'Notas',d:'Dólar',m:'Mundo',k:'Earnings',o:'ONs'};
const isGest=()=>tab=='gest'||GSUB.includes(tab);
const grpOf=s=>s=='g'&&isGest()?'x':Object.keys(GRP).find(k=>GRP[k].includes(s))||'i';
let lastSub={};try{lastSub=JSON.parse(localStorage.getItem('fin-sub')||'{}')}catch(e){}
/* errores de red en castellano: 'Failed to fetch' no le dice nada a nadie */
function netMsg(e,what){const m=String(e&&e.message||e||'');return /fetch|network|load failed|abort|timeout|offline/i.test(m)?'Sin conexión para traer '+what+'. Reintento en un minuto.':'No pude traer '+what+': '+m}
const TT={w:['Mercados','Noticias'],j:['Gestión','Retiro'],h:['Inicio','Hola'],p:['Gestión','Patrimonio'],g:['Finanzas personales','Gastos'],i:['Inversiones','Cartera'],a:['Inversiones','Análisis'],c:['Inversiones','Cobros'],r:['Compensación','RSU'],e:['Inversiones','Notas'],o:['Mercados','ONs'],m:['Mercados','Mundo'],k:['Mercados','Earnings'],d:['Mercados','Dólar']};
function stInfo(){const k=SB?(SESSION?(navigator.onLine===false?'off':SYNC):'local'):'local';const mm={db:['ok','Sincronizado',''],local:['bad','Sin sesión · datos de este dispositivo','sin sesión'],err:['bad','Error al sincronizar','sin sincronizar'],wait:['','Conectando…',''],off:['bad',DIRTY?'Sin conexión · tus cambios se suben al volver':'Sin conexión · últimos datos guardados','sin conexión']}[k]||['','',''];
 const mk=iolLive()?['ok','IOL tiempo real · '+hhmm(IOLst.at)]:LIVE.st=='run'?['','Actualizando precios…']:LIVE.st=='ok'?['ok','Precios en vivo · '+hhmm(LIVE.at)]:LIVE.st=='err'?['bad','Sin conexión al mercado']:Q&&Q.ts?['','Precios de las '+hhmm(Q.ts)]:['',''];
 return{c:!SB?'bad':mm[0]=='bad'||mk[0]=='bad'?'bad':mm[0]=='ok'?'ok':'',sync:!SB?'Sin configurar':mm[1]+(SYNC=='err'&&navigator.onLine!==false&&SYNCERR?' ('+SYNCERR+')':''),mkt:mk[1],mc:mk[0],short:!SB?'sin configurar':mm[2]||(mk[0]=='bad'?'sin mercado':'')}}
function stRender(){const e=$('#st');if(!e)return;const I=stInfo();e.className='stx '+I.c;e.lastChild.textContent=I.short;e.title=I.sync+(I.mkt?' · '+I.mkt:'');e.setAttribute('aria-label','Estado: '+e.title)}
function stPop(){const I=stInfo();mfn=null;$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="shhd">${shI('trend')}<div><h2>Estado</h2></div></div>
 <div class="stat"><span><i class="sdi ${SYNC=='db'?'ok':I.c=='bad'&&I.short&&I.short!='sin mercado'?'bad':''}"></i>Tus datos</span><b>${esc(I.sync)}</b></div>
 <div class="stat"><span><i class="sdi ${I.mc}"></i>Precios</span><b>${esc(I.mkt||'—')}</b></div>
 <div class="btns" style="flex-direction:column"><button class="pr" data-refresh="1">Actualizar precios</button><button data-status="1">Estado y seguridad</button><button data-close="1">Cerrar</button></div></div></div>`}
function drawEye(){const b=$('#hidev');if(!b)return;b.setAttribute('aria-pressed',HIDE);b.classList.toggle('on',HIDE);b.innerHTML=`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>${HIDE?'<path d="M4 4l16 16"/>':''}</svg>`}
let lastView='',SCR={};
/* historial de pantallas para volver con un deslizamiento largo hacia la derecha */
let NAVH=[],NAVK=null,NAVB=false;
function navTrack(){const k=sec+'|'+(sec=='g'?tab:'');if(NAVK&&k!=NAVK&&!NAVB){NAVH.push(NAVK);if(NAVH.length>30)NAVH.shift()}NAVB=false;NAVK=k}
function navBack(){while(NAVH.length){const k=NAVH.pop();if(k==NAVK)continue;const [sc,tb]=k.split('|');NAVB=true;sec=sc;if(tb)tab=tb;try{localStorage.setItem('gastos-sec',sec)}catch(x){}hideTip();render();scrollTo(0,0);const a=$('#app');a.classList.remove('sw-l','sw-r');void a.offsetWidth;a.classList.add('sw-r');return true}return false}
function render(){if(YRB!=null){const t=yr,b=YRB;yr=b;YRB=null;try{render()}finally{if($('#ov .scsh')){yr=t;YRB=b}}return}atEnd();/* escribiendo en el convertidor: no rehacer la pantalla (se iría el foco y el teclado); solo recalcular y dejar el render para cuando sale del campo */{const ae=document.activeElement;if(sec=='d'&&ae&&ae.id=='cnva'&&lastView==sec+'|'+tab&&!$('#ov').innerHTML){const o=$('#cnvo');if(o)o.innerHTML=cnvRows();render.pend=1;return}}render.pend=0;navTrack();document.body.dataset.view=sec;prfApply();drawEye();setTimeout(()=>{setHH();const g=$('#gtabs'),o=g&&g.querySelector('.on');if(o&&g.scrollWidth>g.clientWidth+2){const x=g.scrollLeft+o.getBoundingClientRect().left-g.getBoundingClientRect().left-(g.clientWidth-o.offsetWidth)/2;g.scrollLeft=Math.max(0,x)}},0);badgeSet();{const v=sec+'|'+tab,a=$('#app');if(a&&v!=lastView){const [ps,pt]=lastView.split('|'),gs=(s,t)=>s=='p'||s=='j'||s=='g'&&GSUB.includes(t),push=gs(sec,tab)&&ps=='g'&&pt=='gest',pop=sec=='g'&&tab=='gest'&&gs(ps,pt),an=push?'sw-l':pop?'sw-r':'vin';if(lastView){a.classList.remove('vin','sw-l','sw-r');void a.offsetWidth;a.classList.add(an)}SCR[lastView]=scrollY;if(push)SCR[v]=0;const back=SCR[v];if(back>0)setTimeout(()=>{if(sec+'|'+tab==v)scrollTo(0,back)},40);lastView=v;a.classList.add('enter');clearTimeout(render.et);render.et=setTimeout(()=>a.classList.remove('enter'),400)}}lstCtx();if(S&&S.y&&sec=='g')try{loanAuto()}catch(e){}
 {const tt=sec=='g'&&isGest()?['Gestión',tab=='gest'?'Gestión':gName()]:TT[sec];$('#eb').textContent=tt[0];const ht=$('#ht');ht.textContent=tt[1];ht.classList.toggle('lg',tt[1].length>11)}stRender();
 const g=sec=='g';if(tab=='flujo')tab='anio';$('#yrw').hidden=true;$('#tabs').hidden=true;/* Mes y Año van junto al mes: gTog */$('#mch').hidden=$('#ypr').hidden=true;
 const gr=grpOf(sec);{const B=[...document.querySelectorAll('#nav>button')];B.forEach(b=>b.classList.toggle('on',b.dataset.grp==gr));$('#nav').style.setProperty('--i',Math.max(0,B.findIndex(b=>b.dataset.grp==gr)));$('#nav').style.setProperty('--n',B.length)}
 {const sb=$('#sub'),L=GRP[gr];sb.hidden=gr=='x'||L.length<2||!S||!SESSION;sb.innerHTML=gr=='x'||L.length<2?'':L.map(s=>`<button data-sec="${s}" class="${s==sec?'on':''}">${SUBL[s]}</button>`).join('')}
 $('#tabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.tab==(GSUB.includes(tab)?'gest':tab)));tcInBadge();navSub();{const tb=$('#tabs'),on=tb.querySelector('.on'),ck=sec+'|'+tab+'|'+innerWidth;if(on&&tb.scrollWidth>tb.clientWidth+2&&tb.dataset.ck!=ck){tb.dataset.ck=ck;const x=tb.scrollLeft+on.getBoundingClientRect().left-tb.getBoundingClientRect().left-(tb.clientWidth-on.offsetWidth)/2;if(Math.abs(tb.scrollLeft-x)>4)tb.scrollLeft=Math.max(0,x)}}
 const app=$('#app');
 document.body.classList.toggle('pre',!SB||!SESSION||!S);
 if(!SB){$('#fxw').hidden=true;$('#yrw').hidden=$('#tabs').hidden=true;app.innerHTML=vSetup();return}
 if(!SESSION){$('#fxw').hidden=true;$('#yrw').hidden=$('#tabs').hidden=true;app.innerHTML=vLogin();return}
 if(!S){$('#fxw').hidden=true;$('#yrw').hidden=$('#tabs').hidden=true;app.innerHTML=SYNC=='wait'?splash(''):vImport();return}
 $('#fxw').hidden=!S.inv||sec=='d';if(S.inv)$('#fxw').innerHTML=`${LIVE.st=='ok'?'<i style="width:7px;height:7px;border-radius:50%;background:var(--up)"></i>':''}MEP <b>${mepE().toLocaleString('es-AR',{minimumFractionDigits:2})}</b>${Q&&Q.ts?'<span class="fxt"> · '+hhmm(Q.ts).slice(6)+'</span>':''}`;
 $('#yl').textContent=yr;
 if(!S.y[yr])ensure(yr);
 $('#py').disabled=!S.y[yr-1];
 const dvk=sec+'|'+tab+'|'+(typeof TCO!='undefined'?TCO:''),dK=()=>{const c={};return[...app.querySelectorAll('details')].map(d=>{const t=(d.querySelector('summary')||{}).textContent||'';c[t]=(c[t]||0)+1;return[d,t+'#'+c[t]]})},dOpen=app.dataset.dvk==dvk?dK().filter(x=>x[0].open).map(x=>x[1]):[];
 app.innerHTML=g?(tab=='gest'?vGest():GSUB.includes(tab)?gBack()+(tab=='uva'?alqSeg()+vLoan():tab=='alq'?alqSeg()+vRent():tab=='auto'?vCars():tab=='dom'?mBar()+vDom():tab=='tc'?tcSeg()+mBar()+vTc():tab=='fij'||tab=='sus'?vFix():tab=='subs'?tcSeg()+vSubs():tab=='con'?tcSeg()+vCom2():tab=='cuo'?tcSeg()+vCuo():tab=='aho'?vAho():tab=='sue'?sueSeg()+(SUET=='aum'?vAum():vSue()):tab=='com'?vCom():facSeg()+(FACV!='fac'?vCon():mBar()+vFac())):tab=='mes'?mNav()+(MVIEW=='dia'?vMesDia():MVIEW=='cal'?vMesCal():mviewSeg()+vMes()):tab=='anio'?yNav()+vAnio():tab=='uva'?vLoan():tab=='alq'?vRent():tab=='auto'?vCars():tab=='dom'?mBar()+vDom():tab=='tc'?mBar()+vTc():tab=='fac'?mBar()+vFac():yNav()+vAnio()):sec=='i'?vInv():sec=='a'?vAna():sec=='c'||sec=='y'?vCash():sec=='r'?vRsu():sec=='h'?vHoy():sec=='p'?gBack(TT.p[1])+vNW():sec=='j'?gBack(TT.j[1])+vRet():sec=='w'?vNews():sec=='m'?vMon():sec=='k'?vEarn():sec=='o'?vOns():sec=='d'?vDol():vEst();
 app.dataset.dvk=dvk;if(g&&(tab=='tc'||tab=='fac'))try{dueMark(tab)}catch(e){}if(sec=='c'||sec=='y')try{cashMark()}catch(e){}try{navDots()}catch(e){}try{cntRun()}catch(e){}try{noteFold()}catch(e){}if(dOpen.length)dK().forEach(([d,key])=>{if(dOpen.includes(key))d.open=true});
 $('#mch').hidden=true;$('#ypr').hidden=true;
 const c=document.querySelector('#mch:not([hidden]) .chip.on')||app.querySelector('.chip.on');if(c){const pr=c.parentElement,ck=sec+tab+yr+'|'+mo+'|'+innerWidth+'|'+(pr&&pr.id);if(pr&&pr.scrollWidth>pr.clientWidth&&pr.dataset.ck!=ck){pr.dataset.ck=ck;pr.scrollLeft=c.offsetLeft-pr.offsetLeft-pr.clientWidth/2+c.offsetWidth/2}}
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-maopen],[data-mare],[data-aopen],[data-rendcfg],[data-csel],[data-subx],[data-subun],[data-fxnav],[data-ahosave],[data-fab],[data-fabgo],[data-mview],[data-cald],[data-curm],[data-theme],[data-ahide],[data-sgo],[data-hoycfg],[data-hoyon],[data-hoymv],[data-hoyrst],[data-srch],[data-stpop],[data-docup],[data-docsh],[data-docit],[data-docgo],[data-docskip],[data-unman],[data-aguanow],[data-aguaset],[data-ccsave],[data-ccup],[data-ccdel],[data-pssave],[data-psup],[data-psdel],[data-psrm],[data-mjump],[data-tcat],[data-tcatset],[data-cierre],[data-cierreok],[data-cierrego],[data-ifil],[data-isort],[data-iq],[data-ftk],[data-mfil],[data-mq],[data-ied],[data-mfab],[data-hoy30],[data-hwd],[data-stx],[data-status],[data-blup],[data-blsave],[data-blindel],[data-fxy],[data-fxm],[data-fxadd],[data-fxed],[data-fxt],[data-fxsave],[data-fxdel],[data-rc],[data-rcto],[data-cmk],[data-cmx],[data-anag],[data-chk],[data-ed],[data-add],[data-gtg],[data-gcol],[data-mo],[data-tab],[data-yr],[data-close],[data-save],[data-del],[data-open],[data-start],[data-sec],[data-msave],[data-hp],[data-mep],[data-cy],[data-cm],[data-cr],[data-rcsheet],[data-onfilt],[data-rp],[data-up],[data-ex],[data-refresh],[data-addtk],[data-pick],[data-delpos],[data-cash],[data-mrow],[data-sbsave],[data-copysql],[data-login],[data-signup],[data-sbreset],[data-export],[data-logout],[data-acct],[data-dolref],[data-arbov],[data-arbpick],[data-rsuadd],[data-rsued],[data-rsudel],[data-grp],[data-cost],[data-unlock],[data-locktoggle],[data-cats],[data-catsave],[data-catdel],[data-loanref],[data-loancfg],[data-loansave],[data-lrate],[data-lh],[data-rented],[data-rentsave],[data-rentdel],[data-hide],[data-notif],[data-npush],[data-gmo],[data-car],[data-carsc],[data-itg],[data-icol],[data-on],[data-onf],[data-onref],[data-onley],[data-iol],[data-nwgo],[data-nwed],[data-nwsave],[data-nwdel],[data-bk],[data-bkr],[data-bks],[data-lockafter],[data-privtoggle],[data-badge],[data-goh],[data-retcfg],[data-retsave],[data-inbox],[data-oncond],[data-oncsave],[data-oncdel],[data-oncmode],[data-wx],[data-wxcfg],[data-wxpick],[data-wxoff],[data-newsr],[data-domed],[data-domsave],[data-domdel],[data-dombaja],[data-domre],[data-domraise],[data-domrsave],[data-domrdel],[data-goto],[data-tcup],[data-tcman],[data-tccfg],[data-tccsave],[data-tcsave],[data-tcfix],[data-tcopen],[data-tcin],[data-tcindel],[data-tcshare],[data-nfi],[data-lpa],[data-watch],[data-tckey],[data-tccopy],[data-ci],[data-cmp],[data-op],[data-opt],[data-opc],[data-opp],[data-opsave],[data-closeded],[data-closedv],[data-closedre],[data-closeddel],[data-hpe],[data-ccall]');if(!t)return;{const q=t.dataset;if(!S&&!(q.hide||q.start||q.sbsave||q.copysql||q.login||q.signup||q.sbreset||q.close||q.acct||q.logout||q.unlock))return;if(LOCKED&&!(q.unlock||q.logout))return}
 const d=t.dataset;
 if(d.tcat)return tcCatSheet(d.tcat);
 if(d.tcatset){const i=d.tcatset.lastIndexOf('|'),k=d.tcatset.slice(0,i),c=d.tcatset.slice(i+1),q=COMC;COMC=null;S.tcat=S.tcat||{};if(q)comAll().forEach(x=>{if(x.q==q)S.tcat[tcKey(x.t)]=c});else S.tcat[k]=c;save();closeSheet();render();if(q)comSheet(q);return toast('Rubro guardado para '+k)}
 if(d.cierre)return closeSheet2();
 if(d.cierrego){const I=closeInfo();closeSheet();sec='g';tab='mes';yr=I.y;mo=I.m;MFIL='pend';return render()}
 if(d.cierreok){const I=closeInfo();try{localStorage.setItem('fin-cierre',I.pk)}catch(e){}closeSheet();render();return toast(MESL[I.m]+' cerrado · '+closeTx(I).replace(/^./,c=>c.toLowerCase()))}
 if(d.ifil){IFIL=d.ifil;return render()}
 if(d.isort){ISORT=d.isort;try{localStorage.setItem('fin-isort',ISORT)}catch(e){}return render()}
 if(d.iq){IQ=IQ==null?'':null;render();const q=$('#iqi');if(q)q.focus();return}
 if(d.ftk){IFIL='all';IQ=null;render();return focusTk(d.ftk)}
 if(d.mfil){MFIL=d.mfil;try{localStorage.setItem('fin-mfil',MFIL)}catch(e){}return render()}
 if(d.mq){MQ=MQ==null?'':null;render();const q=$('#mqi');if(q)q.focus();return}
 if(d.ied)return inlineEd(+d.ied);
 if(d.mfab)return mfabSheet();
 if(d.hoy30){HOY30=!HOY30;return render()}
 if(d.hwd){HWD=d.hwd;return render()}
 if(d.stx)return stAction(d.stx);
 if(d.status)return openStatus();
 if(d.blup)return billUpload();
 if(d.blsave)return billSave();
 if(d.pssave)return paySave();
 if(d.unman){const x=sh&&R()[sh.i],m=sh&&sh.m;if(x&&x.man){delete x.man[m];if(!Object.keys(x.man).length)delete x.man}closeSheet();loanAuto();save();render();return toast('Vuelve a calcularse automáticamente')}
 if(d.aguanow)return aguaNow();
 if(d.aguaset)return mod('Agua · Debitia','El link de tu cuenta y la fila de Gastos donde va el monto.',[['agu','Link de tu cuenta',(S.agua||{}).url||'','text','https://cus.debitia.com/…'],['agr','Fila en Gastos',aguaRow(),'text']],v=>{const u=(v[0]||'').trim();if(u&&!/^https:\/\/[a-z0-9.-]*debitia\.com\//i.test(u)){toast('Tiene que ser un link de debitia.com');return false}S.agua={...(S.agua||{}),url:u,row:(v[1]||'').trim()||aguaRow()};if(u)setTimeout(aguaNow,300)});
 if(d.ccsave)return ccSave();
 if(d.ccup)return ccUpload();
 if(d.ccdel){const id=CCUP&&CCUP.inb;CCUP=null;closeSheet();if(id)tcInDel(id).then(()=>toast('Resumen descartado'));return}
 if(d.psup)return payUpload();
 if(d.psrm){if(d.psrm.startsWith('sac:'))S.sacs=(S.sacs||[]).filter(q=>sueKey(q,true)!=d.psrm);else S.pays=(S.pays||[]).filter(q=>sueKey(q)!=d.psrm);closeSheet();save();render();return toast('Recibo eliminado (el monto en Gastos queda como estaba)')}
 if(d.psdel){const id=PSUP&&PSUP.inb;PSUP=null;closeSheet();if(id)tcInDel(id).then(()=>toast('Recibo descartado'));return}
 if(d.blindel){const id=BLUP&&BLUP.inb;BLUP=null;closeSheet();if(id)tcInDel(id).then(()=>toast('Factura descartada'));return}
 if(d.fxy){FXM=d.fxy+'-'+(FXM||NOWK).slice(5,7);return render()}
 if(d.fxm){FXM=d.fxm;return render()}
 if(d.fxadd)return fxEdit(null);
 if(d.fxed)return fxEdit(d.fxed);
 if(d.fxt)return fxEdit.setT(d.fxt);
 if(d.fxsave!=null)return fxSave(d.fxsave);
 if(d.fxdel){const F=fxS(),a=F.ops.find(o=>o.id==d.fxdel);if(a)relMan(FXROW[a.t].n,a.d.slice(0,7),{force:1});F.ops=F.ops.filter(o=>o.id!=d.fxdel);loanAuto();save();closeSheet();render();return toast('Operación eliminada')}
 if(d.rc){if($('.sheet'))closeSheet();const I=S.inv;if(d.rc=='on'){I.rc={on:true,from:TODAY,to:(I.rc&&I.rc.to)||'mep',done:(I.rc&&I.rc.done)||{}};loanAuto();toast('Listo: desde hoy cada cupón se suma a tu liquidez')}else{I.rc=Object.assign(I.rc||{},{on:false});toast('Ya no se suman los cupones a la liquidez')}save();return render()}
 if(d.rcto){S.inv.rc.to=d.rcto;save();render();const rb=$('.sheet')&&document.querySelector('.rcok');if(rb)rb.click();return}
 if(d.cmk){e.preventDefault();const dt=t.parentElement;CMX[d.cmk]=!dt.open;dt.open=!dt.open;return}
 if(d.cmx){const o=d.cmx=='1';document.querySelectorAll('#app details.cmh').forEach(x=>{x.open=o;CMX[x.querySelector('summary').dataset.cmk]=o});return}
 if(d.anag){haptic();ANAR=d.anag;return render()}
 if(d.maopen){MAOPEN=MAOPEN==d.maopen?null:d.maopen;return render()}
 if(d.mare){maFetch(true);return render()}
 if(d.close){/* cerrar tocando afuera solo si el toque también empezó afuera: al seleccionar texto en un campo y soltar fuera, no se cierra */if((e.target===t&&downT===t)||t.tagName=='BUTTON')closeSheet();return}
 if(d.grp){/* la barra de abajo siempre lleva a la primera sección: Gastos › Mes › Resumen (mes actual), Cartera › Resumen, Mercados › Mundo, Gestión */
 const first=d.grp=='x'?'g':GRP[d.grp][0],cy=now.getFullYear(),cm=now.getMonth();
 const atFirst=d.grp=='x'?sec=='g'&&tab=='gest':d.grp=='g'?sec=='g'&&tab=='mes'&&MVIEW=='res'&&yr==cy&&mo==cm:sec==first;
 if(grpOf(sec)==d.grp&&atFirst&&S&&SESSION){if(scrollY>0){haptic();scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}return}
 sec=first;if(d.grp=='x')tab='gest';else if(d.grp=='g'){tab='mes';MVIEW='res';try{localStorage.setItem('fin-mview','res')}catch(x){}if(S&&S.y[cy])yr=cy;mo=cm}try{localStorage.setItem('gastos-sec',sec)}catch(x){}render();scrollTo(0,0);return}
 if(d.sec){sec=d.sec;lastSub[grpOf(sec)]=sec;try{localStorage.setItem('fin-sub',JSON.stringify(lastSub))}catch(x){}try{localStorage.setItem('gastos-sec',sec)}catch(x){}render();scrollTo(0,0);return}
 if(d.msave)return runM();
 if(d.hp!==undefined){const p=S.inv.pos[+d.hp];return p&&FIK.includes(p.k)?fiDetail(+d.hp):hDetail(+d.hp)} if(d.hpe!==undefined)return editH(+d.hpe);
 if(d.mep)return S.inv&&editMep();
 if(d.cy){cy=+d.cy;return render()} if(d.ci!=null&&sec=='c'){CI=d.ci;scrollTo(0,0);return render()}
 if(d.cm){cm=d.cm;return render()}
 if(d.cr){cr=cr?0:1;return render()}
 if(d.rcsheet){$('#ov').innerHTML=`<div class="ov" data-close="1"><div class="sheet" role="dialog" aria-modal="true">${rcFull().replace('style="margin-top:12px"','style="margin:0;background:none;border:0;box-shadow:none;padding:0"')}<div class="btns"><button data-close="1">Listo</button></div></div></div>`;return}
 if(d.rp)return editRsu();
 if(d.up)return editUp(d.up);
 if(d.ex){xp[d.ex]=!xp[d.ex];return render()}
 if(d.sbsave){const u=$('#sbu').value.trim().replace(/\/+$/,''),k=$('#sbk').value.trim();if(!/^https:\/\//.test(u)||k.length<20)return toast('Revisá la URL y la clave.');try{localStorage.setItem(SBK,JSON.stringify({url:u,key:k}))}catch(x){}SB=sbClient();return render()}
 if(d.copysql){navigator.clipboard&&navigator.clipboard.writeText(SQL).then(()=>toast('SQL copiado'),()=>toast('Seleccioná el texto y copialo'));return}
 if(d.login)return authAct('in');
 if(d.signup)return authAct('up');
 if(d.sbreset){try{localStorage.removeItem(SBK)}catch(x){}SB=null;SESSION=null;return render()}
 if(d.acct)return openAccount();
 if(d.export)return doExport();
 if(d.logout){SB&&SB.auth.signOut();SESSION=null;S=null;LOCKED=false;drawLock();try{localStorage.removeItem(KEY)}catch(x){}closeSheet();return render()}
 if(d.docup){if($('.sheet'))closeSheet();DOCBK=d.docup=='bk';return docUpload()}
 if(d.fab)return fabSheet();
 if(d.curm){CURM=d.curm;try{localStorage.setItem('fin-cur',CURM)}catch(z){}render();acctRefresh();return toast(CURM=='usd'?'Montos en dólares al MEP':CURM=='ars'?'Montos en pesos al MEP':'Cada monto en su moneda')}
 if(d.theme){try{localStorage.setItem('fin-theme',d.theme)}catch(z){}themeApply();return acctRefresh()}
 if(d.ahide){try{localStorage.setItem('fin-ahide',d.ahide)}catch(z){}return acctRefresh()}
 if(d.fabgo)return fabGo(d.fabgo);
 if(d.aopen){const k=d.aopen,a=AOPEN.indexOf(k);if(a>=0)AOPEN.splice(a,1);else AOPEN.push(k);return render()}
 if(d.mview){MVIEW=d.mview;try{localStorage.setItem('fin-mview',MVIEW);if(MVIEW=='dia'||MVIEW=='cal')localStorage.setItem('fin-mday',MVIEW)}catch(z){}return render()}
 if(d.cald){CALD.d=+d.cald;return render()}
 if(d.hoycfg)return hoyCfg();if(d.rendcfg)return rendCfg();if(d.subx){if(d.fixclose)closeSheet();S.subsIgn=[...new Set([...(S.subsIgn||[]),d.subx])];save();toast('Oculto');return render()}if(d.subun){S.subsIgn=(S.subsIgn||[]).filter(k=>k!=d.subun);save();return render()}if(d.csel){CSEL=d.csel;const k='cob:'+CSEL;if(!GOPS.includes(k))GOPS=[...GOPS,k];haptic();render();const el=[...document.querySelectorAll('[data-lk]')].find(z=>z.dataset.lk==k);if(el)el.scrollIntoView({block:'center',behavior:'smooth'});return}if(d.fxnav){let m=mo+(+d.fxnav),y=yr;if(m>11){m=0;y++}if(m<0){m=11;y--}if(y!=yr){if(!S.y[y]&&y<yr)return toast('No hay datos de '+y);yr=y;if(!S.y[yr]){ensure(yr);save()}}mo=m;return render()}if(d.ahosave){const v=parse($('#ahop').value);if(!(v>0&&v<=100))return toast('Poné un porcentaje entre 1 y 100.');S.aho={...(S.aho||{}),pct:v};save();render();return toast('Meta guardada')}
 if(d.hoyon)return hoySet(H=>{const k=d.hoyon;H.off=t.checked?H.off.filter(z=>z!=k):[...H.off,k]});
 if(d.hoymv)return hoySet(H=>{const [k,dd]=d.hoymv.split('|'),i=H.ord.indexOf(k),j=i+ +dd;if(j<0||j>=H.ord.length)return;H.ord.splice(i,1);H.ord.splice(j,0,k)});
 if(d.hoyrst){delete S.hoy;save();render();return hoyCfg()}
 if(d.srch)return srchOpen();
 if(d.sgo){try{return srchGo(JSON.parse(d.sgo))}catch(e){return}}
 if(d.stpop)return stPop();
 if(d.docsh)return docSheet();if(d.docit)return docTap(d.docit); if(d.docgo){closeSheet();return docGo(d.docgo)} if(d.docskip)return docSkip(d.docskip);
 if(d.rsuadd)return addRsu(null);
 if(d.rsued!==undefined)return addRsu(d.rsued);
 if(d.rsudel!==undefined){S.inv.rsu.g.splice(+d.rsudel,1);closeSheet();save();return render()}
 if(d.cats)return openCats();
 if(d.loanref){dolFetch().then(()=>loanFetch(true));toast('Actualizando UVA y MEP…');return}
 if(d.loancfg)return loanCfg();
 if(d.hide){HIDE=!HIDE;try{localStorage.setItem('fin-hide',HIDE?'1':'0')}catch(e){}hideTip();drawEye();render();toast(HIDE?'Montos ocultos':'Montos visibles');return}
 if(d.lrate){LRATE=d.lrate;return render()}
 if(d.lh){S.lh=+d.lh;save();return render()}
 if(d.rented!==undefined)return rentEdit(+d.rented);
 if(d.rentsave!==undefined)return rentSave(+d.rentsave);
 if(d.rentdel!==undefined)return rentDel(+d.rentdel);
 if(d.loansave)return loanSave();
 if(d.catsave)return saveCats();
 if(d.catdel)return delCat(d.catdel,t);
 if(d.unlock)return unlock();
 if(d.nwgo){const g=d.nwgo;if(g=='auto'||g=='uva'){sec='g';tab=g}else sec=g;try{localStorage.setItem('gastos-sec',sec)}catch(x){}render();scrollTo(0,0);return}
 if(d.nwed!==undefined)return nwEdit(+d.nwed);
 if(d.nwsave!==undefined)return nwSave(+d.nwsave,d.nwt);
 if(d.nwdel!==undefined){const i=+d.nwdel;S.nw.items.splice(i,1);closeSheet();save();return render()}
 if(d.bk){backupDaily(true).then(()=>{toast('Copia creada');openBackups()});return}
 if(d.bkr)return restoreBackup(d.bkr);
 if(d.bks)return openBackups();
 if(d.iol){if(d.iol=='open')return iolSheet();return iolAct(d.iol)}
 if(d.inbox)return openInbox();
 if(d.tcopen){const id=d.tcopen,fromSum=!!t.closest('.tcsum,.tct');TCO=TCO==id&&!fromSum?null:id;render();const el=$('#tc-'+id);if(el){const y=el.getBoundingClientRect().top+scrollY-90;if(fromSum||el.getBoundingClientRect().top<70)scrollTo({top:y,behavior:'smooth'})}return}
 if(d.tcup)return tcUpload(d.tcup);
 if(d.tcman)return tcConfirm(d.tcman,{iss:'gen',items:[],cuotas:{},usd:0,perc:0,ars:null,vto:null});
 if(d.tcsave)return tcSave();
 if(d.tcin)return tcInLoad(['tc','fac','sue','cart'].includes(d.tcin)?d.tcin:null);
 if(d.tcindel){const id=TCPEND&&TCPEND.inb;TCPEND=null;closeSheet();if(id)tcInDel(id).then(()=>toast('Resumen descartado'));return}
 if(d.tcshare)return tcShareSheet();
 if(d.nfi)return nfiSheet();
 if(d.lpa)return lpAct(d.lpa);
 if(d.watch)return watchAct(d.watch);
 if(d.tckey)return tcKeyGen();
 if(d.tccopy){let k='';try{k=localStorage.getItem('fin-tckey')||''}catch(e){}return copyTxt(d.tccopy=='k'?k:d.tccopy=='a'?(sbConf()||{}).key:(sbConf()||{}).url+'/functions/v1/alertas',d.tccopy=='k'?'Clave':d.tccopy=='a'?'Clave pública':'URL')}
 if(d.tccfg)return tcCfgSheet(d.tccfg);
 if(d.tccsave){const C=tcCfg().cards.find(c=>c.id==d.tccsave);C.n=$('#tq1').value.trim()||C.n;C.row=$('#tq2').value;C.usdUsd=$('#tq3').value=='1';C.mode=$('#tq4').value;tcAuto();save();closeSheet();render();return toast('Guardado')}
 if(d.tcfix){if(e.target.tagName!='INPUT')return;const [id,j,v]=d.tcfix.split('|'),R=((S.tc.res&&S.tc.res[id])||[]).find(z=>z.vto==v);if(R&&R.items[+j]){R.items[+j].fijo=e.target.checked;tcAuto();save();const y=scrollY;render();scrollTo(0,y)}return}
 if(d.goto){const [sc,tb]=d.goto.split('|');sec=sc;if(tb)tab=tb;try{localStorage.setItem('gastos-sec',sec)}catch(x){}closeSheet();render();scrollTo(0,0);return}
 if(d.domraise!==undefined)return domRaise(+d.domraise);
 if(d.domrsave!==undefined)return domRSave(+d.domrsave);
 if(d.domrdel){const [i,f]=d.domrdel.split('|'),e=domS().emps[+i];e.r=e.r.filter(x=>x.f!=f);domRel(f);domAuto();save();render();return toast('Aumento quitado')}
 if(d.domed!==undefined)return domEdit(+d.domed);
 if(d.domsave!==undefined)return domSave(+d.domsave);
 if(d.domdel!==undefined){const D=domS();D.emps.splice(+d.domdel,1);domRel(NOWK);domAuto();save();closeSheet();render();return toast('Eliminada')}
 if(d.dombaja!==undefined){const e=domS().emps[+d.dombaja];e.to=e.from>NOWK?e.from:NOWK;domRel(mAdd(e.to,1));domAuto();save();render();return toast('Último mes: '+mFull(e.to)+'. Si es otro, cambialo en Modificar.')}
 if(d.domre!==undefined){const e=domS().emps[+d.domre];e.to='';domRel(NOWK);domAuto();save();render();return toast('Reactivada')}
 if(d.newsr){newsFetch(true);toast('Actualizando noticias…');return}
 if(d.wxcfg)return wxCfg();
 if(d.wxpick){S.wx=JSON.parse(d.wxpick);WX=null;save();closeSheet();render();wxFetch(true);return}
 if(d.wxoff){delete S.wx;save();closeSheet();render();return}
 if(d.wx&&e.target.closest('#wxl'))return wxSheet();
 if(d.oncmode){const [kk,v]=d.oncmode.split(':');try{localStorage.setItem('fin-oncmode',v)}catch(x){}const sc=$('.sheet')&&$('.sheet').scrollTop;onDetail(kk);if($('.sheet'))$('.sheet').scrollTop=sc;return}
 if(d.oncond)return onCondForm(d.oncond);
 if(d.oncsave)return onCondSave(d.oncsave);
 if(d.oncdel){delete S.onCond[d.oncdel];save();toast('Condiciones eliminadas');return onDetail(d.oncdel)}
 if(d.notif)return openNotif();
 if(d.onley){const [k,v]=d.onley.split(':');S.onLey=S.onLey||{};if(v)S.onLey[k]=v;else delete S.onLey[k];save();closeSheet();render();return onDetail(k)}
 if(d.on)return onDetail(d.on); if(d.cmp)return openCmp(d.cmp=='1'?'':d.cmp);
 if(d.onfilt)return onFilt();
  if(d.onf){const [k,v]=d.onf.split(':');if(k=='clear'){ONF.ley='all';ONF.cal='all'}else ONF[k]=k=='mine'?v=='true':v;onfSave();render();if($('.onfsh'))onFilt();return}
 if(d.onref){onsFetch(true);return toast('Actualizando ONs…')}
 if(d.car)return carAct(d.car);
 if(d.itg){const k='cl:'+d.itg;haptic();GOPS=GOPS.includes(k)?GOPS.filter(z=>z!=k):[...GOPS,k];const y=scrollY;render();return scrollTo(0,y)}
 if(d.carsc){const [i,k]=d.carsc.split(':'),o=carOps()[+i];o.sc=k;if(o.led)carLedger(o,true);save();const y=scrollY;render();scrollTo(0,y);return}
 if(d.gmo!==undefined){const k=yr+'-'+d.gmo;GMO=GMO==k?null:k;haptic();const y=scrollY;render();return scrollTo(0,y)}
 if(d.npush){const k=d.npush;if(k=='on')pushEnable();else if(k=='off')pushDisable();else if(k=='test')pushTest();else if(k=='res')pushRes();else if(k=='prev')pushPreview();else if(k=='save')pushSaveCfg();else if(k=='cpfn')copyTxt(FNCODE,'Código');else if(k=='cpsql')copyTxt(pushSQL(),'SQL');return}
 if(d.lockafter!=null){try{localStorage.setItem('fin-lockafter',d.lockafter)}catch(x){}openAccount();return}
 if(d.privtoggle){try{localStorage.setItem('fin-priv',privOn()?'0':'1')}catch(x){}openAccount();return}
 if(d.badge){try{localStorage.setItem('fin-badge',d.badge)}catch(x){}badgeSet();openAccount();return}
 if(d.retcfg)return retCfg();
 if(d.retsave)return retSave();
 if(d.goh){closeSheet();goHash(d.goh);return}
 if(d.locktoggle){if(lockCfg()){lockDisable();openAccount()}else lockEnable().then(()=>openAccount());return}
 if(d.cost){const I=S.inv;mod('Total invertido','El resultado compara lo que vale tu cartera hoy con lo que pusiste. Si lo cargás en pesos (como el “Total de la inversión” de Cocos), el resultado se muestra en pesos: pasarlo a dólares con el MEP de hoy lo inflaría, porque esos pesos los pusiste cuando el dólar estaba más barato. Si sabés cuántos dólares pusiste en total, cargalos y el resultado se muestra en US$.',[['f0','Total invertido en $',I.cost||''],['f1','Total invertido en US$ (opcional)',I.costU||'']],v=>{I.cost=parse(v[0])||0;I.costU=parse(v[1])||null});return}
 if(d.dolref){dolFetch().then(()=>{render();toast(DOL?'Cotizaciones del dólar actualizadas':'No pude traer las cotizaciones')});return}
 if(d.arbov)return editArbOv(d.arbov);
 if(d.arbpick){const [a,b]=d.arbpick.split('|'),A=arbS();A.sell=a;A.buy=b;save();scrollTo(0,0);return render()}
 if(d.refresh)return askRefresh();
 if(d.addtk)return openSearch();
 if(d.pick)return pickTicker(d.pick);
 if(d.ccall){const L=[...document.querySelectorAll('.'+d.ccall)],on=L.some(c=>!c.checked);L.forEach(c=>c.checked=on);return} if(d.op){const [ot,oi]=d.op.split(':');return opOpen(ot,+oi)} if(d.opt)return opType(d.opt); if(d.opc)return opCur(d.opc); if(d.opp)return opPart(+d.opp); if(d.opsave)return opSave(); if(d.closedv)return closedView(+d.closedv); if(d.closedre)return closedReopen(+d.closedre); if(d.closeded)return closedEdit(+d.closeded); if(d.closeddel)return closedDel(+d.closeddel); if(d.delpos!==undefined){S.inv.pos.splice(+d.delpos,1);closeSheet();save();return render()}
 if(d.cash!==undefined)return editCash(+d.cash);
 if(d.mrow){msel=msel==d.mrow?null:d.mrow;const y=scrollY;render();return scrollTo(0,y)}
 if(d.save)return saveSheet();
 if(d.del){if(!t.dataset.arm){t.dataset.arm=1;t.textContent='Tocá de nuevo para confirmar';return}
  const x=R()[sh.i],m=sh.m,hist=x.a.slice(0,m).some(v=>v);
  if(!hist)R().splice(sh.i,1);else{for(let k=m;k<12;k++){x.a[k]=0;x.p[k]=0}x.end=m}
  Object.keys(S.y).filter(y=>+y>yr).forEach(y=>{S.y[y]=S.y[y].filter(r=>!(r.s==x.s&&r.n==x.n))});
  closeSheet();save();toast(hist?`${x.n}: eliminado desde ${MESL[m].toLowerCase()}`:`${x.n}: eliminado`);return render()}
 if(d.chk!==undefined){const x=R()[+d.chk];x.p[mo]=x.p[mo]?0:1;save();if(x.falt||x.resc||x.coc)loanAuto();const y=scrollY;render();scrollTo(0,y);return}
 if(d.ed!==undefined){if(d.m!==undefined)mo=+d.m;return sheet(+d.ed,mo)}
 if(d.gtg){const mes=sec=='g'&&tab=='mes',a=gCol(),k=mes?gOk(d.gtg):d.gtg,o=gOpn(),el=t.closest('.gsec,.msec'),cl=el&&el.classList.contains('closed');haptic();if(cl){if(mes)gOpnSet([...o.filter(z=>z!=k),k]);return gColSet(a.filter(z=>z!=k))}if(mes)gOpnSet(o.filter(z=>z!=k));return gColSet([...a.filter(z=>z!=k),k])}
 if(d.gcol){if(['c','r','a',...GRP.m].includes(sec)){haptic();const y=scrollY;GOPS=d.gcol=='all'?[]:[...document.querySelectorAll('#app [data-lst]')].map(b=>b.dataset.lst);render();return scrollTo(0,y)}if(sec=='i'){haptic();GOPS=d.gcol=='all'?[]:Object.keys(BK).map(k=>'cl:'+k);const y=scrollY;render();return scrollTo(0,y)}if(sec=='g'&&tab=='mes'){const sfx='@'+ymK(yr,mo),K=[...new Set(R().filter(x=>(x.s=='in')==(MVIEW=='in')).map(x=>catOf(x).id))].map(z=>z+sfx),o=gOpn().filter(z=>!K.includes(z)),c=gCol().filter(z=>!K.includes(z));haptic();gOpnSet(d.gcol=='all'?o:[...o,...K]);return gColSet(d.gcol=='all'?[...c,...K].slice(-400):c)}return gColSet(d.gcol=='all'?[...new Set(R().map(x=>catOf(x).id))]:[])}
 if(d.mjump){const k='__'+d.mjump;gOpnSet([...gOpn().filter(z=>z!=gOk(k)),gOk(k)]);const a=gCol().filter(z=>z!=gOk(k));try{localStorage.setItem('fin-gcol',JSON.stringify(a))}catch(e){}if(MFIL=='pend'){const ss=$('.msec.'+d.mjump);if(!ss||ss.classList.contains('closed')||!ss.querySelector('.row')){MFIL='all';try{localStorage.setItem('fin-mfil','all')}catch(e){}}}render();const el=$('.msec.'+d.mjump);if(el)scrollTo({top:el.getBoundingClientRect().top+scrollY-70,behavior:'smooth'});return}
 if(d.add)return sheet(-1,mo,d.add,d.addc);
 if(d.mo!==undefined){mo=+d.mo;if(d.go)tab=d.go;return render()}
 if(d.tab){if(sec!='g'){sec='g';try{localStorage.setItem('gastos-sec',sec)}catch(x){}}tab=d.tab;return render()}
 if(d.yr)return yrGo(yr+(+d.yr));
 if(d.open){mod('Saldo inicial '+yr,'ARS al 1 de enero',[['f0','Saldo (vacío = automático)',S.o[yr]||0]],v=>{const t=String(v[0]).trim();S.oman=S.oman||{};if(!t&&S.y[yr-1]){delete S.oman[yr];S.o[yr]=Math.round(bal(11,yr-1).est)}else{S.o[yr]=parse(t);if(S.y[yr-1])S.oman[yr]=1}});return}
 if(d.start){S={u:Date.now(),o:{[yr]:0},y:{[yr]:[]},inv:null};save();render()}
});
document.addEventListener('keydown',e=>{if(mfn){if(e.key=='Enter')runM();if(e.key=='Escape')closeSheet();return}if(!sh)return;if(e.key=='Escape')closeSheet();if(e.key=='Enter')saveSheet()});

let SYNC_=0;
/* BUILD vive en index.html: es lo que mira el chequeo de versión nueva */
async function checkUpdate(){try{const r=await fetch(location.pathname+'?v='+Date.now(),{cache:'no-store'});const x=await r.text(),m=/const BUILD='(\d+)'/.exec(x);
 if(m&&m[1]!==BUILD){let n=0;try{n=+sessionStorage.getItem('fin-upd')||0}catch(e){}if(n<2){try{sessionStorage.setItem('fin-upd',n+1)}catch(e){}const u=location.pathname+'?v='+m[1]+location.hash;if(LOCKED||UNLK)updPend=u;else{try{if(lockCfg()&&SESSION)sessionStorage.setItem('fin-unl',Date.now())}catch(e){}location.replace(u)}}}else if(m){try{sessionStorage.removeItem('fin-upd')}catch(e){}}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')checkUpdate()});
async function boot(){
 checkUpdate();
 try{const c=localStorage.getItem(KEY);if(c)S=JSON.parse(c)}catch(e){}
 try{const c=localStorage.getItem(QK);if(c)Q=JSON.parse(c)}catch(e){}
 try{const c=localStorage.getItem('fin-cat');if(c)CAT=JSON.parse(c)}catch(e){}
 try{const c=localStorage.getItem('fin-mon');if(c)MON=JSON.parse(c)}catch(e){}
 try{const c=localStorage.getItem('fin-hist');if(c)HIST=JSON.parse(c)}catch(e){}
 if(!HIST||!HIST.pts)HIST={pts:{}};/* versiones viejas guardaban acá las medias móviles */
 SB=sbClient();
 if(SB){try{const {data}=await SB.auth.getSession();SESSION=data.session}catch(e){}
  SB.auth.onAuthStateChange((ev,s)=>{const had=!!SESSION;SESSION=s;if(ev=='SIGNED_OUT')render();else if(!had&&s)loadRemote()})}
 // sin conexión y con la sesión vencida: abrir igual con los datos guardados en el teléfono
 if(SB&&!SESSION&&navigator.onLine===false&&S){try{const k=Object.keys(localStorage).find(k=>/^sb-.+-auth-token$/.test(k));const v=k&&JSON.parse(localStorage.getItem(k));if(v&&v.user)SESSION={user:v.user,offline:true}}catch(e){}}
 SYNC=SESSION?(SESSION.offline?'err':'wait'):'local';
 /* recién desbloqueada (recarga por versión nueva): no pedir Face ID otra vez */
 let ju=0;try{ju=+sessionStorage.getItem('fin-unl')||0}catch(e){}
 if(SESSION&&lockCfg()&&!(ju&&Date.now()-ju<120e3)){LOCKED=true;drawLock();unlock()}else if(ju)unlAt=ju;
 render();liveFetch(true);liveLoop();
 if(SESSION&&!SESSION.offline)await loadRemote()}
boot();
let downT=null;document.addEventListener('pointerdown',e=>{downT=e.target},true);

/* swipe lateral entre submenús del módulo */
(()=>{let sx=0,sy=0,st=0,ok=false,edge=false;
 const segBtns=()=>{const id=sec=='g'?'#app .gtog':'#sub',el=$(id);if(!el||el.hidden||el.offsetParent===null)return null;return [...el.querySelectorAll('button')]};
 document.addEventListener('touchstart',e=>{ok=false;if(e.touches.length!=1||LOCKED||!S)return;const tg=e.target;
  if(tg.closest('.ov,#lock,.sheet,input,select,textarea'))return;const x=e.touches[0].clientX;edge=x<30;
  if(!edge&&(tg.closest('.hsc,#mch,.msum,#nav,.seg,.row[data-sw]')||x>innerWidth-18))return;
  sx=x;sy=e.touches[0].clientY;st=Date.now();ok=true},{passive:true});
 document.addEventListener('touchend',e=>{if(!ok)return;ok=false;const c=e.changedTouches[0],dx=c.clientX-sx,dy=c.clientY-sy;
  if(Math.abs(dx)<Math.abs(dy)*1.8)return;
  /* deslizamiento largo a la derecha (o desde el borde izquierdo): volver a la pantalla anterior */
  if(dx>0&&(dx>innerWidth*.45||(edge&&dx>80))&&Date.now()-st<900){if(navBack())return}
  if(edge||Date.now()-st>700||Math.abs(dx)<60)return;go(dx<0?1:-1)},{passive:true});
 function go(dir){const B=segBtns();if(!B)return false;const i=B.findIndex(b=>b.classList.contains('on'));const j=i+dir;if(i<0||j<0||j>=B.length)return false;
  hideTip();B[j].click();const a=$('#app');a.classList.remove('sw-l','sw-r');void a.offsetWidth;a.classList.add(dir>0?'sw-l':'sw-r');return true}
 /* trackpad: deslizar con dos dedos hacia los costados */
 let acc=0,lockT=0,rst=null;
 let vT=0;addEventListener('wheel',e=>{if(LOCKED||!S||$('#ov').innerHTML)return;if(e.shiftKey||e.ctrlKey)return;if(Math.abs(e.deltaY)>2){vT=Date.now();acc=0}if(Date.now()-vT<450)return;if(Math.abs(e.deltaX)<Math.abs(e.deltaY)*3+4)return;
  let el=e.target;while(el&&el!==document.body){if(el.scrollWidth>el.clientWidth+2&&/(auto|scroll)/.test(getComputedStyle(el).overflowX))return;el=el.parentElement}
  if(Date.now()<lockT)return;acc+=e.deltaX;clearTimeout(rst);rst=setTimeout(()=>acc=0,180);
  if(Math.abs(acc)>220){const d=acc>0?1:-1;acc=0;lockT=Date.now()+700;go(d)}},{passive:true});
 /* teclado: flechas izquierda / derecha */
 document.addEventListener('keydown',e=>{if(e.key!='ArrowLeft'&&e.key!='ArrowRight'||e.metaKey||e.ctrlKey||e.altKey||LOCKED||!S||$('#ov').innerHTML)return;
  const tg=e.target;if(tg.closest&&tg.closest('input,select,textarea,[contenteditable]'))return;if(go(e.key=='ArrowRight'?1:-1))e.preventDefault()});
 document.addEventListener('animationend',e=>{if(e.target.id=='app')e.target.classList.remove('sw-l','sw-r')});
})();
/* deslizar sobre el resumen del mes: mes anterior / siguiente */
(()=>{let sx=0,sy=0,st=0,ok=false;
 document.addEventListener('touchstart',e=>{ok=false;if(e.touches.length!=1||LOCKED||!S||sec!='g'||tab!='mes'||!e.target.closest||!e.target.closest('.msum,.mnav,.mbar'))return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=Date.now();ok=true},{passive:true});
 document.addEventListener('touchend',e=>{if(!ok)return;ok=false;const c=e.changedTouches[0],dx=c.clientX-sx,dy=c.clientY-sy;if(Date.now()-st>700||Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.6)return;
  mStep(dx<0?1:-1)},{passive:true})})();
/* tirar hacia abajo arriba de todo: actualiza precios y datos */
(()=>{let y0=null,dy=0,el=null;
 document.addEventListener('touchstart',e=>{y0=null;if(e.touches.length!=1||LOCKED||!S||$('#ov').innerHTML||scrollY>0)return;if(e.target.closest&&e.target.closest('input,select,textarea,#nav,.hsc'))return;y0=e.touches[0].clientY;dy=0},{passive:true});
 document.addEventListener('touchmove',e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy<=0||scrollY>0){if(el)el.style.opacity=0;return}
  if(!el){el=document.createElement('div');el.id='ptr';el.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>';document.body.appendChild(el)}
  const p=Math.min(1,dy/80);el.style.opacity=p;el.style.transform=`translate(-50%,${Math.min(70,dy*.6)}px) rotate(${p*270}deg)`;el.classList.toggle('go',p>=1)},{passive:true});
 document.addEventListener('touchend',async()=>{if(y0==null)return;y0=null;if(!el)return;const go=dy>=80;if(!go){el.style.opacity=0;return}
  el.classList.add('spin');try{await Promise.all([liveFetch(true),pullLedger(),typeof iolPoll=='function'?iolPoll(true):0])}catch(e){}el.classList.remove('spin','go');el.style.opacity=0;toast(LIVE.st=='ok'?'Actualizado':'Actualicé tus datos; los precios no respondieron')},{passive:true})})();

