'use strict';
(()=>{
const get=id=>document.getElementById(id),rpc=(name,datos)=>api('/rest/v1/rpc/'+name,{method:'POST',datos});
let data=null,busy=false,clave=null;
const status=t=>get('servicios-estado').textContent=t;
const run=async f=>{if(busy)return;busy=true;try{await f()}catch(e){status(e.message)}finally{busy=false;}};
async function cargar(){
 const fecha=get('servicios-fecha');if(!fecha.value)fecha.value=diaOperacion(Date.now());
 const result=await rpc('servicios_manual_listar',{dia:fecha.value});data=result;
 const select=get('servicios-rider'),prev=select.value;select.replaceChildren(new Option('Selecciona repartidor',''));
 for(const r of result.repartidores.filter(r=>r.activo))select.add(new Option(r.nombre,r.id));
 if([...select.options].some(o=>o.value===prev))select.value=prev;
 get('servicios-maestro').hidden=!result.maestro;
 get('servicios-manual-form').hidden=result.cerrado||fecha.value!==diaOperacion(Date.now());
 const list=get('servicios-lista');list.replaceChildren(nodo('h3',result.servicios.length+' servicios'));
 for(const s of result.servicios){const r=result.repartidores.find(r=>r.id===s.repartidor);list.append(nodo('p','#'+s.folio+' · '+(r?.nombre||'Repartidor')+' · '+s.referencia+' · '+s.estado));}
 get('servicios-cerrar').disabled=!result.servicios.length;
 get('servicios-rider-form').hidden=!result.maestro;
 const admin=get('servicios-admin-lista');admin.replaceChildren();
 const action=(parent,label,args)=>{const b=nodo('button',label,'secundario');b.type='button';b.onclick=()=>run(async()=>{if(!await rpc('servicios_manual_admin',args))throw Error('No se aplicó el cambio');await cargar();});parent.append(b);};
 for(const r of result.repartidores){const row=nodo('div',undefined,'tarjeta');row.append(nodo('strong',r.nombre+' · '+(r.activo?'Activo':'Inactivo')));if(result.maestro){action(row,r.activo?'Desactivar':'Activar',{accion:'activo',rider:r.id,valor:!r.activo});const b=nodo('button','Restablecer PIN','secundario');b.type='button';b.onclick=()=>{const pin=prompt('Nuevo PIN de cuatro dígitos');if(pin===null)return;if(!/^[0-9]{4}$/.test(pin)){status('PIN inválido');return;}run(async()=>{await rpc('servicios_manual_admin',{accion:'pin',rider:r.id,pin});status('PIN actualizado');});};row.append(b);}admin.append(row);}
 if(result.maestro)for(const r of result.repartidores){const rows=result.servicios.filter(s=>s.repartidor===r.id);const due=rows.filter(s=>s.estado==='confirmado'&&!s.pagado);if(!rows.length)continue;const group=nodo('div',undefined,'tarjeta');group.append(nodo('h4',r.nombre+' · Pendiente ((a,s)=>a+s.comision_centavos,0)/100).toFixed(2)));for(const s of rows){const item=nodo('div');item.append(nodo('p','#'+s.folio+' '+s.referencia+' · '+s.estado+(s.pagado?' · Pagado':'')));if(['faltante','rechazado'].includes(s.estado)){action(item,'Aprobar',{accion:'resolver',servicio:s.id,valor:true});action(item,'Cancelar',{accion:'resolver',servicio:s.id,valor:false});}if(s.estado==='confirmado'&&!s.pagado)action(item,'Marcar pagado',{accion:'pagar',servicio:s.id});group.append(item);}admin.append(group);}
 status('Historial actualizado.');
}
get('servicios-manual-form').addEventListener('submit',e=>{e.preventDefault();run(async()=>{
 const rider=get('servicios-rider').value,detalle=get('servicios-referencia').value.trim();if(!rider||!detalle)return;
 const key=JSON.stringify([rider,detalle]);if(!clave||clave.key!==key)clave={key,id:crypto.randomUUID()};
 const f=await rpc('servicios_manual_registrar',{clave:clave.id,rider,detalle});
 clave=null;get('servicios-referencia').value='';await cargar();status('Servicio registrado · folio '+f);
});});
get('servicios-cerrar').onclick=()=>run(async()=>{
 if(!data?.cerrado&&!confirm('¿Cerrar la jornada de esta fecha? No se podrán registrar más servicios en ella.'))return;
 const token=await rpc('servicios_manual_cerrar',{dia:get('servicios-fecha').value});
 const url=new URL('confirmar-servicios.html',location.href);url.hash=token;
 const link=nodo('a','Compartir cierre por WhatsApp','enlace-boton');link.href='https://wa.me/?text='+encodeURIComponent('Revisa y confirma tus servicios de la jornada: '+url.href);link.target='_blank';link.rel='noopener noreferrer';
 const copy=nodo('input');copy.readOnly=true;copy.value=url.href;copy.setAttribute('aria-label','Enlace de jornada');
 get('servicios-cierre').replaceChildren(link,copy);await cargar();
});
get('servicios-rider-form').addEventListener('submit',e=>{e.preventDefault();const nombre=get('servicios-nombre').value.trim(),pin=prompt('PIN de cuatro dígitos para '+nombre);if(pin===null)return;if(!nombre||! /^[0-9]{4}$/.test(pin)){status('Nombre o PIN inválido');return;}run(async()=>{await rpc('servicios_manual_admin',{accion:'agregar',nombre,pin});get('servicios-rider-form').reset();await cargar();});});
get('servicios-recargar').onclick=()=>run(cargar);
get('servicios-fecha').onchange=()=>run(cargar);
document.querySelector('[data-seccion-recepcion="vista-servicios"]').addEventListener('click',()=>run(cargar));
const panel=get('panel');let sesionVista=null;function revisarSesion(){const token=cuenta?.access_token||null;if(!token||panel.hidden){sesionVista=null;data=null;get('servicios-lista').replaceChildren();get('servicios-cierre').replaceChildren();get('servicios-admin-lista').replaceChildren();get('servicios-maestro').hidden=true;return;}if(sesionVista!==token){sesionVista=token;if(location.hash==='#servicios'||!get('vista-servicios').hidden){document.querySelector('[data-seccion-recepcion="vista-servicios"]').click();}}}new MutationObserver(revisarSesion).observe(panel,{attributes:true,attributeFilter:['hidden']});revisarSesion();
})();
+(due.reduce((a,s)=>a+s.comision_centavos,0)/100).toFixed(2)));for(const s of rows){const item=nodo('div');item.append(nodo('p','#'+s.folio+' '+s.referencia+' · '+s.estado+(s.pagado?' · Pagado':'')));if(['faltante','rechazado'].includes(s.estado)){action(item,'Aprobar',{accion:'resolver',servicio:s.id,valor:true});action(item,'Cancelar',{accion:'resolver',servicio:s.id,valor:false});}if(s.estado==='confirmado'&&!s.pagado)action(item,'Marcar pagado',{accion:'pagar',servicio:s.id});group.append(item);}admin.append(group);}
 status('Historial actualizado.');
}
get('servicios-manual-form').addEventListener('submit',e=>{e.preventDefault();run(async()=>{
 const rider=get('servicios-rider').value,detalle=get('servicios-referencia').value.trim();if(!rider||!detalle)return;
 const key=JSON.stringify([rider,detalle]);if(!clave||clave.key!==key)clave={key,id:crypto.randomUUID()};
 const f=await rpc('servicios_manual_registrar',{clave:clave.id,rider,detalle});
 clave=null;get('servicios-referencia').value='';await cargar();status('Servicio registrado · folio '+f);
});});
get('servicios-cerrar').onclick=()=>run(async()=>{
 if(!data?.cerrado&&!confirm('¿Cerrar la jornada de esta fecha? No se podrán registrar más servicios en ella.'))return;
 const token=await rpc('servicios_manual_cerrar',{dia:get('servicios-fecha').value});
 const url=new URL('confirmar-servicios.html',location.href);url.hash=token;
 const link=nodo('a','Compartir cierre por WhatsApp','enlace-boton');link.href='https://wa.me/?text='+encodeURIComponent('Revisa y confirma tus servicios de la jornada: '+url.href);link.target='_blank';link.rel='noopener noreferrer';
 const copy=nodo('input');copy.readOnly=true;copy.value=url.href;copy.setAttribute('aria-label','Enlace de jornada');
 get('servicios-cierre').replaceChildren(link,copy);await cargar();
});
get('servicios-rider-form').addEventListener('submit',e=>{e.preventDefault();const nombre=get('servicios-nombre').value.trim(),pin=prompt('PIN de cuatro dígitos para '+nombre);if(pin===null)return;if(!nombre||! /^[0-9]{4}$/.test(pin)){status('Nombre o PIN inválido');return;}run(async()=>{await rpc('servicios_manual_admin',{accion:'agregar',nombre,pin});get('servicios-rider-form').reset();await cargar();});});
get('servicios-recargar').onclick=()=>run(cargar);
get('servicios-fecha').onchange=()=>run(cargar);
document.querySelector('[data-seccion-recepcion="vista-servicios"]').addEventListener('click',()=>run(cargar));
const panel=get('panel');let sesionVista=null;function revisarSesion(){const token=cuenta?.access_token||null;if(!token||panel.hidden){sesionVista=null;data=null;get('servicios-lista').replaceChildren();get('servicios-cierre').replaceChildren();get('servicios-admin-lista').replaceChildren();get('servicios-maestro').hidden=true;return;}if(sesionVista!==token){sesionVista=token;if(location.hash==='#servicios'||!get('vista-servicios').hidden){document.querySelector('[data-seccion-recepcion="vista-servicios"]').click();}}}new MutationObserver(revisarSesion).observe(panel,{attributes:true,attributeFilter:['hidden']});revisarSesion();
})();
