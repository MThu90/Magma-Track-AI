export interface SeismicEvent {
  id: string;
  timestamp: number;
  magnitude: number; // Richter scale
  depth: number; // km
  location: { x: number; y: number }; // Relative coords on map 0-100
  type: 'TECTONIC' | 'VOLCANIC' | 'TREMOR';
}

export interface SeismographReading {
  time: string;
  amplitude: number;
}

export interface AnalysisReport {
  alertLevel: 'NORMAL' | 'ADVISORY' | 'WATCH' | 'WARNING';
  summary: string;
  magmaMovementAssessment: string;
  recommendation: string;
  timestamp: number;
}

export enum VolcanoStatus {
  DORMANT = 'Dormant',
  RESTLESS = 'Restless',
  ERUPTING = 'Erupting'
}