'use strict';

const panelDisponibilidad = el('disponibilidad-negocio');
const avisoDisponibilidad = el('disponibilidad-aviso');
const botonCierreHoy = el('cierre-hoy');
const inicioCierre = el('inicio-cierre');
const finCierre = el('fin-cierre');
const formatoFechaCierre = new Intl.DateTimeFormat('es-MX', { dateStyle: 'long', timeZone: 'UTC' });
let cierresDelEditor = [];
let fechaCargada;
let perfilHorario;
let disponibilidadOcupada = false;
let catalogoHorario;

function fechaMasDias(fecha, dias) {
  const dia = new Date(fecha + 'T00:00:00Z');
  dia.setUTCDate(dia.getUTCDate() + dias);
  return dia.toISOString().slice(0, 10);
}

function pintarDisponibilidad() {
  const hoy = obtenerFechaLocalExhibicion().fecha;
  const hayCierreManual = cierresDelEditor.some(cierre => cierre.fecha === hoy && cierre.tipo === 'manual');
  const estado = obtenerEstadoHorario(perfilHorario || {}, cierresDelEditor.map(cierre => cierre.fecha));
  el('disponibilidad-actual').textContent = estado.estado === 'abierto' ? '🟢 Abierto' :
    estado.estado === 'sin-datos' ? 'Horario por confirmar' : '🔴 Cerrado';
  botonCierreHoy.textContent = hayCierreManual ? 'Cancelar cierre de hoy' : 'Cerrar por hoy';
  botonCierreHoy.onclick = () => operarDisponibilidad(slug => hayCierreManual
    ? cancelarFechaCierre(slug, hoy, 'manual') : agregarFechasCierre(slug, [hoy], 'manual'));
  inicioCierre.min = fechaMasDias(hoy, 1);
  finCierre.min = inicioCierre.value >= inicioCierre.min ? inicioCierre.value : inicioCierre.min;
  const lista = el('proximos-cierres');
  lista.replaceChildren();
  for (const cierre of cierresDelEditor) {
    if (cierre.tipo !== 'programado' || cierre.fecha < hoy) continue;
    const fecha = formatoFechaCierre.format(new Date(cierre.fecha + 'T00:00:00Z'));
    const item = nodo('li', fecha + ' ');
    const cancelar = nodo('button', 'Cancelar', 'secundario');
    cancelar.type = 'button';
    cancelar.setAttribute('aria-label', 'Cancelar cierre del ' + fecha);
    cancelar.onclick = () => operarDisponibilidad(slug => cancelarFechaCierre(slug, cierre.fecha, cierre.tipo));
    item.append(cancelar);
    lista.append(item);
  }
  if (!lista.childElementCount) lista.append(nodo('li', 'No hay cierres programados.'));
}

async function cargarDisponibilidad(slug) {
  const hoy = obtenerFechaLocalExhibicion().fecha;
  const consulta = new URLSearchParams({ slug: 'eq.' + slug, fecha: 'gte.' + hoy, select: 'fecha,tipo', order: 'fecha.asc' });
  catalogoHorario ??= fetch('../negocios.json', { cache: 'no-store' })
    .then(respuesta => {
      if (!respuesta.ok) throw Error('Horario habitual no disponible.');
      return respuesta.json();
    })
    .then(datos => window.SitioPublicado.leer('negocios', datos))
    .catch(() => { catalogoHorario = null; return []; });
  const [cierres, perfiles] = await Promise.all([api('/rest/v1/negocio_cierres?' + consulta), catalogoHorario]);
  if (menuCompleto?.slug !== slug) return;
  cierresDelEditor = cierres;
  perfilHorario = perfiles.find(perfil => perfil.slug === slug);
  fechaCargada = hoy;
  pintarDisponibilidad();
}

function agregarFechasCierre(slug, fechas, clase) {
  return api('/rest/v1/rpc/negocio_cierres_agregar', { method: 'POST', datos: { negocio: slug, fechas, clase } });
}

function cancelarFechaCierre(slug, fecha, tipo) {
  const consulta = new URLSearchParams({ slug: 'eq.' + slug, fecha: 'eq.' + fecha, tipo: 'eq.' + tipo });
  return api('/rest/v1/negocio_cierres?' + consulta, { method: 'DELETE' });
}

async function operarDisponibilidad(operacion) {
  const slug = menuCompleto?.slug;
  if (!slug || disponibilidadOcupada) return;
  disponibilidadOcupada = true;
  panelDisponibilidad.setAttribute('aria-busy', 'true');
  avisoDisponibilidad.textContent = '';
  try {
    await operacion(slug);
    await cargarDisponibilidad(slug);
    avisoDisponibilidad.textContent = 'Disponibilidad actualizada.';
  } catch (error) {
    avisoDisponibilidad.textContent = error.message;
  } finally {
    disponibilidadOcupada = false;
    panelDisponibilidad.removeAttribute('aria-busy');
  }
}

inicioCierre.onchange = () => {
  finCierre.min = inicioCierre.value || inicioCierre.min;
  if (finCierre.value < finCierre.min) finCierre.value = '';
};

el('programar-cierres').onsubmit = evento => {
  evento.preventDefault();
  operarDisponibilidad(async slug => {
    const primera = inicioCierre.value;
    const ultima = finCierre.value || primera;
    if (!primera || primera <= obtenerFechaLocalExhibicion().fecha || ultima < primera) {
      throw Error('Selecciona una fecha futura o un periodo válido.');
    }
    const fechas = [];
    for (let fecha = primera; fecha <= ultima; fecha = fechaMasDias(fecha, 1)) {
      if (fechas.length === 366) throw Error('Programa hasta 366 días por vez.');
      fechas.push(fecha);
    }
    await agregarFechasCierre(slug, fechas, 'programado');
    evento.target.reset();
  });
};

const cargarMenuConHorario = cargarMenuCompleto;
cargarMenuCompleto = async () => {
  panelDisponibilidad.hidden = true;
  await cargarMenuConHorario();
  panelDisponibilidad.hidden = false;
  panelDisponibilidad.querySelector('form').hidden = true;
  botonCierreHoy.hidden = true;
  el('proximos-cierres').replaceChildren();
  el('disponibilidad-actual').textContent = '';
  avisoDisponibilidad.textContent = 'Consultando disponibilidad…';
  if (desdeAdministracion) el('negocio-menu').parentElement.hidden = false;
  try {
    await cargarDisponibilidad(menuCompleto.slug);
    panelDisponibilidad.querySelector('form').hidden = false;
    botonCierreHoy.hidden = false;
    avisoDisponibilidad.textContent = '';
  } catch {
    avisoDisponibilidad.textContent = 'No se pudo consultar la disponibilidad. Usa Actualizar para intentar de nuevo.';
  }
};

setInterval(() => {
  if (!menuCompleto || botonCierreHoy.hidden || disponibilidadOcupada) return;
  if (fechaCargada === obtenerFechaLocalExhibicion().fecha) pintarDisponibilidad();
  else cargarDisponibilidad(menuCompleto.slug).catch(() => {
    avisoDisponibilidad.textContent = 'No se pudo actualizar la disponibilidad.';
  });
}, 60000);
