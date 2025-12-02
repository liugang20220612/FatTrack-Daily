import React, { useState, useEffect } from 'react';
import { Activity, Scale, Timer, Trophy } from 'lucide-react';
import { WeightModule } from './components/WeightModule';
import { RunModule } from './components/RunModule';
import { WeightEntry, RunEntry } from './types';

// Helper hook for local storage
function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  // Initialize state
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  // Update local storage when state changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'weight' | 'running'>('overview');
  
  // Data State
  const [weightLogs, setWeightLogs] = useLocalStorage<WeightEntry[]>('weight_logs', []);
  const [runLogs, setRunLogs] = useLocalStorage<RunEntry[]>('run_logs', []);

  // Overview Stats
  const latestWeight = weightLogs.length > 0 
    ? weightLogs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].weight 
    : null;

  const startWeight = weightLogs.length > 0
    ? weightLogs.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0].weight
    : null;

  const weightDiff = latestWeight && startWeight ? (latestWeight - startWeight).toFixed(1) : null;

  const totalDistance = runLogs.reduce((acc, curr) => acc + curr.distance, 0).toFixed(1);
  const totalDuration = runLogs.reduce((acc, curr) => acc + curr.duration, 0);
  const totalHours = Math.floor(totalDuration / 60);
  const totalMinutes = totalDuration % 60;

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">FitTrack Daily</h1>
          </div>
          <nav className="flex gap-1">
             <NavButton 
                active={activeTab === 'overview'} 
                onClick={() => setActiveTab('overview')}
                label="Overview"
              />
              <NavButton 
                active={activeTab === 'weight'} 
                onClick={() => setActiveTab('weight')}
                label="Weight"
              />
              <NavButton 
                active={activeTab === 'running'} 
                onClick={() => setActiveTab('running')}
                label="Running"
              />
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Overview Dashboard */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Weight Card */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
                <div className="bg-indigo-50 p-3 rounded-full mb-4">
                  <Scale className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="text-slate-500 font-medium text-sm mb-1">Current Weight</h3>
                <div className="text-3xl font-bold text-slate-900">
                  {latestWeight ? `${latestWeight} kg` : '--'}
                </div>
                {weightDiff && (
                  <span className={`text-xs font-medium mt-2 px-2 py-0.5 rounded-full ${Number(weightDiff) <= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {Number(weightDiff) > 0 ? '+' : ''}{weightDiff} kg since start
                  </span>
                )}
              </div>

              {/* Distance Card */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
                <div className="bg-emerald-50 p-3 rounded-full mb-4">
                  <Trophy className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="text-slate-500 font-medium text-sm mb-1">Total Distance</h3>
                <div className="text-3xl font-bold text-slate-900">
                  {totalDistance} <span className="text-lg text-slate-500 font-normal">km</span>
                </div>
                <div className="text-xs text-slate-400 mt-2">
                  Across {runLogs.length} runs
                </div>
              </div>

              {/* Time Card */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
                <div className="bg-orange-50 p-3 rounded-full mb-4">
                  <Timer className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="text-slate-500 font-medium text-sm mb-1">Total Time</h3>
                <div className="text-3xl font-bold text-slate-900">
                  {totalHours}h {totalMinutes}m
                </div>
                 <div className="text-xs text-slate-400 mt-2">
                  Keep it up!
                </div>
              </div>
            </div>

            {/* Quick Actions / Prompts */}
            {weightLogs.length === 0 && runLogs.length === 0 && (
              <div className="bg-indigo-600 rounded-2xl p-8 text-center text-white shadow-lg">
                <h2 className="text-2xl font-bold mb-2">Welcome to FitTrack!</h2>
                <p className="opacity-90 mb-6">Start your journey by logging your first weight entry or run.</p>
                <div className="flex justify-center gap-4">
                  <button onClick={() => setActiveTab('weight')} className="bg-white text-indigo-600 px-6 py-2 rounded-full font-semibold hover:bg-indigo-50 transition-colors">
                    Log Weight
                  </button>
                  <button onClick={() => setActiveTab('running')} className="bg-indigo-800 text-white px-6 py-2 rounded-full font-semibold hover:bg-indigo-900 transition-colors">
                    Log Run
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                 <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-semibold text-slate-800">Recent Weight History</h3>
                    <button onClick={() => setActiveTab('weight')} className="text-xs text-indigo-600 font-medium hover:underline">View All</button>
                 </div>
                 <div className="divide-y divide-slate-100">
                   {weightLogs.slice().sort((a,b) => b.date.localeCompare(a.date)).slice(0, 5).map(log => (
                     <div key={log.id} className="p-4 flex justify-between items-center text-sm">
                       <span className="text-slate-500">{log.date}</span>
                       <span className="font-semibold text-slate-800">{log.weight} kg</span>
                     </div>
                   ))}
                   {weightLogs.length === 0 && <div className="p-8 text-center text-slate-400 italic">No weight data yet.</div>}
                 </div>
               </div>

               <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                 <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-semibold text-slate-800">Recent Runs</h3>
                    <button onClick={() => setActiveTab('running')} className="text-xs text-indigo-600 font-medium hover:underline">View All</button>
                 </div>
                 <div className="divide-y divide-slate-100">
                   {runLogs.slice().sort((a,b) => b.date.localeCompare(a.date)).slice(0, 5).map(log => (
                     <div key={log.id} className="p-4 flex justify-between items-center text-sm">
                       <span className="text-slate-500">{log.date}</span>
                       <div className="flex gap-4">
                         <span className="font-semibold text-slate-800">{log.distance} km</span>
                         <span className="text-slate-500">{log.duration} min</span>
                       </div>
                     </div>
                   ))}
                    {runLogs.length === 0 && <div className="p-8 text-center text-slate-400 italic">No run data yet.</div>}
                 </div>
               </div>
            </div>
          </div>
        )}

        {/* Modules */}
        <div className={activeTab === 'weight' ? 'block' : 'hidden'}>
          <WeightModule data={weightLogs} setData={setWeightLogs} />
        </div>
        
        <div className={activeTab === 'running' ? 'block' : 'hidden'}>
           <RunModule data={runLogs} setData={setRunLogs} />
        </div>

      </main>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; label: string }> = ({ active, onClick, label }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
      active
        ? 'bg-slate-900 text-white shadow-md'
        : 'text-slate-600 hover:bg-slate-100'
    }`}
  >
    {label}
  </button>
);

export default App;