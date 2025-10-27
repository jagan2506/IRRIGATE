export interface SensorReading {
  id: string;
  soil_moisture: number;
  temperature: number;
  humidity: number;
  created_at: string;
}

export interface PumpStatus {
  id: string;
  is_on: boolean;
  mode: 'automatic' | 'manual';
  updated_at: string;
}

export interface PumpHistory {
  id: string;
  action: 'ON' | 'OFF';
  trigger: 'manual' | 'automatic' | 'scheduled';
  soil_moisture: number | null;
  created_at: string;
}

export interface PumpSchedule {
  id: string;
  day_of_week: number;
  time: string;
  duration_minutes: number;
  is_active: boolean;
  created_at: string;
}

export const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
];
