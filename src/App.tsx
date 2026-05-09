/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  CheckCircle2, 
  Circle, 
  Clock, 
  Dumbbell, 
  Heart, 
  Info, 
  Layout, 
  Moon, 
  Pill, 
  Plus, 
  Sparkles, 
  Sun,
  ChevronRight,
  ChevronDown,
  X
} from 'lucide-react';
import { Task, SkincareStep, Exercise } from './types';
import { INITIAL_TASKS } from './constants';
import { generateMorningSummary } from './services/geminiService';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('chronos_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });
  
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('chronos_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000); // Update every minute
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Auto-show summary if it's morning and not seen today
    const lastSummaryDate = localStorage.getItem('chronos_last_summary');
    const todayStr = new Date().toDateString();
    const hour = new Date().getHours();
    
    if (hour >= 7 && hour < 11 && lastSummaryDate !== todayStr) {
      handleMorningSummary();
      localStorage.setItem('chronos_last_summary', todayStr);
    }
  }, []);

  const toggleTask = (taskId: string) => {
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    ));
  };

  const updateSkincareStep = (taskId: string, stepId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId && t.type === 'skincare') {
        const newSteps = t.data.steps.map((s: SkincareStep) => 
          s.id === stepId ? { ...s, completed: !s.completed } : s
        );
        const allCompleted = newSteps.every((s: SkincareStep) => s.completed);
        return { ...t, data: { ...t.data, steps: newSteps }, completed: allCompleted };
      }
      return t;
    }));
  };

  const updateSportExercise = (taskId: string, exerciseName: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId && t.type === 'sport') {
        const newExercises = t.data.exercises.map((e: Exercise) => 
          e.name === exerciseName ? { ...e, completed: !e.completed } : e
        );
        const allCompleted = newExercises.every((e: Exercise) => e.completed);
        return { ...t, data: { ...t.data, exercises: newExercises }, completed: allCompleted };
      }
      return t;
    }));
  };

  const handleMorningSummary = async () => {
    setIsSummaryLoading(true);
    setShowSummaryModal(true);
    const text = await generateMorningSummary(tasks);
    setSummary(text);
    setIsSummaryLoading(false);
  };

  const addTask = (task: Omit<Task, 'id' | 'completed'>) => {
    const newTask: Task = {
      ...task,
      id: Math.random().toString(36).substring(2, 9),
      completed: false
    };
    setTasks(prev => [...prev, newTask]);
    setShowAddModal(false);
  };

  const sortedTasks = [...tasks].sort((a, b) => a.time.localeCompare(b.time));

  // Find the next task coming up
  const currentFormattedTime = currentTime.getHours().toString().padStart(2, '0') + ':' + currentTime.getMinutes().toString().padStart(2, '0');
  const nextTask = sortedTasks.find(t => !t.completed && t.time >= currentFormattedTime);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-orange-100 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-[#E5E5E5] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-200">
            <Layout size={20} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Chronos</h1>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleMorningSummary}
            className="flex items-center gap-2 bg-orange-50 hover:bg-orange-100 text-orange-600 px-4 py-2 rounded-full text-sm font-semibold transition-all active:scale-95"
          >
            <Sparkles size={16} />
            Résumé
          </button>
          <button className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors">
            <Bell size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8">
        {/* Morning & Evening Cards */}
        <div className="grid grid-cols-2 gap-4 mb-10">
          <motion.div 
            whileHover={{ y: -2 }}
            className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl p-6 text-white shadow-xl shadow-blue-100"
          >
            <Sun className="mb-4 opacity-80" size={24} />
            <div className="text-2xl font-bold mb-1">7h00</div>
            <div className="text-sm opacity-80 font-medium">Réveil & Summary</div>
          </motion.div>
          <motion.div 
            whileHover={{ y: -2 }}
            className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-3xl p-6 text-white shadow-xl shadow-purple-100"
          >
            <Moon className="mb-4 opacity-80" size={24} />
            <div className="text-2xl font-bold mb-1">21h30</div>
            <div className="text-sm opacity-80 font-medium">Routine Soir</div>
          </motion.div>
        </div>

        {/* Next Task Banner */}
        {nextTask && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-6 bg-white border-2 border-orange-500/20 rounded-[32px] shadow-xl shadow-orange-100 flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 animate-pulse">
                <Bell size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-500 mb-0.5">À Suivre</p>
                <h3 className="text-xl font-bold tracking-tight">{nextTask.title}</h3>
                <p className="text-sm text-gray-400 font-medium">À {nextTask.time}</p>
              </div>
            </div>
            <button 
              onClick={() => setSelectedTaskId(nextTask.id)}
              className="bg-orange-500 text-white px-5 py-2.5 rounded-2xl text-sm font-bold shadow-lg shadow-orange-200 active:scale-95 transition-all"
            >
              Voir détails
            </button>
          </motion.div>
        )}

        {/* Timetable Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Clock size={20} className="text-orange-500" />
              L'Emploi du Temps
            </h2>
            <div className="text-xs text-gray-400 font-mono">24H CYCLE</div>
          </div>

          <div className="space-y-4 relative">
            {/* Timeline Vertical Line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-[#E5E5E5] -z-10" />

            {sortedTasks.map((task, index) => (
              <motion.div 
                key={task.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`relative pl-12`}
              >
                {/* Time Indicator Dot */}
                <div className={`absolute left-[13px] top-6 w-3 h-3 rounded-full border-2 bg-white transition-colors ${
                  task.completed ? 'border-green-500 bg-green-500' : 'border-gray-300'
                }`} />

                <div 
                  onClick={() => setSelectedTaskId(selectedTaskId === task.id ? null : task.id)}
                  className={`group bg-white border border-[#E5E5E5] rounded-2xl p-5 cursor-pointer hover:shadow-xl hover:-translate-y-0.5 transition-all active:scale-[0.98] ${
                    task.completed ? 'opacity-80 grayscale-[20%]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-400 font-mono tracking-tighter">
                        {task.time}
                      </span>
                      <h3 className={`font-bold transition-colors ${task.completed ? 'text-gray-500 line-through' : ''}`}>
                        {task.title}
                      </h3>
                    </div>
                    {task.completed ? (
                      <CheckCircle2 className="text-green-500" size={22} />
                    ) : (
                      <Circle className="text-gray-300 group-hover:text-orange-400 transition-colors" size={22} />
                    )}
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    {task.type === 'medication' && (
                      <span className="flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-600">
                        <Pill size={10} /> Médicament
                      </span>
                    )}
                    {task.type === 'skincare' && (
                      <span className="flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded bg-pink-50 text-pink-600">
                        <Heart size={10} /> Soins
                      </span>
                    )}
                    {task.type === 'sport' && (
                      <span className="flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded bg-orange-50 text-orange-600">
                        <Dumbbell size={10} /> Sport
                      </span>
                    )}
                    {task.details && (
                       <p className="text-xs text-gray-500 line-clamp-1">{task.details}</p>
                    )}
                  </div>

                  {/* Expanded Content */}
                  <AnimatePresence>
                    {selectedTaskId === task.id && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-t border-gray-100 mt-4 pt-4"
                      >
                        {task.type === 'medication' && task.data && (
                          <div className="bg-blue-50/50 rounded-xl p-4 space-y-2">
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-500 font-medium">Nom:</span>
                              <span className="font-bold">{task.data.name}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-500 font-medium">Posologie:</span>
                              <span className="font-bold text-blue-700">{task.data.dosage}</span>
                            </div>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleTask(task.id);
                              }}
                              className={`w-full mt-2 py-3 rounded-xl font-bold text-sm transition-all ${
                                task.completed ? 'bg-gray-100 text-gray-500' : 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                              }`}
                            >
                              {task.completed ? 'Check !' : 'Marquer comme pris'}
                            </button>
                          </div>
                        )}

                        {task.type === 'skincare' && task.data && (
                          <div className="space-y-3">
                            <p className="text-xs font-bold text-pink-600 uppercase tracking-widest mb-2">Ma Routine</p>
                            {task.data.steps.map((step: SkincareStep) => (
                              <div 
                                key={step.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateSkincareStep(task.id, step.id);
                                }}
                                className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:border-pink-200 transition-colors cursor-pointer"
                              >
                                <div>
                                  <div className={`text-sm font-bold ${step.completed ? 'text-gray-400 line-through' : ''}`}>
                                    {step.action}
                                  </div>
                                  <div className="text-[10px] text-gray-400 font-medium">{step.product}</div>
                                </div>
                                {step.completed ? (
                                  <div className="w-5 h-5 rounded-full bg-pink-500 flex items-center justify-center text-white">
                                    <CheckCircle2 size={12} />
                                  </div>
                                ) : (
                                  <Circle className="text-gray-200" size={20} />
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {task.type === 'sport' && task.data && (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="font-black text-xl italic uppercase text-gray-400 tracking-tighter">
                                {task.data.routineName}
                              </h4>
                              <Dumbbell className="text-orange-300" size={32} />
                            </div>
                            {task.data.exercises.map((ex: Exercise) => (
                              <div 
                                key={ex.name}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateSportExercise(task.id, ex.name);
                                }}
                                className="group/ex flex items-center justify-between p-4 rounded-2xl bg-gray-50 hover:bg-[#1A1A1A] hover:text-white transition-all cursor-pointer"
                              >
                                <div>
                                  <div className={`font-bold tracking-tight ${ex.completed ? 'text-gray-400 line-through' : ''}`}>
                                    {ex.name}
                                  </div>
                                  <div className="text-xs opacity-60 font-mono font-bold mt-1">
                                    {ex.sets} SERIES &times; {ex.reps} REPS
                                  </div>
                                </div>
                                {ex.completed ? (
                                  <div className="text-green-500 font-black text-sm tracking-widest uppercase">DONE</div>
                                ) : (
                                  <ChevronRight size={20} className="opacity-20 group-hover/ex:opacity-100 group-hover/ex:translate-x-1 transition-all" />
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {task.type === 'general' && (
                           <div className="space-y-4">
                             <div className="flex items-start gap-3 bg-gray-50 p-4 rounded-xl">
                               <Info size={16} className="text-gray-400 mt-1" />
                               <p className="text-sm text-gray-600 leading-relaxed">{task.details}</p>
                             </div>
                             <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleTask(task.id);
                              }}
                              className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${
                                task.completed ? 'bg-gray-100 text-gray-500' : 'bg-gray-900 text-white shadow-xl shadow-gray-200'
                              }`}
                            >
                              {task.completed ? 'Complété' : 'Terminer la tâche'}
                            </button>
                           </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      {/* Floating Action Button */}
      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-black text-white rounded-full flex items-center justify-center shadow-2xl shadow-black/20 z-40"
      >
        <Plus size={32} />
      </motion.button>

      {/* Add Task Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[40px] p-8 shadow-2xl overflow-hidden"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black italic uppercase tracking-tighter">Nouveau Task</h2>
                <button onClick={() => setShowAddModal(false)} className="text-gray-400"><X size={24} /></button>
              </div>
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                addTask({
                  title: formData.get('title') as string,
                  time: formData.get('time') as string,
                  type: 'general',
                  details: formData.get('details') as string
                });
              }} className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase font-black tracking-widest text-gray-400">Titre</label>
                  <input name="title" required className="w-full bg-gray-50 border-none rounded-xl p-4 mt-1 font-bold" placeholder="ex: Réunion d'équipe" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-black tracking-widest text-gray-400">Heure</label>
                    <input name="time" type="time" required className="w-full bg-gray-50 border-none rounded-xl p-4 mt-1 font-bold" />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-black tracking-widest text-gray-400">Catégorie</label>
                    <select className="w-full bg-gray-50 border-none rounded-xl p-4 mt-1 font-bold">
                      <option>Général</option>
                      <option>Médicament</option>
                      <option>Sport</option>
                      <option>Soins</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-black tracking-widest text-gray-400">Détails</label>
                  <textarea name="details" className="w-full bg-gray-50 border-none rounded-xl p-4 mt-1 font-medium" rows={3} placeholder="Notes optionnelles..." />
                </div>
                <button type="submit" className="w-full py-4 bg-orange-500 text-white rounded-2xl font-bold uppercase tracking-widest text-sm shadow-xl shadow-orange-200">
                  Ajouter à l'agenda
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Summary Modal */}
      <AnimatePresence>
        {showSummaryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSummaryModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[40px] p-8 shadow-2xl overflow-hidden"
            >
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-100 rounded-full -translate-y-16 translate-x-16 -z-10 blur-3xl opacity-50" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-100 rounded-full translate-y-16 -translate-x-16 -z-10 blur-3xl opacity-50" />

              <div className="flex justify-between items-start mb-6">
                <div className="w-14 h-14 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-orange-200">
                  <Sparkles size={28} />
                </div>
                <button 
                  onClick={() => setShowSummaryModal(false)}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-4 text-[#1A1A1A]">
                Résumé <br/> du Matin
              </h2>

              <div className="space-y-4">
                {isSummaryLoading ? (
                  <div className="space-y-2 pt-4">
                    <div className="h-4 bg-gray-100 rounded-full w-full animate-pulse" />
                    <div className="h-4 bg-gray-100 rounded-full w-5/6 animate-pulse" />
                    <div className="h-4 bg-gray-100 rounded-full w-4/6 animate-pulse" />
                  </div>
                ) : (
                  <div className="bg-orange-50/50 p-6 rounded-[28px] border border-orange-100">
                    <p className="text-lg leading-relaxed text-orange-950 font-medium italic">
                      "{summary}"
                    </p>
                  </div>
                )}
                
                <div className="pt-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">À ne pas oublier</p>
                  <div className="space-y-2">
                    {tasks.filter(t => !t.completed).slice(0, 3).map(t => (
                      <div key={t.id} className="flex items-center gap-3 text-sm font-bold text-gray-700">
                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                        {t.time} - {t.title}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setShowSummaryModal(false)}
                className="w-full mt-8 py-4 bg-[#1A1A1A] text-white rounded-2xl font-bold uppercase tracking-widest text-sm hover:translate-y-[-2px] transition-all"
              >
                C'est parti !
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
