const ZONA_HORARIA_EXHIBICION = "America/Mexico_City";
const DIAS_HORARIO_PUBLICO = [
  "domingo",
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado"
];

function horaAMinutos(hora) {
  if (!hora || !/^\d{2}:\d{2}$/.test(hora)) return null;
  const [h, m] = hora.split(":").map(Number);
  return (h * 60) + m;
}

function formatearHora(hora) {
  const minutos = horaAMinutos(hora);
  if (minutos === null) return hora || "";

  const h24 = Math.floor(minutos / 60) % 24;
  const m = minutos % 60;
  const periodo = h24 >= 12 ? "p. m." : "a. m.";
  const h12 = h24 % 12 || 12;

  return `${h12}:${String(m).padStart(2, "0")} ${periodo}`;
}

function obtenerFechaLocalExhibicion() {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_HORARIA_EXHIBICION,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date());

  const datos = {};
  partes.forEach((parte) => {
    if (parte.type !== "literal") datos[parte.type] = parte.value;
  });

  const anio = Number(datos.year);
  const mes = Number(datos.month);
  const diaMes = Number(datos.day);
  const hora = Number(datos.hour);
  const minuto = Number(datos.minute);
  const indiceDia = new Date(Date.UTC(anio, mes - 1, diaMes)).getUTCDay();

  return {
    fecha: [datos.year, datos.month, datos.day].join("-"),
    indiceDia,
    minutosActuales: (hora * 60) + minuto
  };
}

function formatearHorarioDia(horarioDia) {
  if (horarioDia?.modo === "sin_confirmar") return horarioDia.nota || "Horario sin confirmar";
  if (!horarioDia || horarioDia.modo === "cerrado") return "Cerrado";
  if (horarioDia.modo === "24h") return "Abierto 24 horas";

  const turnos = Array.isArray(horarioDia.turnos) ? horarioDia.turnos : [];
  if (turnos.length === 0) return "Horario no disponible";

  return turnos
    .map((turno) => `${formatearHora(turno.inicio)} – ${formatearHora(turno.fin)}`)
    .join(" · ");
}

function buscarProximaApertura(horarios, indiceDia, minutosActuales) {
  for (let desplazamiento = 0; desplazamiento <= 7; desplazamiento++) {
    const indice = (indiceDia + desplazamiento) % 7;
    const clave = DIAS_HORARIO_PUBLICO[indice];
    const dia = horarios[clave];

    if (!dia || dia.modo === "cerrado") continue;

    if (dia.modo === "24h") {
      if (desplazamiento === 0) return null;
      return {
        desplazamiento,
        hora: "00:00"
      };
    }

    const turnos = Array.isArray(dia.turnos) ? dia.turnos : [];

    for (const turno of turnos) {
      const inicio = horaAMinutos(turno.inicio);
      if (inicio === null) continue;

      if (desplazamiento === 0 && inicio <= minutosActuales) continue;

      return {
        desplazamiento,
        hora: turno.inicio
      };
    }
  }

  return null;
}

function textoProximaApertura(proxima) {
  if (!proxima) return "";

  if (proxima.desplazamiento === 0) {
    return `Abre hoy a las ${formatearHora(proxima.hora)}`;
  }

  if (proxima.desplazamiento === 1) {
    return `Abre mañana a las ${formatearHora(proxima.hora)}`;
  }

  const nombres = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const { indiceDia } = obtenerFechaLocalExhibicion();
  const indice = (indiceDia + proxima.desplazamiento) % 7;

  return `Abre el ${nombres[indice]} a las ${formatearHora(proxima.hora)}`;
}

function obtenerEstadoHorario(negocio, fechasCierre = []) {
  const reloj = obtenerFechaLocalExhibicion();
  if (fechasCierre.includes(reloj.fecha)) {
    return { automatico: true, estado: "cerrado", texto: "Cerrado por hoy", horarioHoy: "Cerrado", cierreTemporal: true };
  }
  const horarios = negocio.horarios;

  if (!horarios || typeof horarios !== "object") {
    return {
      automatico: false,
      estado: "sin-datos",
      texto: negocio.horario || "Horario no disponible",
      horarioHoy: ""
    };
  }

  const { indiceDia, minutosActuales } = reloj;
  const claveHoy = DIAS_HORARIO_PUBLICO[indiceDia];
  const diaHoy = horarios[claveHoy] || { modo: "cerrado", turnos: [] };

  if (diaHoy.modo === "sin_confirmar") return {automatico:false,estado:"sin-datos",texto:"Horario de hoy sin confirmar",horarioHoy:"Horario sin confirmar"};
  if (diaHoy.modo === "24h") {
    return {
      automatico: true,
      estado: "abierto",
      texto: "Abierto hoy · 24 horas",
      horarioHoy: "Abierto 24 horas"
    };
  }

  // Revisar un turno nocturno iniciado el día anterior.
  const indiceAnterior = (indiceDia + 6) % 7;
  const claveAnterior = DIAS_HORARIO_PUBLICO[indiceAnterior];
  const diaAnterior = horarios[claveAnterior];

  if (diaAnterior?.modo === "abierto" && Array.isArray(diaAnterior.turnos)) {
    for (const turno of diaAnterior.turnos) {
      const inicio = horaAMinutos(turno.inicio);
      const fin = horaAMinutos(turno.fin);

      if (inicio !== null && fin !== null && fin <= inicio && minutosActuales < fin) {
        return {
          automatico: true,
          estado: "abierto",
          texto: `Abierto hoy · cierra ${formatearHora(turno.fin)}`,
          horarioHoy: formatearHorarioDia(diaHoy)
        };
      }
    }
  }

  if (diaHoy.modo === "abierto" && Array.isArray(diaHoy.turnos)) {
    const turnos = diaHoy.turnos
      .map((turno) => ({
        ...turno,
        inicioMin: horaAMinutos(turno.inicio),
        finMin: horaAMinutos(turno.fin)
      }))
      .filter((turno) => turno.inicioMin !== null && turno.finMin !== null)
      .sort((a, b) => a.inicioMin - b.inicioMin);

    for (const turno of turnos) {
      const esNocturno = turno.finMin <= turno.inicioMin;
      const abiertoAhora = esNocturno
        ? minutosActuales >= turno.inicioMin
        : minutosActuales >= turno.inicioMin && minutosActuales < turno.finMin;

      if (abiertoAhora) {
        return {
          automatico: true,
          estado: "abierto",
          texto: `Abierto hoy · cierra ${formatearHora(turno.fin)}`,
          horarioHoy: formatearHorarioDia(diaHoy)
        };
      }
    }

    const siguienteTurnoHoy = turnos.find((turno) => turno.inicioMin > minutosActuales);

    if (siguienteTurnoHoy) {
      const yaHuboTurno = turnos.some((turno) => {
        if (turno.finMin <= turno.inicioMin) return false;
        return turno.finMin <= minutosActuales;
      });

      return {
        automatico: true,
        estado: yaHuboTurno ? "descanso" : "cerrado",
        texto: `Cerrado ahora · abre hoy ${formatearHora(siguienteTurnoHoy.inicio)}`,
        horarioHoy: formatearHorarioDia(diaHoy)
      };
    }
  }

  const proxima = buscarProximaApertura(horarios, indiceDia, minutosActuales);

  return {
    automatico: true,
    estado: "cerrado",
    texto: `Cerrado hoy${proxima ? ` · ${textoProximaApertura(proxima).replace(/^Abre/, "abre")}` : ""}`,
    horarioHoy: formatearHorarioDia(diaHoy)
  };
}
