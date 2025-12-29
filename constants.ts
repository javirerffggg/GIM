import { Phase, Routine } from './types';

export const PHASES: Phase[] = [
  { 
    id: 1, 
    title: "Fase 1: Transición", 
    subtitle: "Descarga Activa",
    start: "2025-11-04", 
    end: "2025-11-17", 
    rir: "3-4", 
    volume: 0.5, 
    color: "from-blue-600 to-indigo-600", 
    calories: "Mantenimiento", 
    cardio: "1-2 LISS (30-45min)",
    protein: "1.8 g/kg",
    focus: "Recuperación"
  },
  { 
    id: 2, 
    title: "Fase 1: Mantenimiento", 
    subtitle: "Consolidación",
    start: "2025-11-18", 
    end: "2025-12-01", 
    rir: "2-3", 
    volume: 1, 
    color: "from-indigo-600 to-violet-600", 
    calories: "Estable", 
    cardio: "2 LISS (30-45min)",
    protein: "1.8 g/kg",
    focus: "Fuerza Base"
  },
  { 
    id: 3, 
    title: "Fase 2: Inicio Déficit", 
    subtitle: "Definición Principal",
    start: "2025-12-02", 
    end: "2026-01-31", 
    rir: "1-2", 
    volume: 1, 
    color: "from-orange-500 to-red-600", 
    calories: "-300 a -500 kcal", 
    cardio: "3 LISS (30-45min)",
    protein: "2.0-2.5 g/kg",
    focus: "Mantener Cargas"
  },
  { 
    id: 4, 
    title: "Fase 2: Diet Break", 
    subtitle: "Descanso Metabólico",
    start: "2026-02-01", 
    end: "2026-02-28", 
    rir: "3-4", 
    volume: 0.5, 
    color: "from-emerald-500 to-teal-600", 
    calories: "Mantenimiento", 
    cardio: "Activo (Salud)",
    protein: "2.0 g/kg",
    focus: "Resensibilización"
  },
  { 
    id: 5, 
    title: "Fase 2: Continuación", 
    subtitle: "Déficit Agresivo",
    start: "2026-03-01", 
    end: "2026-03-31", 
    rir: "1-2", 
    volume: 1, 
    color: "from-rose-500 to-pink-600", 
    calories: "Déficit Recalc.", 
    cardio: "4 LISS o 3 LISS + 1 HIIT",
    protein: "2.5 g/kg",
    focus: "Intensidad Pura"
  },
  { 
    id: 6, 
    title: "Fase 3: Pulido Final", 
    subtitle: "Pico de Definición",
    start: "2026-04-01", 
    end: "2026-06-15", 
    rir: "1-2", 
    volume: 1, 
    color: "from-purple-600 to-fuchsia-700", 
    calories: "Déficit Máximo", 
    cardio: "4-5 LISS o Mix HIIT",
    protein: "2.5 g/kg",
    focus: "Detalle Muscular"
  }
];

export const ROUTINES: Routine[] = [
  { 
    id: "push", 
    name: "Empuje (Push)", 
    exercises: [
      "Press Banca Máquina", 
      "Press Inclinado Máquina", 
      "Fondos en Paralelas", 
      "Press Hombro Máquina", 
      "Elevaciones Laterales", 
      "Press Tríceps Sentado", 
      "Extensiones Tríceps Polea"
    ] 
  },
  { 
    id: "pull", 
    name: "Tracción (Pull)", 
    exercises: [
      "Dominadas / Jalón", 
      "Remo Máquina Horizontal", 
      "Remo Sentado Polea", 
      "Vuelos Posteriores", 
      "Encogimientos Mancuernas", 
      "Curl Bíceps Máquina", 
      "Curl Martillo"
    ] 
  },
  { 
    id: "legs", 
    name: "Pierna (Legs)", 
    exercises: [
      "Sentadilla Hack", 
      "Prensa de Piernas", 
      "Curl Femoral", 
      "Sentadilla Goblet", 
      "Extensiones Cuádriceps", 
      "Hip Thrust Máquina", 
      "Elevación de Talones", 
      "Abdominales"
    ] 
  }
];