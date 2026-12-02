/* ===== Datos ===== */
const KEY='motorespuestoslei_v1', CENTER=[11.9744,-86.0942];
const today=()=>new Date().toISOString().slice(0,10);
const demo=()=>{const d=n=>{const x=new Date();x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const mk=(id,name,phone,address,type,biz,occ,notes,lat,lng,ago,next)=>({id,name,phone,address,type,biz,occ,notes,photo:'',lat,lng,created:d(-ago),next:next?d(next):'',demo:true});
const c=[mk('c1','Marlon José Pérez','8812 3401','Frente al Parque Central, Masaya','negocio','Taller El Pistón','Mecánica de motos','Compra bujías y cadenas cada mes.',11.9741,-86.0948,40,2),
mk('c2','Karla Sofía Mendoza','8745 1180','Mercado de Artesanías, Masaya','negocio','Repuestos Mendoza','Venta de repuestos','Interesada en cascos y llantas.',11.9712,-86.0983,32,5),
mk('c3','Julio César Ruiz','8530 6672','Barrio Monimbó, Masaya','persona','','Mototaxista','Prefiere que lo visiten por la tarde.',11.9702,-86.1011,25,0),
mk('c4','Ana Lucía Espinoza','8399 2054','Carretera a Nindirí km 3, Masaya','negocio','Moto Servicio La Curva','Taller y lubricentro','Pide aceite y filtros por mayor.',11.9506,-86.1042,14,9),
mk('c5','Roberto Antonio Sáenz','8655 7790','Barrio San Jerónimo, Masaya','persona','','Repartidor','Cliente nuevo, quiere cotización de llantas.',11.9778,-86.0881,6,1),
mk('c6','Daniela Isabel Chávez','8277 4418','Entrada a Catarina, Masaya','negocio','Variedades Chávez','Pulpería y accesorios','Posible punto de distribución.',11.9172,-86.0757,2,0)];
const v=[['c1',-30,'Primera visita. Mostró interés en cadenas.'],['c1',-12,'Entrega de pedido. Pagó al contado.'],['c2',-20,'Revisó catálogo de cascos.'],['c3',-10,'Conversamos sobre sus necesidades.'],['c4',-8,'Visita de seguimiento.'],['c5',-6,'Registro inicial del cliente.'],['c6',-2,'Primera visita al local.']]
.map((x,i)=>{const cl=c.find(k=>k.id===x[0]);return{id:'v'+i,cid:x[0],date:d(x[1]),time:'1'+(i%6)+':'+(i*7%6)+'0',lat:cl.lat,lng:cl.lng,addr:cl.address,notes:x[2],demo:true}});
return{c,v}};
let S=JSON.parse(localStorage.getItem(KEY)||'null')||demo();
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
save();

/* ===== Utilidades ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const fdate=s=>s?new Date(s+'T12:00').toLocaleDateString('es-NI',{day:'2-digit',month:'short',year:'numeric'}):'—';
const init=n=>n.split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase();
const cli=id=>S.c.find(c=>c.id===id);
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
let maps=[],view='home',arg=null,tmp={};
const mkMap=(id,center,z)=>{const m=L.map(id).setView(center||CENTER,z||13);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(m);maps.push(m);return m};
const pin=(ll,cls)=>L.marker(ll,{icon:L.divIcon({className:'',html:'<div class="pin '+(cls||'')+'"></div>',iconSize:[26,26],iconAnchor:[13,26],popupAnchor:[0,-26]})});
const avatar=c=>`<div class="av" style="${c.photo?`background-image:url(${c.photo})`:''}">${c.photo?'':init(c.name)}</div>`;
const demoTag=c=>c.demo?'<span class="tag">DEMO</span>':'';

async function rev(lat,lng){try{const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&accept-language=es&lat=${lat}&lon=${lng}`);const j=await r.json();return j.display_name||''}catch(e){return ''}}
function getGPS(box,done){
  const m=$(box);m.className='msg';m.textContent='Buscando tu ubicación…';
  if(!navigator.geolocation){m.className='msg er';m.textContent='Este dispositivo no permite GPS. Toca el mapa para marcar el lugar.';return}
  navigator.geolocation.getCurrentPosition(async p=>{
    const lat=+p.coords.latitude.toFixed(6),lng=+p.coords.longitude.toFixed(6);
    const a=await rev(lat,lng)||`Lat ${lat}, Lng ${lng}`;m.className='msg ok';m.textContent='✔ Ubicación obtenida';done(lat,lng,a)},
  ()=>{m.className='msg er';m.textContent='No hay permiso de ubicación. Toca el mapa para marcar el lugar manualmente.'},{enableHighAccuracy:true,timeout:15000});
}

/* ===== Navegación ===== */
const NAV=[['home','🏠','Inicio'],['clients','👥','Clientes'],['map','🗺️','Mapa'],['visits','📋','Visitas'],['settings','⚙️','Ajustes']];
function go(v,a){view=v;arg=a||null;maps.forEach(m=>m.remove());maps=[];tmp={};
  $('#nav').innerHTML='<div class="logo">📍 MotorespuestosLEI<small>Gestión de clientes</small></div>'+NAV.map(n=>`<button class="${(view===n[0]||(v==='profile'||v==='form')&&n[0]==='clients'||v==='visitform'&&n[0]==='visits')?'on':''}" onclick="go('${n[0]}')"><span>${n[1]}</span>${n[2]}</button>`).join('');
  $('#main').innerHTML=V[v](a);if(P[v])P[v](a);window.scrollTo(0,0)}

/* ===== Vistas ===== */
const row=c=>`<div class="item" onclick="go('profile','${c.id}')">${avatar(c)}<div style="flex:1"><b>${esc(c.name)}</b>${demoTag(c)}<p>📞 ${esc(c.phone)} · ${esc(c.address)}</p><p>Registrado: ${fdate(c.created)}</p></div><span style="color:var(--blue);font-size:20px">›</span></div>`;
const banner=()=>S.c.some(c=>c.demo)?'<div class="banner">⚠️ Contiene <b>datos de demostración</b> ficticios. Puedes borrarlos en Ajustes.</div>':'';
const V={
home:()=>{const rec=[...S.c].sort((a,b)=>b.created.localeCompare(a.created)).slice(0,3),up=S.c.filter(c=>c.next).sort((a,b)=>a.next.localeCompare(b.next)).slice(0,4);
 return `<h1>¡Hola! 👋</h1><p class="sub">Resumen de tus clientes y visitas</p>${banner()}
 <button class="btn big" onclick="go('form')">➕ Registrar nuevo cliente</button>
 <div class="stats"><div class="stat"><b>${S.c.length}</b><span>Clientes registrados</span></div><div class="stat"><b>${S.v.length}</b><span>Visitas realizadas</span></div></div>
 <div class="card"><b>Mapa de clientes</b><div id="mini" class="map" style="margin-top:10px;height:220px"></div></div>
 <h2>🆕 Registrados recientemente</h2>${rec.map(row).join('')||'<p class="sub">Aún no hay clientes.</p>'}
 <h2>📅 Próximas visitas pendientes</h2>${up.map(c=>`<div class="item" onclick="go('profile','${c.id}')">${avatar(c)}<div style="flex:1"><b>${esc(c.name)}</b><p>${esc(c.address)}</p></div><span class="tag b">${fdate(c.next)}</span></div>`).join('')||'<p class="sub">No hay visitas programadas.</p>'}`},
clients:()=>`<h1>Clientes</h1><p class="sub">Busca por nombre o teléfono</p><input id="q" placeholder="🔍 Buscar cliente…" oninput="filt()" style="margin-bottom:12px"><div id="lst"></div><div style="height:12px"></div><button class="btn" onclick="go('form')">➕ Registrar nuevo cliente</button>`,
map:()=>`<h1>Mapa de clientes</h1><p class="sub">Toca un marcador para ver la tarjeta del cliente</p><input id="q" placeholder="🔍 Buscar cliente en el mapa…" oninput="mapSearch()" style="margin-bottom:6px"><div id="sug"></div><div id="big" class="map tall"></div>`,
visits:()=>`<h1>Historial de visitas</h1><p class="sub">Todas las visitas registradas</p><input id="q" placeholder="🔍 Buscar por cliente…" oninput="vfilt()" style="margin-bottom:12px"><div id="lst"></div>`,
settings:()=>`<h1>Configuración</h1><p class="sub">Opciones del prototipo</p>${banner()}
 <div class="card"><b>Datos de demostración</b><p class="sub">Restaura los 6 clientes ficticios de Masaya (borra tus datos de prueba).</p><button class="btn sec" onclick="if(confirm('¿Restaurar datos de demostración? Se borrarán los datos actuales.')){S=demo();save();go('settings')}">🔄 Restaurar demostración</button></div>
 <div class="card"><b>Quitar solo los clientes demo</b><p class="sub">Elimina los ficticios y conserva los que tú registraste.</p><button class="btn sec" onclick="if(confirm('¿Quitar clientes y visitas demo?')){S.c=S.c.filter(c=>!c.demo);S.v=S.v.filter(v=>!v.demo);save();go('settings')}">🧹 Quitar datos demo</button></div>
 <div class="card"><b>Respaldo</b><p class="sub">Descarga todos los datos en un archivo.</p><button class="btn sec" onclick="exp()">⬇️ Descargar respaldo</button></div>
 <div class="card"><b>Borrar todo</b><p class="sub">Elimina todos los clientes y visitas.</p><button class="btn red" onclick="if(confirm('¿Borrar TODOS los datos?')){S={c:[],v:[]};save();go('home')}">🗑️ Borrar todos los datos</button></div>
 <p class="sub" style="text-align:center">MotorespuestosLEI · Prototipo v1.0<br>Los datos se guardan solo en este navegador.</p>`,
form:id=>{const c=id?cli(id):{type:'persona'};tmp={lat:c.lat,lng:c.lng,addr:c.address,photo:c.photo||''};
 return `<button class="back" onclick="go(${id?`'profile','${id}'`:"'clients'"})">‹ Volver</button><h1>${id?'Editar cliente':'Registrar cliente'}</h1><p class="sub">Llena los datos y guarda la ubicación</p>
 <div class="card"><label>Nombre completo *</label><input id="f_name" value="${esc(c.name)}" placeholder="Ej. María López">
 <label>Teléfono *</label><input id="f_phone" type="tel" value="${esc(c.phone)}" placeholder="Ej. 8800 0000">
 <label>Tipo de cliente</label><select id="f_type" onchange="tg()"><option value="persona" ${c.type==='persona'?'selected':''}>👤 Persona</option><option value="negocio" ${c.type==='negocio'?'selected':''}>🏪 Negocio</option></select>
 <div id="bz" style="display:${c.type==='negocio'?'block':'none'}"><label>Nombre del negocio</label><input id="f_biz" value="${esc(c.biz)}"></div>
 <label>Ocupación o actividad comercial</label><input id="f_occ" value="${esc(c.occ)}" placeholder="Ej. Mecánico, venta de repuestos">
 <label>Observaciones</label><textarea id="f_notes" rows="3">${esc(c.notes)}</textarea>
 <label>Fotografía (opcional)</label><input id="f_photo" type="file" accept="image/*" capture="environment" onchange="photo(this)"><div id="ph" class="msg">${c.photo?'✔ Foto cargada':''}</div></div>
 <div class="card"><b>📍 Ubicación</b><div style="height:10px"></div><button class="btn dark" onclick="getGPS('#gm',(a,b,d)=>setLoc(a,b,d))">🎯 Obtener mi ubicación</button><div id="gm" class="msg">O toca el mapa para marcar el lugar manualmente.</div>
 <div id="pk" class="map" style="margin-top:10px"></div><label>Dirección</label><input id="f_addr" value="${esc(c.address)}" placeholder="Se completa con el GPS o escríbela"></div>
 <button class="btn big" onclick="saveClient('${id||''}')">💾 Guardar cliente</button><div id="fe" class="msg er"></div>`},
profile:id=>{const c=cli(id);if(!c)return'<p>Cliente no encontrado.</p>';const vs=S.v.filter(v=>v.cid===id).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
 return `<button class="back" onclick="go('clients')">‹ Clientes</button><div class="hero">${avatar(c)}<div><h1>${esc(c.name)}</h1>${demoTag(c)}<span class="tag b">${c.type==='negocio'?'Negocio':'Persona'}</span></div></div>
 <div class="row" style="margin-bottom:12px"><a class="btn ok" href="tel:${esc(c.phone.replace(/\s/g,''))}" style="text-decoration:none">📞 Llamar</a><button class="btn" onclick="go('visitform','${id}')">📍 Registrar visita</button><button class="btn sec" onclick="go('form','${id}')">✏️ Editar</button><button class="btn sec" onclick="document.getElementById('pm').scrollIntoView({behavior:'smooth'})">🗺️ Ver ubicación</button></div>
 <div class="card"><dl class="dl"><dt>Teléfono</dt><dd>${esc(c.phone)}</dd>${c.biz?`<dt>Negocio</dt><dd>${esc(c.biz)}</dd>`:''}<dt>Actividad</dt><dd>${esc(c.occ)||'—'}</dd><dt>Dirección</dt><dd>${esc(c.address)||'—'}</dd><dt>Registro</dt><dd>${fdate(c.created)}</dd><dt>Próx. visita</dt><dd>${fdate(c.next)}</dd><dt>Observaciones</dt><dd>${esc(c.notes)||'—'}</dd></dl></div>
 <div class="card" id="pm"><b>Ubicación</b>${c.lat?`<div id="pmap" class="map" style="margin-top:10px"></div><p class="msg">GPS: ${c.lat}, ${c.lng}</p>`:'<p class="sub">Este cliente aún no tiene ubicación. Edítalo para agregarla.</p>'}</div>
 <h2>Historial de visitas (${vs.length})</h2>${vs.map(v=>`<div class="hist"><b>${fdate(v.date)} · ${esc(v.time)}</b><small>${esc(v.addr)||'Sin dirección'}</small>${esc(v.notes)||''}</div>`).join('')||'<p class="sub">Sin visitas registradas.</p>'}
 <div style="height:10px"></div><button class="btn red" onclick="if(confirm('¿Eliminar este cliente y sus visitas?')){S.c=S.c.filter(x=>x.id!=='${id}');S.v=S.v.filter(x=>x.cid!=='${id}');save();go('clients')}">🗑️ Eliminar cliente</button>`},
visitform:id=>{const c=cli(id),n=new Date();tmp={lat:c.lat,lng:c.lng,addr:c.address};
 return `<button class="back" onclick="go('profile','${id}')">‹ Volver</button><h1>Registrar visita</h1><p class="sub">${esc(c.name)} · ${fdate(today())} ${n.toTimeString().slice(0,5)}</p>
 <div class="card"><button class="btn dark" onclick="getGPS('#gm',(a,b,d)=>setLoc(a,b,d))">🎯 Obtener mi ubicación</button><div id="gm" class="msg">Si no hay GPS, toca el mapa o se usará la ubicación del cliente.</div><div id="pk" class="map" style="margin-top:10px"></div>
 <label>Dirección aproximada</label><input id="f_addr" value="${esc(c.address)}">
 <label>Observaciones de la visita</label><textarea id="f_notes" rows="3" placeholder="¿Qué se habló o se entregó?"></textarea>
 <label>Próxima visita (opcional)</label><input id="f_next" type="date" value="${c.next||''}"></div>
 <button class="btn big" onclick="saveVisit('${id}')">✔ Guardar visita</button>`}
};

/* ===== Después de dibujar (mapas y listas) ===== */
const P={
home:()=>{const m=mkMap('mini',CENTER,11);const g=[];S.c.filter(c=>c.lat).forEach(c=>{pin([c.lat,c.lng]).addTo(m).on('click',()=>go('profile',c.id));g.push([c.lat,c.lng])});if(g.length)m.fitBounds(g,{padding:[25,25]})},
clients:()=>filt(),visits:()=>vfilt(),
map:()=>{const m=mkMap('big',CENTER,12);tmp.m=m;tmp.mk={};const g=[];S.c.filter(c=>c.lat).forEach(c=>{const k=pin([c.lat,c.lng]).addTo(m).bindPopup(`<b>${esc(c.name)}</b>${demoTag(c)}<br>📍 ${esc(c.address)}<br>📞 ${esc(c.phone)}<br>📅 Registro: ${fdate(c.created)}<br><button class="btn" onclick="go('profile','${c.id}')">Ver perfil</button>`);tmp.mk[c.id]=k;g.push([c.lat,c.lng])});if(g.length)m.fitBounds(g,{padding:[30,30]});
  navigator.geolocation&&navigator.geolocation.getCurrentPosition(p=>pin([p.coords.latitude,p.coords.longitude],'me').addTo(m).bindPopup('Estás aquí'),()=>{})},
profile:id=>{const c=cli(id);if(c&&c.lat){const m=mkMap('pmap',[c.lat,c.lng],16);pin([c.lat,c.lng]).addTo(m)}},
form:()=>picker(),visitform:()=>picker()
};
function picker(){const has=tmp.lat;const m=mkMap('pk',has?[tmp.lat,tmp.lng]:CENTER,has?16:13);tmp.m=m;if(has)tmp.mk1=pin([tmp.lat,tmp.lng]).addTo(m);
  m.on('click',async e=>{const lat=+e.latlng.lat.toFixed(6),lng=+e.latlng.lng.toFixed(6);setLoc(lat,lng,'');const a=await rev(lat,lng);if(a)setLoc(lat,lng,a)})}
function setLoc(lat,lng,addr){tmp.lat=lat;tmp.lng=lng;if(addr){tmp.addr=addr;$('#f_addr').value=addr}
  if(tmp.mk1)tmp.mk1.setLatLng([lat,lng]);else tmp.mk1=pin([lat,lng]).addTo(tmp.m);tmp.m.setView([lat,lng],16)}

/* ===== Acciones ===== */
function filt(){const q=$('#q').value.toLowerCase().trim(),l=S.c.filter(c=>!q||c.name.toLowerCase().includes(q)||c.phone.replace(/\s/g,'').includes(q.replace(/\s/g,'')));
  $('#lst').innerHTML=l.sort((a,b)=>a.name.localeCompare(b.name)).map(row).join('')||'<p class="sub">No se encontraron clientes.</p>'}
function vfilt(){const q=$('#q').value.toLowerCase().trim(),l=S.v.filter(v=>{const c=cli(v.cid);return c&&(!q||c.name.toLowerCase().includes(q))}).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
  $('#lst').innerHTML=l.map(v=>{const c=cli(v.cid);return `<div class="item" onclick="go('profile','${c.id}')">${avatar(c)}<div style="flex:1"><b>${esc(c.name)}</b><p>📅 ${fdate(v.date)} · ${esc(v.time)} · ${esc(v.addr)||'Sin dirección'}</p><p>${esc(v.notes)}</p></div></div>`}).join('')||'<p class="sub">Sin visitas registradas.</p>'}
function mapSearch(){const q=$('#q').value.toLowerCase().trim();const l=q?S.c.filter(c=>c.lat&&(c.name.toLowerCase().includes(q)||c.phone.includes(q))).slice(0,5):[];
  $('#sug').innerHTML=l.map(c=>`<div class="item" style="padding:8px" onclick="focusC('${c.id}')">${avatar(c)}<div><b>${esc(c.name)}</b><p>${esc(c.address)}</p></div></div>`).join('')}
function focusC(id){const c=cli(id);tmp.m.setView([c.lat,c.lng],17);tmp.mk[id].openPopup();$('#sug').innerHTML=''}
function tg(){$('#bz').style.display=$('#f_type').value==='negocio'?'block':'none'}
function photo(inp){const f=inp.files[0];if(!f)return;const r=new FileReader();r.onload=e=>{const im=new Image();im.onload=()=>{const k=Math.min(1,420/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=im.width*k;cv.height=im.height*k;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);tmp.photo=cv.toDataURL('image/jpeg',.7);$('#ph').textContent='✔ Foto cargada'};im.src=e.target.result};r.readAsDataURL(f)}
function saveClient(id){const g=k=>$('#f_'+k).value.trim(),name=g('name'),phone=g('phone');
  if(!name||!phone){$('#fe').textContent='Escribe el nombre y el teléfono para guardar.';return}
  const d={name,phone,type:g('type'),biz:g('type')==='negocio'?g('biz'):'',occ:g('occ'),notes:g('notes'),address:g('addr'),photo:tmp.photo||'',lat:tmp.lat,lng:tmp.lng};
  if(id){Object.assign(cli(id),d);cli(id).demo=cli(id).demo}else{id=uid('c');S.c.push({id,created:today(),next:'',...d});
    if(d.lat)S.v.push({id:uid('v'),cid:id,date:today(),time:new Date().toTimeString().slice(0,5),lat:d.lat,lng:d.lng,addr:d.address,notes:'Registro inicial del cliente.'})}
  save();go('profile',id)}
function saveVisit(id){const c=cli(id);S.v.push({id:uid('v'),cid:id,date:today(),time:new Date().toTimeString().slice(0,5),lat:tmp.lat,lng:tmp.lng,addr:$('#f_addr').value.trim(),notes:$('#f_notes').value.trim()});c.next=$('#f_next').value;save();go('profile',id)}
function exp(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}));a.download='respaldo-motorespuestoslei.json';a.click()}
go('home');
