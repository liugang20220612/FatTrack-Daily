import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Clock, MapPin } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { RunEntry } from '../types';

interface RunModuleProps {
  data: RunEntry[];
  setData: React.Dispatch<React.SetStateAction<RunEntry[]>>;
}

export const RunModule: React.FC<RunModuleProps> = ({ data, setData }) => {
  const [distance, setDistance] = useState<string>('');
  const [duration, setDuration] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Handle Add
  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!distance || !duration || !date) return;

    const entry: RunEntry = {
      id: crypto.randomUUID(),
      date,
      distance: parseFloat(distance),
      duration: parseInt(duration)
    };

    setData([...data, entry]);
    setDistance('');
    setDuration('');
  };

  // Handle Delete
  const handleDelete = (id: string) => {
    setData(data.filter(item => item.id !== id));
  };

  // Sort data for chart (oldest to newest), limit to last 7 runs
  const chartData = useMemo(() => {
    return [...data]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-10); // Last 10 runs
  }, [data]);

  // Sort data for list (newest to oldest)
  const listData = useMemo(() => {
    return [...data].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [data]);

  const totalKm = data.reduce((acc, curr) => acc + curr.distance, 0).toFixed(1);
  const totalMins = data.reduce((acc, curr) => acc + curr.duration, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
      {/* Left Column: Chart & Summary */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Summary Stats Inline */}
        <div className="grid grid-cols-2 gap-4">
             <div className="bg-emerald-600 rounded-2xl p-6 text-white shadow-lg shadow-emerald-200">
                <div className="flex items-center gap-2 opacity-80 mb-2">
                    <MapPin className="w-5 h-5"/>
                    <span className="font-medium">Total Distance</span>
                </div>
                <div className="text-4xl font-bold">{totalKm} <span className="text-xl font-normal opacity-80">km</span></div>
             </div>
             <div className="bg-slate-800 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex items-center gap-2 opacity-80 mb-2">
                    <Clock className="w-5 h-5"/>
                    <span className="font-medium">Total Duration</span>
                </div>
                <div className="text-4xl font-bold">
                    {Math.floor(totalMins / 60)}<span className="text-xl font-normal opacity-80">h</span> {totalMins % 60}<span className="text-xl font-normal opacity-80">m</span>
                </div>
             </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">Recent Performance</h2>
             <div className="flex items-center gap-2 text-sm text-slate-500">
               <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
               Distance (km)
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 11, fill: '#64748b' }} 
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => value.slice(5)}
                  />
                  <YAxis 
                    tick={{ fontSize: 11, fill: '#64748b' }} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    cursor={{fill: '#f1f5f9'}}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="distance" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="#10b981" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
               <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-100 rounded-xl bg-slate-50">
                <MapPin className="w-10 h-10 mb-2 opacity-20" />
                <p>Log a run to visualize your performance.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Input & List */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Log Run</h3>
          <form onSubmit={handleAdd} className="space-y-4">
             <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Date</label>
              <input 
                type="date" 
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all text-slate-700 font-medium"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Distance</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      step="0.01"
                      required
                      placeholder="0.0"
                      value={distance}
                      onChange={(e) => setDistance(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all text-slate-700 font-medium pr-8"
                    />
                    <span className="absolute right-3 top-3.5 text-slate-400 text-sm font-medium">km</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Duration</label>
                   <div className="relative">
                    <input 
                      type="number" 
                      step="1"
                      required
                      placeholder="0"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all text-slate-700 font-medium pr-10"
                    />
                    <span className="absolute right-3 top-3.5 text-slate-400 text-sm font-medium">min</span>
                  </div>
                </div>
            </div>
            <button 
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-md shadow-emerald-200"
            >
              <Plus className="w-5 h-5" />
              Log Run
            </button>
          </form>
        </div>

        {/* History List */}
         <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col max-h-[500px]">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-semibold text-slate-800">Run History</h3>
          </div>
          <div className="overflow-y-auto p-2 space-y-2">
            {listData.length === 0 ? (
               <div className="text-center py-8 text-slate-400 italic text-sm">No runs logged yet</div>
            ) : (
              listData.map((item) => (
                <div key={item.id} className="group flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                  <div className="flex flex-col">
                    <span className="text-xs text-slate-500 font-medium">{item.date}</span>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-emerald-500"/>
                            <span className="text-slate-800 font-bold">{item.distance} km</span>
                        </div>
                        <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                        <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400"/>
                            <span className="text-slate-600 font-medium text-sm">{item.duration}m</span>
                        </div>
                    </div>
                  </div>
                   <div className="flex items-center gap-4">
                        <div className="text-xs font-mono text-slate-400">
                            {/* Pace calculation: min/km */}
                            {(item.duration / item.distance).toFixed(1)} <span className="text-[10px]">/km</span>
                        </div>
                        <button 
                            onClick={() => handleDelete(item.id)}
                            className="text-slate-300 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                            title="Delete entry"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                   </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};