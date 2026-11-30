/* Configuración compartida de compras por encargo y Mandaditos. */
(() => {
  'use strict';
  const plataformas = {shein:'SHEIN',tiktok:'TikTok Shop',temu:'Temu',mercadolibre:'Mercado Libre',aliexpress:'AliExpress',amazon:'Amazon'};
  const colores={shein:'#111111',tiktok:'#111111',temu:'#c84900',mercadolibre:'#ffe600',aliexpress:'#e43225',amazon:'#232f3e'};
  function colorTexto(hex) {
    const rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]>.179?'#111111':'#ffffff';
  }
  const clave = 'exhibicionContactosV1';
  const inicial = () => ({version:2,...Object.fromEntries(Object.keys(plataformas).map(k=>[k,{numero:'',activo:false,nombre:plataformas[k],color:colores[k]}])),mandaditos:{numero:''},paqueteria:{numero:''},taxi:{numero:'',activo:false}});
  function numero(valor) {
    const limpio=String(valor??'').replace(/[\s()+.-]/g,'');
    if(!/^\d+$/.test(limpio))return '';
    if(limpio.length===10)return '52'+limpio;
    if(/^521\d{10}$/.test(limpio))return '52'+limpio.slice(3);
    return /^52\d{10}$/.test(limpio)?limpio:'';
  }
  function normalizar(datos) {
    const salida=inicial();
    if(!datos || typeof datos!=='object' || Array.isArray(datos))return salida;
    salida.revisionContactos=typeof datos.revisionContactos==='string'?datos.revisionContactos:'';
    for(const k of Object.keys(plataformas)) {
      const contacto = datos[k];
      const n=numero(contacto?.numero);
      salida[k]={numero:n,activo:contacto?.activo===true && !!n,
        nombre:typeof contacto?.nombre==='string'&&contacto.nombre.trim()?contacto.nombre.trim().slice(0,40):plataformas[k],
        color:/^#[0-9a-f]{6}$/i.test(contacto?.color)?contacto.color:colores[k]};
    }
    salida.mandaditos.numero=numero(datos.mandaditos?.numero)||salida.mandaditos.numero;
    salida.paqueteria.numero=numero(datos.paqueteria?.numero)||salida.paqueteria.numero;
    const nt=numero(datos.taxi?.numero);salida.taxi={numero:nt,activo:datos.taxi?.activo===true&&!!nt};
    return salida;
  }
  function reconciliar(datos,publicados){
    const salida=normalizar(datos),base=normalizar(publicados);
    if(base.revisionContactos&&salida.revisionContactos!==base.revisionContactos){
      for(const k of [...Object.keys(plataformas),'mandaditos','paqueteria'])salida[k]={...salida[k],numero:base[k].numero,...('activo' in base[k]?{activo:base[k].activo}:{})};
      salida.revisionContactos=base.revisionContactos;
    }
    if(!Object.prototype.hasOwnProperty.call(datos||{},'taxi') || (salida.revisionContactos!==normalizar(datos).revisionContactos&&!salida.taxi.numero))salida.taxi={...base.taxi};
    return salida;
  }
  const api=window.ContactosExhibicion={actual:inicial(),numero,normalizar,reconciliar};
  api.lista=(async()=>{
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),5000);
    try {
      const r=await fetch('contactos.json',{cache:'no-store',signal:controller.signal});
      if(!r.ok)throw Error('No publicado');
      const datos=await r.json();api.actual=normalizar(window.SitioPublicado?await window.SitioPublicado.leer('contactos',datos):datos);
    }catch{ /* Conservar Mandaditos si aún no se ha publicado la configuración. */ }
    finally{clearTimeout(timeout);}
    return api.actual;
  })();
  async function iniciar() {
    await api.lista;
    const zona=document.getElementById('compras-encargo');
    if(zona) {
      zona.replaceChildren();
      zona.setAttribute('aria-label', 'Mandaditos y compras por encargo');
      const servicio=document.createElement('div');servicio.className='mandaditos-acceso';
      const informacion=document.createElement('div');
      const encabezado=document.createElement('h2');encabezado.className='mandaditos-titulo';encabezado.textContent='Mandaditos en Comalapa';
      const descripcion=document.createElement('p');descripcion.className='mandaditos-descripcion';descripcion.textContent='Compras locales y entrega a domicilio.';
      const pedir=document.createElement('a');pedir.className='mandaditos-boton';pedir.textContent='Pedir un mandadito';
      const mensajeMandadito='Hola, necesito un servicio de mandaditos.\n\nNecesito comprar o recoger:\nLugar de compra o recogida:\nDirección de entrega:\nReferencia para llegar:\nHorario deseado:\n\n¿Me confirmas disponibilidad y costo del servicio?';
      pedir.href='https://wa.me/'+api.actual.mandaditos.numero+'?text='+encodeURIComponent(mensajeMandadito);
      pedir.target='_blank';pedir.rel='noopener noreferrer';
      pedir.addEventListener('click',e=>{if(window.ServiciosPedidos){e.preventDefault();window.ServiciosPedidos.abrir('mandaditos',api.actual.mandaditos.numero,'Mandaditos',pedir);}});
      const acciones=document.createElement('div');acciones.className='mandaditos-acciones';acciones.append(pedir);
      const telefono=numero(api.actual.mandaditos.numero);
      if(telefono){
        const llamada=document.createElement('div');llamada.className='mandaditos-llamada';
        const texto=document.createElement('span');texto.textContent='¿Prefieres hacerlo por llamada?';
        const llamar=document.createElement('a');llamar.className='mandaditos-llamar';llamar.href='tel:+'+telefono;llamar.textContent='Llamar a Mandaditos';
        llamada.append(texto,llamar);acciones.append(llamada);
      }
      informacion.append(encabezado,descripcion);servicio.append(informacion,acciones);zona.append(servicio);zona.hidden=false;
      const compraLocal = document.getElementById('demo-compras-local');
      if (compraLocal) servicio.after(compraLocal);
      const paqueteria=document.createElement('div');paqueteria.className='mandaditos-acceso paqueteria-acceso';
      const infoPaquete=document.createElement('div');const tituloPaquete=document.createElement('h2');tituloPaquete.textContent='📦 Paquetería nacional';const detallePaquete=document.createElement('p');detallePaquete.textContent='Envío de paquetes a diferentes ciudades de México y recogida de paquetes en Comitán para su traslado a Comalapa.';infoPaquete.append(tituloPaquete,detallePaquete);
      const botonPaquete=document.createElement('a');botonPaquete.className='mandaditos-boton';botonPaquete.textContent='Clic aquí para solicitar información';const numeroPaquete=numero(api.actual.paqueteria.numero);if(numeroPaquete){botonPaquete.href='https://wa.me/'+numeroPaquete+'?text='+encodeURIComponent('Hola, me gustaría recibir información sobre el servicio de envío y recepción de paquetes dentro de México.');botonPaquete.target='_blank';botonPaquete.rel='noopener noreferrer';}else{botonPaquete.setAttribute('aria-disabled','true');botonPaquete.textContent='Contacto por confirmar';}paqueteria.append(infoPaquete,botonPaquete);zona.append(paqueteria);
      const usa=document.createElement('div');usa.className='mandaditos-acceso paqueteria-acceso';
      const infoUsa=document.createElement('div');
      const tituloUsa=document.createElement('h2');tituloUsa.textContent='📦 Paquetes de Estados Unidos 🇺🇸';
      const detalleUsa=document.createElement('p');detalleUsa.textContent='¿Quieres recibir cajas o paquetes de Estados Unidos en Comalapa? Consulta cómo funciona el servicio.';
      infoUsa.append(tituloUsa,detalleUsa);
      const botonUsa=document.createElement('a');botonUsa.className='mandaditos-boton';
      botonUsa.textContent='Clic aquí para solicitar información';
      botonUsa.href='https://wa.me/529631865470?text='+encodeURIComponent('Hola, me gustaría recibir información sobre el envío de cajas o paquetes desde Estados Unidos a Frontera Comalapa. ¿Me pueden explicar cómo funciona el servicio?');
      botonUsa.target='_blank';botonUsa.rel='noopener noreferrer';
      usa.append(infoUsa,botonUsa);zona.append(usa);
      const activos=Object.entries(plataformas).filter(([k])=>api.actual[k].activo);
      if(activos.length) {
        const titulo=document.createElement('h2');titulo.textContent='Compras en línea por encargo';
        const ayuda=document.createElement('p');ayuda.textContent='Selecciona la tienda donde quieres comprar y consulta el costo y la entrega.';
        const grid=document.createElement('div');grid.className='compras-grid';
        for(const [k] of activos) {
          const nombre=api.actual[k].nombre;
          const a=document.createElement('a');a.className='compra-boton compra-'+k;
          a.style.background=api.actual[k].color;a.style.color=colorTexto(api.actual[k].color);
          if(k==='tiktok'&&(nombre!==plataformas[k]||api.actual[k].color!==colores[k]))a.style.boxShadow='none';
          const mensaje=`Hola, me gustaría cotizar un pedido de ${nombre}. ¿Me pueden proporcionar información sobre el costo y la entrega?`;
          a.href=`https://wa.me/${api.actual[k].numero}?text=${encodeURIComponent(mensaje)}`;
          a.target='_blank';a.rel='noopener noreferrer';

          const marca=document.createElement('strong');marca.textContent=nombre;
          const accion=document.createElement('small');accion.textContent='Solicitar información';
          a.append(marca,accion);grid.append(a);
        }
        const plataformasZona=document.createElement('div');plataformasZona.className='compras-plataformas';plataformasZona.append(titulo,ayuda,grid);zona.append(plataformasZona);
      }
    }
    const form=document.getElementById('form-contactos');if(!form)return;
    const estado=document.getElementById('estado-contactos');
    let borrador=api.actual;
    try {const guardado=localStorage.getItem(clave);if(guardado){const anterior=JSON.parse(guardado);borrador=reconciliar(anterior,api.actual);if(anterior.version!==2){for(const k of [...Object.keys(plataformas),'mandaditos','paqueteria'])borrador[k]={...api.actual[k]};}for(const k of ['paqueteria','aliexpress','amazon'])if(!Object.prototype.hasOwnProperty.call(anterior,k))borrador[k]={...api.actual[k]};if(!Object.prototype.hasOwnProperty.call(anterior,'taxi'))borrador.taxi={...api.actual.taxi};}}catch{estado.textContent='No se pudo recuperar el borrador local. Se muestran los datos publicados.';}
    const campos=document.getElementById('campos-contactos');
    for(const [k,nombre] of Object.entries({...plataformas,mandaditos:'Mandaditos',paqueteria:'Paquetería',taxi:'Taxi'})) {
      const grupo=document.createElement('fieldset');grupo.className='contacto-campo';
      const leyenda=document.createElement('legend');leyenda.textContent=nombre;
      const etiqueta=document.createElement('label');etiqueta.htmlFor='numero-'+k;etiqueta.textContent=k==='taxi'?'Número para llamadas y WhatsApp':'Número de WhatsApp';
      const input=document.createElement('input');input.id='numero-'+k;input.type='tel';input.inputMode='numeric';input.maxLength=10;input.minLength=10;input.pattern='[0-9]{10}';input.value=borrador[k].numero.replace(/^52(?=\d{10}$)/,'');input.placeholder='Ejemplo: 9631234567';input.required=k==='mandaditos';
      input.addEventListener('input',()=>{
        input.value=input.value.replace(/\D/g,'').slice(0,10);
        input.setCustomValidity('');
      });
      input.addEventListener('paste',e=>{
        e.preventDefault();
        const texto=e.clipboardData.getData('text').replace(/[\s().-]/g,'');
        const nuevo=input.value.slice(0,input.selectionStart)+texto+input.value.slice(input.selectionEnd);
        if(!/^\d{0,10}$/.test(nuevo)){
          input.setCustomValidity('Pega solo 10 dígitos, sin +52. No se ha cambiado el número.');
          input.reportValidity();return;
        }
        input.value=nuevo;input.setCustomValidity('');
      });
      grupo.append(leyenda,etiqueta,input);
      if(k!=='mandaditos'&&k!=='paqueteria'&&k!=='taxi') {
        const etiquetaNombre=document.createElement('label');etiquetaNombre.htmlFor='nombre-'+k;etiquetaNombre.textContent='Nombre del botón';
        const campoNombre=document.createElement('input');campoNombre.id='nombre-'+k;campoNombre.type='text';campoNombre.maxLength=40;campoNombre.required=true;campoNombre.value=borrador[k].nombre;
        const etiquetaColor=document.createElement('label');etiquetaColor.htmlFor='color-'+k;etiquetaColor.textContent='Color de fondo';
        const campoColor=document.createElement('input');campoColor.id='color-'+k;campoColor.type='color';campoColor.value=borrador[k].color;campoColor.style.cssText='width:80px;height:44px;padding:4px;cursor:pointer';
        const vista=document.createElement('div');vista.style.cssText='padding:16px;border-radius:12px;text-align:center;font-weight:bold;margin:12px 0;overflow-wrap:anywhere';vista.setAttribute('aria-label','Vista previa del botón');
        const refrescar=()=>{vista.textContent=campoNombre.value||plataformas[k];vista.style.background=campoColor.value;vista.style.color=colorTexto(campoColor.value);};
        campoNombre.addEventListener('input',()=>{campoNombre.setCustomValidity('');refrescar();});campoColor.addEventListener('input',refrescar);refrescar();
        grupo.append(etiquetaNombre,campoNombre,etiquetaColor,campoColor,vista);
        const activo=document.createElement('input');activo.type='checkbox';activo.id='activo-'+k;activo.checked=borrador[k].activo;
        const label=document.createElement('label');label.className='contacto-activo';label.append(activo,document.createTextNode('Mostrar botón de '+nombre));grupo.append(label);
      }
      if(k==='taxi'){const activo=document.createElement('input');activo.type='checkbox';activo.id='activo-taxi';activo.checked=borrador.taxi.activo;const label=document.createElement('label');label.className='contacto-activo';label.append(activo,document.createTextNode('Mostrar Pedir taxi'));grupo.append(label);}
      campos.append(grupo);
    }
    function recoger() {
      const datos=inicial();datos.revisionContactos=api.actual.revisionContactos;
      for(const k of [...Object.keys(plataformas),'mandaditos','paqueteria','taxi']) {
        const input=document.getElementById('numero-'+k);
        const activo=k==='mandaditos'||k==='paqueteria'||document.getElementById('activo-'+k).checked;
        const n=/^\d{10}$/.test(input.value)?'52'+input.value:'';
        input.setCustomValidity((activo||input.value.trim())&&!n?'Escribe exactamente 10 dígitos, sin +52.':'');
        if(!input.reportValidity())return null;
        if(k!=='mandaditos'&&k!=='paqueteria'&&k!=='taxi') {
          const campoNombre=document.getElementById('nombre-'+k);
          campoNombre.setCustomValidity(campoNombre.value.trim()?'':'Escribe el nombre del botón.');
          if(!campoNombre.reportValidity())return null;
        }
        datos[k]=(k==='mandaditos'||k==='paqueteria')?{numero:n}:k==='taxi'?{numero:n,activo}:{numero:n,activo,nombre:document.getElementById('nombre-'+k).value.trim(),color:document.getElementById('color-'+k).value};
      }
      return datos;
    }
    form.addEventListener('submit',e=>{
      e.preventDefault();const datos=recoger();if(!datos)return;
      try {localStorage.setItem(clave,JSON.stringify(datos));estado.textContent='Números guardados en este navegador. Genera contactos.json y publícalo para actualizar la página.';}
      catch{estado.textContent='No se pudo guardar en este navegador. Puedes generar contactos.json con los datos del formulario.';}
    });
    document.getElementById('exportar-contactos').addEventListener('click',()=>{
      const datos=recoger();if(!datos)return;
      const blob=new Blob([JSON.stringify(datos,null,2)],{type:'application/json;charset=utf-8'});
      const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='contactos.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
      estado.textContent='Archivo generado. Reemplaza contactos.json en tu proyecto y publícalo. Incluye los números que ves en este formulario.';
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar,{once:true});else iniciar();
})();
