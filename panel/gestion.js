'use strict';
let modulo='negocios',filasGestion=[],menusGestion=[],empenosGestion=[],registrosGestion=[],editandoGestion=null,lectoresGestion=[],archivosGestion=[],cacheSubidas=new WeakMap();
const modulosGestion={negocios:['🏪 Negocios','Activa, pausa o edita los datos y fotos. Para productos, abre el editor del menú o catálogo.'],propiedades:['🏡 Propiedades','Publica propiedades con fotos, características y contacto.'],destacados:['⭐ Destacados','Anuncios de negocios, separados de las promociones de productos.'],principal:['📣 Anuncio principal','Configura las tarjetas que aparecen en la publicidad principal.'],categorias:['🗂️ Categorías','Organiza las categorías de la página.'],contactos:['📞 Contactos','WhatsApp de compras en línea, mandaditos, paquetería y taxis.']};
const contactosPlataformas={shein:'SHEIN',temu:'Temu',tiktok:'TikTok Shop',amazon:'Amazon',mercadolibre:'Mercado Libre',aliexpress:'AliExpress',mandaditos:'Mandaditos',paqueteria:'Paquetería',taxi:'Taxi'};
const perfilar=m=>({id:m.slug,revision:m.revision,contenido:m.original,menu:true});
function estadoRegistroGestion(d){if(d.activo===false||d.eliminada===true)return '⏸️ Pausado / oculto';const hoy=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());if(d.fechaFin&&d.fechaFin<hoy)return '🗓️ Finalizó el '+d.fechaFin;if(d.fechaInicio&&d.fechaInicio>hoy)return '🗓️ Programado desde '+d.fechaInicio;return '🟢 Activo';}
function seccionGestion(t){const z=nodo('section',undefined,'gestion-grupo');z.append(nodo('h3',t));el('campos-gestion').append(z);return z;}
function campoGestion(z,obj,k,label,tipo='text',opciones=null){let input;if(opciones){const l=nodo('label',label);input=nodo('select');input.id='gestion-'+lectoresGestion.length;l.htmlFor=input.id;for(const[v,t]of opciones){const o=nodo('option',t);o.value=v;input.append(o);}z.append(l,input);}else input=entrada(z,'gestion-'+lectoresGestion.length,label,tipo);if(tipo==='checkbox')input.checked=obj[k]===true;else input.value=obj[k]??'';if(tipo==='number'){input.min=0;input.step='.01';}lectoresGestion.push(()=>{obj[k]=tipo==='checkbox'?input.checked:tipo==='number'?(input.value===''?'':Number(input.value)):input.value.trim();});return input;}
function campoLista(z,obj,k,label){const d={valor:(obj[k]||[]).join('\n')};const i=campoGestion(z,d,'valor',label+' · uno por renglón','textarea');lectoresGestion.push(()=>obj[k]=d.valor.split('\n').map(x=>x.trim()).filter(Boolean));return i;}
function fotosGestion(z,obj,k,label,multiple=false,resolver=null){const input=entrada(z,'fotos-'+k+'-'+archivosGestion.length,label,'file');input.accept='image/jpeg,image/png,image/webp';input.multiple=multiple;const vistas=nodo('div',undefined,'gestion-fotos');z.append(vistas);function ver(){vistas.replaceChildren();const fotos=multiple?obj[k]||[]:obj[k]?[obj[k]]:[];for(const src of fotos){const img=nodo('img');img.src=resolver?resolver(src):src.startsWith('imagenes/')?location.origin+'/'+src:src;img.alt=label;vistas.append(img);}if(input.files.length)vistas.append(nodo('p',input.files.length+' foto(s) nueva(s) seleccionada(s). Se publican al guardar.'));}ver();input.onchange=ver;archivosGestion.push({input,obj,k,multiple});const b=nodo('button','Quitar '+label.toLowerCase(),'secundario');b.type='button';b.onclick=()=>{if(!confirm('¿Quitar las fotos de este campo? Podrás volver a subirlas.'))return;obj[k]=multiple?[]:'';input.value='';ver();};z.append(b);}
function listaDetalles(z,obj,k,titulo,claves){const bloque=nodo('section');bloque.append(nodo('h4',titulo));const cont=nodo('div'),agregar=nodo('button','＋ Agregar','secundario');agregar.type='button';const filas=[];function fila(item={}){const d={...item},b=nodo('div',undefined,'gestion-grupo');for(const[key,label]of claves)campoGestion(b,d,key,label,['descripcion','respuesta'].includes(key)?'textarea':'text');const quitar=nodo('button','Quitar','secundario');quitar.type='button';const f={d,activo:true};filas.push(f);quitar.onclick=()=>{f.activo=false;b.hidden=true;};b.append(quitar);cont.append(b);}for(const d of obj[k]||[])fila(d);agregar.onclick=()=>fila();bloque.append(cont,agregar);z.append(bloque);lectoresGestion.push(()=>obj[k]=filas.filter(f=>f.activo).map(f=>f.d));}
function horariosGestion(z,obj){const h=structuredClone(obj.horarios||{});for(const dia of dias){const d=h[dia]||{modo:'cerrado',turnos:[]},g=nodo('section',undefined,'gestion-grupo');g.append(nodo('h4',dia[0].toUpperCase()+dia.slice(1)));campoGestion(g,d,'modo','Horario', 'text',[['sin_confirmar','Sin confirmar'],['abierto','Abierto'],['cerrado','Cerrado'],['24h','24 horas']]);const turnos=[...(d.turnos||[])];for(let j=0;j<2;j++){const turno=turnos[j]||{inicio:'',fin:''};const r=nodo('div',undefined,'gestion-horario');campoGestion(r,turno,'inicio','Turno '+(j+1)+' · abre','time');campoGestion(r,turno,'fin','Cierra','time');g.append(r);turnos[j]=turno;}lectoresGestion.push(()=>{d.turnos=turnos.filter(t=>t.inicio&&t.fin);if(d.modo==='abierto'&&!d.turnos.length)throw Error('Completa un turno para '+dia+'.');h[dia]=d;});z.append(g);}lectoresGestion.push(()=>obj.horarios=h);}
let perfilGestionSolicitado = new URLSearchParams(location.search).get('editar');
async function cargarGestion() {
  [menusGestion, registrosGestion, empenosGestion] = await Promise.all([
    api('/rest/v1/piloto_menus_completos?select=slug,original,revision,plan&order=slug'),
    api('/rest/v1/sitio_registros?select=*&order=orden,id'),
    api('/rest/v1/empeno_perfiles?order=nombre')
  ]);
  pintarGestion();
  aviso('Contenido actualizado.');
  if (perfilGestionSolicitado) {
    const fila = filasGestion.find(f => f.id === perfilGestionSolicitado && f.empeno);
    perfilGestionSolicitado = null;
    if (fila) abrirGestion(fila);
  }
}

