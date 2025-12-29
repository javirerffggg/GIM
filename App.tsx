import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Dumbbell, Calendar, LayoutDashboard, TrendingUp, 
  Check, Timer, Plus, Scale, Flame, Apple, 
  Activity, Zap, Moon, Brain, RotateCcw, ChevronDown
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { PHASES, ROUTINES } from './constants';
import { WorkoutSession, DailyLog, Tab } from './types';

// --- UTILS: LOCAL STORAGE ---
const STORAGE_KEYS = {
  WORKOUTS: 'fitpro_workouts',
  DAILY_LOGS: 'fitpro_daily_logs', // Renamed from weights to be more inclusive
  LEGACY_WEIGHTS: 'fitpro_weights' // For migration
};

const getStorage = <T,>(key: string, def: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : def;
  } catch {
    return def;
  }
};

const setStorage = <T,>(key: string, value: T) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// --- UTILS: MATH ---
const calculateOneRM = (weight: number, reps: number) => {
  if (!weight || !reps) return 0;
  if (reps === 1) return weight;
  // Brzycki Formula: Weight * (36 / (37 - Reps))
  return Math.round(weight * (36 / (37 - reps)));
};

// --- COMPONENTS ---

const NavButton = ({ active, icon: Icon, label, onClick }: { active: boolean; icon: any; label: string; onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-all duration-300 ${active ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}`}
  >
    <Icon size={active ? 24 : 20} strokeWidth={active ? 2.5 : 2} />
    <span className={`text-[10px] font-bold uppercase tracking-wide transition-all ${active ? 'opacity-100 scale-100' : 'opacity-0 scale-0 hidden'}`}>
      {label}
    </span>
  </button>
);

const RestTimer = () => {
  const [seconds, setSeconds] = useState(90);
  const [isActive, setIsActive] = useState(false);
  
  useEffect(() => {
    let interval: any = null;
    if (isActive && seconds > 0) {
      interval = setInterval(() => setSeconds(s => s - 1), 1000);
    } else if (seconds === 0) {
      setIsActive(false);
      if ("vibrate" in navigator) navigator.vibrate([200, 100, 200]);
    }
    return () => clearInterval(interval);
  }, [isActive, seconds]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-surface border border-slate-800 rounded-2xl p-4 flex items-center justify-between mb-4 shadow-lg">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-xl ${isActive ? 'bg-primary/20 text-primary' : 'bg-slate-800 text-slate-400'}`}>
          <Timer size={20} />
        </div>
        <div>
          <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Descanso</span>
          <span className="text-2xl font-mono font-black text-white">{formatTime(seconds)}</span>
        </div>
      </div>
      <div className="flex gap-2">
        <button 
          onClick={() => setIsActive(!isActive)} 
          className={`h-10 px-5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isActive ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-primary text-white shadow-lg shadow-primary/20'}`}
        >
          {isActive ? 'Stop' : 'Start'}
        </button>
        <button 
          onClick={() => { setSeconds(90); setIsActive(false); }} 
          className="h-10 w-10 flex items-center justify-center bg-slate-800 rounded-xl text-slate-400 border border-slate-700"
        >
          <RotateCcw size={16} />
        </button>
      </div>
    </div>
  );
};

const MetricSelector = ({ 
  icon: Icon, 
  label, 
  value, 
  onChange, 
  colorClass 
}: { 
  icon: any, 
  label: string, 
  value?: number, 
  onChange: (v: number) => void,
  colorClass: string 
}) => (
  <div className="bg-background rounded-xl p-3 border border-slate-800">
    <div className="flex items-center gap-2 mb-2">
      <Icon size={14} className={colorClass} />
      <span className="text-[10px] font-bold uppercase text-slate-400">{label}</span>
    </div>
    <div className="flex justify-between gap-1">
      {[1, 2, 3, 4, 5].map((num) => (
        <button
          key={num}
          onClick={() => onChange(num)}
          className={`h-8 w-full rounded-md text-xs font-black transition-all ${
            value === num 
              ? `${colorClass.replace('text-', 'bg-')} text-white shadow-lg` 
              : 'bg-slate-800 text-slate-500 hover:bg-slate-700'
          }`}
        >
          {num}
        </button>
      ))}
    </div>
  </div>
);

