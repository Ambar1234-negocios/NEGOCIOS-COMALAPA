'use strict';
(()=>{
const el=id=>document.getElementById(id),token=location.hash.slice(1),params=new URLSearchParams(location.search),desde=params.get('desde'),hasta=params.get('hasta'),esRango=Boolean(desde&&hasta),base='https://gyvoyzxsgckpfkagzjtf.supabase.co',key='sb_publishable_i9NtjLajxExcefezErM2wQ_JDHUPvlD';
let busy=false;
const node=(tag,value,cls)=>{const x=document.createElement(tag);if(value!=null)x.textContent=value;if(cls)x.className=cls;return x;};
const fecha=d=>new Date(d+'T12:00:00-06:00').toLocaleDateString('es-MX',{timeZone:'America/Mexico_City',weekday:'long',day:'numeric',month:'long'});
async function rpc(body){const endpoint=esRango?'servicios_manual_personal_rango':'servicios_manual_personal';const datos=esRango?{enlace:token,desde,hasta,...body}:{enlace:token,...body};const response=await fetch(base+'/rest/v1/rpc/'+endpoint,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(datos),cache:'no-store'});if(!response.ok)throw Error('No fue posible consultar. Intenta nuevamente.');const d=await response.json();if(d.error)throw Error(d.error);return d;}
async function run(body={}){if(busy)return;busy=true;el('actualizar').disabled=true;try{if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token))throw Error('Enlace inválido. Solicita tu enlace personal a recepción.');render(await rpc(body));el('estado').textContent=body.servicio?'Respuesta guardada.':'';}catch(e){el('estado').textContent=e.message;}finally{busy=false;el('actualizar').disabled=false;}}
function render(d){
 el('saludo').textContent='Hola, '+d.nombre+' 👋';
 const list=el('lista');list.replaceChildren();
 const dia=d.rango?d.servicios:d.servicios.filter(s=>s.fecha===d.fecha&&s.fecha>='2026-12-08'),anteriores=d.rango?[]:d.servicios.filter(s=>s.fecha<d.fecha&&s.fecha>='2026-12-08'&&s.estado==='pendiente');
 el('resumen').textContent=d.rango?'Periodo seleccionado: '+fecha(d.desde)+' al '+fecha(d.hasta):'Jornada cerrada: '+fecha(d.fecha)+(d.fecha!==d.fecha_actual?' · La jornada de hoy puede estar aún abierta.':'');
 function grupo(titulo,rows,anterior){
  const section=node('section',null,'bloque'+(anterior?' pendientes':''));
  const cabecera=node('header',null,'bloque-cabecera');
  cabecera.append(node('h2',titulo));
  if(anterior)cabecera.append(node('p','Estos servicios son de fechas anteriores y todavía no los has confirmado. Revísalos uno por uno.'));
  cabecera.append(node('span',anterior?rows.length+' por confirmar':rows.filter(s=>s.estado==='confirmado').length+' de '+rows.length+' confirmados','contador'));
  section.append(cabecera);const contenido=node('div',null,'contenido');section.append(contenido);list.append(section);
  if(!rows.length){contenido.append(node('p','No hay servicios en esta jornada.','vacio'));return;}
  for(const s of rows){
   const row=node('article',null,'servicio');row.append(node('p',fecha(s.fecha)+' · #'+s.folio,'nota'),node('strong',s.referencia));
   if(s.estado==='pendiente'){
    const controls=node('div',null,'acciones');
    for(const [decision,label] of [['confirmado','✓ Aceptar'],['rechazado','No lo realicé']]){
     const b=node('button',label,decision==='rechazado'?'secundario':'');b.type='button';
     b.onclick=()=>{if(decision==='rechazado'&&!confirm('¿Marcar este servicio como no realizado?'))return;run({servicio:s.id,decision});};controls.append(b);
    }row.append(controls);
   }else row.append(node('p',s.estado==='confirmado'?'✓ Confirmado':s.estado==='rechazado'?'En aclaración':s.estado==='faltante'?'En revisión':'Cancelado',s.estado==='confirmado'?'ok':'revision'));contenido.append(row);
  }
 }
 grupo(d.rango?'Servicios del periodo':'Servicios de la jornada',dia,false);
 if(anteriores.length)grupo('⚠ Pendientes de días anteriores',anteriores,true);
 if(dia.length&&dia.every(s=>s.estado==='confirmado')&&!anteriores.length)list.append(node('p','Has confirmado todos tus servicios. ¡Gracias por tu trabajo!','completo'));
}
window.addEventListener('hashchange',()=>location.reload());el('actualizar').onclick=()=>run();document.addEventListener('visibilitychange',()=>{if(!document.hidden)run();});run();
})();
