import React from 'react';
import { LineChart, Line, ResponsiveContainer, YAxis, XAxis, CartesianGrid, Tooltip } from 'recharts';
import { SeismographReading } from '../types';

interface SeismographProps {
  data: SeismographReading[];
}

const Seismograph: React.FC<SeismographProps> = ({ data }) => {
  return (
    <div className="h-full w-full bg-slate-900/50 border border-slate-700 rounded-lg p-4 relative overflow-hidden">
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
        <h3 className="text-sm font-mono uppercase text-slate-400 tracking-wider">Live Seismogram (Z-Component)</h3>
      </div>
      
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <YAxis 
            domain={[-50, 50]} 
            hide={false} 
            tick={{fill: '#64748b', fontSize: 10}}
            stroke="#334155"
            width={30}
          />
          <XAxis dataKey="time" hide={true} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' }}
            itemStyle={{ color: '#f1f5f9' }}
            formatter={(value: number) => [value.toFixed(2), 'Amplitude']}
            labelStyle={{ display: 'none' }}
          />
          <Line 
            type="monotone" 
            dataKey="amplitude" 
            stroke="#06b6d4" 
            strokeWidth={2} 
            dot={false} 
            isAnimationActive={false} 
          />
        </LineChart>
      </ResponsiveContainer>
      
      {/* Grid overlay effect */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(15,23,42,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.1)_1px,transparent_1px)] bg-[size:20px_20px] opacity-20"></div>
    </div>
  );
};

export default Seismograph;