function filasNegociosGestion(esPropiedad) {
  const filas = menusGestion.filter(m => Boolean(m.original.propiedad) === esPropiedad).map(perfilar);
  if (!esPropiedad) {
    filas.push(...empenosGestion.map(perfil => ({id: perfil.slug, contenido: perfil, empeno: true})));
  }
  return filas.sort((a, b) => a.id.localeCompare(b.id, 'es'));
}

function enlaceEmpenoGestion(fila, texto, seccion) {
  const enlace = nodo('a', texto, 'enlace-boton');
  const parametros = new URLSearchParams({negocio: fila.id, administracion: '1'});
  enlace.href = 'dueno.html?' + parametros + '#' + seccion;
  return enlace;
}

function botonPausarGestion(fila) {
  const d = fila.contenido;
  const oculto = d.activo === false || d.eliminada === true;
  const boton = nodo('button', oculto ? '▶️ Reactivar' : '⏸️ Pausar', 'secundario');
  boton.type = 'button';
  boton.onclick = () => tarea(async () => {
    const accion = oculto ? '¿Reactivar ' : '¿Pausar ';
    if (!confirm(accion + (d.nombre || d.titulo || fila.id) + '? Se conservan sus datos.')) return;

    if (fila.empeno) {
      const filtro = 'slug=eq.' + encodeURIComponent(fila.id) + '&activo=eq.' + !oculto;
      const filas = await api('/rest/v1/empeno_perfiles?' + filtro, {method: 'PATCH', datos: {activo: oculto}});
      if (!filas?.length) {
        await cargarGestion();
        throw Error('El estado del negocio cambió. Revisa el listado antes de continuar.');
      }
    } else {
      const datos = {...d, activo: oculto};
      if (modulo === 'categorias') datos.eliminada = !datos.activo;
      await guardarFilaGestion(fila, datos);
    }
    await cargarGestion();
    aviso(oculto ? 'Registro reactivado.' : 'Registro pausado. Sus datos se conservan.');
  });
  return boton;
}

