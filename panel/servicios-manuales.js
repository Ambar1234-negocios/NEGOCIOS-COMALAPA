'use strict';
(()=>{
const get=id=>document.getElementById(id),rpc=(name,datos)=>api('/rest/v1/rpc/'+name,{method:'POST',datos});
let data=null,busy=false,clave=null,seguirHoy=true,ultimoDia=null;
const hoy=()=>diaOperacion(Date.now());
const fechaBonita=d=>new Date(d+'T12:00:00-06:00').toLocaleDateString('es-MX',{timeZone:'America/Mexico_City',weekday:'long',day:'numeric',month:'long',year:'numeric'});
const hora=t=>new Date(t).toLocaleString('es-MX',{timeZone:'America/Mexico_City',dateStyle:'short',timeStyle:'short'});
const status=t=>get('servicios-estado').textContent=t;
const run=async f=>{if(busy)return;busy=true;try{await f()}catch(e){status(e.message)}finally{busy=false;}};
function visibles(rows){const conteo=new Map();return (rows||[]).filter(s=>s.estado!=='cancelado').map(s=>{const numero=(conteo.get(s.fecha)||0)+1;conteo.set(s.fecha,numero);return {...s,numero};});}
function botonEditar(s,result,item){
 const editar=nodo('button','Editar');
 editar.type='button';
 editar.style.marginRight='8px';
 editar.onclick=()=>{
  if(busy)return;
  const cuadro=document.createElement('form');
  const titulo=nodo('h4','Editar servicio #'+s.numero+' · '+fechaBonita(result.diaConsultado));
  const selector=document.createElement('select'),ref=document.createElement('input');
  for(const r of result.repartidores)if(r.activo||r.id===s.repartidor)selector.add(new Option(r.nombre,r.id));
  selector.value=s.repartidor;selector.required=true;
  ref.value=s.referencia;ref.required=true;ref.maxLength=100;
  const persona=nodo('label','Repartidor'),texto=nodo('label','Referencia breve');
  persona.append(selector);texto.append(ref);
  const aviso=nodo('p',''),guardar=nodo('button','Guardar cambios'),volver=nodo('button','Descartar','secundario');
  guardar.type='submit';volver.type='button';volver.style.marginLeft='8px';
  aviso.setAttribute('role','status');
  selector.onchange=()=>{aviso.textContent=selector.value!==s.repartidor?'El nuevo repartidor deberá confirmar este servicio.':''};
  const restaurar=()=>{cuadro.remove();for(const b of item.querySelectorAll('button'))b.hidden=false;editar.focus()};
  volver.onclick=restaurar;
  cuadro.onsubmit=e=>{
   e.preventDefault();
   const detalle=ref.value.trim(),rider=selector.value;
   if(!detalle){aviso.textContent='Escribe una referencia.';return}
   if(rider===s.repartidor&&detalle===s.referencia){restaurar();return}
   run(async()=>{
    guardar.disabled=volver.disabled=true;
    try{
     const ok=await rpc('servicios_manual_editar',{servicio:s.id,rider,detalle,anterior:s.repartidor,referencia_previa:s.referencia,estado_previo:s.estado,dia:s.fecha});
     if(!ok){aviso.textContent='El registro cambió o ya no admite edición. Actualiza el historial.';return}
     get('servicios-reporte-resultado').replaceChildren();get('servicios-reporte-estado').textContent='';
     await cargar();status('Servicio actualizado para '+selector.selectedOptions[0].text+'.');
    }catch(error){aviso.textContent=error.message;throw error}
    finally{guardar.disabled=volver.disabled=false}
   });
  };
  for(const b of item.querySelectorAll('button'))b.hidden=true;
  cuadro.append(titulo,persona,texto,aviso,guardar,volver);item.append(cuadro);ref.focus();ref.select();
 };
 item.append(editar);
}
function mostrarHistorial(result){
 const list=get('servicios-lista');const id=get('servicios-rider').value;
 const rider=result.repartidores.find(r=>String(r.id)===id);
 const rows=id?result.servicios.filter(s=>String(s.repartidor)===id):result.servicios;
 list.replaceChildren(nodo('h3',(rider?.nombre||'Todos los repartidores')+' · '+rows.length+(rows.length===1?' servicio':' servicios')+' · '+fechaBonita(result.diaConsultado)));
 if(id){
  const todos=nodo('button','Ver todos','secundario');
  todos.type='button';
  todos.onclick=()=>{get('servicios-rider').value='';mostrarHistorial(result)};
  list.append(todos);
  if(!rows.length)list.append(nodo('p','Sin servicios registrados para este repartidor en esta fecha.'));
 }
 for(const s of rows){const r=result.repartidores.find(r=>r.id===s.repartidor),item=nodo('div',undefined,result.maestro?'tarjeta':'');item.append(nodo('p','#'+s.numero+' · '+(r?.nombre||'Repartidor')+' · '+s.referencia+' · '+s.estado+' · '+hora(s.creado_en)));if(result.maestro&&!s.pagado&&['pendiente','confirmado','faltante','rechazado'].includes(s.estado)){botonEditar(s,result,item);const cancelar=nodo('button','Cancelar registro','secundario');cancelar.type='button';cancelar.onclick=()=>{if(!confirm('¿Cancelar el servicio #'+s.numero+'? El registro se conservará como cancelado.'))return;run(async()=>{if(!await rpc('servicios_manual_admin',{accion:'cancelar',servicio:s.id}))throw Error('El servicio ya no está disponible para cancelar');get('servicios-reporte-resultado').replaceChildren();get('servicios-reporte-estado').textContent='';await cargar();status('Servicio cancelado.');});};item.append(cancelar);}list.append(item);}
}
get('servicios-rider').addEventListener('change',()=>{
 if(data&&data.diaConsultado===get('servicios-fecha').value)mostrarHistorial(data);
});
async function cargar(){
 const fecha=get('servicios-fecha');if(seguirHoy||!fecha.value)fecha.value=hoy();
 const dia=fecha.value;
 if(data?.diaConsultado!==dia)get('servicios-lista').replaceChildren();
 let result=await rpc('servicios_manual_listar',{dia});
 if(dia!==fecha.value)return cargar();
 if(seguirHoy&&result.fecha_actual&&fecha.value!==result.fecha_actual){fecha.value=result.fecha_actual;const actual=fecha.value;result=await rpc('servicios_manual_listar',{dia:actual});if(actual!==fecha.value)return cargar();}
 result.diaConsultado=fecha.value;
 result.servicios=visibles(result.servicios);result.semana=visibles(result.semana);data=result;ultimoDia=hoy();const cierreFecha=get('servicios-cierre-fecha');if(!cierreFecha.value)cierreFecha.value=fecha.value;get('servicios-dia-actual').textContent='Jornada actual: '+fechaBonita(result.fecha_actual||hoy());get('servicios-corte-fecha').textContent=result.corte_en?'Corte realizado: '+hora(result.corte_en):'Jornada consultada sin cerrar';
 const select=get('servicios-rider'),prev=select.value;select.replaceChildren(new Option('Selecciona repartidor',''));
 for(const r of result.repartidores.filter(r=>r.activo))select.add(new Option(r.nombre,r.id));
 if([...select.options].some(o=>o.value===prev))select.value=prev;
 const reporteSelect=get('servicios-reporte-rider'),reportePrev=reporteSelect.value;
 reporteSelect.replaceChildren(new Option('Todos los repartidores',''));
 for(const r of result.repartidores)reporteSelect.add(new Option(r.nombre,r.id));
 if([...reporteSelect.options].some(o=>o.value===reportePrev))reporteSelect.value=reportePrev;
 const reporteDesde=get('servicios-reporte-desde'),reporteHasta=get('servicios-reporte-hasta');
 if(!reporteDesde.value)reporteDesde.value=fecha.value;
 if(!reporteHasta.value)reporteHasta.value=fecha.value;
 get('servicios-maestro').hidden=!result.maestro;
 get('servicios-manual-form').hidden=fecha.value<'2026-12-08'||fecha.value>(result.fecha_actual||hoy());
 get('servicios-fecha-registro').textContent='Registrar para: '+fechaBonita(fecha.value)+(result.cerrado?' · jornada cerrada: se agregará como pendiente':'');
 get('servicios-cerrar').disabled=!result.servicios.length;
 if(result.cerrado)mostrarEnlaces(result);else get('servicios-cierre').replaceChildren();
 mostrarHistorial(result);
 get('servicios-cierre-resumen').textContent=fechaBonita(fecha.value)+' · '+result.servicios.length+' servicios registrados';
 get('servicios-cerrar').disabled=!result.servicios.length;
 get('servicios-rider-form').hidden=!result.maestro;
 const admin=get('servicios-admin-lista');admin.replaceChildren();
 const action=(parent,label,args)=>{const b=nodo('button',label,'secundario');b.type='button';b.onclick=()=>run(async()=>{if(!await rpc('servicios_manual_admin',args))throw Error('No se aplicó el cambio');await cargar();});parent.append(b);};
 for(const r of result.repartidores){const row=nodo('div',undefined,'tarjeta');row.append(nodo('strong',r.nombre+' · '+(r.activo?'Activo':'Inactivo')));if(result.maestro){action(row,r.activo?'Desactivar':'Activar',{accion:'activo',rider:r.id,valor:!r.activo});row.append(nodo('p',r.telefono?'WhatsApp: +'+r.telefono:'Sin WhatsApp'));const b=nodo('button','Editar WhatsApp','secundario');b.type='button';b.onclick=()=>{const telefono=prompt('WhatsApp de '+r.nombre,r.telefono||'');if(telefono===null)return;run(async()=>{if(!await rpc('servicios_manual_contacto',{accion:'telefono',rider:r.id,telefono}))throw Error('No se aplicó el cambio');await cargar();});};row.append(b);if(r.activo){const renovar=nodo('button','Renovar enlace privado','secundario');renovar.type='button';renovar.onclick=()=>{if(confirm('¿Invalidar el enlace anterior de '+r.nombre+'?'))run(async()=>{await rpc('servicios_manual_contacto',{accion:'rotar',rider:r.id});await cargar();});};row.append(renovar);}}admin.append(row);}
 if(result.maestro)admin.append(nodo('h3','Comisiones de la semana de la fecha consultada'));if(result.maestro)for(const r of result.repartidores){const rows=(result.semana||[]).filter(s=>s.repartidor===r.id);const due=rows.filter(s=>s.estado==='confirmado'&&!s.pagado);if(!rows.length)continue;const group=nodo('div',undefined,'tarjeta');group.append(nodo('h4',r.nombre+' · Semana: '+rows.length+' servicios · Pendiente '+(due.reduce((a,s)=>a+s.comision_centavos,0)/100).toLocaleString('es-MX',{style:'currency',currency:'MXN'})));for(const s of rows){const item=nodo('div');item.append(nodo('p',s.fecha+' · #'+s.numero+' '+s.referencia+' · '+s.estado+(s.pagado?' · Pagado':'')));if(['faltante','rechazado'].includes(s.estado)){action(item,'Aprobar',{accion:'resolver',servicio:s.id,valor:true});action(item,'Cancelar',{accion:'resolver',servicio:s.id,valor:false});}if(s.estado==='confirmado'&&!s.pagado)action(item,'Marcar pagado',{accion:'pagar',servicio:s.id});group.append(item);}admin.append(group);}
 status('Historial actualizado.');
}
get('servicios-manual-form').addEventListener('submit',e=>{e.preventDefault();run(async()=>{
 const rider=get('servicios-rider').value,detalle=get('servicios-referencia').value.trim();if(!rider||!detalle)return;
 const dia=get('servicios-fecha').value;if(!data||!dia)return;if((data.cerrado||dia!==data.fecha_actual)&&!confirm('¿Registrar este servicio atrasado para '+fechaBonita(dia)+'?'))return;
 const key=JSON.stringify([rider,detalle,dia]);if(!clave||clave.key!==key)clave={key,id:crypto.randomUUID()};
 await rpc('servicios_manual_registrar_fecha',{clave:clave.id,rider,detalle,dia});
 clave=null;get('servicios-referencia').value='';await cargar();status('Servicio registrado.');
});});
function pintarResumenRango(result){
 const cont=get('servicios-reporte-resultado');cont.replaceChildren();
 const titulo=result.filtro_repartidor?'Resultado individual':'Resultado de todo el equipo';
 const resumen=nodo('div',undefined,'tarjeta');
 resumen.append(
  nodo('h4',titulo+' · '+fechaBonita(result.desde)+' al '+fechaBonita(result.hasta)),
  nodo('strong',result.total_registrados+' servicios registrados'),
  nodo('p',result.total_confirmados+' confirmados como realizados · '+result.total_pendientes+' pendientes · '+result.total_no_realizados+' no realizados')
 );
 cont.append(resumen);
 for(const r of result.repartidores){
  const row=nodo('div',undefined,'tarjeta');
  row.append(
   nodo('h4',r.nombre),
   nodo('strong',r.registrados+' servicios registrados'),
   nodo('p',r.confirmados+' confirmados como realizados · '+r.pendientes+' pendientes · '+r.no_realizados+' no realizados')
  );
  const privado=data?.repartidores?.find(x=>x.id===r.id);
  if(r.registrados>0&&privado?.enlace){
   const url=new URL('confirmar-servicios.html',location.href);url.searchParams.set('desde',result.desde);url.searchParams.set('hasta',result.hasta);url.hash=privado.enlace;
   if(/^[0-9]{12}$/.test(privado.telefono||'')){
    const link=nodo('a','Enviar periodo por WhatsApp','enlace-boton servicios-whatsapp');
    link.href='https://wa.me/'+privado.telefono+'?text='+encodeURIComponent('Hola, '+r.nombre+' 👋 Revisa y confirma tus servicios del '+result.desde+' al '+result.hasta+': '+url.href);link.target='_blank';link.rel='noopener noreferrer';row.append(link);
   }else{
    const link=nodo('a','Abrir enlace privado','enlace-boton');link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';row.append(link,nodo('p','Falta registrar su WhatsApp para enviarlo directamente.'));
   }
  }
  cont.append(row);
 }
 if(!result.repartidores.length)cont.append(nodo('p','No hay repartidores para mostrar en este rango.'));
}
get('servicios-reporte-form').addEventListener('submit',e=>{e.preventDefault();run(async()=>{
 const desde=get('servicios-reporte-desde').value,hasta=get('servicios-reporte-hasta').value;
 if(!desde||!hasta){get('servicios-reporte-estado').textContent='Selecciona ambas fechas.';return;}
 if(desde>hasta){get('servicios-reporte-estado').textContent='La fecha inicial no puede ser posterior a la fecha final.';return;}
 get('servicios-reporte-estado').textContent='Consultando servicios…';
 const result=await rpc('servicios_manual_resumen',{desde,hasta,rider:get('servicios-reporte-rider').value||null});
 pintarResumenRango(result);
 get('servicios-reporte-estado').textContent='Resumen actualizado.';
});});
function mostrarEnlaces(result){
 const cont=get('servicios-cierre');cont.replaceChildren(nodo('h3','Enviar confirmación individual por WhatsApp'));
 for(const r of result.repartidores.filter(r=>r.activo&&r.enlace)){
  const rows=result.servicios.filter(s=>s.repartidor===r.id),confirmados=rows.filter(s=>s.estado==='confirmado').length;
  const row=nodo('div',undefined,'tarjeta');row.append(nodo('strong',r.nombre),nodo('p',confirmados+'/'+rows.length+' confirmados en esta jornada'));
  if(/^[0-9]{12}$/.test(r.telefono||'')){
   const url=new URL('confirmar-servicios.html',location.href);url.hash=r.enlace;
   const link=nodo('a','Enviar por WhatsApp','enlace-boton');
   link.href='https://wa.me/'+r.telefono+'?text='+encodeURIComponent('Hola, '+r.nombre+' 👋 Por favor revisa y confirma tus servicios del día y los pendientes anteriores: '+url.href);
   link.target='_blank';link.rel='noopener noreferrer';row.append(link);
  }else row.append(nodo('p','Falta registrar el número de WhatsApp.'));
  cont.append(row);
 }
}
get('servicios-cerrar').onclick=()=>run(async()=>{
 if(!data?.cerrado&&!confirm('¿Cerrar la jornada de esta fecha? Podrás agregar servicios olvidados después.'))return;
 await rpc('servicios_manual_cerrar',{dia:get('servicios-fecha').value});await cargar();
});
get('servicios-rider-form').addEventListener('submit',e=>{e.preventDefault();const nombre=get('servicios-nombre').value.trim(),telefono=prompt('WhatsApp de '+nombre);if(!nombre||telefono===null)return;run(async()=>{await rpc('servicios_manual_contacto',{accion:'agregar',nombre,telefono});get('servicios-rider-form').reset();await cargar();});});
get('servicios-recargar').onclick=()=>run(cargar);
get('servicios-cierre-consultar').onclick=()=>{const dia=get('servicios-cierre-fecha').value;if(!dia)return;seguirHoy=false;get('servicios-fecha').value=dia;get('servicios-cierre').replaceChildren();run(cargar);};
get('servicios-fecha').onchange=()=>{seguirHoy=false;get('servicios-cierre').replaceChildren();run(cargar);};
get('servicios-hoy').onclick=()=>{seguirHoy=true;get('servicios-cierre').replaceChildren();run(cargar);};
setInterval(()=>{if(!get('vista-servicios').hidden&&seguirHoy&&ultimoDia!==hoy()&&!busy&&cuenta){get('servicios-cierre').replaceChildren();run(cargar);}},15000);
document.querySelector('[data-seccion-recepcion="vista-servicios"]').addEventListener('click',()=>{activarPanel('operacion','vista-servicios');marcarRecepcion(document.querySelector('[data-seccion-recepcion="vista-servicios"]'));run(cargar);});
document.querySelector('[data-seccion-recepcion="vista-cierres-servicios"]').addEventListener('click',()=>{activarPanel('operacion','vista-cierres-servicios');marcarRecepcion(document.querySelector('[data-seccion-recepcion="vista-cierres-servicios"]'));run(cargar);});
const panel=get('panel');let sesionVista=null;function revisarSesion(){const token=cuenta?.access_token||null;if(!token||panel.hidden){seguirHoy=true;sesionVista=null;data=null;get('servicios-lista').replaceChildren();get('servicios-cierre').replaceChildren();get('servicios-admin-lista').replaceChildren();get('servicios-maestro').hidden=true;return;}if(sesionVista!==token){sesionVista=token;if(location.hash==='#servicios'||!get('vista-servicios').hidden){document.querySelector('[data-seccion-recepcion="vista-servicios"]').click();}}}new MutationObserver(revisarSesion).observe(panel,{attributes:true,attributeFilter:['hidden']});revisarSesion();
})();
