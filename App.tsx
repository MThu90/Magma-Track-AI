import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, Activity, Layers, Radio, Zap } from 'lucide-react';
import Seismograph from './components/Seismograph';
import VolcanoMap from './components/VolcanoMap';
import AnalystReportPanel from './components/AnalystReport.tsx';
import { generateSeismicAnalysis } from './services/geminiService';
import { SeismicEvent, SeismographReading, AnalysisReport } from './types';
import { MAX_HISTORY_POINTS, VOLCANO_NAME } from './constants';

const App: React.FC = () => {
  // State
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [seismicData, setSeismicData] = useState<SeismographReading[]>([]);
  const [events, setEvents] = useState<SeismicEvent[]>([]);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAmplitude, setCurrentAmplitude] = useState(0);

  // Refs for interval management
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeRef = useRef(0);

  // Initialize or generate fake data
  const tick = useCallback(() => {
    // 1. Generate background noise (tremor)
    // Base noise + random spikes + sine wave for "harmonic tremor" feel
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second:'2-digit' });
    let noise = (Math.random() - 0.5) * 5; 
    
    // 2. Simulate Events Randomly
    const eventChance = 0.02; // 2% chance per tick
    let eventAmp = 0;
    
    if (Math.random() < eventChance) {
      // CREATE EARTHQUAKE
      const magnitude = 1.5 + Math.random() * 3.5; // Mag 1.5 to 5.0
      const depth = 1 + Math.random() * 15; // 1km to 16km depth
      const isShallow = depth < 5;
      
      // Add visual event
      const newEvent: SeismicEvent = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        magnitude,
        depth,
        location: {
          x: 30 + Math.random() * 40, // Centered roughly around caldera
          y: 30 + Math.random() * 40
        },
        type: isShallow ? 'VOLCANIC' : 'TECTONIC'
      };

      setEvents(prev => [newEvent, ...prev].slice(0, 10)); // Keep last 10 events
      eventAmp = (Math.random() > 0.5 ? 1 : -1) * magnitude * 10; // Spike on graph
    }

    // 3. Harmonic Tremor Simulation (sine wave component that drifts)
    const tremorPhase = timeRef.current * 0.1;
    const tremor = Math.sin(tremorPhase) * 2; 

    const totalAmplitude = noise + tremor + eventAmp;
    setCurrentAmplitude(Math.abs(totalAmplitude));

    const newReading: SeismographReading = {
      time,
      amplitude: totalAmplitude
    };

    setSeismicData(prev => {
      const newData = [...prev, newReading];
      if (newData.length > MAX_HISTORY_POINTS) {
        return newData.slice(newData.length - MAX_HISTORY_POINTS);
      }
      return newData;
    });

    timeRef.current += 1;
  }, []);

  // Monitoring Loop
  useEffect(() => {
    if (isMonitoring) {
      intervalRef.current = setInterval(tick, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isMonitoring, tick]);

  // Initial Analysis on Load (Once data builds up a bit)
  useEffect(() => {
    if (events.length > 0 && !report) {
      runAnalysis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events.length]);

  const runAnalysis = async () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    // Calculate stats from current state
    // Calculate tremor average from last 10 readings
    const recentReadings = seismicData.slice(-10);
    const avgTremor = recentReadings.reduce((acc, curr) => acc + Math.abs(curr.amplitude), 0) / (recentReadings.length || 1);
    
    const newReport = await generateSeismicAnalysis(events, avgTremor);
    setReport(newReport);
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200 font-sans">
      
      {/* Navbar */}
      <header className="h-16 border-b border-slate-800 bg-slate-950/50 backdrop-blur flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-rose-600 p-2 rounded-lg">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-white leading-none">MagmaTrack AI</h1>
            <span className="text-xs text-slate-500 font-mono">Volcanic Seismicity Monitor • {VOLCANO_NAME}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800">
            <div className={`w-2 h-2 rounded-full ${isMonitoring ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`}></div>
            <span className="text-xs font-mono text-slate-400">{isMonitoring ? 'LIVE STREAM' : 'PAUSED'}</span>
          </div>
          <button 
            onClick={() => setIsMonitoring(!isMonitoring)}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors"
          >
            {isMonitoring ? <Pause className="w-5 h-5 text-slate-400" /> : <Play className="w-5 h-5 text-emerald-400" />}
          </button>
        </div>
      </header>

      {/* Main Dashboard Grid */}
      <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
        
        {/* Left Column: Visuals (Map + Graph) */}
        <div className="lg:col-span-8 flex flex-col gap-6 h-[calc(100vh-7rem)]">
          
          {/* Top Row: Stats Cards */}
          <div className="grid grid-cols-3 gap-4 h-32 shrink-0">
             <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex flex-col justify-between relative overflow-hidden">
                <div className="flex justify-between items-start z-10">
                    <span className="text-slate-500 text-xs uppercase font-semibold">Recent Events</span>
                    <Layers className="w-4 h-4 text-slate-600" />
                </div>
                <div className="text-3xl font-mono font-light text-white z-10">{events.length} <span className="text-sm text-slate-500">/ 24h</span></div>
                <div className="absolute -right-4 -bottom-4 text-slate-800/50 opacity-20">
                    <Layers className="w-24 h-24" />
                </div>
             </div>

             <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex flex-col justify-between relative overflow-hidden">
                <div className="flex justify-between items-start z-10">
                    <span className="text-slate-500 text-xs uppercase font-semibold">Max Magnitude</span>
                    <Zap className="w-4 h-4 text-rose-500" />
                </div>
                <div className="text-3xl font-mono font-light text-white z-10">
                    {events.length > 0 ? Math.max(...events.map(e => e.magnitude)).toFixed(1) : '0.0'} <span className="text-sm text-slate-500">M</span>
                </div>
             </div>

             <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex flex-col justify-between relative overflow-hidden">
                <div className="flex justify-between items-start z-10">
                    <span className="text-slate-500 text-xs uppercase font-semibold">RSAM (Amplitude)</span>
                    <Radio className="w-4 h-4 text-cyan-500" />
                </div>
                <div className="text-3xl font-mono font-light text-white z-10">
                    {currentAmplitude.toFixed(0)} <span className="text-sm text-slate-500">cnts</span>
                </div>
                {/* Progress bar for amplitude */}
                <div className="w-full h-1 bg-slate-800 mt-2 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-cyan-500 transition-all duration-300" 
                        style={{width: `${Math.min((currentAmplitude / 50) * 100, 100)}%`}}
                    ></div>
                </div>
             </div>
          </div>

          {/* Map Area */}
          <div className="flex-1 min-h-0">
             <VolcanoMap events={events} />
          </div>

          {/* Seismograph Area */}
          <div className="h-48 shrink-0">
            <Seismograph data={seismicData} />
          </div>

        </div>

        {/* Right Column: Analysis & Log */}
        <div className="lg:col-span-4 flex flex-col gap-6 h-[calc(100vh-7rem)]">
            
            {/* AI Analysis Panel */}
            <div className="flex-1 min-h-0">
                <AnalystReportPanel report={report} isLoading={isAnalyzing} onRefresh={runAnalysis} />
            </div>

            {/* Event Log */}
            <div className="h-1/3 bg-slate-900 border border-slate-800 rounded-lg flex flex-col overflow-hidden">
                <div className="p-3 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Event Log</h3>
                    <span className="text-[10px] text-slate-600">Last 10 detected</span>
                </div>
                <div className="flex-1 overflow-y-auto p-0">
                    {events.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-600 italic">No events recorded yet.</div>
                    ) : (
                        <table className="w-full text-left text-xs border-collapse">
                            <thead className="bg-slate-900/50 text-slate-500 sticky top-0">
                                <tr>
                                    <th className="p-2 font-medium">Time</th>
                                    <th className="p-2 font-medium">Mag</th>
                                    <th className="p-2 font-medium">Depth</th>
                                </tr>
                            </thead>
                            <tbody>
                                {events.map(event => (
                                    <tr key={event.id} className="border-b border-slate-800/50 hover:bg-slate-800/50 transition-colors">
                                        <td className="p-2 font-mono text-slate-400">
                                            {new Date(event.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'})}
                                        </td>
                                        <td className={`p-2 font-bold ${event.magnitude > 3 ? 'text-rose-400' : 'text-slate-300'}`}>
                                            {event.magnitude.toFixed(1)}
                                        </td>
                                        <td className="p-2 text-slate-300">
                                            {event.depth.toFixed(1)}km
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

        </div>
      </main>
    </div>
  );
};

export default App;