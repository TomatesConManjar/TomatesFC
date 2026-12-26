// ============================================================
// DATA - Datos de partidos y jugadores de Tomates FC
// ============================================================

// Datos de los 27 partidos con resultados y rendimiento de jugadores
const partidosData = {
    1: {
        temporada: 2025,
        fecha: "Lunes 20 Enero",
        rival: "Vaqueros",
        resultado: "22-10",
        lugar: "Cancha Los Pablos",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Leandro Zavala", goles: 0, asistencias: 1 },
            { nombre: "Benjamín Garcés", goles: 12, asistencias: 4 },
            { nombre: "Diego Manque", goles: 7, asistencias: 8 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 1 },
        ]
    },
    2: {
        temporada: 2025,
        fecha: "Lunes 3 Marzo",
        rival: "Vaqueros",
        resultado: "19-15",
        lugar: "Cancha Los Pablos",
        tipo: "Amistoso",
        hora: "11:00 hrs",
        jugadores: [
            { nombre: "Leandro Zavala", goles: 1, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 7, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 7, asistencias: 1 },
            { nombre: "Diego Manque", goles: 3, asistencias: 5 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 7 },
        ]
    },
    3: {
        temporada: 2025,
        fecha: "Viernes 28 Marzo",
        rival: "Manchester ICI",
        resultado: "4-15",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "13:00 hrs",
        jugadores: [
            { nombre: "Leandro Zavala", goles: 1, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 0 },
            { nombre: "Cristóbal Santibáñez", goles: 0, asistencias: 0 },
            { nombre: "Diego Manque", goles: 1, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 1 },
        ]
    },
    4: {
        temporada: 2025,
        fecha: "Jueves 1 Mayo",
        rival: "Vaqueros",
        resultado: "5-15",
        lugar: "Cancha Los Pablos",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Francisco Lizama", goles: 1, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 1, asistencias: 1 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 0 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 0 },
            { nombre: "Diego Manque", goles: 0, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 1 },
        ]
    },
    5: {
        temporada: 2025,
        fecha: "Viernes 9 Mayo",
        rival: "Real Justicia",
        resultado: "10-8",
        lugar: "Canchas Holandesa",
        tipo: "Amistoso",
        hora: "14:00 hrs",
        jugadores: [
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 5, asistencias: 4 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 2 },
            { nombre: "Diego Manque", goles: 1, asistencias: 3 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 2 },
        ]
    },
    6: {
        temporada: 2025,
        fecha: "Sabado 24 Mayo",
        rival: "Microdosis",
        resultado: "2-15",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "14:00 hrs",
        jugadores: [
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 0 },
            { nombre: "Matías Paredes", goles: 0, asistencias: 1 },
            { nombre: "Diego Manque", goles: 0, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 0 },
        ]
    },
    7: {
        temporada: 2025,
        fecha: "Viernes 30 Mayo",
        rival: "Real Justicia",
        resultado: "10-7",
        lugar: "Canchas Holandesa",
        tipo: "Amistoso",
        hora: "14:00 hrs",
        jugadores: [
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 4, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 3 },
            { nombre: "Diego Manque", goles: 2, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 0 },
        ]
    },
    8: {
        temporada: 2025,
        fecha: "Viernes 27 Junio",
        rival: "Resistencia IC",
        resultado: "5-5",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 1 },
            { nombre: "Diego Manque", goles: 0, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 0 },
        ]
    },
    9: {
        temporada: 2025,
        fecha: "Lunes 14 Julio",
        rival: "Vaqueros",
        resultado: "13-14",
        lugar: "Cancha Los Pablos",
        tipo: "Amistoso",
        hora: "15:00 hrs",
        jugadores: [
            { nombre: "Benjamín Garcés", goles: 2, asistencias: 2 },
            { nombre: "Cristóbal Santibáñez", goles: 2, asistencias: 2 },
            { nombre: "Matías Paredes", goles: 5, asistencias: 1 },
            { nombre: "Diego Manque", goles: 1, asistencias: 4 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 1 },
            { nombre: "Matías Bustamante", goles: 1, asistencias: 1 },
        ]
    },
    10: {
        temporada: 2025,
        fecha: "Viernes 18 Julio",
        rival: "Real Justicia",
        resultado: "6-7",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Benjamín Garcés", goles: 2, asistencias: 1 },
            { nombre: "Matías Paredes", goles: 1, asistencias: 0 },
            { nombre: "Diego Manque", goles: 1, asistencias: 3 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 0 },
        ]
    },
    11: {
        temporada: 2025,
        fecha: "Jueves 31 Julio",
        rival: "Vaqueros",
        resultado: "10-14",
        lugar: "Cancha Los Pablos",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Benjamín Garcés", goles: 2, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 3, asistencias: 0 },
            { nombre: "Matías Paredes", goles: 2, asistencias: 0 },
            { nombre: "Diego Manque", goles: 0, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 3 },
        ]
    },
    12: {
        temporada: 2025,
        fecha: "Sabado 23 Agosto",
        rival: "Equipo Pablismo",
        resultado: "5-5",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "14:00 hrs",
        jugadores: [
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 2, asistencias: 0 },
            { nombre: "Diego Manque", goles: 2, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 1 },
            { nombre: "Matías Bustamante", goles: 0, asistencias: 1 },
        ]
    },
    13: {
        temporada: 2025,
        fecha: "Jueves 04 Septiembre",
        rival: "Equipo Maradona",
        resultado: "13-5",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "19:00 hrs",
        jugadores: [
            { nombre: "Leandro Zavala", goles: 0, asistencias: 1 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 3 },
            { nombre: "Cristóbal Santíbáñez", goles: 3, asistencias: 0 },
            { nombre: "Diego Manque", goles: 2, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 2 },
        ]
    },
    14: {
        temporada: 2025,
        fecha: "Jueves 11 Septiembre",
        rival: "Equipo David",
        resultado: "5-8",
        lugar: "Canchas Holandesa",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Leandro Zavala", goles: 1, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 2 },
            { nombre: "Cristóbal Santíbáñez", goles: 3, asistencias: 0 },
            { nombre: "Diego Manque", goles: 1, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 1 },
        ]
    },
    15: {
        temporada: 2025,
        fecha: "Miercoles 17 Septiembre",
        rival: "Medicina FC",
        resultado: "9-5",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "15:00 hrs",
        jugadores: [
            { nombre: "Leandro Zavala", goles: 1, asistencias: 3 },
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 2 },
            { nombre: "Diego Manque", goles: 2, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 2 },
        ]
    },
    16: {
        temporada: 2025,
        fecha: "Viernes 26 Septiembre",
        rival: "Pirula",
        resultado: "12-4",
        lugar: "Canchas Sportwash",
        tipo: "Amistoso",
        hora: "19:00 hrs",
        jugadores: [
            { nombre: "Leandro Zavala", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 3, asistencias: 3 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 1 },
            { nombre: "Diego Manque", goles: 1, asistencias: 6 },
            { nombre: "Sebastián Sandoval", goles: 7, asistencias: 0 },
            { nombre: "Matías Bustamante", goles: 0, asistencias: 1 },
        ]
    },
    17: {
        temporada: 2025,
        fecha: "Viernes 10 Octubre",
        rival: "Equipo Maradona",
        resultado: "7-11",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 0 },
            { nombre: "Matías Paredes", goles: 3, asistencias: 1 },
            { nombre: "Diego Manque", goles: 1, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 0 },
            { nombre: "Matías Bustamante", goles: 0, asistencias: 0 },
        ]
    },
    18: {
        temporada: 2025,
        fecha: "Martes 14 Octubre",
        rival: "Medicina FC",
        resultado: "11-5",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "15:00 hrs",
        jugadores: [
            { nombre: "Leandro Zavala", goles: 0, asistencias: 0 },
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 3, asistencias: 2 },
            { nombre: "Cristóbal Santibáñez", goles: 2, asistencias: 0 },
            { nombre: "Diego Manque", goles: 1, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 1 },
        ]
    },
    19: {
        temporada: 2025,
        fecha: "Jueves 16 Octubre",
        rival: "Conoco Grande",
        resultado: "20-22",
        lugar: "Cancha Conoco Grande",
        tipo: "Amistoso",
        hora: "16:00 hrs",
        jugadores: [
            { nombre: "Leandro Zavala", goles: 1, asistencias: 4 },
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 6, asistencias: 2 },
            { nombre: "Diego Manque", goles: 6, asistencias: 4 },
            { nombre: "Sebastián Sandoval", goles: 7, asistencias: 3 },
        ]
    },
    20: {
        temporada: 2025,
        fecha: "Viernes 24 Octubre",
        rival: "Equipo Maradona",
        resultado: "11-13",
        lugar: "Canchas Sportwash",
        tipo: "Amistoso",
        hora: "19:00 hrs",
        jugadores: [
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 0 },
            { nombre: "Matías Paredes", goles: 5, asistencias: 1 },
            { nombre: "Diego Manque", goles: 1, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 1 },
            { nombre: "Matías Bustamante", goles: 1, asistencias: 1 },
        ]
    },
    21: {
        temporada: 2025,
        fecha: "Jueves 30 Octubre",
        rival: "Pirula",
        resultado: "5-5",
        lugar: "Canchas Sport One",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 0 },
            { nombre: "Matías Paredes", goles: 3, asistencias: 2 },
            { nombre: "Diego Manque", goles: 0, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 1 },
        ]
    },
    22: {
        temporada: 2025,
        fecha: "Martes 04 Noviembre",
        rival: "Equipo Geobani",
        resultado: "5-13",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "15:00 hrs",
        jugadores: [
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 0 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 1 },
            { nombre: "Matías Paredes", goles: 4, asistencias: 0 },
            { nombre: "Diego Manque", goles: 0, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 1 },
        ]
    },
    23: {
        temporada: 2025,
        fecha: "Miercoles 05 Noviembre",
        rival: "Pirula",
        resultado: "6-10",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "14:00 hrs",
        jugadores: [
            { nombre: "Francisco Lizama", goles: 0, asistencias: 1 },
            { nombre: "Benjamín Garcés", goles: 4, asistencias: 0 },
            { nombre: "Diego Manque", goles: 1, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 1 },
        ]
    },
    24: {
        temporada: 2025,
        fecha: "Jueves 13 Noviembre",
        rival: "Pirula",
        resultado: "15-12",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 2 },
            { nombre: "Matías Paredes", goles: 6, asistencias: 2 },
            { nombre: "Diego Manque", goles: 2, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 4, asistencias: 0 },
        ]
    },
    25: {
        temporada: 2025,
        fecha: "Viernes 14 Noviembre",
        rival: "Real Justicia",
        resultado: "7-12",
        lugar: "Canchas Holandesa",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 2, asistencias: 1 },
            { nombre: "Diego Manque", goles: 1, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 3, asistencias: 1 },
            { nombre: "Matías Bustamante", goles: 0, asistencias: 1 },
        ]
    },
    26: {
        temporada: 2025,
        fecha: "Sábado 29 Noviembre",
        rival: "Pirula",
        resultado: "11-10",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Francisco Lizama", goles: 0, asistencias: 1 },
            { nombre: "Benjamín Garcés", goles: 3, asistencias: 2 },
            { nombre: "Diego Manque", goles: 1, asistencias: 3 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 1 },
            { nombre: "Matías Bustamante", goles: 0, asistencias: 3 },
        ]
    },
    27: {
        temporada: 2025,
        fecha: "Domingo 14 Diciembre",
        rival: "Equipo Pablismo",
        resultado: "5-18",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 2, asistencias: 0 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 0 },
            { nombre: "Diego Manque", goles: 2, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 0 },
            { nombre: "Matías Bustamante", goles: 0, asistencias: 1 },
        ]
    },
    28: {
        temporada: 2026,
        fecha: "Jueves 05 Febrero",
        rival: "Vaqueros",
        resultado: "8-11",
        lugar: "Canchas M11",
        tipo: "Amistoso",
        hora: "19:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 4, asistencias: 2 },
            { nombre: "Matías Paredes", goles: 2, asistencias: 1 },
            { nombre: "Diego Manque", goles: 0, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 2 },
        ]
    },
    29: {
        temporada: 2026,
        fecha: "Viernes 27 Febrero",
        rival: "Medicina FC",
        resultado: "3-7",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Matías Paredes", goles: 1, asistencias: 0 },
            { nombre: "Diego Manque", goles: 1, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 0 },
            { nombre: "Matías Bustamante", goles: 0, asistencias: 0 },
        ]
    },
    30: {
        temporada: 2026,
        fecha: "Domingo 15 Marzo",
        rival: "Equipo Pablismo",
        resultado: "7-7",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 0 },
            { nombre: "Cristóbal Santibáñez", goles: 2, asistencias: 2 },
            { nombre: "Diego Manque", goles: 0, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 4, asistencias: 1 },
            { nombre: "Matías Bustamante", goles: 1, asistencias: 2 },
        ]
    },
    31: {
        temporada: 2026,
        fecha: "Viernes 20 Marzo",
        rival: "Pirula",
        resultado: "10-9",
        lugar: "Canchas Holandesa",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 3, asistencias: 2 },
            { nombre: "Matías Paredes", goles: 3, asistencias: 1 },
            { nombre: "Diego Manque", goles: 1, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 1 },
        ]
    },
    32: {
        temporada: 2026,
        fecha: "Jueves 26 Marzo",
        rival: "Medicina FC",
        resultado: "6-8",
        lugar: "Canchas Holandesa",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Leandro Zavala", goles: 1, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 0 },
            { nombre: "Diego Manque", goles: 0, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 1 },
        ]
    },
    33: {
        temporada: 2026,
        fecha: "Viernes 27 Marzo",
        rival: "Pirula",
        resultado: "4-10",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "18:00 hrs",
        jugadores: [
            { nombre: "Leandro Zavala", goles: 0, asistencias: 2 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 0 },
            { nombre: "Cristóbal Santibáñez", goles: 2, asistencias: 0 },
            { nombre: "Matías Paredes", goles: 1, asistencias: 0 },
            { nombre: "Diego Manque", goles: 0, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 1 },
        ]
    },
    34: {
        temporada: 2026,
        fecha: "Viernes 10 Abril",
        rival: "Pirula",
        resultado: "6-6",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "18:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 0 },
            { nombre: "Cristóbal Santibáñez", goles: 2, asistencias: 0 },
            { nombre: "Matías Paredes", goles: 2, asistencias: 0 },
            { nombre: "Diego Manque", goles: 2, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 1 },
        ]
    },
    35: {
        temporada: 2026,
        fecha: "Viernes 17 Abril",
        rival: "Pirula",
        resultado: "12-11",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 1, asistencias: 1 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 3 },
            { nombre: "Matías Paredes", goles: 9, asistencias: 1 },
            { nombre: "Diego Manque", goles: 0, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 2 },
        ]
    },
    36: {
        temporada: 2026,
        fecha: "Viernes 24 Abril",
        rival: "Medicina FC",
        resultado: "14-5",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "18:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 1 },
            { nombre: "Matías Paredes", goles: 9, asistencias: 2 },
            { nombre: "Diego Manque", goles: 3, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 3 },
        ]
    },
    37: {
        temporada: 2026,
        fecha: "Jueves 14 Mayo",
        rival: "Equipo Galleta",
        resultado: "10-10",
        lugar: "Canchas Holandesa",
        tipo: "Amistoso",
        hora: "14:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 2, asistencias: 2 },
            { nombre: "Francisco Lizama", goles: 0, asistencias: 1 },
            { nombre: "Diego Manque", goles: 3, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 4, asistencias: 2 },
        ]
    },
    38: {
        temporada: 2026,
        fecha: "Viernes 15 Mayo",
        rival: "Interdiktos",
        resultado: "2-10",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "18:00 hrs",
        jugadores: [
            { nombre: "Leandro Zavala", goles: 0, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 0 },
            { nombre: "Diego Manque", goles: 0, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 0 },
            { nombre: "Matías Bustamante", goles: 0, asistencias: 0 },
        ]
    },
    39: {
        temporada: 2026,
        fecha: "Miercoles 20 Mayo",
        rival: "Medicina FC",
        resultado: "4-6",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "11:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 1, asistencias: 2 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 0 },
            { nombre: "Diego Manque", goles: 1, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 0 },
        ]
    },
    40: {
        temporada: 2026,
        fecha: "Viernes 29 Mayo",
        rival: "Interdiktos",
        resultado: "4-6",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "18:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 1 },
            { nombre: "Leandro Zavala", goles: 2, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 0 },
            { nombre: "Diego Manque", goles: 0, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 1 },
        ]
    },
    41: {
        temporada: 2026,
        fecha: "Viernes 12 Junio",
        rival: "Real Madrici",
        resultado: "7-9",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 0, asistencias: 1 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 0 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 1 },
            { nombre: "Diego Manque", goles: 1, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 2 },
        ]
    },
    42: {
        temporada: 2026,
        fecha: "Viernes 19 Junio",
        rival: "Rupu FC",
        resultado: "8-5",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 0, asistencias: 2 },
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Cristóbal Santibáñez", goles: 0, asistencias: 2 },
            { nombre: "Diego Manque", goles: 3, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 2 },
        ]
    },
    43: {
        temporada: 2026,
        fecha: "Domingo 28 Junio",
        rival: "Equipo Pablismo",
        resultado: "12-8",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 2 },
            { nombre: "Leandro Zavala", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 5, asistencias: 2 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 1 },
            { nombre: "Diego Manque", goles: 1, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 3, asistencias: 3 },
        ]
    },
    44: {
        temporada: 2026,
        fecha: "Domingo 12 Julio",
        rival: "Equipo Pablismo",
        resultado: "2-8",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 0, asistencias: 0 },
            { nombre: "Cristóbal Santibáñez", goles: 0, asistencias: 0 },
            { nombre: "Matías Paredes", goles: 0, asistencias: 0 },
            { nombre: "Diego Manque", goles: 1, asistencias: 0 },
            { nombre: "Matías Bustamante", goles: 1, asistencias: 1 },
        ]
    },
    45: {
        temporada: 2026,
        fecha: "Jueves 16 Julio",
        rival: "Medicina FC",
        resultado: "4-4",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 2, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 0, asistencias: 0 },
            { nombre: "Matías Paredes", goles: 2, asistencias: 1 },
            { nombre: "Diego Manque", goles: 0, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 0 },
            { nombre: "Matías Bustamante", goles: 0, asistencias: 0 },
        ]
    },
    46: {
        temporada: 2026,
        fecha: "Domingo 26 Julio",
        rival: "Vaqueros",
        resultado: "4-11",
        lugar: "Canchas Holandesa",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 1 },
            { nombre: "Leandro Zavala", goles: 2, asistencias: 0 },
            { nombre: "Matías Paredes", goles: 1, asistencias: 1 },
            { nombre: "Diego Manque", goles: 0, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 0 },
        ]
    },
    47: {
        temporada: 2026,
        fecha: "Lunes 27 Julio",
        rival: "Vaqueros",
        resultado: "6-10",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 2, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 2, asistencias: 1 },
            { nombre: "Leandro Zavala", goles: 1, asistencias: 0 },
            { nombre: "Matías Paredes", goles: 1, asistencias: 1 },
            { nombre: "Diego Manque", goles: 0, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 0 },
        ]
    },
    48: {
        temporada: 2026,
        fecha: "Jueves 06 Agosto",
        rival: "Real Nutrid",
        resultado: "8-6",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "15:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 1 },
            { nombre: "Benjamín Garcés", goles: 3, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 0, asistencias: 1 },
            { nombre: "Matías Paredes", goles: 1, asistencias: 2 },
            { nombre: "Diego Manque", goles: 3, asistencias: 3 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 0 },
        ]
    },
    49: {
        temporada: 2026,
        fecha: "Martes 11 Agosto",
        rival: "Real Nutrid",
        resultado: "7-8",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "16:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 1 },
            { nombre: "Matías Paredes", goles: 2, asistencias: 1 },
            { nombre: "Diego Manque", goles: 3, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 2 },
            { nombre: "Matías Bustamante", goles: 1, asistencias: 0 },
        ]
    },
    50: {
        temporada: 2026,
        fecha: "Jueves 27 Agosto",
        rival: "Pirula",
        resultado: "14-7",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 1, asistencias: 2 },
            { nombre: "Benjamín Garcés", goles: 2, asistencias: 3 },
            { nombre: "Cristóbal Santibáñez", goles: 2, asistencias: 3 },
            { nombre: "Diego Manque", goles: 7, asistencias: 2 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 1 },
        ]
    },
    51: {
        temporada: 2026,
        fecha: "Viernes 28 Agosto",
        rival: "Equipo Maradona",
        resultado: "10-8",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "19:00 hrs",
        jugadores: [
            { nombre: "Leandro Zavala", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 0, asistencias: 3 },
            { nombre: "Diego Manque", goles: 3, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 1 },
            { nombre: "Matías Bustamante", goles: 1, asistencias: 1 },
        ]
    },
    52: {
        temporada: 2026,
        fecha: "Domingo 30 Agosto",
        rival: "Equipo Pablismo",
        resultado: "2-7",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "19:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 0 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 0 },
            { nombre: "Diego Manque", goles: 0, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 2 },
        ]
    },
    53: {
        temporada: 2026,
        fecha: "Domingo 06 Septiembre",
        rival: "Equipo Luck",
        resultado: "12-13",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "16:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 1, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 5, asistencias: 3 },
            { nombre: "Diego Manque", goles: 3, asistencias: 5 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 2 },
            { nombre: "Matías Bustamante", goles: 1, asistencias: 0 },
        ]
    },
    54: {
        temporada: 2026,
        fecha: "Jueves 24 Septiembre",
        rival: "Pirula",
        resultado: "11-9",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 3 },
            { nombre: "Diego Manque", goles: 4, asistencias: 4 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 2 },
        ]
    },
    55: {
        temporada: 2026,
        fecha: "Jueves 01 Octubre",
        rival: "Pirula",
        resultado: "14-4",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 2, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 4, asistencias: 3 },
            { nombre: "Diego Manque", goles: 4, asistencias: 3 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 1 },
        ]
    },
    56: {
        temporada: 2026,
        fecha: "Jueves 08 Octubre",
        rival: "Pirula",
        resultado: "10-8",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 1, asistencias: 1 },
            { nombre: "Leandro Zavala", goles: 0, asistencias: 1 },
            { nombre: "Benjamín Garcés", goles: 2, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 3, asistencias: 1 },
            { nombre: "Diego Manque", goles: 3, asistencias: 0 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 2 },
        ]
    },
    57: {
        temporada: 2026,
        fecha: "Lunes 12 Octubre",
        rival: "Equipo Luck",
        resultado: "8-7",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "16:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 1, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 2, asistencias: 1 },
            { nombre: "Diego Manque", goles: 2, asistencias: 4 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 1 },
        ]
    },
    58: {
        temporada: 2026,
        fecha: "Jueves 15 Octubre",
        rival: "Pirula",
        resultado: "13-11",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 1, asistencias: 1 },
            { nombre: "Benjamín Garcés", goles: 2, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 3, asistencias: 0 },
            { nombre: "Diego Manque", goles: 2, asistencias: 3 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 3 },
        ]
    },
    59: {
        temporada: 2026,
        fecha: "Jueves 22 Octubre",
        rival: "Pirula",
        resultado: "6-1",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "12:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 1, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 1, asistencias: 2 },
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 1, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 0 },
            { nombre: "Diego Manque", goles: 2, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 0, asistencias: 0 },
        ]
    },
    60: {
        temporada: 2026,
        fecha: "Domingo 25 Octubre",
        rival: "Equipo Pablismo",
        resultado: "14-13",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 1, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 3, asistencias: 2 },
            { nombre: "Cristóbal Santibáñez", goles: 2, asistencias: 1 },
            { nombre: "Diego Manque", goles: 4, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 1 },
        ]
    },
    61: {
        temporada: 2026,
        fecha: "Miercoles 28 Octubre",
        rival: "Medicina FC",
        resultado: "16-2",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "13:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 4, asistencias: 1 },
            { nombre: "Leandro Zavala", goles: 2, asistencias: 3 },
            { nombre: "Diego Manque", goles: 1, asistencias: 4 },
            { nombre: "Sebastián Sandoval", goles: 1, asistencias: 7 },
        ]
    },
    62: {
        temporada: 2026,
        fecha: "Jueves 29 Octubre",
        rival: "Real Nutrid",
        resultado: "11-11",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "15:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 2, asistencias: 1 },
            { nombre: "Diego Manque", goles: 2, asistencias: 3 },
            { nombre: "Sebastián Sandoval", goles: 3, asistencias: 1 },
        ]
    },
    63: {
        temporada: 2026,
        fecha: "Jueves 5 Noviembre",
        rival: "Pirula",
        resultado: "5-7",
        lugar: "Canchas UFRO",
        tipo: "Amistoso",
        hora: "16:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 1 },
            { nombre: "Leandro Zavala", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 2, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 1, asistencias: 0 },
            { nombre: "Diego Manque", goles: 0, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 2, asistencias: 1 },
        ]
    },
    64: {
        temporada: 2026,
        fecha: "Domingo 15 Noviembre",
        rival: "Equipo Pablismo",
        resultado: "4-4",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "17:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Cristóbal Santibáñez", goles: 3, asistencias: 0 },
            { nombre: "Diego Manque", goles: 0, asistencias: 0 },
            { nombre: "Matías Bustamante", goles: 0, asistencias: 0 },
        ]
    },
    65: {
        temporada: 2026,
        fecha: "Martes 24 Noviembre",
        rival: "Equipo Pablismo",
        resultado: "12-8",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "16:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 1, asistencias: 1 },
            { nombre: "Francisco Lizama", goles: 0, asistencias: 1 },
            { nombre: "Benjamín Garcés", goles: 5, asistencias: 1 },
            { nombre: "Cristóbal Santibáñez", goles: 3, asistencias: 3 },
            { nombre: "Diego Manque", goles: 3, asistencias: 2 },
        ]
    },
    66: {
        temporada: 2026,
        fecha: "Lunes 30 Noviembre",
        rival: "Vaqueros",
        resultado: "11-10",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "13:00 hrs",
        jugadores: [
            { nombre: "Francisco Lizama", goles: 0, asistencias: 0 },
            { nombre: "Benjamín Garcés", goles: 2, asistencias: 3 },
            { nombre: "Diego Manque", goles: 5, asistencias: 1 },
            { nombre: "Sebastián Sandoval", goles: 4, asistencias: 2 },
        ]
    },
    67: {
        temporada: 2026,
        fecha: "Jueves 24 Diciembre",
        rival: "Vaqueros",
        resultado: "15-11",
        lugar: "Canchas Santa Laura",
        tipo: "Amistoso",
        hora: "13:00 hrs",
        jugadores: [
            { nombre: "Agustín Vilhelm", goles: 0, asistencias: 0 },
            { nombre: "Leandro Zavala", goles: 0, asistencias: 2 },
            { nombre: "Benjamín Garcés", goles: 3, asistencias: 3 },
            { nombre: "Cristóbal Santibáñez", goles: 3, asistencias: 2 },
            { nombre: "Diego Manque", goles: 2, asistencias: 3 },
            { nombre: "Sebastián Sandoval", goles: 4, asistencias: 1 },
            { nombre: "Matías Bustamante", goles: 3, asistencias: 2 },
        ]
    }
};

