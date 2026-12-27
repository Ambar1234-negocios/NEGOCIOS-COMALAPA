'use strict';
(()=>{const rutas=[['administracion.html','🏠 Resumen'],['administracion.html#metricas-origenes','📊 Estadísticas de publicidad'],['registro-clientes.html','👤 Registro público de clientes'],['menu-completo.html','🏪 Negocios y menús'],['control-comercial.html#publicidad','📣 Publicidad semanal'],['control-comercial.html#mensualidades','💰 Mensualidades'],['gestion.html','🧰 Administrar página'],['qr-negocios.html','🔗 Enlaces y QR'],['cupones.html','🎟️ Cupones'],['recepcion.html','🛵 Recepción y entregas'],['administracion.html#promociones-negocios','📣 Promociones'],['administracion.html#accesos','🔐 Accesos'],['gestion.html#contactos','📞 Contactos de servicios']];const nav=document.createElement('nav');nav.className='navegacion-maestra';nav.setAttribute('aria-label','Administración general');const marca=document.createElement('strong');marca.textContent='EXHIBICIÓN';const rol=document.createElement('small');rol.textContent='Administración general';nav.append(marca,rol);for(const [ruta,texto]of rutas){const a=document.createElement('a');a.href=ruta;a.textContent=texto;nav.append(a);}document.body.classList.add('con-menu-maestro');document.body.prepend(nav);})();
(()=>{
 const nav=document.querySelector('.navegacion-maestra');
 const destino=document.getElementById('metricas-origenes');
 function actualizar(){
  for(const a of nav.querySelectorAll('a')){
   if(a.pathname===location.pathname && a.hash===location.hash)a.setAttribute('aria-current','page');
   else a.removeAttribute('aria-current');
  }
  if(destino && location.hash==='#metricas-origenes' && destino.getClientRects().length)
   destino.scrollIntoView({block:'start'});
 }
 window.addEventListener('hashchange',actualizar);
 if(destino){
  const panel=document.getElementById('panel');
  new MutationObserver(actualizar).observe(panel,{attributes:true,attributeFilter:['hidden']});
  const resumen=document.getElementById('resumen-maestro');
  new MutationObserver(actualizar).observe(resumen,{childList:true});
 }
 actualizar();
})();
