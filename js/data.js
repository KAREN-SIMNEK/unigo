/*
  Datos de ejemplo de UniGo.
  En esta versión la información vive en el navegador (localStorage).
  En la siguiente fase estos mismos objetos los entregará el servicio web (API).
*/
const VERSION = "1.1";

const DATOS_INICIALES = {
  rutas: [
    {
      id: "R1", nombre: "Ruta 1", origen: "Campus Laureles", destino: "Estación Floresta",
      jornada: "Nocturna", proxima: "6:30 p. m.", estado: "Retrasada",
      frecuencia: "Cada 30 min · 6:30 a 10:00 p. m.",
      paradas: [
        { nombre: "Portería principal (Cra. 70)", hora: "6:30", nota: "Punto de salida" },
        { nombre: "Circular 1 con Cra. 73", hora: "6:38" },
        { nombre: "Parque de Laureles", hora: "6:44" },
        { nombre: "Avenida Nutibara", hora: "6:50" },
        { nombre: "Estación Floresta", hora: "6:58", nota: "Destino" }
      ]
    },
    {
      id: "N2", nombre: "Ruta N2", origen: "Campus Laureles", destino: "Estación Estadio",
      jornada: "Nocturna", proxima: "8:15 p. m.", estado: "A tiempo",
      frecuencia: "Cada 45 min · 6:45 a 10:15 p. m.",
      paradas: [
        { nombre: "Portería principal (Cra. 70)", hora: "8:15", nota: "Punto de salida" },
        { nombre: "Calle 44 con Cra. 70", hora: "8:21" },
        { nombre: "Unidad Deportiva Atanasio Girardot", hora: "8:27" },
        { nombre: "Estación Estadio", hora: "8:32", nota: "Destino" }
      ]
    },
    {
      id: "N3", nombre: "Ruta N3", origen: "Campus Laureles", destino: "Belén Parque",
      jornada: "Nocturna", proxima: "9:30 p. m.", estado: "A tiempo",
      frecuencia: "Cada 60 min · 7:30 a 10:30 p. m.",
      paradas: [
        { nombre: "Portería calle 73", hora: "9:30", nota: "Punto de salida" },
        { nombre: "Avenida 80 con Calle 30", hora: "9:40" },
        { nombre: "Los Molinos", hora: "9:46" },
        { nombre: "Parque de Belén", hora: "9:55", nota: "Destino" }
      ]
    },
    {
      id: "D1", nombre: "Ruta D1", origen: "Estación Suramericana", destino: "Campus Laureles",
      jornada: "Diurna", proxima: "6:20 a. m.", estado: "A tiempo",
      frecuencia: "Cada 20 min · 5:40 a 8:00 a. m.",
      paradas: [
        { nombre: "Estación Suramericana", hora: "6:20", nota: "Punto de salida" },
        { nombre: "Avenida Colombia con Cra. 65", hora: "6:27" },
        { nombre: "Primer Parque de Laureles", hora: "6:34" },
        { nombre: "Portería principal (Cra. 70)", hora: "6:40", nota: "Destino" }
      ]
    },
    {
      id: "D2", nombre: "Ruta D2", origen: "Envigado", destino: "Campus Laureles",
      jornada: "Diurna", proxima: "6:00 a. m.", estado: "A tiempo",
      frecuencia: "Cada 40 min · 5:20 a 7:40 a. m.",
      paradas: [
        { nombre: "Parque de Envigado", hora: "6:00", nota: "Punto de salida" },
        { nombre: "Avenida Las Vegas con Calle 10", hora: "6:15" },
        { nombre: "Estación Industriales", hora: "6:24" },
        { nombre: "Portería calle 73", hora: "6:42", nota: "Destino" }
      ]
    },
    {
      id: "D3", nombre: "Ruta D3", origen: "Campus Laureles", destino: "Estación San Antonio",
      jornada: "Diurna", proxima: "12:30 p. m.", estado: "Sin servicio",
      frecuencia: "Cada 60 min · 11:30 a. m. a 2:30 p. m.",
      paradas: [
        { nombre: "Portería principal (Cra. 70)", hora: "12:30", nota: "Punto de salida" },
        { nombre: "Avenida San Juan con Cra. 65", hora: "12:39" },
        { nombre: "Estación San Antonio", hora: "12:52", nota: "Destino" }
      ]
    }
  ],

  alertas: [
    { id: "A1", tipo: "Retraso", ruta: "R1", titulo: "Retraso de 10-15 min por lluvia en sector Laureles",
      meta: "Ruta 1 · Publicado a las 5:40 p. m. por Transporte UPB", activa: true, vigente: "8:00 p. m." },
    { id: "A2", tipo: "Desvío", ruta: "N3", titulo: "La Ruta 3 sale desde la portería de la calle 73",
      meta: "Cambio de parada · Ayer, 4:15 p. m.", activa: false },
    { id: "A3", tipo: "Informativa", ruta: "", titulo: "Servicio normal en todas las rutas nocturnas",
      meta: "Informativa · Lunes, 6:00 p. m.", activa: false }
  ],

  viajes: [
    { id: "V1", conductor: "Jerson González", iniciales: "JG", programa: "Administración de Empresas",
      zona: "Laureles – Estadio", hora: "6:45 p. m.", dia: "Hoy", cuposLibres: 2, cuposTotal: 4, aporte: 4000,
      encuentro: "Parqueadero de la portería principal (Cra. 70)" },
    { id: "V2", conductor: "Santiago Restrepo", iniciales: "SR", programa: "Ingeniería Mecánica",
      zona: "Laureles – Estadio", hora: "7:00 p. m.", dia: "Hoy", cuposLibres: 3, cuposTotal: 4, aporte: 3000,
      encuentro: "Portería calle 73" },
    { id: "V3", conductor: "Valeria Muñoz", iniciales: "VM", programa: "Diseño Gráfico",
      zona: "Belén – Los Molinos", hora: "7:30 p. m.", dia: "Hoy", cuposLibres: 1, cuposTotal: 3, aporte: 5000,
      encuentro: "Parqueadero de la portería principal (Cra. 70)" }
  ],

  paradasCercanas: [
    { n: 1, nombre: "Estación Estadio (Metro, línea B)", acceso: "Acceso calle 70", tipo: "Metro", minutos: 9, mapa: "Estación Estadio, Metro de Medellín" },
    { n: 2, nombre: "Parada Circular 1", acceso: "Acceso Cra. 73", tipo: "Buses urbanos", minutos: 4, mapa: "Circular 1 con Carrera 73, Laureles, Medellín" },
    { n: 3, nombre: "Estación Floresta (Metro, línea B)", acceso: "Portería sur", tipo: "Metro", minutos: 12, mapa: "Estación Floresta, Metro de Medellín" }
  ],

  // Solicitudes que recibe el usuario cuando actúa como conductor
  solicitudesRecibidas: [
    { id: "S1", nombre: "Daniela Alemán", iniciales: "DA", programa: "Ingeniería de Sistemas", estado: "Pendiente" },
    { id: "S2", nombre: "Camilo Pérez", iniciales: "CP", programa: "Derecho", estado: "Pendiente" }
  ],

  // Viajes publicados por el usuario
  misViajes: [
    { id: "M1", dia: "Mañana", hora: "6:30 p. m.", zona: "Laureles – Estadio", cupos: 3, aporte: 4000,
      encuentro: "Portería principal (Cra. 70)" }
  ],

  // Solicitudes que el usuario envía como pasajero
  misSolicitudes: []
};

const PROGRAMAS = [
  "Ingeniería de Sistemas", "Ingeniería Industrial", "Ingeniería Mecánica", "Administración de Empresas",
  "Comunicación Social", "Derecho", "Diseño Gráfico", "Psicología", "Arquitectura"
];

const PUNTOS_ENCUENTRO = [
  "Portería principal (Cra. 70)", "Portería calle 73", "Portería sur", "Parqueadero de la portería principal (Cra. 70)"
];
