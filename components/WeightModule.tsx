import React, { useState, useMemo } from 'react';
import { Plus, Trash2, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { WeightEntry } from '../types';

interface WeightModuleProps {
  data: WeightEntry[];
  setData: React.Dispatch<React.SetStateAction<WeightEntry[]>>;
}

export const WeightModule: React.FC<WeightModuleProps> = ({ data, setData }) => {
  const [newWeight, setNewWeight] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Handle Add
  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWeight || !date) return;

    const entry: WeightEntry = {
      id: crypto.randomUUID(),
      date,
      weight: parseFloat(newWeight)
    };

    // Check if date already exists, update if so
    const existingIndex = data.findIndex(d => d.date === date);
    if (existingIndex >= 0) {
      const updated = [...data];
      updated[existingIndex] = entry;
      setData(updated);
    } else {
      setData([...data, entry]);
    }
    
    setNewWeight('');
  };

  // Handle Delete
  const handleDelete = (id: string) => {
    setData(data.filter(item => item.id !== id));
  };

  // Sort data for chart (oldest to newest)
  const chartData = useMemo(() => {
    return [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [data]);

  // Sort data for list (newest to oldest)
  const listData = useMemo(() => {
    return [...data].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [data]);

  const minWeight = chartData.length > 0 ? Math.min(...chartData.map(d => d.weight)) - 1 : 0;
  const maxWeight = chartData.length > 0 ? Math.max(...chartData.map(d => d.weight)) + 1 : 100;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
      {/* Left Column: Chart & Stats */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">Weight Trend</h2>
            <div className="flex items-center gap-2 text-sm text-slate-500">
               <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
               Weight (kg)
            </div>
          </div>
          
          <div className="h-[350px] w-full">
            {chartData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12, fill: '#64748b' }} 
                    axisLine={false}
                    tickLine={false}
                    tickMargin={10}
                    tickFormatter={(value) => value.slice(5)} // Show MM-DD
                  />
                  <YAxis 
                    domain={[minWeight, maxWeight]} 
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={10}
                    unit="kg"
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="weight" 
                    stroke="#6366f1" 
                    strokeWidth={3} 
                    dot={{ fill: '#6366f1', r: 4, strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-100 rounded-xl bg-slate-50">
                <TrendingUp className="w-10 h-10 mb-2 opacity-20" />
                <p>Add at least two entries to see the trend graph.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Input & History */}
      <div className="space-y-6">
        {/* Input Form */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Log Daily Weight</h3>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Date</label>
              <input 
                type="date" 
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-700 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Weight (kg)</label>
              <div className="relative">
                <input 
                  type="number" 
                  step="0.1"
                  required
                  placeholder="0.0"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-700 font-medium pr-12"
                />
                <span className="absolute right-4 top-3.5 text-slate-400 font-medium">kg</span>
              </div>
            </div>
            <button 
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-md shadow-indigo-200"
            >
              <Plus className="w-5 h-5" />
              Save Entry
            </button>
          </form>
        </div>

        {/* List */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col max-h-[500px]">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-semibold text-slate-800">History</h3>
          </div>
          <div className="overflow-y-auto p-2 space-y-2">
            {listData.length === 0 ? (
               <div className="text-center py-8 text-slate-400 italic text-sm">No records yet</div>
            ) : (
              listData.map((item, index) => {
                // Calculate difference with previous (chronologically next in this list)
                const prevItem = listData[index + 1];
                const diff = prevItem ? item.weight - prevItem.weight : 0;
                
                return (
                  <div key={item.id} className="group flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-500 font-medium">{item.date}</span>
                      <div className="flex items-center gap-2">
                         <span className="text-slate-800 font-bold text-lg">{item.weight}</span>
                         {prevItem && (
                            <span className={`text-xs flex items-center ${diff > 0 ? 'text-red-500' : diff < 0 ? 'text-green-500' : 'text-slate-400'}`}>
                              {diff > 0 ? <TrendingUp className="w-3 h-3 mr-0.5"/> : diff < 0 ? <TrendingDown className="w-3 h-3 mr-0.5"/> : <Minus className="w-3 h-3 mr-0.5"/>}
                              {Math.abs(diff).toFixed(1)}
                            </span>
                         )}
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="text-slate-300 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                      title="Delete entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};