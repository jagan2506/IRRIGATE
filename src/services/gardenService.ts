import { ref, set, get, push, onValue, off } from 'firebase/database';
import { realtimeDb } from '../lib/firebase';

export interface SensorData {
  temperature: number;
  humidity: number;
  soilMoisture: number;
  timestamp: number;
  history?: {
    [key: string]: {
      temperature: number;
      humidity: number;
      soilMoisture: number;
    };
  };
}

export interface PumpData {
  isRunning: boolean;
  mode: 'automatic' | 'manual';
  lastActivated?: number;
  duration?: number;
  schedule?: {
    enabled: boolean;
    times: Array<{
      hour: number;
      minute: number;
      duration: number;
    }>;
  };
}

export interface PumpHistoryEntry {
  action: 'ON' | 'OFF';
  timestamp: number;
  trigger: 'manual' | 'automatic' | 'scheduled';
  soilMoisture?: number;
}

export const gardenService = {
  // Sensor Operations
  async getLatestSensorData(sensorId: string): Promise<SensorData | null> {
    try {
      const sensorRef = ref(realtimeDb, `sensors/${sensorId}`);
      const snapshot = await get(sensorRef);
      return snapshot.val();
    } catch (error) {
      console.error('Error getting sensor data:', error);
      throw error;
    }
  },

  subscribeSensorData(sensorId: string, callback: (data: SensorData) => void) {
    const sensorRef = ref(realtimeDb, `sensors/${sensorId}`);
    onValue(sensorRef, (snapshot) => {
      callback(snapshot.val());
    });
    return () => off(sensorRef);
  },

  // Pump Operations
  async getPumpData(pumpId: string): Promise<PumpData | null> {
    try {
      const pumpRef = ref(realtimeDb, `pumps/${pumpId}`);
      const snapshot = await get(pumpRef);
      return snapshot.val();
    } catch (error) {
      console.error('Error getting pump data:', error);
      throw error;
    }
  },

  async updatePumpData(pumpId: string, data: Partial<PumpData>): Promise<void> {
    try {
      const pumpRef = ref(realtimeDb, `pumps/${pumpId}`);
      const currentData = await this.getPumpData(pumpId);
      await set(pumpRef, { ...currentData, ...data });
    } catch (error) {
      console.error('Error updating pump data:', error);
      throw error;
    }
  },

  async togglePump(pumpId: string, isRunning: boolean): Promise<void> {
    try {
      await this.updatePumpData(pumpId, {
        isRunning,
        lastActivated: isRunning ? Date.now() : undefined
      });

      // Add to history
      const historyRef = ref(realtimeDb, `pump_history/${pumpId}`);
      const sensorData = await this.getLatestSensorData('sensor1');
      
      await push(historyRef, {
        action: isRunning ? 'ON' : 'OFF',
        timestamp: Date.now(),
        trigger: 'manual',
        soilMoisture: sensorData?.soilMoisture
      });
    } catch (error) {
      console.error('Error toggling pump:', error);
      throw error;
    }
  },

  async updatePumpMode(pumpId: string, mode: 'automatic' | 'manual'): Promise<void> {
    try {
      await this.updatePumpData(pumpId, { mode });
    } catch (error) {
      console.error('Error updating pump mode:', error);
      throw error;
    }
  },

  // Schedule Operations
  async updatePumpSchedule(pumpId: string, schedule: PumpData['schedule']): Promise<void> {
    try {
      await this.updatePumpData(pumpId, { schedule });
    } catch (error) {
      console.error('Error updating pump schedule:', error);
      throw error;
    }
  },

  subscribePumpData(pumpId: string, callback: (data: PumpData) => void) {
    const pumpRef = ref(realtimeDb, `pumps/${pumpId}`);
    onValue(pumpRef, (snapshot) => {
      callback(snapshot.val());
    });
    return () => off(pumpRef);
  },

  subscribePumpHistory(pumpId: string, callback: (history: PumpHistoryEntry) => void) {
    const historyRef = ref(realtimeDb, `pump_history/${pumpId}`);
    onValue(historyRef, (snapshot) => {
      const history = snapshot.val();
      if (history) {
        // Get the latest entry
        const entries = Object.values(history);
        callback(entries[entries.length - 1] as PumpHistoryEntry);
      }
    });
    return () => off(historyRef);
  },

  // Initialize garden data
  async initializeGardenData(): Promise<void> {
    try {
      const initialData = {
        sensors: {
          sensor1: {
            temperature: 25,
            humidity: 60,
            soilMoisture: 45,
            timestamp: Date.now(),
            history: {
              [Date.now()]: {
                temperature: 25,
                humidity: 60,
                soilMoisture: 45
              }
            }
          }
        },
        pumps: {
          pump1: {
            isRunning: false,
            mode: 'manual',
            lastActivated: null,
            duration: 0,
            schedule: {
              enabled: false,
              times: [
                {
                  hour: 6,
                  minute: 0,
                  duration: 300 // 5 minutes
                },
                {
                  hour: 18,
                  minute: 0,
                  duration: 300
                }
              ]
            }
          }
        },
        pump_history: {}
      };

      const dbRef = ref(realtimeDb);
      await set(dbRef, initialData);
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    }
  }
};
