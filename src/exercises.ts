import { Exercise } from './types';

export const DEFAULT_EXERCISES: Exercise[] = [
  { id: 'bench', name: 'Press banca', muscle: 'Pecho' },
  { id: 'incline-db', name: 'Press inclinado mancuernas', muscle: 'Pecho' },
  { id: 'squat', name: 'Sentadilla', muscle: 'Pierna' },
  { id: 'rdl', name: 'Peso muerto rumano', muscle: 'Pierna' },
  { id: 'deadlift', name: 'Peso muerto', muscle: 'Espalda' },
  { id: 'row', name: 'Remo con barra', muscle: 'Espalda' },
  { id: 'pullup', name: 'Dominadas', muscle: 'Espalda' },
  { id: 'ohp', name: 'Press militar', muscle: 'Hombro' },
  { id: 'lateral', name: 'Elevaciones laterales', muscle: 'Hombro' },
  { id: 'curl', name: 'Curl de bíceps', muscle: 'Brazo' },
  { id: 'triceps', name: 'Extensión de tríceps', muscle: 'Brazo' },
  { id: 'legpress', name: 'Prensa de piernas', muscle: 'Pierna' },
];
