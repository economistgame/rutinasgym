// Rutinas del reloj. Edita este fichero para cambiar tus entrenos
// (en esta versión no se sincronizan con el móvil).
// weight = peso inicial en kg; se recuerda el último usado por ejercicio.
export const ROUTINES = [
  {
    name: "Push",
    exercises: [
      { name: "Press banca", sets: 4, reps: 8, weight: 40 },
      { name: "Press militar", sets: 3, reps: 10, weight: 25 },
      { name: "Fondos / tríceps", sets: 3, reps: 12, weight: 0 },
    ],
  },
  {
    name: "Pull",
    exercises: [
      { name: "Dominadas", sets: 4, reps: 8, weight: 0 },
      { name: "Remo con barra", sets: 4, reps: 10, weight: 40 },
      { name: "Curl de bíceps", sets: 3, reps: 12, weight: 12 },
    ],
  },
  {
    name: "Pierna",
    exercises: [
      { name: "Sentadilla", sets: 4, reps: 8, weight: 60 },
      { name: "Peso muerto rumano", sets: 3, reps: 10, weight: 50 },
      { name: "Prensa", sets: 3, reps: 12, weight: 100 },
    ],
  },
];

export const REST_SECONDS = 90;
export const WEIGHT_STEP = 2.5;
