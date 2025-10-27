import { useEffect, useState } from 'react';
import { Droplets, Thermometer, Wind, Leaf } from 'lucide-react';
import { SensorCard } from './components/SensorCard';
import { PumpControl } from './components/PumpControl';
import { ScheduleManager } from './components/ScheduleManager';
import { HistoryPanel } from './components/HistoryPanel';
import { gardenService } from './services/gardenService';
import { SensorReading, PumpStatus, PumpHistory, PumpSchedule } from './types/garden';

function App() {
  const [sensorData, setSensorData] = useState<SensorReading | null>(null);
  const [pumpStatus, setPumpStatus] = useState<PumpStatus | null>(null);
  const [history, setHistory] = useState<PumpHistory[]>([]);
  const [schedules, setSchedules] = useState<PumpSchedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadInitialData();
    setupSubscriptions();
  }, []);

  const loadInitialData = async () => {
    try {
      const [sensorReading, status, pumpHistory, pumpSchedules] = await Promise.all([
        gardenService.getLatestSensorReading(),
        gardenService.getPumpStatus(),
        gardenService.getPumpHistory(),
        gardenService.getSchedules()
      ]);

      setSensorData(sensorReading);
      setPumpStatus(status);
      setHistory(pumpHistory);
      setSchedules(pumpSchedules);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setupSubscriptions = () => {
    const sensorChannel = gardenService.subscribeSensorReadings((reading) => {
      setSensorData(reading);
    });

    const statusChannel = gardenService.subscribePumpStatus((status) => {
      setPumpStatus(status);
    });

    const historyChannel = gardenService.subscribePumpHistory((entry) => {
      setHistory((prev) => [entry, ...prev].slice(0, 20));
    });

    return () => {
      sensorChannel.unsubscribe();
      statusChannel.unsubscribe();
      historyChannel.unsubscribe();
    };
  };

  const handlePumpToggle = async (isOn: boolean) => {
    try {
      await gardenService.togglePumpManually(isOn);
    } catch (error) {
      console.error('Error toggling pump:', error);
    }
  };

  const handleModeChange = async (mode: 'automatic' | 'manual') => {
    try {
      await gardenService.switchMode(mode);
    } catch (error) {
      console.error('Error switching mode:', error);
    }
  };

  const handleAddSchedule = async (dayOfWeek: number, time: string, duration: number) => {
    try {
      await gardenService.addSchedule(dayOfWeek, time, duration);
      const updatedSchedules = await gardenService.getSchedules();
      setSchedules(updatedSchedules);
    } catch (error) {
      console.error('Error adding schedule:', error);
    }
  };

  const handleDeleteSchedule = async (id: string) => {
    try {
      await gardenService.deleteSchedule(id);
      setSchedules((prev) => prev.filter((s) => s.id !== id));
    } catch (error) {
      console.error('Error deleting schedule:', error);
    }
  };

  const handleToggleSchedule = async (id: string, isActive: boolean) => {
    try {
      await gardenService.toggleSchedule(id, isActive);
      setSchedules((prev) =>
        prev.map((s) => (s.id === id ? { ...s, is_active: isActive } : s))
      );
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
            value={sensorData?.soil_moisture.toFixed(1) || '--'}
            unit="%"
            color="bg-blue-500"
          />
          <SensorCard
            icon={Thermometer}
            label="Temperature"
            value={sensorData?.temperature.toFixed(1) || '--'}
            unit="°C"
            color="bg-orange-500"
          />
          <SensorCard
            icon={Wind}
            label="Humidity"
            value={sensorData?.humidity.toFixed(1) || '--'}
            unit="%"
            color="bg-cyan-500"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <PumpControl
            isOn={pumpStatus?.is_on || false}
            mode={pumpStatus?.mode || 'automatic'}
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

        <HistoryPanel history={history} />
      </div>
    </div>
  );
}

export default App;
