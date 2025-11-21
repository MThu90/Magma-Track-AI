import React from 'react';
import { SeismicEvent } from '../types';

interface VolcanoMapProps {
  events: SeismicEvent[];
}

const VolcanoMap: React.FC<VolcanoMapProps> = ({ events }) => {
  return (
    <div className="h-full w-full bg-slate-900 relative rounded-lg overflow-hidden border border-slate-700 shadow-inner group">
      
      {/* Map Background / Topography Simulation */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
         {/* Contour Lines (SVG) */}
         <svg viewBox="0 0 100 100" className="w-full h-full text-slate-500 fill-none stroke-current stroke-[0.5]">
            <circle cx="50" cy="50" r="45" />
            <circle cx="50" cy="50" r="35" />
            <circle cx="50" cy="50" r="25" />
            <circle cx="50" cy="50" r="15" />
            {/* Caldera Rim */}
            <circle cx="50" cy="50" r="5" className="stroke-rose-900 stroke-[2] fill-rose-900/10" />
            <path d="M 50 5 L 50 10 M 50 90 L 50 95 M 5 50 L 10 50 M 90 50 L 95 50" className="stroke-slate-600" />
         </svg>
      </div>

      <div className="absolute top-4 right-4 z-10 text-right">
         <h3 className="text-xs font-mono uppercase text-slate-500">Spatial Distribution</h3>
         <p className="text-[10px] text-slate-600">View: Top-Down (N-up)</p>
      </div>

      {/* Sensors */}
      {[
        {id: 'S1', x: 30, y: 20},
        {id: 'S2', x: 70, y: 30},
        {id: 'S3', x: 50, y: 80}
      ].map(sensor => (
        <div 
          key={sensor.id}
          className="absolute w-3 h-3 -ml-1.5 -mt-1.5 bg-emerald-500/20 border border-emerald-500 rounded-sm flex items-center justify-center cursor-help z-10"
          style={{ left: `${sensor.x}%`, top: `${sensor.y}%` }}
          title={`Station ${sensor.id}`}
        >
          <div className="w-1 h-1 bg-emerald-400 rounded-full"></div>
        </div>
      ))}

      {/* Events */}
      {events.map((event) => {
        // Color coding by depth
        // Deep (>10km) = Blue, Mid (5-10km) = Yellow, Shallow (<5km) = Red
        let colorClass = 'bg-blue-500 shadow-blue-500/50';
        if (event.depth < 5) colorClass = 'bg-rose-500 shadow-rose-500/50';
        else if (event.depth < 10) colorClass = 'bg-yellow-500 shadow-yellow-500/50';

        // Size by magnitude (scale factor)
        const size = Math.max(6, event.magnitude * 4); 

        return (
          <div
            key={event.id}
            className={`absolute rounded-full shadow-lg transition-all duration-500 animate-in fade-in zoom-in opacity-80 hover:opacity-100 cursor-crosshair border border-white/20 ${colorClass}`}
            style={{
              left: `${event.location.x}%`,
              top: `${event.location.y}%`,
              width: `${size}px`,
              height: `${size}px`,
              transform: 'translate(-50%, -50%)',
              zIndex: 20
            }}
            title={`M${event.magnitude.toFixed(1)} | Z:${event.depth.toFixed(1)}km`}
          >
             <div className="absolute inset-0 rounded-full animate-ping opacity-20 bg-white"></div>
          </div>
        );
      })}
      
      {/* Legend */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-1 text-[10px] text-slate-500 bg-slate-950/80 p-2 rounded border border-slate-800 backdrop-blur-sm">
        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-rose-500"></div> &lt; 5km (Shallow)</div>
        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-yellow-500"></div> 5-10km (Mid)</div>
        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"></div> &gt; 10km (Deep)</div>
      </div>

    </div>
  );
};

export default VolcanoMap;