// Datos base de los jugadores (las estadísticas y partidos se calculan automáticamente desde partidosData)
const jugadoresData = {
    'agustin-vilhelm': {
        nombre: 'Agustín Vilhelm',
        numero: 1,
        posicion: 'Arquero',
        frase: 'Si la pelota me llega a las manos, el partido es nuestro',
        imagenCamiseta: 'images/dorsal_vilhelm1.jpg',
        foto: 'images/foto_agustin.jpg',
        fechaNacimiento: '18 de junio de 2010',
        estado: 'Activo',
        partidos: []
    },
    'leandro-zavala': {
        nombre: 'Leandro Zavala',
        numero: 5,
        posicion: 'Defensa',
        frase: 'La defensa es el pilar de todo gran equipo',
        imagenCamiseta: 'images/dorsal_zavala5.jpg',
        foto: 'images/foto_zavala.png',
        fechaNacimiento: '28 de diciembre de 2004',
        estado: 'Activo',
        partidos: []
    },
    'francisco-lizama': {
        nombre: 'Francisco Lizama',
        numero: 6,
        posicion: 'Defensa',
        frase: 'La última línea de defensa, siempre alerta',
        imagenCamiseta: 'images/dorsal_lizama6.jpg',
        foto: 'images/foto_lizama.png',
        fechaNacimiento: '03 de agosto de 2004',
        estado: 'Lesionado',
        partidos: []
    },
    'benjamin-garces': {
        nombre: 'Benjamín Garcés',
        numero: 7,
        posicion: 'Delantero',
        frase: 'Cada gol cuenta, y yo estoy aquí para marcar la diferencia',
        imagenCamiseta: 'images/dorsal_garces7.jpg',
        foto: 'images/foto_garces.jpg',
        fechaNacimiento: '31 de mayo de 2005',
        estado: 'Activo',
        partidos: []
    },
    'cristobal-santibanez': {
        nombre: 'Cristóbal Santibáñez',
        numero: 8,
        posicion: 'Delantero',
        frase: 'Anticipar el juego es lo que me define como delantero',
        imagenCamiseta: 'images/dorsal_kryzpo8.jpg',
        foto: 'images/foto_kryz.png',
        fechaNacimiento: '06 de mayo de 2007',
        estado: 'Activo',
        partidos: []
    },
    'matias-paredes': {
        nombre: 'Matías Paredes',
        numero: 9,
        posicion: 'Delantero',
        frase: 'Cada gol es un paso más hacia la victoria',
        imagenCamiseta: 'images/dorsal_paredes9.jpg',
        foto: 'images/foto_paredes.png',
        fechaNacimiento: '18 de febrero de 2005',
        estado: 'Cedido a Bélgica',
        partidos: []
    },
    'diego-manque': {
        nombre: 'Diego Manque',
        numero: 10,
        posicion: 'Mediocampista',
        frase: 'Crear oportunidades es mi pasión en el campo',
        imagenCamiseta: 'images/dorsal_manque10.jpg',
        foto: 'images/foto_diego.png',
        fechaNacimiento: '25 de diciembre de 2004',
        estado: 'Activo',
        partidos: []
    },
    'sebastian-sandoval': {
        nombre: 'Sebastián Sandoval',
        numero: 11,
        posicion: 'Mediocampista',
        frase: 'Siempre listo para recuperar el balón y apoyar al equipo',
        imagenCamiseta: 'images/dorsal_saso11.jpg',
        foto: 'images/foto_saso.jpg',
        fechaNacimiento: '31 de diciembre de 2004',
        estado: 'Activo',
        partidos: []
    },
    'matias-bustamante': {
        nombre: 'Matías Bustamante',
        numero: 14,
        posicion: 'Mediocampista',
        frase: 'No hay balón perdido si yo estoy cerca, de un área a la otra',
        imagenCamiseta: 'images/dorsal_bustamante14.jpg',
        foto: 'images/foto_matib.png',
        fechaNacimiento: '04 de mayo de 2006',
        estado: 'Activo',
        partidos: []
    }
};

