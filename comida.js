/* Menú y pedido: los precios se calculan en centavos; comida agrupada por negocio; servicios digitales separados. */
(() => {
  'use strict';
  const escapar = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fotoPublicada = v => typeof v === 'string' && /^https:\/\/(?:gyvoyzxsgckpfkagzjtf\.supabase\.co\/storage\/v1\/object\/public\/menu-publico\/|imagenes\.exhibicionfronteracomalapa\.com\/menu-publico\/)[a-f0-9-]+\/[a-f0-9-]+\.webp$/.test(v);
  const imagen = v => fotoPublicada(v) ? v : typeof v === 'string' && /^imagenes\/[^?#<>"\x00-\x1f]+\.(webp|png|jpe?g)$/i.test(v) && !v.includes('..') && !v.includes('\\') ? v : '';
  // Piloto R2: solo objetos de Morales Shopping comprobados byte a byte. Las referencias originales no cambian.
  const r2MoralesKeys = new Set(["menu-publico/37a677fe-2fd6-4950-9b5c-a4d3b815132c/413c1368-94ae-4046-b85d-960755ae2744.webp","menu-publico/37a677fe-2fd6-4950-9b5c-a4d3b815132c/42411bb2-69d4-477e-b2b0-325d5d79549f.webp","menu-publico/37a677fe-2fd6-4950-9b5c-a4d3b815132c/45db0e3e-7724-44b5-8574-d59ccf7094e3.webp","menu-publico/37a677fe-2fd6-4950-9b5c-a4d3b815132c/53b479e2-e8f7-4169-bbec-b4a403bda2cc.webp","menu-publico/37a677fe-2fd6-4950-9b5c-a4d3b815132c/d91e892b-aa3a-4939-bf5e-2a817b9923d9.webp","menu-publico/37a677fe-2fd6-4950-9b5c-a4d3b815132c/ffc30214-0d05-40a1-a9a9-e3fd1289e1e5.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/008fd7cb-1ff5-4f39-819e-c5de3d310623.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/24404d75-ab68-4572-b710-dfdbb1c8cc88.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/4a527879-9f2d-46e7-8df3-3d29565ef57e.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/5249bbaf-ce4f-4572-a983-c1b93b032bc4.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/52637560-f2b8-4497-8a85-e1c691fd9464.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/63d76738-3919-46c7-b0ae-31c6f3a3a771.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/7a5b3223-016e-4fa6-88a8-4dcb8b732f02.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/89bd1726-6adb-475d-af87-c4bd7b07e6a1.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/8bbcbd41-4664-4747-b3db-f93addb6db9c.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/96986584-2da1-4219-b270-54e9040cc6e5.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/a69972f1-1e31-42cb-bc76-4cbd7ce91c97.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/ac256208-1bc5-43a4-8e02-7e8227fbaa71.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/b2437d96-3536-462f-b5d6-7445c85b358b.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/b9c72d15-939b-4f66-ad86-6419c808bb9f.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/c0f846df-9b78-4f59-9881-45ad0c8eadc2.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/db860355-a19a-4677-96f6-ae0ea8d1225f.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/de1515e3-716c-4577-bd33-cc4ce0850fd9.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/e9a19113-f8b0-44c3-95a1-6b676f03980b.webp","menu-publico/4d49e908-6051-4610-8424-c055cfb19782/f0e9b96f-f57e-434b-8d9c-a2c4541b3614.webp"]);
  const r2MoralesOrigen = "https://gyvoyzxsgckpfkagzjtf.supabase.co/storage/v1/object/public/";
  const r2MoralesCDN = "https://imagenes.exhibicionfronteracomalapa.com/";
  function atributosFotoCatalogo(src, piloto) {
    const key=src.startsWith(r2MoralesOrigen)?src.slice(r2MoralesOrigen.length):'';
    if(!piloto || !r2MoralesKeys.has(key)) return 'src="'+escapar(src)+'"';
    return 'data-r2-respaldo="'+escapar(src)+'" src="'+escapar(r2MoralesCDN+key)+'"';
  }
  document.addEventListener('error',e=>{
    const img=e.target;
    if(img?.tagName!=='IMG'||!img.dataset.r2Respaldo)return;
    const original=img.dataset.r2Respaldo;
    delete img.dataset.r2Respaldo;
    img.src=original;
  },true);
  const dinero = centavos => new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(centavos / 100);
  function productos(n) { return (Array.isArray(n.productos) ? n.productos : []).filter(p => p && typeof p.id === 'string' && typeof p.nombre === 'string' && p.nombre.trim() && Number.isFinite(p.precio) && p.precio >= 0 && p.precio <= 100000 && (p.disponible !== false || p.soloInformativo === true)); }
  const digital = n => n?.tipoCatalogo === 'digital';
  const duracion = p => (Number.isInteger(p.duracionMeses)&&p.duracionMeses>0?p.duracionMeses:1);
  const dispositivos = p => (Number.isInteger(p.dispositivos)&&p.dispositivos>0?p.dispositivos:1);
  const condiciones = p => `Duración: ${duracion(p)} ${duracion(p)===1?'mes':'meses'} · Uso: ${dispositivos(p)} ${dispositivos(p)===1?'dispositivo':'dispositivos'}`;
  function informacionDigital(p) {
    return `<details class="digital-aviso"><summary>Información del servicio · Ver detalles</summary><div><p>Recibe tus datos de acceso por WhatsApp. Confirma la disponibilidad antes de realizar tu pedido.</p>${/netflix/i.test(p.nombre)?'<p>Netflix se entrega como un perfil dentro de una cuenta. Si aparece un aviso de verificación del hogar, escríbenos por WhatsApp para revisar tu caso. Las verificaciones dependen de Netflix; cuando corresponda un cambio de acceso, se conserva la vigencia restante contratada.</p>':''}<p>Puedes contactarnos por WhatsApp por cualquier duda o detalle.</p></div></details>`;
  }
  function logoProducto(n) {
    const logo=imagen(n?.logo);
    return logo ? `<img class="producto-logo-temporal" ${window.FotosR2Comida?.atributos(logo)??`src="${escapar(logo)}"`} alt="Logo de ${escapar(n.nombre)}" loading="lazy" style="object-fit:contain" onerror="this.hidden=true">` : '';
  }
  function foto(p,n) {
    const ruta=imagen(p.foto);
    return ruta ? `<img ${window.FotosR2Comida?.atributos(ruta)??`src="${escapar(ruta)}"`} alt="${escapar(p.nombre)}" loading="lazy" onerror="this.hidden=true">` : logoProducto(n)||`<div class="comida-sin-foto" aria-hidden="true">${digital(n)?'📺':'🍽️'}</div>`;
  }
  function etiquetas(p){
    const propias=grupos(p).flatMap(g=>g.opciones.filter(o=>o.tipoPrecio==='propio'));
    const ofertas=propias.length?propias.filter(o=>PromosProductos.vigente(o.promocion,o.precio)).map(o=>({nombre:o.nombre,precio:o.precio,promo:o.promocion})):PromosProductos.vigente(p.promocion,p.precio)?[{nombre:'',precio:p.precio,promo:p.promocion}]:[];
    return ofertas.map(o=>'<p class="pedido-promo"><span class="promo-etiqueta">'+escapar(PromosProductos.etiqueta(o.promo))+'</span> '+escapar(o.nombre)+(o.promo.tipo==='precio'?' · <del>'+dinero(centavos(o.precio))+'</del> '+dinero(centavos(o.promo.precio)):' · Dos iguales por '+dinero(centavos(o.precio)))+'</p>').join('');
  }
  function categoriaMenu(p){const seccion=String(p.seccion||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,'').trim();if(seccion)return seccion;const texto=(p.id+' '+p.nombre).toLowerCase();return /pizza/.test(texto)?'pizzas':/refresco|alcohol|bebida|agua|cerveza/.test(texto)?'bebidas':/postre|pastel|flan/.test(texto)?'postres':'especialidades';}
  function ordenarCategorias(lista){const categorias=[...new Set(lista.map(categoriaMenu))];return categorias.flatMap(c=>lista.filter(p=>categoriaMenu(p)===c));}
  function temaSeccion(nombre,n){
    const t=String(nombre).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    if(/exotic/.test(t))return 'exoticos';
    if(/compart|paquete|combo/.test(t))return 'compartir';
    if(/cafe|cafeter/.test(t))return 'cafe';
    if(/bebid|refresc|agua|frappe|licor|cervez|michelad/.test(t))return 'bebidas';
    if(/postre|dulce|pastel/.test(t))return 'postres';
    if(/pizza/.test(t))return 'pizzas';
    if(/marisc|aguach|cevich/.test(t)||(/platillo/.test(t)&&/marisc/i.test(String(n.descripcion||'')+' '+(n.servicios||[]).join(' '))))return 'mariscos';
    return 'platillos';
  }
  function iconoSeccion(tema){
    const trazos={mariscos:'<path d="M3 12c4-7 11-7 16 0-5 7-12 7-16 0Zm16 0 3-5v10Z"/><circle cx="8" cy="11" r=".8"/>',bebidas:'<path d="M6 5h12l-2 16H8L6 5Zm2 7h8M13 5l2-3h4"/>',compartir:'<circle cx="8" cy="10" r="5"/><circle cx="16" cy="14" r="5"/><path d="M6 10h4m4 4h4"/>',exoticos:'<path d="M5 19C-2 8 5 2 8 6c1-5 7-5 8 0 5-4 10 3 3 13H5Zm7-13v13M8 7l2 12m6-12-2 12M4 11l4 8m12-8-4 8"/>',cafe:'<path d="M4 8h13v7a6 6 0 0 1-12 0V8Zm13 1h2a3 3 0 0 1 0 6h-2M3 22h16M8 2v3m5-3v3"/>',postres:'<path d="M4 12h16v9H4Zm0 4c2 2 3-2 5 0s3-2 5 0 4-2 6 0M6 12V8h12v4M12 8V4m0-2v1"/>',pizzas:'<path d="M4 4c6-3 12 0 16 5L6 21 4 4Zm0 0 2 4c5-2 8 0 11 3"/><circle cx="8" cy="12" r="1"/><circle cx="12" cy="10" r="1"/>',platillos:'<circle cx="13" cy="13" r="7"/><path d="M2 3v6m3-6v6M2 6h3M3.5 9v12M20 3v6"/>'};
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+trazos[tema]+'</svg>';
  }
  // Activo por defecto en comida; cada negocio puede deshabilitarlo con pedidoEspecial=false.
  const pedidoEspecialActivo = n => !digital(n) && n?.categoria === 'comida' && n.pedidoEspecial !== false;
  function tarjetaPedidoEspecial(n) {
    if (!pedidoEspecialActivo(n)) return '';
    return '<article class="pedido-especial comida-producto"><div class="pedido-especial-frase"><span class="especial-etiqueta">HECHO A TU GUSTO</span><span class="especial-ilustracion" aria-hidden="true">🍽️ ✨</span><h5>Crea tu pedido especial</h5><span class="especial-bajada">Tu combinación. Tu antojo.</span></div><div class="especial-ejemplos"><span>Combina ingredientes</span><span>Quita lo que no te gusta</span><span>Pídelo diferente</span></div><p>¿Quieres combinar ingredientes, quitar algo o pedirlo diferente? Escríbenos cómo lo quieres y te confirmamos disponibilidad y precio.</p><small>El precio puede variar según los cambios o ingredientes que solicites.</small><button type="button" data-pedido-especial>Solicitar pedido especial <span aria-hidden="true">↗</span></button></article>';
  }
  function enlacePedidoEspecial(n, instrucciones) {
    const numero=String(window.ContactosExhibicion?.actual?.mandaditos?.numero||'').replace(/\D/g,'');
    const normal=window.ContactosExhibicion?.numero(numero)||(numero.length===10?'52'+numero:numero);
    if(!/^\d{11,15}$/.test(normal))return '';
    const mensaje='Hola, Mandaditos. Quiero solicitar un pedido especial de '+n.nombre+' en Exhibición Frontera Comalapa:\n\n'+instrucciones.trim()+'\n\n¿Me confirmas disponibilidad y precio?';
    return 'https://api.whatsapp.com/send?phone='+normal+'&text='+encodeURIComponent(mensaje);
  }
  function abrirPedidoEspecial(n, origen) {
    if(!pedidoEspecialActivo(n))return;
    const d=dialogo('Crea tu pedido especial','pedido-especial-dialogo',origen);
    const contenido=d.querySelector('.dialogo-contenido');
    contenido.innerHTML='<div class="especial-intro"><span class="especial-insignia" aria-hidden="true">🍽️ ✨</span><p class="especial-negocio">'+escapar(n.nombre)+'</p><p>Combina ingredientes, quita algo o inventa tu combinación favorita.</p></div><div class="especial-pasos"><span><b>1</b> Cuéntanos tu idea</span><span><b>2</b> Confirma con Mandaditos</span></div><form><label for="especial-instrucciones">¿Cómo se te antoja?<span class="especial-ayuda">Dinos qué agregar, quitar o combinar.</span></label><textarea id="especial-instrucciones" name="instrucciones" rows="4" maxlength="2000" required placeholder="Ej. Quiero pedirlo con algunos cambios: agregar…, quitar… y servir aparte… ¿Se puede?"></textarea><div class="especial-aviso"><span aria-hidden="true">✦</span><div><strong>Te confirmamos antes de preparar</strong><small>El precio puede variar según los cambios o ingredientes que solicites.</small></div></div><p role="status"></p><button class="especial-enviar" type="submit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 11.5a9 9 0 0 1-13.4 7.8L3 21l1.7-4.6A9 9 0 1 1 21 11.5Z"/><path d="M8 7c0 5 4 9 9 9l1-3-3-1-1 1c-2-1-3-2-4-4l1-1-1-2-2 1Z"/></svg>Enviar por WhatsApp<span aria-hidden="true">↗</span></button><p class="especial-pie">Tu solicitud llega a Mandaditos · Sin cobro ahora</p></form>';
    const form=contenido.querySelector('form'),campo=form.elements.instrucciones;
    form.addEventListener('submit',e=>{
      e.preventDefault();campo.setCustomValidity(campo.value.trim()?'':'Escribe cómo quieres tu pedido especial.');
      if(!form.reportValidity())return;
      const url=enlacePedidoEspecial(n,campo.value);
      if(!url){form.querySelector('[role="status"]').textContent='El WhatsApp de Mandaditos no está disponible en este momento. Actualiza la página y vuelve a intentarlo.';return;}
      window.open(url,'_blank','noopener,noreferrer');
    });
    campo.addEventListener('input',()=>campo.setCustomValidity(''));campo.focus();
  }

  const seccionesVisuales=['Vestidos','Blusas','Pantalones','Shorts','Conjuntos','Bolsas','Accesorios','Joyería'];
  function fotosCatalogo(p) {
    return (p.fichaAvanzada?.fotos?.length?p.fichaAvanzada.fotos:(p.foto?[p.foto]:[])).map(imagen).filter(Boolean).slice(0,4);
  }
  const perfumeMixto=n=>n.slug==='tu-perfumearabe';
  const joyeriaValentina=n=>n.slug==='valentina-joyas';
  const consultaEtiqueta=(n,p)=>joyeriaValentina(n)||perfumeMixto(n)&&['Perfumes árabes y de diseñador','Gorras New Era originales','Gorras de importación G5'].includes(p.seccion)?'Consultar precio':'Consultar precio y talla';
  function consultaCatalogo(n,p) {
    const numero=String(n.whatsapp||n.telefono||'').replace(/\D/g,''),telefono=numero.length===10?'52'+numero:numero;
    const mensaje='Hola, quiero información sobre '+p.nombre+' de '+n.nombre+'. '+(consultaEtiqueta(n,p)==='Consultar precio'?'¿Qué precio tiene disponible?':'¿Qué precio y talla tiene disponible?');
    return /^\d{11,15}$/.test(telefono)?'https://wa.me/'+telefono+'?text='+encodeURIComponent(mensaje):'';
  }
  function preciosGorras(n,s){
    if(!perfumeMixto(n))return '';
    const precios=s==='Gorras New Era originales'?[400,700,1000]:s==='Gorras de importación G5'?[500,900,1300]:null;
    if(!precios)return '';
    return '<div class="precios-gorras"><strong class="gorras-titulo">Precios especiales por cantidad</strong><div class="gorras-precios-grid">'+precios.map((p,i)=>'<div class="gorras-precio'+(i===2?' gorras-precio-destacado':'')+'"><small>'+(i+1)+' '+(i===0?'pieza':'piezas')+'</small><strong>$'+p.toLocaleString('es-MX')+'</strong><span>'+(i===0?'Individual':'Ahorras $'+(precios[0]*(i+1)-p))+'</span></div>').join('')+'</div><p>Combina tus modelos favoritos de esta misma sección.</p></div>';
  }
  function galeriaCatalogo(p,ampliada=false,inicio=0,n) {
    const fotos=fotosCatalogo(p),piloto=n?.slug==='shopping-morales'||p.r2Morales===true;
    if(!fotos.length)return '<div class="catalogo-sin-foto" aria-label="Fotos pendientes">'+(logoProducto(n)||'Fotos pendientes')+'</div>';
    return '<div class="catalogo-fotos"><div class="catalogo-pista'+(fotos.length===1?' catalogo-pista-unica':'')+'" tabindex="0" aria-label="Fotos de '+escapar(p.nombre)+'" data-inicio="'+inicio+'">'+fotos.map((src,i)=>ampliada?'<div class="catalogo-foto"><img '+atributosFotoCatalogo(src,piloto)+' alt="'+escapar(p.nombre)+' · foto '+(i+1)+'"></div>':'<button type="button" class="catalogo-foto" data-catalogo-abrir="'+i+'" aria-label="Ampliar '+escapar(p.nombre)+' · foto '+(i+1)+'"><img '+atributosFotoCatalogo(src,piloto)+' alt="'+escapar(p.nombre)+' · foto '+(i+1)+'" loading="lazy"></button>').join('')+'</div>'+(fotos.length>1?'<div class="catalogo-controles"><button type="button" data-catalogo-foto="-1" aria-label="Foto anterior">‹</button><output aria-live="polite">'+(inicio+1)+' / '+fotos.length+'</output><button type="button" data-catalogo-foto="1" aria-label="Foto siguiente">›</button></div>':'')+'</div>';
  }
  function catalogoVisual(n) {
    const ps=(Array.isArray(n.productos)?n.productos:[]).filter(p=>p&&p.id&&typeof p.nombre==='string'&&p.nombre.trim()&&p.disponible!==false&&!p.eliminado);
    const secciones=[...new Set([...(Array.isArray(n.seccionesCatalogo)?[]:seccionesVisuales),...(Array.isArray(n.seccionesCatalogo)?n.seccionesCatalogo:[]),...ps.map(p=>p.seccion||'Otros productos')])].filter(s=>!(n.seccionesOcultas||[]).includes(s));
    const tarjetas=lista=>lista.map(p=>{
      const enlace=consultaCatalogo(n,p),etiqueta=consultaEtiqueta(n,p),precio=(joyeriaValentina(n)||perfumeMixto(n))&&!p.seccion?.startsWith('Gorras')&&Number.isFinite(p.precio)&&p.precio>0?p.precio:null;
      return '<article class="catalogo-prenda" data-producto-id="'+escapar(p.id)+'">'+galeriaCatalogo(p,false,0,n)+'<h5><button type="button" data-catalogo-abrir="0">'+escapar(p.nombre)+'</button></h5><button type="button" class="catalogo-detalle" data-catalogo-abrir="0">'+((joyeriaValentina(n)||perfumeMixto(n))?'Ver producto':'Ver prenda')+'</button>'+(precio!==null?'<p><strong>'+dinero(Math.round(precio*100))+'</strong></p>':'')+'<template class="catalogo-datos">'+escapar(JSON.stringify({nombre:p.nombre,ingredientes:p.ingredientes,fichaAvanzada:{fotos:fotosCatalogo(p)},r2Morales:n.slug==='shopping-morales',enlace,etiqueta,precio}))+'</template>'+(enlace?'<a class="catalogo-consultar" href="'+escapar(enlace)+'" target="_blank" rel="noopener">'+escapar(etiqueta)+'</a>':'')+'</article>';
    }).join('');
    return '<section class="catalogo-visual'+((joyeriaValentina(n)||perfumeMixto(n))?' catalogo-perfume-arabe':'')+'" aria-label="Catálogo visual"><h4>Catálogo</h4>'+(joyeriaValentina(n)?'<div class="precios-gorras"><strong class="gorras-titulo">Mayoreo y menudeo</strong><p>Precios especiales para emprendedores.</p><a class="catalogo-consultar" style="margin-top:12px" href="https://wa.me/527292444337?text=Hola%2C%20me%20interesa%20conocer%20los%20precios%20de%20mayoreo." target="_blank" rel="noopener noreferrer">Consultar precios de mayoreo</a><a class="catalogo-consultar" href="https://wa.me/529633091194" target="_blank" rel="noopener noreferrer">WhatsApp alternativo</a></div>':'')+'<p><small>Disponibilidad sujeta a existencia</small></p>'+(!ps.length&&joyeriaValentina(n)?'<p>Próximamente podrás ver los modelos disponibles. Consulta precios por WhatsApp.</p>':!ps.length?'<p>Próximamente podrás ver las prendas y modelos disponibles. Consulta precio y talla por WhatsApp.</p>':'<p class="catalogo-ayuda">Desliza las prendas de cada sección. Toca una foto para ampliarla y consultar.</p>')+secciones.map(s=>{
      const lista=ps.filter(p=>(p.seccion||'Otros productos')===s);
      return '<section class="catalogo-seccion" aria-label="'+escapar(s)+'"><header><h5>'+escapar(s)+'</h5>'+(lista.length>1?'<div class="catalogo-controles"><button type="button" data-catalogo-prendas="-1" aria-label="Prendas anteriores de '+escapar(s)+'">‹</button><button type="button" data-catalogo-prendas="1" aria-label="Más prendas de '+escapar(s)+'">›</button></div>':'')+'</header>'+preciosGorras(n,s)+(lista.length?'<div class="catalogo-fila" tabindex="0" aria-label="Prendas de '+escapar(s)+'">'+tarjetas(lista)+'</div>':'<p class="catalogo-vacio">Próximamente · Sin productos disponibles por el momento.</p>')+'</section>';
    }).join('')+(n.slug === 'abazarlo-boutique' ? `
      <div class="perfil-acciones-oficial">
        <a class="accion accion-web accion-catalogo-externo" href="https://abazarlo-boutique.kyte.site" target="_blank" rel="noopener noreferrer">
          <div>
            <strong>Ver catálogo completo de Abazarlo Boutique</strong>
            <small>Consulta todos los productos disponibles en su catálogo.</small>
          </div>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    ` : '')+'</section>';
  }
  // Conserva íntegra la ficha; solo cambia la puerta de entrada al catálogo.
  function catalogoSayer(n){
    const servicio=n.catalogoServicios===true, titulo=servicio?'Servicios':'Catálogo de productos';
    const ps=(n.productos||[]).filter(p=>p&&p.id&&p.nombre&&!p.eliminado&&(p.disponible!==false||(!servicio&&p.soloInformativo))).sort((a,b)=>(a.ordenCatalogo??0)-(b.ordenCatalogo??0));
    const categorias=[...new Set([...(n.seccionesCatalogo||[]),...ps.map(p=>p.seccion?.trim()||'Otros productos')])].filter(c=>!(n.seccionesOcultas||[]).includes(c));
    return '<section class="catalogo-visual catalogo-sayer" aria-label="'+titulo+'"><h4>'+titulo+'</h4><p>'+(servicio?'Atención únicamente con cita previa. Selecciona un servicio para ver sus fotos o solicitar cita.':'Desliza para ver productos. Toca una tarjeta para consultar sus fotos e información.')+'</p>'+categorias.map(c=>'<section class="catalogo-seccion"><header><h5>'+escapar(c)+'</h5></header><div class="catalogo-fila" tabindex="0" aria-label="Productos de '+escapar(c)+'">'+ps.filter(p=>(p.seccion?.trim()||'Otros productos')===c).map(p=>{
      const numero=String(n.whatsapp||n.telefono||'').replace(/\D/g,''),tel=numero.length===10?'52'+numero:numero;
      const enlace=/^\d{11,15}$/.test(tel)?'https://wa.me/'+tel+'?text='+encodeURIComponent(servicio?'Hola, quiero solicitar una cita para '+p.nombre+' en '+n.nombre+'. ¿Me confirman disponibilidad y cotización?':'Hola, quiero información sobre '+p.nombre+' de '+n.nombre+'. ¿Me confirman precio y disponibilidad?'):'';
      return '<article class="catalogo-prenda" data-producto-id="'+escapar(p.id)+'">'+galeriaCatalogo(p,false,0,n)+'<h5><button type="button" data-catalogo-abrir="0">'+escapar(p.nombre)+'</button></h5>'+(Number.isFinite(p.precio)&&p.precio>0?'<p>'+dinero(Math.round(p.precio*100))+'</p>':'')+'<button type="button" class="catalogo-detalle" data-catalogo-abrir="0">'+(servicio?'Ver servicio':'Ver producto')+'</button>'+(servicio&&enlace?'<a class="catalogo-consultar" href="'+escapar(enlace)+'" target="_blank" rel="noopener noreferrer">Solicitar cita</a>':'')+'<template class="catalogo-datos">'+escapar(JSON.stringify({...p,sayer:true,servicio,enlace}))+'</template></article>';
    }).join('')+'</div>'+(!ps.some(p=>(p.seccion?.trim()||'Otros productos')===c)?'<p class="catalogo-vacio">Próximamente</p>':'')+'</section>').join('')+(!ps.length?'<p>'+ (servicio?'Consulta disponibilidad por WhatsApp.':'Aún no hay productos publicados.')+'</p>':'')+'</section>';
  }
  // Shared by every catalog: native swipe at 1x, image-only pinch and pan above 1x.
  function prepararZoomCatalogo(pista) {
    let escala=1,x=0,y=0,img=null,gesto=null;
    const limitar=(v,min,max)=>Math.max(min,Math.min(max,v));
    const pintar=()=>{
      if(!img)return;
      x=limitar(x,-img.clientWidth*(escala-1)/2,img.clientWidth*(escala-1)/2);
      y=limitar(y,-img.clientHeight*(escala-1)/2,img.clientHeight*(escala-1)/2);
      img.style.transform=`translate(${x}px,${y}px) scale(${escala})`;
      pista.dataset.zoom=String(escala);
      restablecer.hidden=escala===1;
    };
    const reset=()=>{if(img)img.style.transform='';escala=1;x=y=0;gesto=null;pista.dataset.zoom='1';restablecer.hidden=true;};
    const restablecer=document.createElement('button');restablecer.type='button';restablecer.textContent='Restablecer zoom';restablecer.hidden=true;restablecer.onclick=reset;
    const ayuda=document.createElement('p');ayuda.className='catalogo-ayuda';ayuda.textContent='Amplía con dos dedos y mueve la foto. A tamaño normal, desliza para ver las demás.';
    pista.after(ayuda,restablecer);pista.catalogoRestablecer=reset;
    const puntos=t=>{const a=t[0],b=t[1]||a;return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};};
    const iniciar=e=>{
      if(e.touches.length>2){gesto=null;return;}
      if(escala===1){
        img=pista.children[Math.round(pista.scrollLeft/pista.clientWidth)]?.querySelector('img');
      }
      if(!img)return;
      const p=puntos(e.touches),r=img.getBoundingClientRect();
      gesto={px:p.x,py:p.y,d:p.d,escala,tx:x,ty:y,cx:r.left+r.width/2-x,cy:r.top+r.height/2-y,n:e.touches.length};
      if(e.touches.length===2||escala>1)e.preventDefault();
    };
    pista.addEventListener('touchstart',iniciar,{passive:false});
    pista.addEventListener('touchmove',e=>{
      if(!gesto||!img||e.touches.length!==gesto.n)return;
      if(e.touches.length===1&&escala===1)return;
      e.preventDefault();const p=puntos(e.touches);
      escala=e.touches.length===2?limitar(gesto.escala*p.d/Math.max(gesto.d,1),1,5):escala;
      const ratio=escala/gesto.escala;
      x=gesto.tx+(p.x-gesto.px)-(gesto.px-gesto.cx-gesto.tx)*(ratio-1);
      y=gesto.ty+(p.y-gesto.py)-(gesto.py-gesto.cy-gesto.ty)*(ratio-1);
      pintar();
    },{passive:false});
    pista.addEventListener('touchend',e=>{if(escala<1.03){reset();return;}if(e.touches.length)iniciar(e);else gesto=null;},{passive:false});
    pista.addEventListener('touchcancel',reset);
    pista.addEventListener('scroll',()=>{if(escala>1)reset();},{passive:true});
    pista.addEventListener('dragstart',e=>e.preventDefault());
    // Dialogs are removed on close; disconnect the observer with the dialog.
    const observer=new ResizeObserver(reset);observer.observe(pista);
    pista.closest('dialog').addEventListener('close',()=>observer.disconnect(),{once:true});
  }
  function moverFotoCatalogo(pista,paso) {
    pista.catalogoRestablecer?.();
    const i=Math.round(pista.scrollLeft/pista.clientWidth),n=pista.children.length;
    pista.scrollTo({left:((i+paso+n)%n)*pista.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  let gestoCatalogo=null;
  document.addEventListener('pointerdown',e=>{const pista=e.target.closest('.catalogo-pista');if(pista)gestoCatalogo={pista,x:e.clientX,y:e.clientY,scroll:pista.scrollLeft,movido:false};});
  document.addEventListener('pointermove',e=>{if(gestoCatalogo&&(Math.abs(e.clientX-gestoCatalogo.x)>8||Math.abs(e.clientY-gestoCatalogo.y)>8))gestoCatalogo.movido=true;},{passive:true});
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(b?.hasAttribute('data-catalogo-foto')){moverFotoCatalogo(b.closest('.catalogo-fotos').querySelector('.catalogo-pista'),Number(b.dataset.catalogoFoto));return;}
    if(b?.hasAttribute('data-catalogo-prendas')){const fila=b.closest('.catalogo-seccion').querySelector('.catalogo-fila');fila.scrollBy({left:Number(b.dataset.catalogoPrendas)*(fila.firstElementChild.getBoundingClientRect().width+16),behavior:'smooth'});return;}
    const card=e.target.closest('.catalogo-prenda');if(!card||e.target.closest('a'))return;
    if(gestoCatalogo&&e.target.closest('.catalogo-pista')===gestoCatalogo.pista&&(gestoCatalogo.movido||Math.abs(gestoCatalogo.scroll-gestoCatalogo.pista.scrollLeft)>8)){gestoCatalogo=null;return;}
    gestoCatalogo=null;
    const p=JSON.parse(card.querySelector('.catalogo-datos').content.textContent),inicio=Number(b?.dataset.catalogoAbrir||0);
    const d=dialogo(p.nombre,'catalogo-ampliado',b||card.querySelector('button'));
    if(p.sayer){
      d.querySelector('.dialogo-contenido').innerHTML=galeriaCatalogo(p,true,inicio)+(Number.isFinite(p.precio)&&p.precio>0?'<p>'+dinero(Math.round(p.precio*100))+'</p>':'')+(p.ingredientes?'<p>'+escapar(p.ingredientes)+'</p>':'')+(p.fichaAvanzada?.secciones||[]).filter(s=>s.titulo&&s.contenido).map(s=>'<section class="sayer-informacion"><h4>'+escapar(s.titulo)+'</h4><p>'+escapar(s.contenido)+'</p></section>').join('')+(p.enlace?'<a class="accion accion-whatsapp" href="'+escapar(p.enlace)+'" target="_blank" rel="noopener noreferrer">'+(p.servicio?'Solicitar cita':'Consultar producto por WhatsApp')+'</a>':'');
      const pista=d.querySelector('.catalogo-pista');if(pista){pista.scrollLeft=inicio*pista.clientWidth;prepararZoomCatalogo(pista);}return;
    }
    d.querySelector('.dialogo-contenido').innerHTML=galeriaCatalogo(p,true,inicio)+(p.ingredientes?'<p>'+escapar(p.ingredientes)+'</p>':'')+(Number.isFinite(p.precio)&&p.precio>0?'<p><strong>'+dinero(Math.round(p.precio*100))+'</strong></p>':'')+'<p><small>Disponibilidad sujeta a existencia</small></p>'+(p.enlace?'<a class="accion accion-whatsapp" href="'+escapar(p.enlace)+'" target="_blank" rel="noopener noreferrer">'+escapar(p.etiqueta||'Consultar precio y talla')+'</a>':'<p>WhatsApp pendiente de configurar.</p>');
    const pista=d.querySelector('.catalogo-pista');if(pista){pista.scrollLeft=inicio*pista.clientWidth;prepararZoomCatalogo(pista);}
  });
  document.addEventListener('scroll',e=>{const pista=e.target;if(!pista.matches?.('.catalogo-pista'))return;const out=pista.closest('.catalogo-fotos').querySelector('output');if(out&&pista.clientWidth)out.textContent=(Math.round(pista.scrollLeft/pista.clientWidth)+1)+' / '+pista.children.length;},true);
  document.addEventListener('keydown',e=>{const pista=e.target.closest('.catalogo-pista');if(pista&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();moverFotoCatalogo(pista,e.key==='ArrowRight'?1:-1);}});


  function tarjetasProductos(n, lista) {
    const fotoTarjeta=(p,n)=>foto(p,n).replace(/(<img\b[^>]*?)\bsrc=/i,'$1data-foto-menu=');
    return lista.map(p=>`<article class="comida-producto" data-producto-id="${escapar(p.id)}">${p.fichaAvanzada?.activa && fotosCatalogo(p).length ? '' : imagen(p.foto) ? `<button type="button" class="comida-ampliar" data-ver-producto="${escapar(p.id)}" aria-label="Ampliar foto de ${escapar(p.nombre)}">${fotoTarjeta(p,n)}<span>Ver foto e información</span></button>` : fotoTarjeta(p,n)}<h5>${escapar(p.nombre)}</h5>${n.slug==='cocteleria-lucecita'?'':etiquetas(p)}${n.tipoCatalogo === 'carta' && n.slug !== 'pollos-y-costillas-las-brasas' && p.ingredientes ? `<p>${escapar(p.ingredientes)}</p>` : ''}${n.slug==="cocteleria-lucecita"?"":["coma-quecas","la-receta-de-mama"].includes(n.slug)&&p.precioPendiente===true&&p.precio===0?'<p>Precio por confirmar</p>':`<p>${dinero(Math.round(p.precio*100))}</p>`}${p.fichaAvanzada?.activa ? window.FichaAvanzada.html(p,imagen) : ''}${digital(n)?`<p class="digital-condiciones">${escapar(condiciones(p))}</p>`:""}${p.soloInformativo===true?'<p class="pedido-checkout-nota">Carta informativa · Sin pedido desde la plataforma</p>':`<button type="button" data-agregar-producto="${escapar(p.id)}">Agregar al pedido</button>`}</article>`).join('');
  }

  function seccionMenu(n, nombre, contenido, cantidad) {
    const tema = temaSeccion(nombre,n);
    return `<details class="comida-seccion" data-tema="${tema}"><summary><span class="seccion-icono" aria-hidden="true">${iconoSeccion(tema)}</span><span class="seccion-textos"><span class="seccion-nombre">${escapar(nombre)}</span>${cantidad == null ? '' : `<small>${cantidad} ${cantidad===1?'producto':'productos'}</small>`}</span><span class="seccion-flecha" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span></summary>${contenido}</details>`;
  }

  function carta(n) {
    const secciones = new Map();
    for (const p of productos(n)) {
      if (p.eliminado) continue;
      if (!secciones.has(p.seccion)) secciones.set(p.seccion, new Map());
      const grupos = secciones.get(p.seccion);
      const grupo = p.subgrupo || '';
      if (!grupos.has(grupo)) grupos.set(grupo, []);
      grupos.get(grupo).push(p);
    }


    const lista = [...secciones].map(([seccion, grupos]) => {
      const nota = n.notasCarta?.[seccion];
      const platillos = [...grupos].map(([grupo, lista]) =>
        `${grupo ? `<h5>${escapar(grupo)}</h5>` : ''}<div class="comida-grid">${tarjetasProductos(n, lista)}</div>`
      ).join('');
      return seccionMenu(n, seccion, `${nota ? `<p class="perfil-seccion"><small>* ${escapar(nota)}</small></p>` : ''}${platillos}`, [...grupos.values()].flat().length);
    });
    if (n.servicios?.length) {
      lista.push(seccionMenu(n, 'Servicios especiales', `<ul class="perfil-seccion">${n.servicios.map(s => `<li>${escapar(window.ServiciosExhibicion.nombre(s))}</li>`).join('')}</ul>`));
    }
    return `<section class="comida-menu" aria-label="Menú y productos"><h4>Menú / Productos</h4><p>Precios en MXN. Disponibilidad y entrega por confirmar.</p>${lista.join('')}${n.pedidoEspecial === true ? tarjetaPedidoEspecial(n) : ''}<div id="comida-pedido"></div></section>`;
  }

  function menu(n) {
    if (n.tipoCatalogo === 'carta') return carta(n);
    if(n.tipoCatalogo==='tecnico'||n.slug==='el-titan-de-las-pinturas')return catalogoSayer(n);
    if(n.tipoCatalogo==='visual')return catalogoVisual(n);
    if (!productos(n).length && !pedidoEspecialActivo(n)) return '';
    const tarjetas=ps=>tarjetasProductos(n,ps);
    const lista=productos(n);const nombres=[...new Set([...((n.slug==='esenciales-decants'||n.nombre==='Esenciales Decants')?['Decants de dama','Decants de caballero',...(n.seccionesCatalogo||[])]:[]),...lista.map(p=>String(p.seccion||'').trim()||'Otros productos')])];
    const contenido=digital(n)?nombres.map(nombre=>`<section class="digital-seccion"><h5>${escapar(nombre)}</h5><div class="comida-grid">${tarjetas(lista.filter(p=>(String(p.seccion||'').trim()||'Otros productos')===nombre))}</div></section>`).join(''):(n.menuConSecciones===true||(n.menuConSecciones===undefined&&lista.every(p=>String(p.seccion||'').trim())))?nombres.map(nombre=>{const ps=lista.filter(p=>(String(p.seccion||'').trim()||'Otros productos')===nombre);return seccionMenu(n,nombre,ps.length?`<div class="comida-grid">${tarjetas(ps)}</div>`:'<p class="perfil-seccion">Próximamente</p>',ps.length);}).join(''): `<div class="comida-grid">${tarjetas(ordenarCategorias(lista))}</div>`;
    return `<section class="comida-menu" aria-label="${digital(n)?'Catálogo de servicios':'Menú y productos'}"><h4>${digital(n)?'Catálogo de servicios':'Menú / Productos'}</h4>${envioGratisNegocio(n)?'<span class="envio-gratis-dorado">✨ Envío gratis del negocio</span><p>Dentro de Comalapa. Consulta horarios de entrega.</p>':entregaPorConfirmar(n)?'<p>Servicio a domicilio disponible</p>':''}<p>${digital(n)?'Elige tu servicio. Entrega y soporte por WhatsApp. Precios en MXN.':'Precios en MXN. Disponibilidad y entrega por confirmar.'}</p>${contenido}${tarjetaPedidoEspecial(n)}${digital(n)&&Array.isArray(n.metodosPago)&&n.metodosPago.length?`<section class="digital-pagos"><h4>Métodos de pago</h4><ul>${n.metodosPago.filter(x=>typeof x==='string').map(x=>`<li>${escapar(x)}</li>`).join('')}</ul><p>Pide los datos de pago por WhatsApp.</p></section>`:''}<div id="comida-pedido"></div></section>`;
  }
  const centavos = precio => Math.round(Number(precio) * 100);
  function extras(p) {
    const vistos=new Set();
    return (Array.isArray(p.extras)?p.extras:[]).filter(x=>x && typeof x.id==='string' && !vistos.has(x.id) && vistos.add(x.id) && typeof x.nombre==='string' && x.nombre.trim() && Number.isFinite(x.precio) && x.precio>=0 && x.precio<=100000 && x.disponible!==false);
  }
  // Los precios propios aportan solo la diferencia respecto al precio base.
  function grupos(p) {
    const vistos=new Set();
    return (Array.isArray(p.gruposOpciones)?p.gruposOpciones:[]).map(g=>{
      const ids=new Set();
      const opciones=(Array.isArray(g?.opciones)?g.opciones:[]).filter(x=>x && typeof x.id==='string' && !ids.has(x.id) && ids.add(x.id) && typeof x.nombre==='string' && x.nombre.trim() && Number.isFinite(x.precio) && x.precio>=0 && x.precio<=100000 && x.disponible!==false);
      const valido=g && typeof g.id==='string' && !vistos.has(g.id) && typeof g.nombre==='string' && g.nombre.trim() && ['unica','multiple'].includes(g.seleccion);
      if(g?.id)vistos.add(g.id);
      return {...g,opciones,valido};
    });
  }
  const ajuste=(p,opciones)=>(opciones||[]).reduce((s,x)=>s+centavos(x.precio)-(x.tipoPrecio==='propio'?centavos(p.precio):0),0);
  const firmaOpciones=l=>JSON.stringify((l.opciones||[]).map(x=>[x.grupoId,x.id]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));
  const descripcionOpciones=l=>(l.opciones||[]).map(x=>x.grupoNombre+': '+x.nombre).join(' · ');
  function limiteDelGrupo(grupo, seleccion) {
    const regla=grupo.limitePorOpcion;
    const id=seleccion.find(opcion=>opcion.grupoId===regla?.grupo)?.id;
    return {maximo:regla?.maximo??regla?.maximos?.[id],nota:regla?.nota??regla?.notas?.[id]};
  }
  function validarOpciones(p,seleccion) {
    const gs=grupos(p);
    if(gs.some(g=>!g.valido))return 'Este producto tiene opciones incompletas. Consulta al negocio.';
    if(gs.filter(g=>g.opciones.some(x=>x.tipoPrecio==='propio')).length>1 || gs.some(g=>g.seleccion==='multiple'&&g.opciones.some(x=>x.tipoPrecio==='propio')))return 'Este producto tiene precios de opciones incompatibles. Consulta al negocio.';
    for(const g of gs){
      const elegidas=seleccion.filter(x=>x.grupoId===g.id);
      if(p.id==='coma-quecas-combinada'&&g.id==='coma-quecas-combinada-g1'&&elegidas.length!==2)return 'Elige exactamente dos guisos diferentes.';
      const {maximo}=limiteDelGrupo(g,seleccion);
      if(Number.isInteger(maximo)&&elegidas.length>maximo)return 'Elige hasta '+maximo+' '+g.nombre.toLocaleLowerCase('es-MX')+'.';
      if(g.obligatorio&&!elegidas.length)return 'Elige una opción de '+g.nombre+'.';
      if(g.seleccion==='unica'&&elegidas.length>1)return 'Elige solo una opción de '+g.nombre+'.';
    }
    if(centavos(p.precio)+ajuste(p,seleccion)<0)return 'Revisa las opciones de este producto.';
    return '';
  }
  let pedido={negocio:null,lineas:[]};
  const cantidadExtra=(x,l)=>Number.isInteger(x.cantidad)?x.cantidad:l.cantidad;
  const costoExtras=l=>(l.extras||[]).reduce((s,x)=>s+centavos(x.precio)*cantidadExtra(x,l),0);
  const calculoLinea=l=>{const c=PromosProductos.calcular({...l,extras:[]});return {...c,total:c.total+costoExtras(l)};};
  const unitario=l=>calculoLinea(l).unitario;
  const importe=l=>calculoLinea(l).total;
  const detallePromo=l=>{const c=calculoLinea(l);return c.promo?'Oferta: '+c.etiqueta+(c.gratis?' · '+c.gratis+' unidad(es) sin costo base':'')+' · Los extras se cobran aparte según la cantidad elegida.':'';};
  const totalSinCupon=()=>pedido.lineas.reduce((s,l)=>s+importe(l),0);
  let codigoCupon='',cotizacionCupon=null,estadoCupon='',validandoCupon=false;
  const lineasCupon=()=>pedido.lineas.map(l=>({negocio:dueno(l).slug,producto:l.producto.id,cantidad:l.cantidad,opciones:(l.opciones||[]).map(o=>({grupo:o.grupoId,opcion:o.id})),extras:l.extras.map(x=>Number.isInteger(x.cantidad)?{id:x.id,cantidad:x.cantidad}:x.id),nota:l.nota||''}));
  const firmaCupon=()=>JSON.stringify({lineas:lineasCupon(),cupon:codigoCupon.trim().toUpperCase()});
  const cuponVigente=()=>cotizacionCupon&&cotizacionCupon.firma===firmaCupon()&&Date.now()-cotizacionCupon.hora<300000?cotizacionCupon.resultado:null;
  const total=()=>cuponVigente()?.total_centavos??totalSinCupon();
  const promosPublicasNegocio=n=>(window.PromocionesOperativasPublicas||[]).filter(p=>p.negocioSlug===n?.slug);
  const beneficioPromoPedido=p=>{
    if(p.tipo==='envio_gratis')return 'envío gratis';
    if(p.tipo==='porcentaje_envio')return Number(p.valor||0)+'% de descuento en el envío';
    if(p.tipo==='monto_envio')return '$'+Number(p.valor||0).toLocaleString('es-MX')+' de descuento en el envío';
    return p.premioTexto||p.titulo||'la promoción';
  };
  function estadoPromoPedido(g,p){
    const subtotal=g.lineas.reduce((s,l)=>s+importe(l),0);
    const tipo=p.condicionTipo||'ninguna';
    if(tipo==='monto_minimo'){
      const meta=Number(p.condicionMontoCentavos||0),falta=Math.max(0,meta-subtotal);
      return {cumple:meta>0&&falta===0,falta,tipo};
    }
    if(tipo==='cantidad_producto'){
      const actual=g.lineas.filter(l=>l.producto.id===p.condicionProductoId).reduce((s,l)=>s+l.cantidad,0);
      const meta=Number(p.condicionCantidad||0);
      return {cumple:meta>0&&actual>=meta,falta:Math.max(0,meta-actual),tipo};
    }
    if(tipo==='cantidad_categoria'){
      const actual=g.lineas.filter(l=>[l.producto.categoria,l.producto.seccion,l.producto.grupo].filter(Boolean).map(String).includes(String(p.condicionCategoria||''))).reduce((s,l)=>s+l.cantidad,0);
      const meta=Number(p.condicionCantidad||0);
      return {cumple:meta>0&&actual>=meta,falta:Math.max(0,meta-actual),tipo};
    }
    return {cumple:true,falta:0,tipo:'ninguna'};
  }
  function textoEstadoPromoPedido(g,p){
    const e=estadoPromoPedido(g,p),beneficio=beneficioPromoPedido(p);
    if(e.cumple){
      if(p.tipo==='envio_gratis')return '🛵 ¡Tu pedido tiene envío gratis!';
      if(p.tipo==='regalo')return '🎁 ¡Tu pedido incluye '+beneficio+'!';
      return '🎁 ¡Ya tienes '+beneficio+'!';
    }
    if(e.tipo==='monto_minimo')return (p.tipo==='envio_gratis'?'🛵 ':'🎁 ')+'Te faltan '+dinero(e.falta)+' para obtener '+beneficio+'.';
    if(e.tipo==='cantidad_producto'||e.tipo==='cantidad_categoria')return '🎁 Agrega '+e.falta+' '+(e.falta===1?'producto más':'productos más')+' para obtener '+beneficio+'.';
    return '';
  }
  function htmlPromocionesPedido(){
    return gruposPedido().flatMap(g=>promosPublicasNegocio(g.negocio).map(p=>({g,p}))).map(({g,p})=>'<p class="pedido-meta-promocion">'+escapar(textoEstadoPromoPedido(g,p))+'</p>').join('');
  }
  function promocionesPedidoAplicadas(){
    return gruposPedido().flatMap(g=>promosPublicasNegocio(g.negocio).filter(p=>estadoPromoPedido(g,p).cumple).map(p=>({id:p.id,negocio:g.negocio.slug,tipo:p.tipo,beneficio:beneficioPromoPedido(p)})));
  }
  function textoPromocionesAplicadas(){
    const a=gruposPedido().flatMap(g=>promosPublicasNegocio(g.negocio).filter(p=>estadoPromoPedido(g,p).cumple).map(p=>textoEstadoPromoPedido(g,p)));
    return a.length?a.join('\n'):'';
  }
  function textoCupon(){const c=cuponVigente();return c?'Cupón '+c.codigo+': −'+dinero(c.descuento_centavos):'';}
  function htmlCupon(){if(!pedido.lineas.length||pedido.lineas.some(l=>!esComida(dueno(l)))||menuLocal&&!menuDirecto)return '';const c=cuponVigente();return '<section class="pedido-cupon"><label>¿Tienes un cupón?<input data-cupon-codigo maxlength="32" autocomplete="off" placeholder="Escribe tu código" value="'+escapar(codigoCupon)+'"></label><button type="button" data-cupon-aplicar '+(validandoCupon?'disabled':'')+'>'+(validandoCupon?'Comprobando…':'Aplicar')+'</button>'+(c?'<button type="button" data-cupon-quitar>Quitar cupón</button><p>Productos antes del cupón: '+dinero(totalSinCupon())+'</p><p class="pedido-cupon-ahorro">'+escapar(textoCupon())+'</p>':'')+'<p role="status">'+escapar(estadoCupon|| (cotizacionCupon&&!c?'El pedido cambió. Vuelve a aplicar el cupón.':'Opcional. El descuento aplica al producto indicado; extras y envío aparte.'))+'</p></section>';}
  async function validarCuponServidor(){const respuesta=await fetch('https://gyvoyzxsgckpfkagzjtf.supabase.co/rest/v1/rpc/cupon_pedido_cotizar_v69',{method:'POST',headers:{apikey:'sb_publishable_i9NtjLajxExcefezErM2wQ_JDHUPvlD','Content-Type':'application/json'},body:JSON.stringify({solicitud:{lineas:lineasCupon(),cupon:codigoCupon.trim().toUpperCase()}}),signal:AbortSignal.timeout(12000)});const r=await respuesta.json();if(!respuesta.ok)throw Error(r.message||'No se pudo comprobar el cupón.');if(!Number.isSafeInteger(r.total_centavos)||!Number.isSafeInteger(r.descuento_centavos)||r.descuento_centavos<=0||r.total_centavos<0||r.total_centavos+r.descuento_centavos!==totalSinCupon())throw Error('Los precios cambiaron. Actualiza el menú antes de usar el cupón.');return r;}
  document.addEventListener('input',e=>{if(e.target.matches?.('[data-cupon-codigo]')){codigoCupon=e.target.value;cotizacionCupon=null;estadoCupon='Pulsa Aplicar para comprobar el código.';const bloque=e.target.closest('.pedido-cupon');bloque?.querySelectorAll('.pedido-cupon-ahorro').forEach(n=>n.remove());if(bloque?.querySelector('[role=status]'))bloque.querySelector('[role=status]').textContent=estadoCupon;for(const t of document.querySelectorAll('.pedido-total'))t.textContent='Total de productos: '+dinero(totalSinCupon());}});
  document.addEventListener('click',async e=>{if(e.target.closest('[data-cupon-quitar]')){codigoCupon='';cotizacionCupon=null;estadoCupon='Cupón retirado.';pintarPedido();return;}if(!e.target.closest('[data-cupon-aplicar]')||validandoCupon)return;codigoCupon=codigoCupon.trim().toUpperCase();if(!codigoCupon){estadoCupon='Escribe el código que viste en la promoción.';pintarPedido();return;}const firma=firmaCupon();validandoCupon=true;cotizacionCupon=null;estadoCupon='Comprobando el cupón…';pintarPedido();try{const r=await validarCuponServidor();if(firma!==firmaCupon())throw Error('El pedido cambió. Vuelve a aplicar el cupón.');cotizacionCupon={firma,resultado:r,hora:Date.now()};estadoCupon='Cupón aplicado.';}catch(e){estadoCupon=e.message;}finally{validandoCupon=false;pintarPedido();}});

  const cantidadTotal=()=>pedido.lineas.reduce((s,l)=>s+l.cantidad,0);
  function mismaPreparacion(a,b) {if(a.extras.length||b.extras.length)return false;return (a.negocio?.id||pedido.negocio?.id)===(b.negocio?.id||pedido.negocio?.id) && a.producto.id===b.producto.id && a.nota===b.nota && firmaOpciones(a)===firmaOpciones(b) && a.extras.map(x=>x.id).sort().join('|')===b.extras.map(x=>x.id).sort().join('|');}
  const esComida=n=>n?.categoria==='comida'&&!digital(n);
  const dueno=l=>l.negocio||pedido.negocio;
  function gruposPedido(){
    const mapa=new Map();for(const l of pedido.lineas){const n=dueno(l);if(!n)continue;if(!mapa.has(n.id))mapa.set(n.id,{negocio:n,lineas:[]});mapa.get(n.id).lineas.push(l);}return [...mapa.values()];
  }
  const pedidoSoloMandaditos = () => pedido.lineas.some(l => dueno(l)?.soloMandaditos === true);
  function normalizarPedido(){
    for(const l of pedido.lineas)if(!l.negocio)l.negocio=pedido.negocio;
    pedido.negocio=pedido.lineas[0]?.negocio||null;
    if(!pedido.lineas.length){pagoPedido='';nombrePedido='';telefonoPedido='';entregaPedido='';privacidadPedidoAceptada=false;modoEntrega=menuLocal||mesaDeEntrada?'mesa':'domicilio';}
    if(pedidoSoloMandaditos()||gruposPedido().length>1||(modoEntrega==='mesa'&&pedido.negocio&&pedido.negocio.slug!=='forno-mexa'))modoEntrega='domicilio';
  }
  function incorporar(n,nueva,linea){
    if(pedido.lineas.length&&pedido.negocio?.id!==n.id&&!(esComida(n)&&pedido.lineas.every(l=>esComida(dueno(l)))))return 'Los servicios digitales y los pedidos de comida se realizan por separado.';
    for(const l of pedido.lineas)if(!l.negocio)l.negocio=pedido.negocio;
    nueva.negocio=n;
    const otra=pedido.lineas.find(l=>l.id!==linea?.id&&mismaPreparacion(l,nueva));
    if(otra&&otra.cantidad+nueva.cantidad>99)return 'Esta preparación supera el máximo de 99 unidades.';
    if(linea)pedido.lineas=pedido.lineas.filter(l=>l.id!==linea.id);
    if(otra)otra.cantidad+=nueva.cantidad;else pedido.lineas.push(nueva);
    normalizarPedido();return '';
  }
  let negocioVisible=null;
  let barra;
  function dialogo(titulo,clase,origen) {
    const d=document.createElement('dialog');d.className='comida-visor '+clase;
    const id='titulo-'+crypto.randomUUID();d.setAttribute('aria-labelledby',id);
    d.innerHTML=`<button type="button" class="comida-visor-cerrar">Cerrar ×</button><h2 id="${id}">${escapar(titulo)}</h2><div class="dialogo-contenido"></div>`;
    d.querySelector('button').onclick=()=>d.close();
    const overflow=document.body.style.overflow;
    d.addEventListener('close',()=>{document.body.style.overflow=overflow;d.remove();if(origen?.isConnected)origen.focus({preventScroll:true});},{once:true});
    d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();});
    document.body.append(d);d.showModal();document.body.style.overflow='hidden';return d;
  }
  let pagoPedido='';
  let nombrePedido='';let telefonoPedido='';
  let entregaPedido='';
  let privacidadPedidoAceptada=false;
  const menuLocal=document.documentElement.dataset.menuLocal==='true';
  const menuDirecto=menuLocal&&Boolean(window.MenuDirectoExhibicion);
  const mesaNumero=window.MesasExhibicion.mesa();
  const mesaDeEntrada=new URLSearchParams(location.search).get('negocio')==='forno-mexa'&&['1','2','3'].includes(new URLSearchParams(location.search).get('mesa'));
  let modoEntrega=menuLocal||mesaDeEntrada?'mesa':'domicilio';
  const envioGratisNegocio=n=>n?.delivery===true&&n.tipoDelivery==='gratis';
  const entregaPorConfirmar=n=>n?.delivery===true&&n.tipoDelivery==='por-confirmar';
  const pedidoDirectoPorConfirmar=()=>gruposPedido().length===1&&entregaPorConfirmar(pedido.negocio);
  const entregaPropia=()=>gruposPedido().length===1&&envioGratisNegocio(pedido.negocio)&&modoEntrega==='domicilio';
  const pedidoDirecto=()=>entregaPropia()||pedidoDirectoPorConfirmar();
  const opcionesPago=n=>digital(n)?['Transferencia','Depósito']:modoEntrega==='recoger'?['Transferencia']:['Transferencia','Efectivo','Transferencia al recibir',...(n?.slug==='esenciales-decants'&&entregaPropia()?['Tarjeta al recibir']:[])];
  function avisoPago(n,pago){
    if(pago==='Tarjeta al recibir')return 'Paga con tarjeta cuando recibas tu pedido.';
    if(!digital(n)&&pago==='Transferencia')return 'Adelanta tu pago para que al recibir solo disfrutes tu pedido. Solicita los datos y el total confirmado por WhatsApp.';
    if(pago==='Transferencia al recibir')return entregaPropia()?'Transfiere al recibir. El negocio confirmará tu pago y entrega.':'Transfiere cuando llegue tu pedido. Recepción confirmará el pago antes de que el repartidor entregue.';
    if(pago==='Efectivo')return 'Paga al repartidor cuando recibas tu pedido.';
    if(pago==='Transferencia')return 'Transferencia sin comisión. Solicita los datos por WhatsApp.';
    if(pago==='Depósito')return 'Puedes depositar en OXXO, Farmacias del Ahorro o BBVA. Solicita los datos por WhatsApp. El establecimiento puede cobrar su propia comisión por el depósito.';
    return '\u2705 Aprovecha y paga por transferencia sin comisión.';
  }
  function selectorEntrega(){
    if (pedidoSoloMandaditos()) return '<section class="pedido-pago"><p>Entrega a domicilio por Mandaditos. Costo y disponibilidad por confirmar.</p></section>';
    const varios=gruposPedido().length>1;
    if(!menuLocal&&esComida(pedido.negocio)&&!mesaDeEntrada){
      if(varios)return '<p class="pedido-modalidad-fija">🛵 A domicilio · Pedido de varios negocios</p>';
      const opciones=[['domicilio',envioGratisNegocio(pedido.negocio)?'Envío gratis del negocio':'A domicilio'],...(envioGratisNegocio(pedido.negocio)?[['mandaditos','Mandaditos']]:[]),['recoger','Pasar a recoger']];
      return `<section class="pedido-modalidad-publica" aria-label="Modalidad del pedido"><h4>¿Cómo quieres tu pedido?</h4><div class="pedido-modalidades">${opciones.map(([v,t])=>`<button type="button" data-modo-entrega value="${v}" aria-pressed="${modoEntrega===v}">${t}</button>`).join('')}</div>${modoEntrega==='recoger'?'<p class="pedido-recogida-aviso">Sin costo de envío. El negocio confirma disponibilidad y hora de recogida. Se requiere el pago completo por transferencia antes de preparar el pedido.</p>':''}</section>`;
    }
    if(menuLocal)return `<section class="pedido-pago"><label>¿Cómo lo quieres?<select data-modo-entrega><option value="mesa" ${modoEntrega==='mesa'?'selected':''}>Para comer aquí · Mesa ${mesaNumero}</option><option value="recoger" ${modoEntrega==='recoger'?'selected':''}>Para llevar</option></select></label></section>`;
    return `<section class="pedido-pago"><label>¿Cómo quieres recibirlo?<select data-modo-entrega><option value="domicilio" ${modoEntrega==='domicilio'?'selected':''}>${!varios&&envioGratisNegocio(pedido.negocio)?'Envío gratis · Lo entrega el negocio':'A domicilio'}</option>${!varios&&envioGratisNegocio(pedido.negocio)?`<option value="mandaditos" ${modoEntrega==='mandaditos'?'selected':''}>Servicio de mandaditos · Costo por confirmar</option>`:''}${!varios&&pedido.negocio?.slug==='forno-mexa'?`<option value="mesa" ${modoEntrega==='mesa'?'selected':''}>Para comer aquí · Mesa ${mesaNumero}</option>`:''}<option value="recoger" ${modoEntrega==='recoger'?'selected':''} ${varios?'disabled':''}>Pasar a recoger · Sin envío</option></select></label>${modoEntrega==='mesa'?'<p>Pedido para comer aquí. Pide al personal el código de tu visita.</p>':varios?'<p>Para pasar a recoger, realiza un pedido por negocio. El pedido combinado se entrega a domicilio.</p>':modoEntrega==='recoger'?'<p class="pedido-pago-aviso">Recoge en el negocio sin pagar envío. Para confirmar la preparación se requiere el pago completo por transferencia. El negocio te confirma disponibilidad, total, datos de pago y hora de recogida por WhatsApp.</p>':entregaPropia()?'<p class="envio-gratis-aviso">✨ Envío gratis del negocio dentro de Comalapa. Consulta horarios de entrega.</p>':pedidoDirectoPorConfirmar()?'<p>Servicio a domicilio disponible. Confirma el costo con el negocio.</p>':'<p>Entrega por mandaditos: costo y disponibilidad por confirmar.</p>'}</section>`;
  }
  function selectorPago(n){
    const opciones=opcionesPago(n);if(!opciones.includes(pagoPedido))pagoPedido='';
    return `<section class="pedido-pago"><label>¿Cómo prefieres pagar?<select data-pago-pedido aria-label="Forma de pago del pedido"><option value="">Elige una opción</option>${opciones.map(p=>`<option value="${escapar(p)}" ${pagoPedido===p?'selected':''}>${escapar(digital(n)?(p==='Transferencia'?'Transferencia bancaria':p):p==='Transferencia'?'🏦 Transferir ahora y dejar mi pago listo':p==='Efectivo'?'💵 Pagar en efectivo al recibir':p==='Tarjeta al recibir'?'💳 Pago con tarjeta al recibir':'📲 Transferir cuando llegue mi pedido')}</option>`).join('')}</select></label><p class="pedido-pago-aviso" role="status">${escapar(avisoPago(n,pagoPedido))}</p>${digital(n)?'<small>Transferencias mediante BBVA o Banamex. Los datos de pago se comparten por WhatsApp.</small>':''}</section>`;
  }
  function textoPago(pago){if(pago==='Transferencia al recibir')return entregaPropia()?'📲 Transferiré al negocio cuando llegue mi pedido. El negocio confirmará el pago.':'📲 Transferiré cuando llegue mi pedido. Recepción confirmará el pago antes de entregarlo.';return pago==='Transferencia'?'\u{1f4b3} Pagaré por transferencia bancaria.':pago==='Depósito'?'\u{1f3ea} Pagaré mediante depósito.':'\u{1f4b5} Pagaré en efectivo.';}
  document.addEventListener('change',e=>{
    if(e.target.matches?.('[data-privacidad-pedido]')){privacidadPedidoAceptada=e.target.checked;return;}
    if(e.target.matches?.('[data-modo-entrega]')&&pedido.negocio&&!digital(pedido.negocio)&&!pedidoSoloMandaditos()){if(!menuDirecto&&e.target.value==='mesa'){codigoCupon='';cotizacionCupon=null;estadoCupon='';}if(menuDirecto){modoEntrega=window.MenuDirectoExhibicion.modalidad(pedido.negocio,e.target.value);pintarPedido();return;}if(e.target.value==='recoger'&&gruposPedido().length>1)return;modoEntrega=e.target.value==='mesa'&&gruposPedido().length===1&&(menuDirecto||pedido.negocio.slug==='forno-mexa')?'mesa':e.target.value==='recoger'?'recoger':e.target.value==='mandaditos'&&gruposPedido().length===1&&envioGratisNegocio(pedido.negocio)?'mandaditos':'domicilio';if(modoEntrega==='recoger')pagoPedido='Transferencia';pintarPedido();return;}
    if(!e.target.matches?.('[data-pago-pedido]')||!pedido.negocio)return;
    pagoPedido=opcionesPago(pedido.negocio).includes(e.target.value)?e.target.value:'';
    document.querySelectorAll('[data-pago-pedido]').forEach(select=>select.value=pagoPedido);
    document.querySelectorAll('.pedido-pago-aviso').forEach(aviso=>aviso.textContent=avisoPago(pedido.negocio,pagoPedido));
  });
  document.addEventListener('input',e=>{if(e.target.matches?.('[data-telefono-pedido]')){telefonoPedido=e.target.value.slice(0,20);document.querySelectorAll('[data-telefono-pedido]').forEach(i=>{if(i!==e.target)i.value=telefonoPedido;});}if(e.target.matches?.('[data-entrega-pedido]'))entregaPedido=e.target.value.slice(0,500);if(e.target.matches?.('[data-cliente-pedido]')){nombrePedido=e.target.value.slice(0,120);document.querySelectorAll('[data-cliente-pedido]').forEach(i=>{if(i!==e.target)i.value=nombrePedido;});}});
  function resumen() {
    if(!pedido.lineas.length)return '<p>Agrega productos para armar tu pedido.</p>';
    if(menuDirecto&&!pedidoSoloMandaditos()&&gruposPedido().length===1){modoEntrega=window.MenuDirectoExhibicion.modalidad(pedido.negocio,modoEntrega);return window.MenuDirectoExhibicion.resumen(pedido,total(),'',modoEntrega,htmlCupon(),textoCupon());}
    if((modoEntrega==='mesa'||menuLocal&&modoEntrega==='recoger')&&gruposPedido().length===1&&pedido.negocio.slug==='forno-mexa')return window.MesasExhibicion.resumen(pedido,total(),selectorEntrega(),modoEntrega);
    const n=pedido.negocio;
    if(digital(n)) return `<h4>Mi pedido · ${escapar(n.nombre)}</h4>${pedido.lineas.map(l=>`<div class="pedido-linea"><div><strong>${l.cantidad} × ${escapar(l.producto.nombre)} — ${dinero(importe(l))}</strong><p>${escapar(condiciones(l.producto))}</p>${l.nota?`<p>${l.producto.nombre.includes(' + ')||l.cantidad>1?'Nombres de los perfiles':'Nombre del perfil'}: ${escapar(l.nota)}</p>`:''}</div><div class="pedido-controles"><button type="button" data-pedido-accion="menos" data-linea="${l.id}" aria-label="Quitar una unidad de ${escapar(l.producto.nombre)}">−</button><span>${l.cantidad}</span><button type="button" data-pedido-accion="mas" data-linea="${l.id}" aria-label="Agregar una unidad de ${escapar(l.producto.nombre)}" ${l.cantidad>=99?'disabled':''}>+</button><button type="button" data-pedido-accion="editar" data-linea="${l.id}">Editar</button><button type="button" data-pedido-accion="quitar" data-linea="${l.id}">Quitar</button></div></div>`).join('')}<p class="pedido-total" role="status">Total: ${dinero(total())}</p><p>Entrega y soporte por WhatsApp.</p>${selectorPago(n)}<div class="comida-acciones"><button type="button" data-pedido-accion="enviar">Realizar pedido</button><button type="button" data-pedido-accion="vaciar">Vaciar pedido</button></div>`;
    const agrupados=gruposPedido();
    return `<h4>${agrupados.length>1?'Mi pedido · Varios negocios':'Mi pedido · '+escapar(n.nombre)}</h4>${agrupados.map(g=>`<section class="pedido-negocio-grupo"><h5>${escapar(g.negocio.nombre)}</h5>${g.lineas.map(l=>`<div class="pedido-linea"><div><strong>${l.cantidad} × ${escapar(l.producto.nombre)} — ${dinero(importe(l)-costoExtras(l))}</strong>${l.cantidad>1?`<p>${dinero(unitario(l))} cada uno</p>`:''}${l.opciones?.length?`<p>${escapar(descripcionOpciones(l))}</p>`:''}${l.extras.map(x=>`<p>+ ${cantidadExtra(x,l)} × ${escapar(x.nombre)} × ${dinero(centavos(x.precio))} = ${dinero(centavos(x.precio)*cantidadExtra(x,l))}</p>`).join('')}${l.nota?`<p class="pedido-nota">Indicación: ${escapar(l.nota)}</p>`:''}${detallePromo(l)?`<p class="pedido-promo">${escapar(detallePromo(l))}</p>`:''}<p><strong>${l.extras.length?'Total con extras':'Total'}: ${dinero(importe(l))}</strong></p></div><div class="pedido-controles"><button type="button" data-pedido-accion="menos" data-linea="${l.id}" aria-label="Quitar una unidad de ${escapar(l.producto.nombre)}">−</button><span>${l.cantidad}</span><button type="button" data-pedido-accion="mas" data-linea="${l.id}" aria-label="Agregar una unidad de ${escapar(l.producto.nombre)}" ${l.cantidad>=99?'disabled':''}>+</button><button type="button" data-pedido-accion="editar" data-linea="${l.id}">Editar</button><button type="button" data-pedido-accion="quitar" data-linea="${l.id}">Quitar</button></div></div>`).join('')}<p class="pedido-subtotal-negocio">Subtotal: ${dinero(g.lineas.reduce((s,l)=>s+importe(l),0))}</p></section>`).join('')}${htmlCupon()}${htmlPromocionesPedido()}<p class="pedido-total" role="status">Total de productos: ${dinero(total())}</p>${!menuLocal&&esComida(n)&&!mesaDeEntrada&&!pedidoSoloMandaditos()?selectorEntrega():''}${!menuLocal&&!pedidoDirecto()&&modoEntrega!=='recoger'&&modoEntrega!=='mesa'?'<section class="pedido-pago" aria-label="Costo del servicio de mandaditos" style="margin:14px 0;padding:14px 16px;border:1px solid #c4ded2;border-radius:12px;background:#f0f7f4"><strong style="display:block;color:#205c46">🛵 Envíos con servicio de mandaditos</strong><p style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin:6px 0"><span>Costo de envío local</span><strong style="color:#205c46;font-size:1.2em">$40.00</strong></p><small class="pedido-aviso-costo">💚 El costo de envío puede variar según tu ubicación.</small></section>':''}<section class="pedido-checkout"><h4>${modoEntrega==='recoger'?'🛍️ Datos para recoger y pago':'📍 Entrega y pago'}</h4><p>Completa estos datos y continúa por WhatsApp.</p><label class="pedido-nombre">¿A nombre de quién? <input data-cliente-pedido type="text" autocomplete="name" maxlength="120" required placeholder="Tu nombre" value="${escapar(nombrePedido)}"></label>${pedidoDirecto()?'':`<label class="pedido-nombre">📲 Tu WhatsApp<input data-telefono-pedido type="tel" autocomplete="tel" maxlength="20" required placeholder="${modoEntrega==='recoger'?'10 dígitos, para avisarte cuando esté listo':'10 dígitos, para identificar y avisarte del reparto'}" value="${escapar(telefonoPedido)}"></label>`}${menuLocal||!esComida(n)||mesaDeEntrada?selectorEntrega():''}${modoEntrega!=='recoger'?`<label class="pedido-entrega">¿Dónde lo entregamos?<textarea required data-entrega-pedido maxlength="500" rows="2" placeholder="Dirección y referencias">${escapar(entregaPedido)}</textarea></label>`:''}${selectorPago(n)}<p class="pedido-checkout-nota">${entregaPropia()?(esComida(n)&&!menuLocal?'💬 Tu pedido se enviará a Mandaditos. Recepción confirmará disponibilidad y coordinará la entrega gratis del negocio.':'💬 Tu pedido se enviará directamente al WhatsApp del negocio. Pulsa Enviar; el negocio confirmará disponibilidad y horario de entrega gratis.'):pedidoDirectoPorConfirmar()?(esComida(n)&&!menuLocal?'💬 Tu pedido se enviará a Mandaditos. Recepción confirmará el costo de entrega.':'💬 Tu pedido se enviará directamente al WhatsApp del negocio.'):'💬 Al continuar se guardará tu solicitud con un folio y se abrirá WhatsApp. Pulsa Enviar en el chat; recepción confirmará disponibilidad y total.'}</p><label class="pedido-privacidad"><input type="checkbox" data-privacidad-pedido ${privacidadPedidoAceptada?'checked':''}> He leído el <a href="aviso-privacidad.html" target="_blank" rel="noopener">Aviso de Privacidad</a> y entiendo el uso de mis datos para gestionar esta solicitud.</label></section><div class="comida-acciones"><button type="button" data-pedido-accion="enviar">Realizar pedido</button><button type="button" data-pedido-accion="vaciar">Vaciar pedido</button></div><div data-confirmacion-pedido aria-live="polite"></div>`;
  }
  function pintarPedido() {
    if(!pedido.lineas.length||pedido.lineas.some(l=>!esComida(dueno(l)))){codigoCupon='';cotizacionCupon=null;estadoCupon='';}
    const el=document.getElementById('comida-pedido');
    if(el)el.innerHTML=resumen();
    document.querySelectorAll('.pedido-resumen-modal').forEach(e=>e.innerHTML=resumen());
    if(!barra){barra=document.createElement('button');barra.type='button';barra.className='pedido-barra';barra.onclick=()=>verPedido(barra);document.body.append(barra);}
    barra.hidden=!pedido.lineas.length;document.body.classList.toggle('tiene-pedido',Boolean(pedido.lineas.length));
    barra.textContent=`🛒 Ver mi pedido · ${cantidadTotal()} ${cantidadTotal()===1?'producto':'productos'} · ${dinero(total())}`;
  }
  function verPedido(origen) {const d=dialogo('Tu pedido','pedido-dialogo',origen);const el=d.querySelector('.dialogo-contenido');el.classList.add('pedido-resumen-modal');el.innerHTML=resumen();}

function estilizarProducto(d){
 const find=s=>d.querySelector(s),form=find('form'),qty=find('[name=cantidad]'),title=find('h3');
 if(!form||!qty||!title||d.classList.contains('efc-producto'))return;
 d.classList.add('efc-producto');
 const head=document.createElement('div'),text=document.createElement('div'),close=find('.comida-visor-cerrar'),logo=find('.producto-logo-temporal'),price=find('.dialogo-contenido>p.precio-ficha');
 close.setAttribute('aria-label','Cerrar');close.textContent='×';
 head.className='efc-producto-head';
 if(logo)head.append(logo);
 text.append(find('h2'),title);
 if(price){price.textContent=price.textContent.replace('Precio base: ','')+(find('.pedido-grupo')?' · Precio base':'');text.append(price)}
 head.append(text);d.insertBefore(head,find('.dialogo-contenido'));
 const bar=document.createElement('div'),step=document.createElement('div'),label=qty.closest('label');
 bar.className='efc-producto-bottom';step.className='efc-cantidad';qty.setAttribute('aria-label','Cantidad');
 const buttons=[-1,1].map(delta=>{
 const b=document.createElement('button');b.type='button';b.textContent=delta<0?'−':'+';
 b.setAttribute('aria-label',delta<0?'Restar una unidad':'Sumar una unidad');
 b.onclick=()=>{qty.value=Math.min(99,Math.max(1,(parseInt(qty.value,10)||0)+delta));qty.dispatchEvent(new Event('input',{bubbles:true}))};
 return b});
 function sync(){buttons[0].disabled=Number(qty.value)<=1;buttons[1].disabled=Number(qty.value)>=99}
 qty.addEventListener('input',sync);sync();
 step.append(buttons[0],qty,buttons[1]);label.remove();
 bar.append(step,find('.pedido-config-total'),find('.pedido-confirmar'));form.append(bar);
}

  function configurar(n,p,origen,linea=null) {
    const d=dialogo(digital(n)?(linea?'Editar servicio':'Elige tu servicio'):(linea?(menuDirecto&&!esComida(n)?'Editar producto':'Editar preparación'):'Personaliza tu pedido'),'pedido-configurar',origen);
    const contenido=d.querySelector('.dialogo-contenido');
    const gs=digital(n)?[]:grupos(p);
    const encabezado=g=>({tamaño:'Elige tu tamaño',sabor:'Elige tu sabor','tipo de carne':'Elige el tipo de carne',presentación:'Elige la presentación'}[String(g.nombre).toLocaleLowerCase('es-MX')]||'Elige: '+g.nombre);
    const secciones=gs.map((g,i)=>`<fieldset class="pedido-extras pedido-grupo" data-grupo="${i}"><legend>${escapar(encabezado(g))}</legend><p>${p.id==='coma-quecas-combinada'&&g.id==='coma-quecas-combinada-g1'?'Selecciona exactamente 2 guisos':(g.obligatorio?'Obligatorio':'Opcional')+' · '+(g.seleccion==='multiple'?'Puedes elegir varias':'Elige una opción')}</p>${g.limitePorOpcion?'<p data-limite-opciones role="status"></p>':''}${g.seleccion==='unica'&&!g.obligatorio?`<label><input type="radio" name="grupo-${i}" value="" ${!linea?.opciones?.some(x=>x.grupoId===g.id)?'checked':''}><span>Sin selección</span></label>`:''}${g.opciones.map(x=>`<label><input type="${g.seleccion==='multiple'?'checkbox':'radio'}" name="grupo-${i}" value="${escapar(x.id)}" ${linea?.opciones?.some(e=>e.grupoId===g.id&&e.id===x.id)?'checked':''}><span>${escapar(x.nombre)}</span><strong>${x.tipoPrecio==='propio'?(PromosProductos.textoOpcion(x,dinero)||dinero(centavos(x.precio))+' por unidad'):x.precio?'+ '+dinero(centavos(x.precio)):(gs.some(otro=>otro.opciones.some(o=>o.tipoPrecio==='propio'))?'Incluido en el precio elegido':'Precio del producto '+dinero(centavos(p.precio)))}</strong></label>`).join('')||'<p>No hay opciones disponibles.</p>'}</fieldset>`).join('');
    const extrasConCantidad=n.slug==='hamburguesas-gozam'||p.extrasConCantidad===true;
    contenido.innerHTML=`${foto(p,n)}<h3>${escapar(p.nombre)}</h3>${esComida(n)&&typeof p.ingredientes==='string'&&p.ingredientes.trim()?`<section class="pedido-ingredientes" style="margin:0 0 14px;padding:0;text-align:left;overflow-wrap:anywhere"><strong>Ingredientes</strong><p style="margin:4px 0 0;white-space:pre-line">${escapar(p.ingredientes.trim())}</p></section>`:''}${n.slug==='cocteleria-lucecita'?'':`<p class="precio-ficha">${digital(n)?'Precio':'Precio base'}: ${dinero(centavos(p.precio))}</p>`}${digital(n)?`<p>${escapar(condiciones(p))}</p>${informacionDigital(p)}`:''}<form>${digital(n)?'':secciones}<fieldset class="pedido-extras pedido-extras-legacy" ${digital(n)?'hidden':''}><legend>Extras (opcionales)</legend>${extrasConCantidad?`<p>¿Cuántos extras quieres agregar?</p>${extras(p).map((x,i)=>{const guardado=linea?.extras.find(e=>e.id===x.id);return `<label class="pedido-extra-cantidad" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center"><span style="flex:1;min-width:120px">${escapar(x.nombre)}<small style="display:block">${x.precio?dinero(centavos(x.precio))+' cada uno':'Sin costo'}</small></span><input aria-label="Cantidad de ${escapar(x.nombre)}" data-extra-indice="${i}" type="number" min="0" max="99" step="1" inputmode="numeric" placeholder="0" value="${guardado?cantidadExtra(guardado,linea):''}" style="width:80px;min-height:44px"></label>`;}).join('')||'<p>Este producto no tiene extras configurados.</p>'}`:`${extras(p).map(x=>`<label><input type="checkbox" value="${escapar(x.id)}" ${linea?.extras.some(e=>e.id===x.id)?'checked':''}><span>${escapar(x.nombre)}</span><strong>${x.precio?'+ '+dinero(centavos(x.precio)):'Sin costo'}</strong></label>`).join('')||'<p>Este producto no tiene extras configurados.</p>'}`}</fieldset><label class="pedido-campo">${digital(n)?(p.nombre.includes(' + ')?'¿A qué nombre creamos tus perfiles?':'¿A qué nombre creamos tu perfil?'):'Indicaciones (opcional)'}<textarea name="nota" rows="2" maxlength="300" placeholder="${digital(n)?'Por ejemplo: María López':menuDirecto&&!esComida(n)?'Por ejemplo: envolver para regalo':'Por ejemplo: salsa aparte'}">${escapar(linea?.nota||'')}</textarea></label><label class="pedido-campo">Cantidad<input name="cantidad" type="number" min="1" max="99" step="1" required value="${linea?.cantidad||1}"></label><p class="pedido-config-total" role="status"></p><p class="pedido-config-error" role="alert"></p><button type="submit" class="pedido-confirmar">${linea?(digital(n)?'Guardar servicio':menuDirecto&&!esComida(n)?'Guardar producto':'Guardar preparación'):'Agregar al pedido'}</button></form>`;
    const form=contenido.querySelector('form');
    const seleccion=()=> !extrasConCantidad?(digital(n)?[]:extras(p)).filter(x=>Array.from(form.querySelectorAll('.pedido-extras-legacy input:checked')).some(el=>el.value===x.id)):(digital(n)?[]:extras(p)).map((x,i)=>({...x,cantidad:Number(form.querySelector('[data-extra-indice="'+i+'"]')?.value||0)})).filter(x=>x.cantidad>0);
    const extrasValidos=()=>Array.from(form.querySelectorAll('[data-extra-indice]')).every(el=>Number.isInteger(Number(el.value))&&Number(el.value)>=0&&Number(el.value)<=99);
    const opciones=()=>gs.flatMap((g,i)=>g.opciones.filter(x=>Array.from(form.querySelectorAll('[data-grupo="'+i+'"] input:checked')).some(el=>el.value===x.id)).map(x=>({...x,grupoId:g.id,grupoNombre:g.nombre})));
    const actualizar=()=>{
      const elegidas=opciones();
      if(p.id==='coma-quecas-combinada'){const campos=Array.from(form.querySelectorAll('[data-grupo="0"] input[type="checkbox"]'));const completas=campos.filter(x=>x.checked).length>=2;campos.forEach(x=>{x.disabled=completas&&!x.checked;});}
      for(const campo of form.querySelectorAll('[data-limite-opciones]')){
        const grupo=gs[Number(campo.closest('[data-grupo]').dataset.grupo)];
        const {maximo,nota}=limiteDelGrupo(grupo,elegidas);
        campo.textContent=Number.isInteger(maximo)?'Máximo '+maximo+(nota?' · '+nota:''):'Elige primero la presentación para conocer el límite.';
      }
      form.querySelector('.pedido-config-error').textContent='';
      const q=Number(form.elements.cantidad.value);const calculo=calculoLinea({producto:p,opciones:elegidas,extras:seleccion(),cantidad:q});form.querySelector('.pedido-config-total').textContent=Number.isInteger(q)&&q>=1&&q<=99&&extrasValidos()?'Subtotal: '+dinero(calculo.total)+(calculo.etiqueta?' · '+calculo.etiqueta:''):'Revisa las unidades y la cantidad de extras (0 a 99).';};form.addEventListener('input',actualizar);actualizar();
    estilizarProducto(d);
    form.addEventListener('submit',e=>{
      e.preventDefault();const q=Number(form.elements.cantidad.value);if(!Number.isInteger(q)||q<1||q>99||!extrasValidos())return;
      const error=digital(n)?'':validarOpciones(p,opciones());
      if(error){form.querySelector('.pedido-config-error').textContent=error;return;}
      if(pedido.negocio && pedido.negocio.id!==n.id && pedido.lineas.length && !(esComida(n)&&pedido.lineas.every(l=>esComida(dueno(l))))){if(!confirm('Tu pedido es de '+pedido.negocio.nombre+'. ¿Vaciarlo y comenzar uno de '+n.nombre+'?'))return;pedido={negocio:null,lineas:[]};pagoPedido='';}
      const nueva={id:linea?.id||crypto.randomUUID(),producto:p,negocio:n,extras:seleccion(),opciones:opciones(),nota:form.elements.nota.value.trim(),cantidad:q};
      const errorPedido=incorporar(n,nueva,linea);
      if(errorPedido){form.querySelector('.pedido-config-error').textContent=errorPedido;return;}
      d.close();pintarPedido();
    });
  }
  function mensajeDigital(lineas,importeTotal) {
    return `Hola, quiero realizar este pedido:\n\n${lineas.map(l=>`${l.cantidad} × ${l.producto.nombre} — ${PreciosPedido.texto(l.cantidad,unitario(l),importe(l),dinero)}\nDuración: ${duracion(l.producto)} ${duracion(l.producto)===1?'mes':'meses'}\nDispositivos: ${dispositivos(l.producto)}${l.nota?'\n'+(l.producto.nombre.includes(' + ')||l.cantidad>1?'Nombres de los perfiles':'Nombre del perfil')+': '+l.nota:''}`).join('\n\n')}\n\nTotal: ${dinero(importeTotal)}`;
  }
  function textoLineaPedido(l,mostrarTotal=true) {
    const extras=l.extras||[],cantidad=l.cantidad;
    const importeExtras=costoExtras(l);
    const partes=[`${cantidad} × ${l.producto.nombre} — ${PreciosPedido.texto(cantidad,unitario(l),importe(l)-importeExtras,dinero)}`];
    if(detallePromo(l))partes.push(detallePromo(l));
    if(l.opciones?.length)partes.push('Opciones: '+descripcionOpciones(l));
    for(const x of extras)partes.push(`+ ${cantidadExtra(x,l)} × ${x.nombre}: ${PreciosPedido.texto(cantidadExtra(x,l),centavos(x.precio),centavos(x.precio)*cantidadExtra(x,l),dinero)}`);
    if(extras.length&&mostrarTotal)partes.push('Total de este producto con extras: '+dinero(importe(l)));
    if(l.nota)partes.push('Indicación: '+l.nota);
    return partes.join('\n');
  }
  function mensajeComida(){
    const gs=gruposPedido();
    const textoLinea=l=>textoLineaPedido(l,pedido.lineas.length>1);
    return (gs.length>1?'Hola, quiero solicitar este pedido de varios negocios:':'Hola, quiero realizar este pedido de '+gs[0].negocio.nombre+':')+'\n\n'+gs.map(g=>'\u{1f37d} '+g.negocio.nombre+'\n'+g.lineas.map(textoLinea).join('\n\n')+(gs.length>1?'\nSubtotal del negocio: '+dinero(g.lineas.reduce((s,l)=>s+importe(l),0)):'')).join('\n\n')+(textoCupon()?'\n\n'+textoCupon():'')+(textoPromocionesAplicadas()?'\n\n'+textoPromocionesAplicadas():'')+'\n\nTotal de productos: '+dinero(total())+(modoEntrega==='recoger'?'\n\u{1f6cd} Pasaré a recoger en el negocio. Sin cargo de envío.\nConfirmaré el pago completo por transferencia antes de que preparen mi pedido.':entregaPedido?'\n\u{1f3e0} Entregar en: '+entregaPedido:'')+(modoEntrega==='recoger'?'\n¿Me confirman disponibilidad, el total, los datos para transferir y cuándo puedo recogerlo?':entregaPropia()?'\n¿Me confirman disponibilidad y entrega gratis dentro de Comalapa?':'\n¿Me confirma el monto total con el servicio de Mandaditos y en cuánto tiempo estaría listo mi pedido?');
  }
  function mensajeEntregaPropia(n){
    const lineas=pedido.lineas.map(l=>textoLineaPedido(l,pedido.lineas.length>1));
    const pago=pagoPedido==='Tarjeta al recibir'?'💳 Pago con tarjeta al recibir.':pagoPedido==='Efectivo'?'💵 Pago: efectivo al recibir.':pagoPedido==='Transferencia al recibir'?'📲 Pago: transferencia al recibir; el negocio confirma el pago.':'💳 Pago: transferencia. Compártanme sus datos de pago.';
    return '🛍️ Pedido · '+n.nombre+'\n👤 Cliente: '+nombrePedido.trim()+'\nLo vi en Exhibición Frontera Comalapa.\n\n'+lineas.join('\n\n')+(textoCupon()?'\n\n'+textoCupon():'')+'\n\n💰 Total: '+dinero(total())+'\n📍 Entregar en: '+entregaPedido.trim()+'\n✨ Envío gratis dentro de Comalapa.\n'+pago+'\n\n¿Me confirman disponibilidad y horario de entrega?';
  }
  async function whatsapp(n,consulta,origen) {
    if(!consulta&&validandoCupon)return;
    if(!consulta&&codigoCupon.trim()){
      const previo=cuponVigente();if(!previo){alert('Aplica el cupón o bórralo antes de continuar.');return;}
      validandoCupon=true;const firma=firmaCupon();try{const r=await validarCuponServidor();if(firma!==firmaCupon()||r.total_centavos!==previo.total_centavos||r.descuento_centavos!==previo.descuento_centavos)throw Error('El cupón o el pedido cambió. Vuelve a aplicarlo.');cotizacionCupon={firma,resultado:r,hora:Date.now()};}catch(e){cotizacionCupon=null;estadoCupon=e.message;alert(e.message);pintarPedido();return;}finally{validandoCupon=false;}
    }

    if(!consulta&&!pedido.lineas.length)return;
    if(!consulta && (pedido.negocio?.id!==n?.id || pedido.lineas.some(l=>!dueno(l)?.productos?.some(p=>p.id===l.producto.id)|| (gruposPedido().length>1&&!esComida(dueno(l)))))){alert('El pedido no corresponde a este negocio. Revisa tu carrito antes de enviarlo.');return;}
    if(!consulta&&menuDirecto&&!pedidoSoloMandaditos()&&gruposPedido().length===1){window.MenuDirectoExhibicion.enviar({negocio:n,origen,total:total(),modalidad:modoEntrega});return;}
    if(!consulta&&(modoEntrega==='mesa'||menuLocal&&modoEntrega==='recoger')&&gruposPedido().length===1&&n.slug==='forno-mexa'){window.MesasExhibicion.enviar({negocio:n,modalidad:modoEntrega,origen,total:total(),lineas:pedido.lineas.map(l=>({negocio:dueno(l).slug,producto:l.producto.id,cantidad:l.cantidad,opciones:(l.opciones||[]).map(o=>({grupo:o.grupoId,opcion:o.id})),extras:l.extras.map(x=>Number.isInteger(x.cantidad)?{id:x.id,cantidad:x.cantidad}:x.id),nota:l.nota||''})),limpiar:()=>{pedido.lineas=[];pintarPedido();}});return;}
    if (!consulta && pedidoSoloMandaditos()) modoEntrega = 'domicilio';
    const contenedor=origen?.closest?.('.pedido-resumen-modal')||document.getElementById('comida-pedido');
    if(!consulta&&!digital(n)&&(!nombrePedido.trim()||(!pedidoDirecto()&&!telefonoPedido.trim())||modoEntrega!=='recoger'&&!entregaPedido.trim())){const campo=contenedor?.querySelector(!nombrePedido.trim()?'[data-cliente-pedido]':(!pedidoDirecto()&&!telefonoPedido.trim())?'[data-telefono-pedido]':'[data-entrega-pedido]');campo?.focus();campo?.reportValidity();return;}
    if(!consulta&&!digital(n)&&!privacidadPedidoAceptada){alert('Confirma que leíste el Aviso de Privacidad para continuar.');contenedor?.querySelector('[data-privacidad-pedido]')?.focus();return;}
    if(!consulta&&!opcionesPago(n).includes(pagoPedido)){alert('Elige cómo prefieres pagar antes de realizar el pedido.');return;}
    let solicitudApoyo='';
    if(!consulta&&!digital(n)&&!pedidoDirecto()&&modoEntrega!=='recoger'){
      try{
        const r=await fetch('https://gyvoyzxsgckpfkagzjtf.supabase.co/rest/v1/rpc/exhibicion_promocion_publica',{method:'POST',headers:{apikey:'sb_publishable_i9NtjLajxExcefezErM2wQ_JDHUPvlD','Content-Type':'application/json'},body:'{}',cache:'no-store',signal:AbortSignal.timeout(10000)});
        if(!r.ok)throw Error();const oferta=await r.json();
        if(!Number.isInteger(oferta.porcentaje)||oferta.porcentaje<0||oferta.porcentaje>100||!Array.isArray(oferta.negocios))throw Error();
        if(oferta.porcentaje>0&&pedido.lineas.every(l=>oferta.negocios.includes(dueno(l).slug)))solicitudApoyo='🎉 Quiero solicitar el '+oferta.porcentaje+'% de descuento en el servicio a domicilio con Mandaditos.\n📍 Dentro de Frontera Comalapa. Confírmenme el costo del servicio y el descuento antes de realizar el pedido.';
      }catch{alert('No pudimos comprobar la promoción de Mandaditos. Vuelve a pulsar Realizar pedido para preparar tu WhatsApp con la promoción vigente.');return;}
    }
    const pedidoComidaRecepcion=!consulta&&!menuLocal&&esComida(n);
    const enviarRecepcion=pedidoComidaRecepcion||(!consulta&&!digital(n)&&modoEntrega!=='recoger'&&!pedidoDirectoPorConfirmar()&&(pedidoSoloMandaditos()||modoEntrega==='mandaditos'||gruposPedido().length>1||(n.delivery===true&&n.tipoDelivery!=='gratis')));
    if(enviarRecepcion) await window.ContactosExhibicion?.lista;
    const numero=String(enviarRecepcion?window.ContactosExhibicion?.actual?.mandaditos?.numero||'':n.whatsapp||'').replace(/\D/g,'');
    const normal=window.ContactosExhibicion?.numero(numero)||(numero.length===10?'52'+numero:numero);
    if(!/^\d{11,15}$/.test(normal)){alert(enviarRecepcion ? 'No pudimos cargar el WhatsApp de Mandaditos. Actualiza la página e inténtalo de nuevo.' : 'Este negocio todavía no tiene un WhatsApp válido configurado. Usa su botón de llamada.');return;}
    let mensaje=digital(n)?(consulta?`Hola, estoy viendo el catálogo de ${n.nombre}. Quiero información sobre sus servicios digitales.`:mensajeDigital(pedido.lineas,total())):consulta?`Hola, estoy viendo ${n.nombre} en Exhibición Frontera Comalapa. ¿Qué más tienen disponible hoy?`:mensajeComida();
    if(!consulta&&entregaPropia())mensaje=mensajeEntregaPropia(n);
    else if(!consulta&&pedidoDirectoPorConfirmar()){
      const entrega=modoEntrega==='recoger'?'Pasaré a recoger el pedido.':'Dirección: '+entregaPedido.trim()+'\n¿Me confirman el costo de entrega?';
      mensaje='Hola, quiero realizar un pedido de '+n.nombre+'.\nCliente: '+nombrePedido.trim()+'\n\n'+pedido.lineas.map(l=>textoLineaPedido(l,pedido.lineas.length>1)).join('\n\n')+'\n\nTotal de productos: '+dinero(total())+'\n'+entrega+'\n'+textoPago(pagoPedido);
    }
    else if(!consulta)mensaje+='\n\n'+textoPago(pagoPedido)+(pagoPedido==='Transferencia'||pagoPedido==='Depósito'?'\n¿Me confirmas el total y los datos de pago?':'');
    if(solicitudApoyo)mensaje+='\n\n'+solicitudApoyo;
    if(mensaje.length>6000){alert('El pedido es demasiado largo para WhatsApp. Reduce las indicaciones o los productos distintos.');return;}
    if(!consulta&&!digital(n)&&!pedidoDirecto()){
      const solicitud={privacidad:{aviso:'2026-11-09',aceptado:true,aceptado_en:new Date().toISOString()},telefono:telefonoPedido,cliente:nombrePedido.trim(),entrega:modoEntrega==='mandaditos'?'domicilio':modoEntrega,pago:pagoPedido.startsWith('Transferencia')?'transferencia':'efectivo',pago_al_recibir:pagoPedido==='Transferencia al recibir',direccion:entregaPedido,cupon:cuponVigente()?.codigo||'',promociones:promocionesPedidoAplicadas(),total_esperado:total(),lineas:pedido.lineas.map(l=>({negocio:dueno(l).slug,producto:l.producto.id,cantidad:l.cantidad,opciones:(l.opciones||[]).map(o=>({grupo:o.grupoId,opcion:o.id})),extras:l.extras.map(x=>Number.isInteger(x.cantidad)?{id:x.id,cantidad:x.cantidad}:x.id),nota:l.nota||''}))};
      if(solicitudApoyo)solicitud.apoyo_solicitado=solicitudApoyo;
      const abrir=()=>window.PedidosExhibicion.abrir({solicitud,numero:normal,mensaje,contenedor});
      if(window.PedidosExhibicion?.version===25){abrir();return;}
      const carga=document.createElement('script');carga.src='/pedidos-publicos.js?v=25';carga.onload=abrir;carga.onerror=()=>alert('No se pudo cargar el registro del pedido. Revisa tu conexión y vuelve a intentarlo.');document.head.append(carga);return;
    }
    window.open('https://api.whatsapp.com/send?phone='+normal+'&text='+encodeURIComponent(mensaje),'_blank','noopener,noreferrer');
  }
  document.addEventListener('click',e=>{
    const modo=e.target.closest('button[data-modo-entrega]');if(modo){if(!modo.disabled)modo.dispatchEvent(new Event('change',{bubbles:true}));return;}
    const b=e.target.closest('[data-pedido-accion]');if(!b)return;
    const accion=b.dataset.pedidoAccion;const linea=pedido.lineas.find(l=>l.id===b.dataset.linea);
    if(accion==='ver'){verPedido(b);return;}
    if(accion==='enviar'){whatsapp(pedido.negocio,false,b);return;}
    if(accion==='editar'&&linea){configurar(dueno(linea),linea.producto,b,linea);return;}
    if(accion==='vaciar'){if(!confirm('¿Vaciar todo el pedido?'))return;pedido.lineas=[];pagoPedido='';}
    if(linea && (accion==='quitar' || (accion==='menos' && linea.cantidad===1)) && !confirm('¿Quitar del pedido esta preparación de '+linea.producto.nombre+'?')) return;
    if(linea){if(accion==='mas')linea.cantidad=Math.min(99,linea.cantidad+1);if(accion==='menos')linea.cantidad--;if(accion==='quitar')linea.cantidad=0;pedido.lineas=pedido.lineas.filter(l=>l.cantidad>0);}
    normalizarPedido();pintarPedido();
  });

  function abrirFoto(p,origen,esDigital=false) {
    document.getElementById('comida-visor')?.remove();
    const dialog=document.createElement('dialog');dialog.id='comida-visor';dialog.className='comida-visor';
    dialog.setAttribute('aria-labelledby','comida-visor-titulo');
    dialog.innerHTML='<button type="button" class="comida-visor-cerrar" aria-label="Cerrar foto">Cerrar ×</button><h2 id="comida-visor-titulo"></h2><img class="comida-foto-grande"><p class="comida-visor-precio"></p>';
    dialog.querySelector('h2').textContent=p.nombre;
    const img=dialog.querySelector('img');if(window.FotosR2Comida)window.FotosR2Comida.asignar(img,imagen(p.foto));else img.src=imagen(p.foto);img.alt=p.nombre;
    img.addEventListener('error',()=>{img.hidden=true;const aviso=document.createElement('p');aviso.textContent='No se pudo cargar la foto.';img.after(aviso);});
    dialog.querySelector('.comida-visor-precio').textContent=p.precioPendiente===true&&p.precio===0?'Precio por confirmar':dinero(Math.round(p.precio*100));
    if(esDigital) dialog.insertAdjacentHTML('beforeend', informacionDigital(p));
    const ingredientes=typeof p.ingredientes==='string'?p.ingredientes.trim():'';
    if(ingredientes && !String(p.id||'').startsWith('pollos-y-costillas-las-brasas-')){
      const detalles=document.createElement('details');detalles.className='comida-ingredientes';
      const boton=document.createElement('summary');boton.textContent=esDigital?'Detalles del servicio':'Ingredientes';
      const texto=document.createElement('p');texto.textContent=ingredientes;detalles.append(boton,texto);dialog.append(detalles);
    }
    const overflow=document.body.style.overflow;
    dialog.addEventListener('close',()=>{document.body.style.overflow=overflow;dialog.remove();if(origen.isConnected)origen.focus({preventScroll:true});},{once:true});
    dialog.querySelector('button').onclick=()=>dialog.close();
    dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
    document.body.append(dialog);dialog.showModal();document.body.style.overflow='hidden';
  }
  let observadorFotosMenu;
  function conectar(n) {
    observadorFotosMenu?.disconnect();
    const fotos=document.querySelectorAll('.comida-menu img[data-foto-menu]');
    const cargar=img=>{if(!img.dataset.fotoMenu)return;img.loading='eager';img.decoding='async';img.src=img.dataset.fotoMenu;delete img.dataset.fotoMenu;};
    if('IntersectionObserver' in window){
      observadorFotosMenu=new IntersectionObserver((entries,observer)=>{for(const entry of entries){if(entry.isIntersecting){cargar(entry.target);observer.unobserve(entry.target);}}},{threshold:0,rootMargin:'100px 0px'});
      fotos.forEach(img=>observadorFotosMenu.observe(img));
    }else fotos.forEach(img=>{img.loading='lazy';img.src=img.dataset.fotoMenu;delete img.dataset.fotoMenu;});
    negocioVisible=n;
    window.MejorasExhibicion?.perfil(n);
    const el=document.querySelector('.comida-menu');pintarPedido();if(!el)return;
    if (n.tipoCatalogo !== 'carta' || n.whatsapp) {
      const consulta=document.createElement('button');consulta.type='button';consulta.textContent='Preguntar qué más hay disponible';consulta.onclick=()=>whatsapp(n,true);el.append(consulta);
    }
    el.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-pedido-especial')){abrirPedidoEspecial(n,b);return;}
      if(b.dataset.verProducto){const p=productos(n).find(p=>p.id===b.dataset.verProducto);if(p)abrirFoto(p,b,digital(n));return;}
      if(b.dataset.agregarProducto){const p=productos(n).find(p=>p.id===b.dataset.agregarProducto);if(p)configurar(n,p,b);}
    });
  }
  let observadorFotosCarrusel;
  function carrusel(lista) {
    observadorFotosCarrusel?.disconnect();
    window.MejorasExhibicion?.ofertas(lista);
    window.__listaOfertasProductos=lista;
    const seccion=document.getElementById('comida-inicio');if(!seccion)return;
    const charola=p=>p.disponible!==false && !p.soloInformativo && imagen(p.foto) &&
      /\bcharol(?:a|ita)s?\b/i.test([p.nombre,p.seccion].join(' '));
    const destacadas=[];
    const grupos=lista.filter(n=>n.categoria==='comida' && n.activo!==false).map(n=>{
      const carta=productos(n);
      const opciones=carta.filter(charola);
      const primera=opciones[Math.floor(Math.random()*opciones.length)];
      if(primera)destacadas.push({n,p:primera});
      return carta.filter(p=>p!==primera && (charola(p) ||
        (n.slug==='restaurante-shangai'?p.enCarrusel===true:p.enCarrusel!==false))).map(p=>({n,p}));
    });
    for(let i=destacadas.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [destacadas[i],destacadas[j]]=[destacadas[j],destacadas[i]];
    }
    const items=destacadas.slice();
    for(let i=0;grupos.some(g=>g[i]);i++)grupos.forEach(g=>{if(g[i])items.push(g[i]);});
    seccion.hidden=!items.length;if(!items.length)return;
    const tarjetas=items.map(({n,p})=>`<a href="?negocio=${encodeURIComponent(n.slug)}&producto=${encodeURIComponent(p.id)}" class="comida-producto comida-carrusel-producto" data-slug="${escapar(n.slug)}" data-producto="${escapar(p.id)}">${foto(p,n).replace(/(<img\b[^>]*?)\bsrc=/i,'$1data-foto-carrusel=')}<strong>${escapar(p.nombre)}</strong><span>${escapar(n.nombre)} · ${dinero(Math.round(p.precio*100))}</span></a>`).join('');
    seccion.innerHTML=`<div class="comida-cabecera"><div><h2>¿Qué se te antoja hoy?</h2><p>Descubre el menú de los negocios de aquí.</p></div></div><div class="comida-carrusel" aria-label="Productos de negocios de comida"><div class="comida-carrusel-track">${tarjetas}${tarjetas}</div></div>`;

    const fila=seccion.querySelector('.comida-carrusel');
    const track=seccion.querySelector('.comida-carrusel-track');
    const originales=Array.from(track.querySelectorAll('a')).slice(0,items.length);
    track.querySelectorAll('a').forEach((enlace,i)=>{
      const item=items[i%items.length];
      enlace.addEventListener('click',e=>{
        if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('comida-abrir',{detail:{slug:item.n.slug,productoId:item.p.id}}));
      });
    });

    const cargarFoto=tarjeta=>{const img=tarjeta.querySelector('img[data-foto-carrusel]');if(!img)return;img.loading='eager';img.decoding='async';img.src=img.dataset.fotoCarrusel;delete img.dataset.fotoCarrusel;};
    if('IntersectionObserver' in window){
      observadorFotosCarrusel=new IntersectionObserver((entries,observer)=>{for(const entry of entries){if(entry.isIntersecting){cargarFoto(entry.target);observer.unobserve(entry.target);}}},{threshold:0});
      track.querySelectorAll('a').forEach(t=>observadorFotosCarrusel.observe(t));
    }else{
      track.querySelectorAll('img[data-foto-carrusel]').forEach(img=>{img.loading='lazy';img.src=img.dataset.fotoCarrusel;delete img.dataset.fotoCarrusel;});
    }
    let pausa=false;
    let raf=0,ultimo=0,anchoCiclo=0;
    const visible=()=>{const r=fila.getBoundingClientRect();return fila.isConnected&&r.width>0&&r.height>0&&r.bottom>0&&r.top<window.innerHeight&&r.right>0&&r.left<window.innerWidth&&fila.checkVisibility?.({checkVisibilityCSS:true})!==false;};
    let inicioAleatorio=0;
    if(!destacadas.length && items.length>1){
      if(globalThis.crypto?.getRandomValues){
        const r=new Uint32Array(1);crypto.getRandomValues(r);inicioAleatorio=r[0]%items.length;
      }else inicioAleatorio=Math.floor(Math.random()*items.length);
    }
    const medir=()=>{
      if(!originales.length)return;
      const clonPrimero=track.querySelectorAll('a')[items.length];
      anchoCiclo=clonPrimero?clonPrimero.offsetLeft-originales[0].offsetLeft:track.scrollWidth/2;
    };
    const colocarInicio=()=>{
      if(!originales.length)return;
      const destino=originales[inicioAleatorio];
      if(destino)fila.scrollLeft=Math.max(0,destino.offsetLeft-originales[0].offsetLeft);
    };
    const animar=tiempo=>{
      if(!ultimo)ultimo=tiempo;
      const dt=Math.min(50,tiempo-ultimo);ultimo=tiempo;
      if(!fila.isConnected)return;
      if(!pausa&&!document.hidden&&visible()&&anchoCiclo>0){
        fila.scrollLeft+=dt*0.070;
        if(fila.scrollLeft>=anchoCiclo)fila.scrollLeft-=anchoCiclo;
      }
      raf=requestAnimationFrame(animar);
    };
    const pausar=()=>{pausa=true;};
    const reanudar=()=>{pausa=false;};
    fila.addEventListener('mouseenter',pausar);
    fila.addEventListener('mouseleave',reanudar);
    fila.addEventListener('focusin',pausar);
    fila.addEventListener('focusout',e=>{if(!fila.contains(e.relatedTarget))reanudar();});
    let reanudarTouch;
    fila.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){pausar();clearTimeout(reanudarTouch);}});
    const finTouch=()=>{clearTimeout(reanudarTouch);reanudarTouch=setTimeout(reanudar,700);};
    fila.addEventListener('pointerup',finTouch);fila.addEventListener('pointercancel',finTouch);
    document.addEventListener('visibilitychange',()=>{ultimo=0;});
    addEventListener('resize',()=>{medir();if(anchoCiclo&&fila.scrollLeft>=anchoCiclo)fila.scrollLeft%=anchoCiclo;},{passive:true});
    requestAnimationFrame(()=>{medir();colocarInicio();raf=requestAnimationFrame(animar);});
  }
  setInterval(()=>{
    if(pedido.lineas.length)pintarPedido();
    document.querySelectorAll('.pedido-configurar form').forEach(f=>f.dispatchEvent(new Event('input')));
    if(window.__listaOfertasProductos)window.MejorasExhibicion?.ofertas(window.__listaOfertasProductos);
  },30000);
  document.addEventListener('mesa-visita',()=>{if(pedido.lineas.length)pintarPedido();});
  // Mantiene una sola sección abierta dentro de cada menú, sin tocar el carrito.
  document.addEventListener('toggle', event => {
    const abierta = event.target;
    if (!(abierta instanceof HTMLDetailsElement) || !abierta.matches('.comida-seccion') || !abierta.open) return;
    const menuActual = abierta.closest('.comida-menu');
    if (!menuActual) return;
    menuActual.querySelectorAll('.comida-seccion[open]').forEach(otra => {
      if (otra !== abierta) otra.open = false;
    });
    requestAnimationFrame(() => {
      if (!abierta.isConnected || !abierta.open) return;
      const titulo = abierta.querySelector('summary');
      if (!titulo) return;
      const posicion = titulo.getBoundingClientRect();
      if (posicion.top < 0 || posicion.bottom > window.innerHeight) {
        titulo.scrollIntoView({block: 'start', behavior: 'instant'});
      }
    });
  }, true);
  window.ComidaExhibicion={menu,conectar,carrusel,productos,dinero,imagen,mensajeDigital,textoLineaPedido};
})();