function cambiarModuloGestion(m){if(editandoGestion&&!confirm('¿Cerrar esta edición sin guardar?'))return;modulo=m;el('buscar').value='';editandoGestion=null;el('zona-editor').hidden=true;location.hash=m;pintarGestion();}
function pintarGestion(){const nav=el('modulos');nav.replaceChildren();for(const[k,[nombre]]of Object.entries(modulosGestion)){const b=nodo('button',nombre,'secundario');b.type='button';if(k===modulo)b.setAttribute('aria-current','page');b.onclick=()=>cambiarModuloGestion(k);nav.append(b);}el('titulo-modulo').textContent=modulosGestion[modulo][0];el('ayuda-modulo').textContent=modulosGestion[modulo][1];el('guia-carrusel').hidden=modulo!=='negocios';el('nuevo').hidden=modulo==='contactos';el('buscar').hidden=modulo==='contactos';const q=el('buscar').value.toLocaleLowerCase('es');filasGestion=['negocios','propiedades'].includes(modulo)?filasNegociosGestion(modulo==='propiedades'):registrosGestion.filter(r=>r.tipo===modulo);const lista=el('lista-gestion');lista.replaceChildren();if(modulo==='contactos'){const fila=filasGestion.find(r=>r.id==='config');if(!fila){lista.append(nodo('p','No se pudo cargar la configuración de contactos. Pulsa Actualizar para reintentar.'));return;}mostrarModoPruebaContactos(lista,fila);for(const[k,label]of Object.entries(contactosPlataformas)){const c=fila.contenido[k]||{},a=nodo('article'),info=nodo('div');info.append(nodo('strong',label),nodo('p',c.numero||'Sin número configurado'),nodo('p',['mandaditos','paqueteria'].includes(k)?'Número que recibe las solicitudes':c.activo===false?'⏸️ Botón oculto':'🟢 Botón visible'));const b=nodo('button','✏️ Cambiar número','secundario');b.type='button';b.onclick=()=>abrirGestion(fila,k);a.append(info,b);lista.append(a);}lista.append(nodo('p','Al cambiar un número puedes revisar los demás contactos y desmarcar Habilitado para ocultar los botones de las tiendas o del taxi. Puedes reactivarlos después.'));return;}for(const fila of filasGestion.filter(r=>JSON.stringify([r.contenido.nombre,r.contenido.titulo,r.id]).toLocaleLowerCase('es').includes(q)||modulo==='contactos')){
  const d=fila.contenido,a=nodo('article'),imgsrc=fila.empeno&&d.logo?window.EmpenoExhibicion.foto(fila.id,d.logo):d.logo||d.imagen;if(imgsrc){const img=nodo('img');img.src=imgsrc.startsWith('imagenes/')?location.origin+'/'+imgsrc:imgsrc;img.alt=d.nombre||d.titulo||'';a.append(img);}const texto=nodo('div');texto.append(nodo('strong',d.nombre||d.titulo||(modulo==='contactos'?'Números de los servicios':fila.id)),nodo('p',modulo==='contactos'?'WhatsApp de cada servicio':estadoRegistroGestion(d)));a.append(texto);
  if (fila.empeno) {
    const editar = nodo('button', '✏️ Editar', 'secundario');
    editar.type = 'button';
    editar.onclick = () => abrirGestion(fila);
    a.append(editar, enlaceEmpenoGestion(fila, 'Editar catálogo', 'catalogo-negocio'), botonPausarGestion(fila));
    lista.append(a);
    continue;
  }
  const editar=nodo('button','✏️ Editar','secundario');editar.onclick=()=>abrirGestion(fila);a.append(editar);if(fila.menu&&fila.id==='cueto-sax'){const perfil=nodo('a','Administrar perfil especial','enlace-boton');perfil.href='dueno.html?negocio=cueto-sax';a.append(perfil);}if(fila.menu&&!d.propiedad&&!['dental','servicios','artista'].includes(d.tipoCatalogo)){const enlace=nodo('a',d.tipoCatalogo==='visual'?'Editar catálogo':'🍽️ Editar menú','enlace-boton');enlace.href='menu-completo.html?negocio='+encodeURIComponent(fila.id);a.append(enlace);}if(modulo!=='contactos')a.append(botonPausarGestion(fila));lista.append(a);}if(!lista.children.length)lista.append(nodo('p','Todavía no hay registros con esa búsqueda.'));}
