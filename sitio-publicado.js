/* Configuración publicada por administración. Ningún borrador ni permiso privado se consulta aquí. */
(()=>{'use strict';
const base='https://gyvoyzxsgckpfkagzjtf.supabase.co',key='sb_publishable_i9NtjLajxExcefezErM2wQ_JDHUPvlD';
const lista=(async()=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);try{const r=window.ContactosPrueba?{ok:true,json:()=>window.ContactosPrueba.publicacion}:await fetch(base+'/rest/v1/rpc/sitio_publicacion',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:'{}',signal:c.signal,cache:'no-store'});if(!r.ok)throw Error('Configuración no disponible');const raw=await r.json(),d=window.ContactosPrueba?window.ContactosPrueba.aplicar(raw):raw;if(!Array.isArray(d.perfiles)||!d.documentos)throw Error('Configuración inválida');window.PromocionesOperativasPublicas=Array.isArray(d.promociones)?d.promociones:[];return d;}catch(e){console.warn(e.message);return null;}finally{clearTimeout(t);}})();
async function cierresHoy() {
  const fecha = obtenerFechaLocalExhibicion().fecha;
  const respuesta = await fetch(base + '/rest/v1/negocio_cierres?select=slug,fecha&fecha=eq.' + fecha, {
    headers: { apikey: key },
    cache: 'no-store',
    signal: AbortSignal.timeout(7000)
  });
  if (!respuesta.ok) throw Error('Cierres del día no disponibles');
  return respuesta.json();
}
window.SitioPublicado={lista,cierresHoy,async leer(tipo,original){const d=await lista;if(!d)return original;if(tipo==='negocios'){const perfiles=new Map(d.perfiles.map(n=>[n.slug,n]));const salida=original.map(n=>({...n,...perfiles.get(n.slug)})),ids=new Set(salida.map(n=>n.slug));for(const n of d.perfiles)if(!ids.has(n.slug))salida.push({...n,productos:[]});return salida;}const doc=d.documentos[tipo];if(doc==null)return original;return tipo==='categorias'?doc.map(c=>c.activo===false?{...c,eliminada:true}:c):doc;},async aplicarPerfiles(categorias){const d=await lista;if(!d)return;const perfiles=new Map(d.perfiles.map(n=>[n.slug,n])),todos=Object.entries(categorias).flatMap(([categoria,lista])=>lista.map(n=>({...n,categoria,...perfiles.get(n.slug)})));for(const k of Object.keys(categorias))categorias[k]=[];for(const n of todos)if(n.activo!==false){const categoria=n.categoria||'otros';(categorias[categoria]??=[]).push(n);}}};
})();
