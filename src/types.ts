
export interface Task {
  id: string;
  title: string;
  time: string; // "07:00" format
  type: 'general' | 'skincare' | 'medication' | 'sport' | 'reminder';
  completed: boolean;
  details?: string;
  data?: any; // Specific data for each type
}

export interface SkincareStep {
  id: string;
  action: string; // e.g. "Nettoyer"
  product: string; // e.g. "CeraVe Hydrating Cleanser"
  completed: boolean;
}

export interface Medication {
  name: string;
  dosage: string;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  completed: boolean;
}

export interface DailySummary {
  greeting: string;
  overview: string;
  priorityTasks: string[];
}
