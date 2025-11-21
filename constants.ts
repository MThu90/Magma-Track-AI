export const MAX_HISTORY_POINTS = 60; // 1 minute of data at 1Hz for graph
export const SIMULATION_INTERVAL = 1000; // 1 second

export const VOLCANO_NAME = "Mount Ignis";
export const CALDERA_RADIUS_KM = 5;

export const ALERT_COLORS = {
  NORMAL: 'text-emerald-400',
  ADVISORY: 'text-yellow-400',
  WATCH: 'text-orange-500',
  WARNING: 'text-red-600 animate-pulse',
};

export const ALERT_BG_COLORS = {
  NORMAL: 'bg-emerald-500/20 border-emerald-500/50',
  ADVISORY: 'bg-yellow-500/20 border-yellow-500/50',
  WATCH: 'bg-orange-500/20 border-orange-500/50',
  WARNING: 'bg-red-500/20 border-red-500/50',
};