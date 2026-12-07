import catalog from './data/catalog.json';
import { Exercise } from './types';

export const DEFAULT_EXERCISES: Exercise[] = [
  { id: 'bench', name: 'Press banca', muscle: 'Pecho', image: 'Barbell_Bench_Press_-_Medium_Grip/0.jpg' },
  { id: 'incline-db', name: 'Press inclinado mancuernas', muscle: 'Pecho', image: 'Incline_Dumbbell_Press/0.jpg' },
  { id: 'squat', name: 'Sentadilla', muscle: 'Cuádriceps', image: 'Barbell_Full_Squat/0.jpg' },
  { id: 'rdl', name: 'Peso muerto rumano', muscle: 'Femoral', image: 'Romanian_Deadlift/0.jpg' },
  { id: 'deadlift', name: 'Peso muerto', muscle: 'Lumbar', image: 'Barbell_Deadlift/0.jpg' },
  { id: 'row', name: 'Remo con barra', muscle: 'Dorsal', image: 'Bent_Over_Barbell_Row/0.jpg' },
  { id: 'pullup', name: 'Dominadas', muscle: 'Dorsal', image: 'Pullups/0.jpg' },
  { id: 'ohp', name: 'Press militar', muscle: 'Hombro', image: 'Standing_Military_Press/0.jpg' },
  { id: 'lateral', name: 'Elevaciones laterales', muscle: 'Hombro', image: 'Side_Lateral_Raise/0.jpg' },
  { id: 'curl', name: 'Curl de bíceps', muscle: 'Bíceps', image: 'Barbell_Curl/0.jpg' },
  { id: 'triceps', name: 'Extensión de tríceps', muscle: 'Tríceps', image: 'Triceps_Pushdown/0.jpg' },
  { id: 'legpress', name: 'Prensa de piernas', muscle: 'Cuádriceps', image: 'Leg_Press/0.jpg' },
];

/** Base de datos free-exercise-db (Unlicense / dominio público): 880 ejercicios, nombres en inglés. */
export const CATALOG_EXERCISES: Exercise[] = catalog as Exercise[];