// ============================================================
// GENERACIÓN AUTOMÁTICA DE ESTADÍSTICAS POR JUGADOR
// ============================================================
// Esta función lee partidosData y asigna automáticamente los partidos
// y goles/asistencias a cada jugador en jugadoresData.
// ¡Ahora solo necesitas agregar el partido en partidosData!
function poblarPartidosJugadores() {
    const normalizar = str => str ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase() : "";

    // Reinicializar arreglos de partidos
    Object.values(jugadoresData).forEach(jugador => {
        jugador.partidos = [];
    });

    // Recorrer todos los partidos y poblar los datos de cada jugador
    Object.entries(partidosData).forEach(([partidoId, partido]) => {
        if (!partido.jugadores || !Array.isArray(partido.jugadores)) return;

        partido.jugadores.forEach(j => {
            const nombreNormalizado = normalizar(j.nombre);
            const jugadorObj = Object.values(jugadoresData).find(
                p => normalizar(p.nombre) === nombreNormalizado
            );

            if (jugadorObj) {
                jugadorObj.partidos.push({
                    id: Number(partidoId),
                    rival: partido.rival,
                    fecha: `${partido.fecha} ${partido.temporada}`,
                    goles: Number(j.goles) || 0,
                    asistencias: Number(j.asistencias) || 0
                });
            }
        });
    });
}

// Ejecución inicial automática
poblarPartidosJugadores();
