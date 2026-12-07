import catalog from './data/catalog.json';
import { Exercise } from './types';

export const DEFAULT_EXERCISES: Exercise[] = [
  { id: 'bench', name: 'Press banca', muscle: 'Pecho' },
  { id: 'incline-db', name: 'Press inclinado mancuernas', muscle: 'Pecho' },
  { id: 'squat', name: 'Sentadilla', muscle: 'Cuádriceps' },
  { id: 'rdl', name: 'Peso muerto rumano', muscle: 'Femoral' },
  { id: 'deadlift', name: 'Peso muerto', muscle: 'Lumbar' },
  { id: 'row', name: 'Remo con barra', muscle: 'Dorsal' },
  { id: 'pullup', name: 'Dominadas', muscle: 'Dorsal' },
  { id: 'ohp', name: 'Press militar', muscle: 'Hombro' },
  { id: 'lateral', name: 'Elevaciones laterales', muscle: 'Hombro' },
  { id: 'curl', name: 'Curl de bíceps', muscle: 'Bíceps' },
  { id: 'triceps', name: 'Extensión de tríceps', muscle: 'Tríceps' },
  { id: 'legpress', name: 'Prensa de piernas', muscle: 'Cuádriceps' },
];

/** Base de datos free-exercise-db (Unlicense / dominio público): 880 ejercicios, nombres en inglés. */
export const CATALOG_EXERCISES: Exercise[] = catalog as Exercise[];
