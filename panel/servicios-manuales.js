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
 get('servicios-cerrar').disabled=true;
 get('servicios-rider-form').hidden=true;
 status('Historial actualizado. Cierre y administración pendientes de activación.');
}
get('servicios-manual-form').addEventListener('submit',e=>{e.preventDefault();run(async()=>{
 const rider=get('servicios-rider').value,detalle=get('servicios-referencia').value.trim();if(!rider||!detalle)return;
 const key=JSON.stringify([rider,detalle]);if(!clave||clave.key!==key)clave={key,id:crypto.randomUUID()};
 const f=await rpc('servicios_manual_registrar',{clave:clave.id,rider,detalle});
 clave=null;get('servicios-referencia').value='';await cargar();status('Servicio registrado · folio '+f);
});});
get('servicios-recargar').onclick=()=>run(cargar);
get('servicios-fecha').onchange=()=>run(cargar);
document.querySelector('[data-seccion-recepcion="vista-servicios"]').addEventListener('click',()=>run(cargar));
})();