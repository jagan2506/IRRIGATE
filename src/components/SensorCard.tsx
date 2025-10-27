import { LucideIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { subscribeSensorData } from '../services/realtimeDbService';
import type { SensorData } from '../services/realtimeDbService';

interface SensorCardProps {
  sensorId: string;
  icon: LucideIcon;
  label: string;
  sensorType: 'temperature' | 'humidity' | 'soilMoisture';
  unit: string;
  color: string;
  onError?: (error: Error) => void;
}

export function SensorCard({ 
  sensorId, 
  icon: Icon, 
  label, 
  sensorType, 
  unit, 
  color,
  onError 
}: SensorCardProps) {
  const [sensorData, setSensorData] = useState<SensorData | null>(null);

  useEffect(() => {
    // Subscribe to sensor data changes
    const unsubscribe = subscribeSensorData(sensorId, (data) => {
      setSensorData(data);
    });

    // Cleanup subscription when component unmounts
    return () => unsubscribe();
  }, [sensorId]);

  const value = sensorData ? sensorData[sensorType] ?? '--' : '--';
  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${color} mb-4`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <p className="text-gray-600 text-sm font-medium mb-1">{label}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900">{value}</span>
            <span className="text-lg text-gray-500 font-medium">{unit}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
