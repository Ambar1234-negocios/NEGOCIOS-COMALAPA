'use strict';
const botonesRecepcion=document.querySelectorAll('[data-filtro-recepcion],[data-seccion-recepcion]');
function marcarRecepcion(activo){el('abrir-historial')?.setAttribute('aria-pressed',String(activo===el('abrir-historial')));botonesRecepcion.forEach(b=>b.setAttribute('aria-pressed',String(b===activo)));}
botonesRecepcion.forEach(b=>b.addEventListener('click',()=>{if(b.dataset.filtroRecepcion){vistaHistorial=false;el('revisar-antiguos').hidden=true;el('filtro-pedidos').disabled=false;el('fecha-historial').hidden=true;el('etiqueta-fecha-historial').hidden=true;el('titulo-bandeja').textContent='📥 Bandeja de solicitudes';tarea(async()=>{el('filtro-pedidos').value=b.dataset.filtroRecepcion;activarPanel('operacion','vista-solicitudes');await seleccionarPrimeroVisible();marcarRecepcion(b);});}else{activarPanel('operacion',b.dataset.seccionRecepcion);marcarRecepcion(b);}}));
if(botonesRecepcion.length)marcarRecepcion(botonesRecepcion[0]);

// Un acceso de regreso solo para la cuenta maestra; recepción conserva su vista operativa.
let revisionRegresoAdmin=0;const mostrarSinRegreso=mostrar;mostrar=function(){mostrarSinRegreso();const actual=++revisionRegresoAdmin;let a=document.getElementById('volver-administracion');if(!a){a=nodo('a','🛡️ Volver a administración','enlace-boton');a.id='volver-administracion';a.href='administracion.html';a.style.cssText='margin:12px;padding:12px;background:#fff;color:#173b30;border-radius:10px;text-decoration:none';document.querySelector('.recepcion-lateral')?.prepend(a);}a.hidden=true;a.style.display='none';if(!cuenta)return;api('/rest/v1/rpc/piloto_es_admin',{method:'POST',datos:{}}).then(ok=>{if(actual===revisionRegresoAdmin){a.hidden=ok!==true;a.style.display=ok===true?'block':'none';}}).catch(()=>{});};mostrar();

aplicarPermisosRecepcion();

async function abrirClientesMaestro(){if(location.hash==='#clientes'&&esMaestroRecepcion){activarPanel('operacion','vista-clientes');await cargarClientes();history.replaceState(null,'',location.pathname);}}

if(location.hash==='#servicios'){const b=document.querySelector('[data-seccion-recepcion="vista-servicios"]');b?.click();}