const App = () => {
  // --- STATE ---
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [workoutLogs, setWorkoutLogs] = useState<Record<string, WorkoutSession>>({});
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
  const [selectedRoutineIdx, setSelectedRoutineIdx] = useState(0);
  const [currentWeightInput, setCurrentWeightInput] = useState("");
  const [mounted, setMounted] = useState(false);

  // --- INIT ---
  useEffect(() => {
    // Migration logic: check for old weight logs if new logs are empty
    const savedDaily = getStorage<DailyLog[]>(STORAGE_KEYS.DAILY_LOGS, []);
    const legacyWeights = getStorage<{date:string, weight:number}[]>(STORAGE_KEYS.LEGACY_WEIGHTS, []);
    
    if (savedDaily.length === 0 && legacyWeights.length > 0) {
      setDailyLogs(legacyWeights); // Migrate
    } else {
      setDailyLogs(savedDaily);
    }
    
    setWorkoutLogs(getStorage(STORAGE_KEYS.WORKOUTS, {}));
    setMounted(true);
  }, []);

  // --- PERSISTENCE ---
  useEffect(() => {
    if (mounted) setStorage(STORAGE_KEYS.WORKOUTS, workoutLogs);
  }, [workoutLogs, mounted]);

  useEffect(() => {
    if (mounted) setStorage(STORAGE_KEYS.DAILY_LOGS, dailyLogs);
  }, [dailyLogs, mounted]);

  // --- COMPUTED ---
  const todayStr = new Date().toISOString().split('T')[0];
  
  const currentPhase = useMemo(() => {
    const now = new Date(todayStr);
    const active = PHASES.find(p => now >= new Date(p.start) && now <= new Date(p.end));
    if (active) return active;
    if (now < new Date(PHASES[0].start)) return PHASES[0];
    return PHASES[PHASES.length - 1];
  }, [todayStr]);

  const todayLog = useMemo(() => {
    return dailyLogs.find(l => l.date === todayStr) || { date: todayStr };
  }, [dailyLogs, todayStr]);

  const weeklyAverage = useMemo(() => {
    const weights = dailyLogs.filter(l => l.weight !== undefined);
    if (weights.length === 0) return null;
    const sorted = [...weights].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const last7 = sorted.slice(0, 7);
    const avg = last7.reduce((acc, curr) => acc + (curr.weight || 0), 0) / last7.length;
    return avg.toFixed(1);
  }, [dailyLogs]);

  // --- ACTIONS ---
  const handleLogExercise = (routineId: string, exerciseName: string, field: 'weight' | 'reps' | 'done', value: any) => {
    const logId = `${todayStr}_${routineId}`;
    setWorkoutLogs(prev => {
      const currentSession = prev[logId] || { date: todayStr, routineId, exercises: {} };
      const currentExercise = currentSession.exercises[exerciseName] || { weight: '', reps: '', done: false };
      
      const updatedExercise = { ...currentExercise, [field]: value };
      
      return {
        ...prev,
        [logId]: {
          ...currentSession,
          exercises: {
            ...currentSession.exercises,
            [exerciseName]: updatedExercise
          }
        }
      };
    });
  };

  const updateDailyLog = (updates: Partial<DailyLog>) => {
    setDailyLogs(prev => {
      const existingIdx = prev.findIndex(l => l.date === todayStr);
      if (existingIdx > -1) {
        const newLogs = [...prev];
        newLogs[existingIdx] = { ...newLogs[existingIdx], ...updates };
        return newLogs;
      } else {
        return [...prev, { date: todayStr, ...updates }];
      }
    });
  };

  const handleSaveWeight = () => {
    if (!currentWeightInput) return;
    const val = parseFloat(currentWeightInput);
    if (isNaN(val)) return;
    updateDailyLog({ weight: val });
    setCurrentWeightInput("");
  };

  const getLastLog = (exerciseName: string, routineId: string) => {
    const sessions = Object.values(workoutLogs)
      .filter(s => s.routineId === routineId && s.date < todayStr)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    if (sessions.length === 0) return null;
    return sessions[0].exercises[exerciseName];
  };

  // --- RENDERS ---

  const renderDashboard = () => (
    <div className="space-y-6 pb-24 animate-fade-in">
      {/* Hero Card */}
      <div className={`relative overflow-hidden rounded-[2rem] p-6 bg-gradient-to-br ${currentPhase.color} shadow-2xl shadow-indigo-900/20`}>
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-4">
            <span className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
              {currentPhase.subtitle}
            </span>
            <span className="text-[10px] font-mono font-bold text-white/60">{todayStr}</span>
          </div>
          <h1 className="text-3xl font-black text-white uppercase tracking-tighter leading-none mb-1">
            {currentPhase.title.split(':')[1]}
          </h1>
          <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-6">
            Fase Actual
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-3 border border-white/10">
              <div className="flex items-center gap-2 mb-1 text-white/50">
                <Flame size={14} />
                <span className="text-[9px] font-black uppercase tracking-widest">Déficit</span>
              </div>
              <span className="text-lg font-bold text-white block">{currentPhase.calories.split(' ')[0]}</span>
            </div>
            <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-3 border border-white/10">
               <div className="flex items-center gap-2 mb-1 text-white/50">
                <Activity size={14} />
                <span className="text-[9px] font-black uppercase tracking-widest">RIR Target</span>
              </div>
              <span className="text-lg font-bold text-white block">{currentPhase.rir}</span>
            </div>
          </div>
        </div>
        
        {/* Decorative Background Icon */}
        <div className="absolute -right-6 -bottom-6 opacity-10 rotate-[-15deg]">
          <Dumbbell size={180} />
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-surface rounded-3xl p-5 border border-slate-800">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-orange-500/10 rounded-xl text-orange-500">
              <Apple size={20} />
            </div>
            <span className="text-[10px] text-slate-500 font-bold uppercase">Macro Target</span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Proteína</span>
              <span className="text-white font-bold">{currentPhase.protein}</span>
            </div>
            <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
              <div className="bg-orange-500 h-full w-3/4"></div>
            </div>
          </div>
        </div>

        <div className="bg-surface rounded-3xl p-5 border border-slate-800">
          <div className="flex justify-between items-start mb-4">
             <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-500">
              <Scale size={20} />
            </div>
             <span className="text-[10px] text-slate-500 font-bold uppercase">Avg. Peso</span>
          </div>
           <p className="text-2xl font-black text-white">{weeklyAverage || '--'} <span className="text-sm text-slate-500 font-normal">kg</span></p>
           <p className="text-[9px] text-slate-500 mt-1">Últimos 7 días</p>
        </div>
      </div>

      {/* Daily Actions & Biofeedback */}
      <div className="bg-surface rounded-3xl p-6 border border-slate-800">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
          <TrendingUp size={14} /> Registro Diario
        </h3>
        
        <div className="flex gap-2 mb-6">
          <input 
            type="number" 
            placeholder={todayLog.weight ? `${todayLog.weight} kg` : "Peso hoy..."}
            value={currentWeightInput}
            onChange={(e) => setCurrentWeightInput(e.target.value)}
            className="flex-1 bg-background border border-slate-800 rounded-xl px-4 py-3 text-white font-bold focus:outline-none focus:border-primary transition-colors"
          />
          <button 
            onClick={handleSaveWeight}
            className="bg-primary hover:bg-indigo-600 text-white p-3 rounded-xl transition-colors shadow-lg shadow-primary/20"
          >
            <Plus size={24} />
          </button>
        </div>

        <div className="space-y-3">
          <MetricSelector 
            icon={Zap} 
            label="Nivel de Energía" 
            value={todayLog.energy} 
            onChange={(v) => updateDailyLog({ energy: v })}
            colorClass="text-yellow-500"
          />
          <MetricSelector 
            icon={Moon} 
            label="Calidad de Sueño" 
            value={todayLog.sleep} 
            onChange={(v) => updateDailyLog({ sleep: v })}
            colorClass="text-blue-400"
          />
           <MetricSelector 
            icon={Brain} 
            label="Nivel de Estrés" 
            value={todayLog.stress} 
            onChange={(v) => updateDailyLog({ stress: v })}
            colorClass="text-rose-500"
          />
        </div>
      </div>
    </div>
  );

  const renderWorkout = () => {
    const routine = ROUTINES[selectedRoutineIdx];
    const logId = `${todayStr}_${routine.id}`;
    const session = workoutLogs[logId]?.exercises || {};

    return (
      <div className="pb-24 animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Entrenamiento</h2>
            <p className="text-xs font-bold text-primary uppercase tracking-widest mt-1">
              Volumen {currentPhase.volume * 100}% • RIR {currentPhase.rir}
            </p>
          </div>
          
          <div className="flex bg-surface p-1 rounded-xl border border-slate-800">
            {ROUTINES.map((r, i) => (
              <button 
                key={r.id}
                onClick={() => setSelectedRoutineIdx(i)}
                className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${selectedRoutineIdx === i ? 'bg-primary text-white shadow-md' : 'text-slate-500'}`}
              >
                {r.id}
              </button>
            ))}
          </div>
        </div>

        <RestTimer />

        <div className="space-y-3">
          {routine.exercises.map((ex, idx) => {
            const data = session[ex] || { done: false, weight: '', reps: '' };
            const lastData = getLastLog(ex, routine.id);
            const currentOneRM = calculateOneRM(parseFloat(data.weight), parseFloat(data.reps));

            return (
              <div 
                key={ex} 
                className={`p-4 rounded-2xl border transition-all duration-300 ${data.done ? 'bg-emerald-900/10 border-emerald-500/20' : 'bg-surface border-slate-800'}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h4 className={`text-sm font-bold ${data.done ? 'text-emerald-400 line-through decoration-emerald-500/50' : 'text-slate-200'}`}>{ex}</h4>
                    {lastData && (
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-[10px] text-slate-500 font-mono">
                          Prev: <span className="text-slate-300">{lastData.weight}kg</span> x <span className="text-slate-300">{lastData.reps}</span>
                        </p>
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={() => handleLogExercise(routine.id, ex, 'done', !data.done)}
                    className={`h-8 w-8 rounded-lg flex items-center justify-center transition-all ${data.done ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-slate-800 text-slate-600 border border-slate-700'}`}
                  >
                    <Check size={16} strokeWidth={3} />
                  </button>
                </div>

                {!data.done && (
                  <div className="flex gap-3 items-end">
                    <div className="grid grid-cols-2 gap-3 flex-1">
                      <div className="bg-background rounded-xl p-2 border border-slate-800 flex items-center">
                        <span className="text-[10px] font-black text-slate-600 uppercase w-8 text-center">KG</span>
                        <input 
                          type="number" 
                          value={data.weight}
                          onChange={(e) => handleLogExercise(routine.id, ex, 'weight', e.target.value)}
                          placeholder="0"
                          className="bg-transparent w-full text-sm font-bold text-white focus:outline-none text-right px-2"
                        />
                      </div>
                      <div className="bg-background rounded-xl p-2 border border-slate-800 flex items-center">
                         <span className="text-[10px] font-black text-slate-600 uppercase w-8 text-center">Reps</span>
                        <input 
                          type="number" 
                          value={data.reps}
                          onChange={(e) => handleLogExercise(routine.id, ex, 'reps', e.target.value)}
                          placeholder="0"
                          className="bg-transparent w-full text-sm font-bold text-white focus:outline-none text-right px-2"
                        />
                      </div>
                    </div>
                    
                    {/* Dynamic 1RM Badge */}
                    <div className={`h-[42px] px-2 rounded-xl border border-slate-800 flex flex-col items-center justify-center min-w-[60px] transition-all ${currentOneRM > 0 ? 'bg-orange-500/10 border-orange-500/30' : 'bg-background'}`}>
                      <span className="text-[9px] font-black uppercase text-orange-500/80">Est. Max</span>
                      <span className={`text-sm font-black ${currentOneRM > 0 ? 'text-orange-400' : 'text-slate-600'}`}>
                        {currentOneRM > 0 ? currentOneRM : '--'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderStats = () => {
    const [statMode, setStatMode] = useState<'weight' | 'strength'>('weight');
    const [selectedExercise, setSelectedExercise] = useState(ROUTINES[0].exercises[0]);

    // Data for Weight Chart
    const weightData = dailyLogs
      .filter(l => l.weight !== undefined)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(l => ({ 
        date: new Date(l.date).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }), 
        value: l.weight 
      }));

    // Data for Strength Chart (Iterate all workout logs to find max 1RM per day for selected exercise)
    const strengthData = useMemo(() => {
      const data: {date: string, value: number}[] = [];
      const sortedLogKeys = Object.keys(workoutLogs).sort();
      
      sortedLogKeys.forEach(key => {
        const [dateStr] = key.split('_');
        const session = workoutLogs[key];
        const exerciseData = session.exercises[selectedExercise];
        
        if (exerciseData && exerciseData.weight && exerciseData.reps) {
          const oneRM = calculateOneRM(parseFloat(exerciseData.weight), parseFloat(exerciseData.reps));
          if (oneRM > 0) {
            const formattedDate = new Date(dateStr).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
            // If multiple sessions same day, keep max
            const existing = data.find(d => d.date === formattedDate);
            if (existing) {
               existing.value = Math.max(existing.value, oneRM);
            } else {
               data.push({ date: formattedDate, value: oneRM });
            }
          }
        }
      });
      return data;
    }, [workoutLogs, selectedExercise]);

    const activeData = statMode === 'weight' ? weightData : strengthData;
    const color = statMode === 'weight' ? '#6366f1' : '#f97316'; // Indigo vs Orange

    return (
      <div className="space-y-6 pb-24 animate-fade-in">
         <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-6">Progreso</h2>
         
         {/* Toggle */}
         <div className="flex p-1 bg-surface border border-slate-800 rounded-xl mb-4">
            <button 
              onClick={() => setStatMode('weight')}
              className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${statMode === 'weight' ? 'bg-primary text-white shadow-md' : 'text-slate-500'}`}
            >
              Peso Corporal
            </button>
            <button 
              onClick={() => setStatMode('strength')}
               className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${statMode === 'strength' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-500'}`}
            >
              Fuerza (1RM)
            </button>
         </div>

         {statMode === 'strength' && (
           <div className="relative mb-4">
             <select 
                value={selectedExercise}
                onChange={(e) => setSelectedExercise(e.target.value)}
                className="w-full appearance-none bg-surface border border-slate-800 text-white text-xs font-bold rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500"
             >
                {ROUTINES.map(r => (
                  <optgroup key={r.id} label={r.name}>
                    {r.exercises.map(ex => <option key={ex} value={ex}>{ex}</option>)}
                  </optgroup>
                ))}
             </select>
             <ChevronDown className="absolute right-3 top-3 text-slate-500 pointer-events-none" size={16} />
           </div>
         )}

         <div className="bg-surface border border-slate-800 rounded-3xl p-4 shadow-xl">
            <div className="flex items-center gap-2 mb-6 px-2">
               <TrendingUp style={{ color }} size={20} />
               <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                 {statMode === 'weight' ? 'Evolución de Peso' : `1RM: ${selectedExercise}`}
               </span>
            </div>
            
            <div className="h-64 w-full">
              {activeData.length > 1 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activeData}>
                    <defs>
                      <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={color} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      stroke="#64748b" 
                      tick={{fontSize: 10}} 
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      domain={['dataMin - 2', 'dataMax + 2']} 
                      stroke="#64748b" 
                      tick={{fontSize: 10}} 
                      tickLine={false}
                      axisLine={false}
                      width={30}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                      itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke={color} 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorGradient)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-600 text-xs font-bold uppercase text-center px-4">
                  {statMode === 'strength' ? 'Registra entrenos para ver tu fuerza' : 'Registra al menos 2 días'}
                </div>
              )}
            </div>
         </div>

         {/* Simple list of recent logs based on mode */}
         <div className="space-y-2">
           <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest px-2 mb-2">Historial Reciente</h3>
           {[...activeData].reverse().slice(0, 5).map((log, i) => (
             <div key={i} className="flex justify-between items-center bg-surface/50 border border-slate-800/50 p-4 rounded-2xl">
                <span className="text-xs font-mono text-slate-400">{log.date}</span>
                <span className="text-sm font-black text-white">{log.value} kg</span>
             </div>
           ))}
         </div>
      </div>
    );
  };

  const renderPlan = () => (
    <div className="space-y-4 pb-24 animate-fade-in">
      <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-6">Plan Maestro</h2>
      <div className="relative border-l-2 border-slate-800 ml-3 space-y-8">
        {PHASES.map((p) => {
          const isCurrent = p.id === currentPhase.id;
          const isPast = new Date(p.end) < new Date(todayStr);

          return (
            <div key={p.id} className="relative pl-6">
              <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 ${isCurrent ? 'bg-primary border-primary shadow-[0_0_15px_rgba(99,102,241,0.5)]' : isPast ? 'bg-slate-700 border-slate-700' : 'bg-background border-slate-700'}`}></div>
              
              <div className={`rounded-2xl p-5 border transition-all ${isCurrent ? 'bg-surface border-primary/50 shadow-lg' : 'bg-surface/30 border-slate-800 opacity-80'}`}>
                <div className="flex justify-between items-start mb-2">
                   <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${isCurrent ? 'bg-primary text-white' : 'bg-slate-800 text-slate-500'}`}>
                     {isCurrent ? 'En Progreso' : isPast ? 'Completado' : 'Futuro'}
                   </span>
                   <span className="text-[10px] font-mono font-bold text-slate-500">
                     {new Date(p.start).toLocaleDateString('es-ES', {month:'short'})} - {new Date(p.end).toLocaleDateString('es-ES', {month:'short'})}
                   </span>
                </div>
                <h3 className={`text-base font-black uppercase mb-1 ${isCurrent ? 'text-white' : 'text-slate-300'}`}>{p.title}</h3>
                <p className="text-xs text-slate-500 font-medium mb-4">{p.focus}</p>
                
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                   <div className="bg-background p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-500 block mb-0.5 font-bold">RIR</span>
                      <span className="text-slate-200 font-mono">{p.rir}</span>
                   </div>
                   <div className="bg-background p-2 rounded-lg border border-slate-800">
                      <span className="text-slate-500 block mb-0.5 font-bold">Calorías</span>
                      <span className="text-slate-200 truncate">{p.calories}</span>
                   </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-background text-slate-200 selection:bg-primary selection:text-white font-sans">
      <main className="max-w-md mx-auto p-5 pt-8 min-h-screen relative">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'workout' && renderWorkout()}
        {activeTab === 'plan' && renderPlan()}
        {/* Pass state setter to Stats so it can maintain local state if needed, though mostly handled inside */}
        {activeTab === 'stats' && renderStats()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full z-50 safe-bottom bg-background/80 backdrop-blur-xl border-t border-white/5">
         <div className="max-w-md mx-auto flex justify-between items-center px-6 h-20">
            <div className="h-12 w-12"><NavButton active={activeTab === 'dashboard'} icon={LayoutDashboard} label="Inicio" onClick={() => setActiveTab('dashboard')} /></div>
            <div className="h-12 w-12"><NavButton active={activeTab === 'workout'} icon={Dumbbell} label="Entreno" onClick={() => setActiveTab('workout')} /></div>
            <div className="h-12 w-12"><NavButton active={activeTab === 'plan'} icon={Calendar} label="Plan" onClick={() => setActiveTab('plan')} /></div>
            <div className="h-12 w-12"><NavButton active={activeTab === 'stats'} icon={TrendingUp} label="Stats" onClick={() => setActiveTab('stats')} /></div>
         </div>
      </nav>
    </div>
  );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);