function datosPerfilPermitidos(d){const permitidos=['nombre','slug','categoria','slogan','descripcion','telefono','whatsapp','direccion','maps','facebook','instagram','tiktok','sitioWeb','video','banner','logo','galeria','catalogoGaleria','mostrarGaleria','servicios','palabrasClave','activo','verificado','delivery','tipoDelivery','horarios','horario','propiedad','tipoCatalogo','id','fechaRegistro'];return Object.fromEntries(Object.entries(d).filter(([k])=>permitidos.includes(k)));}
function editorPerfilEmpenoGestion(d) {
  const datos = seccionGestion('🏪 Datos del negocio');
  campoGestion(datos,d,'nombre','Nombre').required = true;
  const slug = entrada(datos,'empeno-slug-gestion','Identificador del enlace · ejemplo: mi-negocio');
  slug.value = d.slug;
  slug.readOnly = true;
  const opciones = registrosGestion.filter(r => r.tipo === 'categorias').map(r => [r.id,r.contenido.nombre]);
  if (!opciones.some(([id]) => id === d.categoria)) opciones.push([d.categoria,d.categoria]);
  campoGestion(datos,d,'categoria','Categoría','text',opciones).required = true;
  campoGestion(datos,d,'rubro','Frase corta').required = true;
  campoGestion(datos,d,'descripcion','Descripción','textarea');
  campoGestion(datos,d,'activo','Visible en la página','checkbox');
  campoGestion(datos,d,'verificado','Insignia de negocio verificado','checkbox');

  const contacto = seccionGestion('📞 Contacto y ubicación');
  for (const [key, label] of [['telefono','Teléfono'],['whatsapp','WhatsApp']]) {
    const input = campoGestion(contacto,d,key,label,'tel');
    input.pattern = '[0-9]{10}';
    input.required = true;
  }
  campoGestion(contacto,d,'direccion','Dirección');
  for (const [key, label] of [['facebook','Nombre en Facebook'],['instagram','Nombre en Instagram'],['tiktok','Nombre en TikTok']]) {
    campoGestion(contacto,d,key,label);
  }

  for (const [key, label] of [['maps_url','Enlace de Google Maps'],['facebook_url','Enlace de Facebook'],
    ['instagram_url','Enlace de Instagram'],['tiktok_url','Enlace de TikTok']]) {
    const input = campoGestion(contacto,d,key,label,'url');
    input.pattern = 'https?://.+';
    input.maxLength = 1000;
  }

  const fotos = seccionGestion('📷 Fotos oficiales');
  const resolver = nombre => window.EmpenoExhibicion.foto(d.slug,nombre);
  fotosGestion(fotos,d,'logo','Foto de perfil / logo',false,resolver);
  fotosGestion(fotos,d,'banner','Foto de portada',false,resolver);

  const horario = seccionGestion('🕒 Horario de atención');
  window.EmpenoExhibicion.dias.forEach((dia,i) => {
    campoGestion(horario,d.horarios,i,dia).required = true;
  });

  const botones = seccionGestion('Botones del perfil');
  campoGestion(botones,d,'cotizar_texto','Texto del botón de cotización').required = true;
  campoGestion(botones,d,'cotizar_mensaje','Mensaje de cotización en WhatsApp','textarea').required = true;
  campoGestion(botones,d,'catalogo_texto','Texto del botón para ver el catálogo').required = true;
}
async function guardarFilaGestion(fila,d){
 if(fila.empeno) {
   const campos = ['nombre','categoria','rubro','descripcion','activo','verificado','telefono','whatsapp','direccion','horarios','facebook','tiktok','instagram',
     'cotizar_texto','cotizar_mensaje','catalogo_texto','logo','banner','maps_url','facebook_url','instagram_url','tiktok_url'];
   const cambios = Object.fromEntries(campos.filter(k => JSON.stringify(d[k]) !== JSON.stringify(fila.contenido[k])).map(k => [k,d[k]]));
   if (Object.keys(cambios).length) {
     const filas = await api('/rest/v1/empeno_perfiles?slug=eq.'+encodeURIComponent(fila.id),{method:'PATCH',datos:cambios});
     if (!filas?.length) throw Error('No se pudo guardar el perfil.');
   }
   return;
 }
if(modulo==='categorias')d.eliminada=d.activo===false;if(fila.menu)return api('/rest/v1/rpc/sitio_perfil_guardar',{method:'POST',datos:{negocio:d.slug,version:fila.revision,datos:datosPerfilPermitidos(d)}});return api('/rest/v1/rpc/sitio_registro_guardar',{method:'POST',datos:{seccion:modulo,registro:fila.id,version:fila.revision,datos:d}});}
function abrirGestion(fila,contacto=null){let irAContacto=null;if(editandoGestion&&!confirm('¿Cerrar esta edición sin guardar?'))return;lectoresGestion=[];archivosGestion=[];const d=structuredClone(fila.contenido);if(fila.menu){d.activo??=true;d.mostrarGaleria??=true;}if(modulo==='categorias')d.activo=d.activo!==false&&d.eliminada!==true;editandoGestion={fila,d};el('campos-gestion').replaceChildren();el('preview-gestion').replaceChildren();el('zona-editor').hidden=false;el('titulo-editor').textContent=(fila.revision||fila.empeno?'✏️ Editar: ':'＋ Crear: ')+(d.nombre||d.titulo||modulosGestion[modulo][0]);
 if(fila.empeno)editorPerfilEmpenoGestion(d);
 else if(fila.menu){const z=seccionGestion(d.propiedad?'🏡 Datos de la propiedad':'🏪 Datos del negocio');campoGestion(z,d,'nombre','Nombre').required=true;const slug=campoGestion(z,d,'slug','Identificador del enlace · ejemplo: mi-negocio');slug.required=true;slug.pattern='[a-z0-9]+(-[a-z0-9]+)*';slug.readOnly=fila.revision>0;if(!fila.revision){let manual=false;slug.addEventListener('input',()=>manual=true);el('gestion-0').addEventListener('input',()=>{if(!manual)slug.value=el('gestion-0').value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');});}if(!d.propiedad){campoGestion(z,d,'categoria','Categoría','text',registrosGestion.filter(r=>r.tipo==='categorias').map(r=>[r.id,r.contenido.nombre]));campoGestion(z,d,'slogan','Frase corta');}campoGestion(z,d,'descripcion','Descripción','textarea');campoGestion(z,d,'activo','Visible en la página','checkbox');if(!d.propiedad)campoGestion(z,d,'verificado','Insignia de negocio verificado','checkbox');
 const c=seccionGestion('📞 Contacto, ubicación y video');for(const[k,t]of Object.entries(campos))if(d.propiedad?['telefono','whatsapp','direccion','maps','video'].includes(k):!['slogan','descripcion','servicios','palabrasClave'].includes(k))campoGestion(c,d,k,t,['maps','facebook','instagram','tiktok','sitioWeb','video'].includes(k)?'url':'text');if(!d.propiedad){editorConsultorio(c,d);campoLista(c,d,'palabrasClave','Palabras de búsqueda');campoGestion(c,d,'delivery','Ofrece entrega a domicilio','checkbox');campoGestion(c,d,'tipoDelivery','Servicio de entrega','text',[['','Sin especificar'],['mandaditos','Mandaditos · Costo por confirmar'],['gratis','Envío gratis · Lo entrega el negocio'],['propio','Entrega propia del negocio']]);}
 const fotos=seccionGestion('📷 Fotos · elige archivos, sin carpetas');fotosGestion(fotos,d,'logo','Foto principal');fotosGestion(fotos,d,'banner','Portada');fotosGestion(fotos,d,'galeria','Galería (reemplazar todas)',true);campoGestion(fotos,d,'mostrarGaleria','Mostrar galería','checkbox');if(d.tipoCatalogo!=='artista')editorGaleriaCotizacion(fotos,d);
 if(d.propiedad){const p=d.propiedad,b=seccionGestion('📐 Características y venta');for(const[k,t,op]of [['tipo','Tipo',['Lote','Terreno','Casa','Departamento','Edificio','Parcela','Local comercial']],['estado','Estado',['Disponible','En trato','Vendida']],['regimen','Régimen',['Por confirmar','Propiedad privada','Ejidal','Comunal']]])campoGestion(b,p,k,t,'text',op.map(x=>[x,x]));for(const[k,t]of [['precio','Precio ($)'],['superficie','Terreno (m²)'],['construccion','Construcción (m²)'],['frente','Frente (m)'],['fondo','Fondo (m)'],['habitaciones','Habitaciones'],['banos','Baños']])campoGestion(b,p,k,t,'number');for(const[k,t]of [['localidad','Localidad'],['medidas','Medidas y distribución'],['servicios','Agua, luz y servicios'],['areas','Acceso y espacios'],['ubicacion','Ubicación y alrededores'],['pagos','Pagos y gastos'],['documentos','Documentación'],['notaDocumentos','Información de documentos']]){if(['medidas','servicios','areas','ubicacion','pagos'].includes(k)){const detalle=nodo('details');detalle.append(nodo('summary',t));campoGestion(detalle,p,k,t,'textarea');b.append(detalle);}else campoGestion(b,p,k,t,['localidad','documentos'].includes(k)?'text':'textarea');}campoGestion(b,p,'enPublicidad','Mostrar también en publicidad principal','checkbox');campoGestion(b,p,'temaPublicidad','Color del anuncio','text',['verde','morado','azul','cafe','dorado','blanco'].map(x=>[x,x]));listaDetalles(b,p,'incluye','¿Qué incluye?',[['titulo','Característica'],['descripcion','Descripción']]);listaDetalles(b,p,'cercanos','Lugares cercanos',[['titulo','Lugar'],['descripcion','Distancia y referencia']]);listaDetalles(b,p,'preguntas','Preguntas y respuestas',[['pregunta','Pregunta'],['respuesta','Respuesta']]);}
 else horariosGestion(seccionGestion('🕒 Horarios · hasta dos turnos'),d);
 }else if(modulo==='contactos'){for(const[k,label]of Object.entries(contactosPlataformas)){d[k]??={numero:'',activo:true,nombre:label};d[k].activo??=true;const z=seccionGestion(label);if(contacto===k)irAContacto=z;campoGestion(z,d[k],'numero','WhatsApp · 10 dígitos o con código de país','tel').required=true;if(!['mandaditos','paqueteria'].includes(k))campoGestion(z,d[k],'activo','Habilitado','checkbox');if(!['mandaditos','paqueteria','taxi'].includes(k)){campoGestion(z,d[k],'nombre','Nombre del botón');campoGestion(z,d[k],'color','Color del botón','color');}}}
 else if(modulo==='categorias'){const z=seccionGestion('🗂️ Categoría');campoGestion(z,d,'nombre','Nombre').required=true;const id=campoGestion(z,d,'id','Identificador · ejemplo: restaurantes');id.readOnly=fila.revision>0;id.required=true;id.pattern='[a-z0-9]+(-[a-z0-9]+)*';campoGestion(z,d,'activo','Mostrar categoría','checkbox');campoGestion(z,d,'fondo','Color o estilo de fondo');}
 else{const z=seccionGestion(modulo==='principal'?'📣 Publicidad principal':'⭐ Destacado');if(modulo==='destacados'){const negocio=campoGestion(z,d,'negocioSlug','Negocio','text',menusGestion.map(m=>[m.slug,m.original.nombre]));lectoresGestion.push(()=>{const n=menusGestion.find(m=>m.slug===negocio.value)?.original;if(n){d.negocioNombre=n.nombre;d.categoria=n.categoria;}});}for(const[k,t]of [['etiqueta','Etiqueta'],['titulo','Título'],['texto','Descripción'],...(modulo==='principal'?[['boton','Texto del botón'],['enlace','Enlace del botón'],['mensajeWhatsapp','Mensaje de WhatsApp']]:[['precio','Texto del precio'],['precioAnterior','Precio anterior'],['precioActual','Precio actual'],['descuento','Descuento o etiqueta']])])campoGestion(z,d,k,t,k==='texto'?'textarea':k==='enlace'?'url':'text').required=k==='titulo';const tema=modulo==='principal'?'tema':'estilo';campoGestion(z,d,tema,'Estilo','text',(modulo==='principal'?['verde','morado','azul','cafe','dorado','blanco']:['azul-verde','dorado','rojo','morado']).map(x=>[x,x]));if(modulo==='principal')campoGestion(z,d,'colorFondo','Color de fondo','color');campoGestion(z,d,'fechaInicio','Desde (opcional)','date');campoGestion(z,d,'fechaFin','Hasta (opcional)','date');campoGestion(z,d,'activo','Publicado / activo','checkbox');fotosGestion(z,d,'imagen','Imagen del anuncio');}
 const previa=nodo('button','👀 Ver resumen antes de publicar','secundario');previa.type='button';previa.onclick=()=>{try{for(const leer of lectoresGestion)leer();const z=el('preview-gestion');z.replaceChildren(nodo('h3',d.nombre||d.titulo||'Contactos'),nodo('p',d.descripcion||d.texto||modulosGestion[modulo][1]),nodo('p',d.activo===false?'⏸️ Quedará oculto':'✅ Se publicará al guardar'));}catch(e){aviso(e.message);}};el('campos-gestion').append(previa);(irAContacto||el('zona-editor')).scrollIntoView({behavior:'smooth'});}
el('nuevo').onclick=()=>{const menu=['negocios','propiedades'].includes(modulo),id=crypto.randomUUID();const d=menu?{nombre:'',slug:'',categoria:modulo==='propiedades'?'bienesraices':'comida',activo:true,verificado:false,mostrarGaleria:true,galeria:[],servicios:[],palabrasClave:[],...(modulo==='propiedades'?{propiedad:{tipo:'Lote',estado:'Disponible',regimen:'Por confirmar',temaPublicidad:'verde'}}:{})}:{id,activo:true,tema:'verde',estilo:'azul-verde',colorFondo:'#1f5d49',fechaInicio:'',fechaFin:''};if(modulo==='categorias'){d.id='';d.fondo='automatico';}abrirGestion({id:menu?'':id,revision:0,contenido:d,menu});};
el('form-gestion').onsubmit=e=>{e.preventDefault();tarea(async()=>{if(!editandoGestion)throw Error('Abre un registro.');for(const leer of lectoresGestion)leer();const {fila,d}=editandoGestion;if(fila.menu&&!fila.revision)fila.id=d.slug;if(modulo==='categorias'&&!fila.revision)fila.id=d.id;for(const f of archivosGestion){const files=Array.from(f.input.files);if(f.multiple&&files.length>20)throw Error('Selecciona hasta 20 fotos de galería.');if(!files.length)continue;const rutas=[];for(const file of files){let url=cacheSubidas.get(file);if(!url){const blob=await comprimir(file),nombre=crypto.randomUUID()+'.webp';
const bucket=fila.empeno?'empeno-fotos':'menu-publico';
const ruta=(fila.empeno?encodeURIComponent(fila.id):cuenta.user.id)+'/'+nombre;
await api('/storage/v1/object/'+bucket+'/'+ruta,{method:'POST',datos:blob});
url=fila.empeno?nombre:BASE+'/storage/v1/object/public/'+bucket+'/'+ruta;cacheSubidas.set(file,url);}rutas.push(url);}f.obj[f.k]=f.multiple?rutas:rutas[0];}await guardarFilaGestion(fila,d);editandoGestion=null;el('zona-editor').hidden=true;await cargarGestion();aviso('✅ Publicado. Abre o actualiza tu página para ver el cambio.');});};
el('cancelar-gestion').onclick=()=>{editandoGestion=null;el('zona-editor').hidden=true;};el('buscar').oninput=pintarGestion;
el('recargar').onclick=()=>tarea(async()=>{if(editandoGestion&&!confirm('¿Cerrar la edición sin guardar y actualizar?'))return;editandoGestion=null;el('zona-editor').hidden=true;await cargarGestion();});
el('login').onsubmit=e=>{e.preventDefault();tarea(async()=>{cuenta=await api('/auth/v1/token?grant_type=password',{method:'POST',datos:{email:el('correo').value.trim(),password:el('clave').value}});el('clave').value='';sessionStorage.setItem('exhibicionPilotoSesion',JSON.stringify(cuenta));mostrar();await cargarGestion();});};
el('salir').onclick=()=>tarea(async()=>{try{await api('/auth/v1/logout',{method:'POST'})}finally{cuenta=null;editandoGestion=null;sessionStorage.removeItem('exhibicionPilotoSesion');mostrar();}});
try{const s=JSON.parse(sessionStorage.getItem('exhibicionPilotoSesion'));if(s?.expires_at*1000>Date.now())cuenta=s;}catch{}
if(modulosGestion[location.hash.slice(1)])modulo=location.hash.slice(1);mostrar();if(cuenta)tarea(cargarGestion);

if(typeof window!=='undefined')window.addEventListener('hashchange',()=>{const m=location.hash.slice(1);if(modulosGestion[m]&&m!==modulo)cambiarModuloGestion(m);});

function mostrarModoPruebaContactos(lista,fila){const d=fila.contenido,z=nodo('section',undefined,'gestion-grupo'),activo=d.modoPruebaContactos===true;z.append(nodo('h3',activo?'🧪 Contactos en modo de pruebas':'📞 Contactos reales'),nodo('p',activo?'Los botones de llamada y WhatsApp se desvían a '+d.numeroPruebaContactos+'. Los números originales de abajo siguen guardados.':'Se utilizan los números originales de cada negocio y servicio.'));const b=nodo('button',activo?'✅ Volver a los números reales':'🧪 Activar desvío a mi WhatsApp','secundario');b.type='button';b.onclick=()=>tarea(async()=>{if(!confirm(activo?'¿Desactivar el desvío y usar los números originales?':'¿Desviar llamadas y WhatsApp a +52 963 310 6862, conservando los originales?'))return;await api('/rest/v1/rpc/sitio_registro_guardar',{method:'POST',datos:{seccion:'contactos',registro:'config',version:fila.revision,datos:{...d,modoPruebaContactos:!activo,numeroPruebaContactos:'529633106862'}}});await cargarGestion();aviso(activo?'Contactos reales restaurados. Actualiza las pestañas públicas abiertas.':'Desvío de prueba activo. Actualiza las pestañas públicas abiertas.');});z.append(b);lista.append(z);}

function editorConsultorio(z,d){
if(d.tipoCatalogo==='artista'){
z.append(nodo('h3','Portafolio de artista'),nodo('p','Redes: Cueto Sax. Añade únicamente los enlaces exactos. Sube fotos en Galería y agrega el enlace de un video de presentación en Video. Este perfil no requiere menú ni productos.'));
z.append(nodo('h4','Tarjetas de eventos'),nodo('p','Edita el título, la descripción opcional y la foto de cada evento. El botón Cotizar conserva el tipo de evento y el WhatsApp del artista. Las fotos se publican al guardar.'));
const tarjetas=(d.servicios||[]).filter(s=>s&&typeof s==='object'&&s.tipo==='evento').map(s=>({...s}));
for(const tarjeta of tarjetas){const b=nodo('section',undefined,'gestion-grupo');b.append(nodo('h4',tarjeta.nombre));campoGestion(b,tarjeta,'nombre','Título de la tarjeta').required=true;campoGestion(b,tarjeta,'descripcion','Descripción (opcional)','textarea');fotosGestion(b,tarjeta,'foto','Foto de '+tarjeta.nombre);z.append(b);}
const generales={servicios:(d.servicios||[]).filter(s=>s?.tipo!=='evento')};campoLista(z,generales,'servicios','Servicios generales · se muestran al final del perfil');
lectoresGestion.push(()=>d.servicios=[...tarjetas,...generales.servicios]);return;
}

const originalTipo=d.tipoCatalogo||'',clon=structuredClone(d.servicios||[]),tipo={valor:['dental','servicios','optica'].includes(originalTipo)?originalTipo:'normal'};
const elegir=campoGestion(z,tipo,'valor','Presentación del perfil','text',[['normal','Perfil habitual'],['dental','Consultorio dental · tratamientos y citas'],['servicios','Servicios profesionales · tarjetas y presupuestos'],['optica','Servicios y tratamientos · tarjetas y consultas']]);
const normal=nodo('div'),especial=nodo('section');z.append(normal,especial);campoGestion(especial,d,'horario','Horario de atención y citas especiales','textarea');
const texto={valor:clon.map(s=>typeof s==='string'?s:ServiciosExhibicion.nombre(s)).join('\n')};campoGestion(normal,texto,'valor','Servicios · uno por renglón','textarea');
const grupos={tratamientos:clon.filter(s=>typeof s==='string'||!s.tipo||s.tipo==='tratamiento').map(s=>typeof s==='string'?{nombre:s}:s),consejos:clon.filter(s=>s.tipo==='consejo'),profesionales:clon.filter(s=>s.tipo==='profesional')};
function lista(k,titulo,tipoItem,campos){const cont=nodo('section');cont.append(nodo('h4',titulo));const filas=[];function agregar(item={}){const b=nodo('section',undefined,'gestion-grupo'),f={dato:{...item,tipo:tipoItem},activo:true};filas.push(f);f.inputs=[];for(const[key,label]of campos){const input=campoGestion(b,f.dato,key,label,key==='descripcion'?'textarea':'text');f.inputs.push({key,input});}if(tipoItem!=='consejo')fotosGestion(b,f.dato,'foto','Foto de '+titulo.toLowerCase());const quitar=nodo('button','Quitar tarjeta','secundario');quitar.type='button';quitar.onclick=()=>{f.activo=false;b.hidden=true;};b.append(quitar);cont.append(b);}for(const item of grupos[k])agregar(item);const mas=nodo('button','＋ Agregar '+titulo.toLowerCase(),'secundario');mas.type='button';mas.onclick=()=>agregar();cont.append(mas);especial.append(cont);return ()=>filas.filter(f=>f.activo).map(f=>{for(const {key,input} of f.inputs)f.dato[key]=input.value.trim();return f.dato;}).filter(item=>item.nombre?.trim());}
const esServicio=originalTipo==='servicios';
const tratamientos=lista('tratamientos',esServicio?'Servicio':'Tratamiento','tratamiento',[['nombre',esServicio?'Nombre del servicio':'Nombre del tratamiento'],['descripcion',esServicio?'Descripción del servicio':'Descripción del tratamiento']]);
const consejos=lista('consejos','Consejo','consejo',[['nombre','Título del consejo'],['descripcion','Texto del consejo']]);
const profesionales=lista('profesionales','Profesional','profesional',[['nombre','Nombre del profesional'],['descripcion','Formación y atención'],['institucion','Institución educativa'],['cedula','Cédula profesional']]);
function mostrarTipo(){normal.hidden=tipo.valor!=='normal';especial.hidden=tipo.valor==='normal';}
elegir.onchange=()=>{tipo.valor=elegir.value;mostrarTipo();};mostrarTipo();
lectoresGestion.push(()=>{d.tipoCatalogo=tipo.valor!=='normal'?tipo.valor:['dental','servicios','optica'].includes(originalTipo)?'':originalTipo;d.servicios=tipo.valor!=='normal'?[...tratamientos(),...consejos(),...profesionales()]:texto.valor.split('\n').map(x=>x.trim()).filter(Boolean);});
const preview=nodo('button','👁️ Ver vista previa del perfil','secundario');preview.type='button';preview.onclick=()=>{try{for(const leer of lectoresGestion)leer();const vista=el('preview-gestion');vista.className='preview-gestion dental-vista-previa';vista.innerHTML='';vista.append(nodo('h3',d.nombre||'Consultorio dental'));const info=nodo('p',d.descripcion||'');vista.append(info);vista.insertAdjacentHTML('beforeend',ConsultoriosExhibicion.renderizar(d));vista.append(nodo('p',d.direccion||''),nodo('p',d.horario||''));vista.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){aviso(e.message);}};especial.append(preview);
}

function editorGaleriaCotizacion(z,d){
 const c=d.catalogoGaleria||{activa:false,elementos:{}};c.elementos??={};
 campoGestion(z,c,'activa','Usar galería como catálogo con cotización a Mandaditos','checkbox');
 const lista=nodo('div');z.append(lista);lista.append(nodo('p','Cada foto conserva su enlace como referencia. El nombre es opcional; no se asigna automáticamente. Los cambios se publican al guardar. Si reemplazas la galería, guarda y vuelve a abrir para editar las fotos nuevas.'));
 for(const src of d.galeria||[]){if(typeof src!=='string')continue;const b=nodo('section',undefined,'gestion-grupo'),img=nodo('img');img.src=src;img.alt='Foto del catálogo';img.style.cssText='width:120px;height:140px;object-fit:contain';b.append(img);const f=c.elementos[src]||{nombre:'',cotizacion:true};campoGestion(b,f,'nombre','Nombre o referencia estable (opcional)');campoGestion(b,f,'cotizacion','Activar Solicitar cotización y entrega','checkbox');lectoresGestion.push(()=>c.elementos[src]=f);lista.append(b);}
 lectoresGestion.push(()=>{if(c.activa||d.catalogoGaleria)d.catalogoGaleria=c;});
}
