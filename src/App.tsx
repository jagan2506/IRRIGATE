import { useEffect, useState } from 'react';
import { Droplets, Thermometer, Wind, Leaf } from 'lucide-react';
import { SensorCard } from './components/SensorCard';
import { PumpControl } from './components/PumpControl';
import { ScheduleManager } from './components/ScheduleManager';
import { HistoryPanel } from './components/HistoryPanel';
import { gardenService } from './services/gardenService';
import type { SensorData, PumpData, PumpHistoryEntry } from './services/gardenService';
import type { PumpSchedule } from './types/garden';

function App() {
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [pumpData, setPumpData] = useState<PumpData | null>(null);
  const [history, setHistory] = useState<PumpHistoryEntry[]>([]);
  const [schedules, setSchedules] = useState<PumpSchedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadInitialData();
    const unsubscribeFunctions = setupSubscriptions();
    return () => {
      // Cleanup subscriptions when component unmounts
      unsubscribeFunctions.forEach(fn => fn());
    };
  }, []);

  const loadInitialData = async () => {
    try {
      // Initialize database if needed
      await gardenService.initializeGardenData();
      
      // Get initial data
      const [sensor, pump] = await Promise.all([
        gardenService.getLatestSensorData('sensor1'),
        gardenService.getPumpData('pump1')
      ]);

      setSensorData(sensor);
      setPumpData(pump);
      setIsLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setIsLoading(false);
    }
  };

  const setupSubscriptions = () => {
    const unsubscribeSensor = gardenService.subscribeSensorData('sensor1', (data) => {
      setSensorData(data);
    });

    const unsubscribePump = gardenService.subscribePumpData('pump1', (data) => {
      setPumpData(data);
    });

    const unsubscribeHistory = gardenService.subscribePumpHistory('pump1', (entry) => {
      setHistory((prev) => [entry, ...prev].slice(0, 20));
    });

    return [unsubscribeSensor, unsubscribePump, unsubscribeHistory];
  };

  const handlePumpToggle = async (isOn: boolean) => {
    try {
      await gardenService.togglePump('pump1', isOn);
    } catch (error) {
      console.error('Error toggling pump:', error);
    }
  };

  const handleModeChange = async (mode: 'automatic' | 'manual') => {
    try {
      await gardenService.updatePumpMode('pump1', mode);
    } catch (error) {
      console.error('Error switching mode:', error);
    }
  };

  const handleAddSchedule = async (dayOfWeek: number, time: string, duration: number) => {
    try {

      await gardenService.updatePumpSchedule('pump1', {
        enabled: true,
        times: [{
          hour: parseInt(time.split(':')[0]),
          minute: parseInt(time.split(':')[1]),
          duration: duration * 60 // Convert to seconds
        }]
      });
    } catch (error) {
      console.error('Error adding schedule:', error);
    }
  };

  const handleDeleteSchedule = async (id: string) => {
    try {
      await gardenService.updatePumpSchedule('pump1', {
        enabled: false,
        times: []
      });
    } catch (error) {
      console.error('Error deleting schedule:', error);
    }
  };

  const handleToggleSchedule = async (id: string, isActive: boolean) => {
    try {
      const data = await gardenService.getPumpData('pump1');
      if (data?.schedule) {
        await gardenService.updatePumpSchedule('pump1', {
          ...data.schedule,
          enabled: isActive
        });
      }
    } catch (error) {
      console.error('Error toggling schedule:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading garden data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
              <Leaf className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Smart Garden</h1>
              <p className="text-gray-600">IoT-Powered Plant Watering System</p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <SensorCard
            icon={Droplets}
            label="Soil Moisture"
            value={sensorData?.soilMoisture?.toFixed(1) || '--'}
            unit="%"
            color="bg-blue-500"
          />
          <SensorCard
            icon={Thermometer}
            label="Temperature"
            value={sensorData?.temperature?.toFixed(1) || '--'}
            unit="°C"
            color="bg-orange-500"
          />
          <SensorCard
            icon={Wind}
            label="Humidity"
            value={sensorData?.humidity?.toFixed(1) || '--'}
            unit="%"
            color="bg-cyan-500"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <PumpControl
            isOn={pumpData?.isRunning || false}
            mode={pumpData?.mode || 'automatic'}
            onToggle={handlePumpToggle}
            onModeChange={handleModeChange}
          />
          <ScheduleManager
            schedules={schedules}
            onAdd={handleAddSchedule}
            onDelete={handleDeleteSchedule}
            onToggle={handleToggleSchedule}
          />
        </div>

        <HistoryPanel entries={history} />
      </div>
    </div>
  );
}

export default App;
