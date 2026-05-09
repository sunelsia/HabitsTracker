import { Task } from './types';

export const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Réveil',
    time: '07:00',
    type: 'general',
    completed: false,
    details: 'Lever, étirements et verre d\'eau.'
  },
  {
    id: '2',
    title: 'Médicaments Matin',
    time: '07:30',
    type: 'medication',
    completed: false,
    data: {
      name: 'L-Thyroxin',
      dosage: '1 comprimé, 50mg'
    }
  },
  {
    id: '3',
    title: 'Séance de Sport',
    time: '15:30',
    type: 'sport',
    completed: false,
    data: {
      routineName: 'Legs Day',
      exercises: [
        { name: 'Squats', sets: 4, reps: '12', completed: false },
        { name: 'Leg Press', sets: 3, reps: '15', completed: false },
        { name: 'Lunge', sets: 3, reps: '10 par jambe', completed: false }
      ]
    }
  },
  {
    id: '4',
    title: 'Routine Skincare Soir',
    time: '21:30',
    type: 'skincare',
    completed: false,
    data: {
      steps: [
        { id: 's1', action: 'Nettoyer le visage', product: 'Gel Nettoyant La Roche-Posay', completed: false },
        { id: 's2', action: 'Appliquer Sérum', product: 'The Ordinary Hyaluronic Acid', completed: false },
        { id: 's3', action: 'Hydratation', product: 'Crème Hydratante Kiehl\'s', completed: false }
      ]
    }
  }
];
