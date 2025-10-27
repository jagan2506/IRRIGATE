import { ref, set, onValue, off, push, remove, update } from 'firebase/database';
import { realtimeDb } from '../lib/firebase';

// Generic type for sensor data
export interface SensorData {
  temperature?: number;
  humidity?: number;
  soilMoisture?: number;
  timestamp: number;
}

// Generic type for pump status
export interface PumpStatus {
  isRunning: boolean;
  mode: 'automatic' | 'manual';
  lastActivated?: number;
  duration?: number;
}

// Function to update sensor data
export const updateSensorData = async (sensorId: string, data: SensorData) => {
  try {
    const sensorRef = ref(realtimeDb, `sensors/${sensorId}`);
    await set(sensorRef, {
      ...data,
      timestamp: data.timestamp || Date.now(),
    });
    return true;
  } catch (error) {
    console.error('Error updating sensor data:', error);
    return false;
  }
};

// Function to listen to sensor data changes
export const subscribeSensorData = (sensorId: string, callback: (data: SensorData) => void) => {
  const sensorRef = ref(realtimeDb, `sensors/${sensorId}`);
  onValue(sensorRef, (snapshot) => {
    const data = snapshot.val();
    callback(data);
  });

  // Return unsubscribe function
  return () => off(sensorRef);
};

// Function to update pump status
export const updatePumpStatus = async (pumpId: string, status: PumpStatus) => {
  try {
    const pumpRef = ref(realtimeDb, `pumps/${pumpId}`);
    await set(pumpRef, status);
    return true;
  } catch (error) {
    console.error('Error updating pump status:', error);
    return false;
  }
};

// Function to listen to pump status changes
export const subscribePumpStatus = (pumpId: string, callback: (status: PumpStatus) => void) => {
  const pumpRef = ref(realtimeDb, `pumps/${pumpId}`);
  onValue(pumpRef, (snapshot) => {
    const status = snapshot.val();
    callback(status);
  });

  // Return unsubscribe function
  return () => off(pumpRef);
};