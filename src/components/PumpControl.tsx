import { Power } from 'lucide-react';
import { useState, useEffect } from 'react';
import { updatePumpStatus, subscribePumpStatus } from '../services/realtimeDbService';
import type { PumpStatus } from '../services/realtimeDbService';

interface PumpControlProps {
  pumpId: string;
  onError?: (error: Error) => void;
}

export function PumpControl({ pumpId, onError }: PumpControlProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [pumpState, setPumpState] = useState<PumpStatus>({
    isRunning: false,
    mode: 'manual',
    lastActivated: null,
    duration: 0
  });

  useEffect(() => {
    // Subscribe to pump status changes
    const unsubscribe = subscribePumpStatus(pumpId, (status) => {
      setPumpState(status);
    });

    // Cleanup subscription when component unmounts
    return () => unsubscribe();
  }, [pumpId]);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      await updatePumpStatus(pumpId, {
        ...pumpState,
        isRunning: !pumpState.isRunning,
        lastActivated: pumpState.isRunning ? null : Date.now()
      });
    } catch (error) {
      onError?.(error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeChange = async (newMode: 'automatic' | 'manual') => {
    setIsLoading(true);
    try {
      await updatePumpStatus(pumpId, {
        ...pumpState,
        mode: newMode
      });
    } catch (error) {
      onError?.(error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Pump Control</h3>

      <div className="space-y-6">
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
              pumpState.isRunning ? 'bg-green-500' : 'bg-gray-400'
            }`}>
              <Power className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Water Pump</p>
              <p className={`text-sm ${pumpState.isRunning ? 'text-green-600' : 'text-gray-500'}`}>
                {pumpState.isRunning ? 'Running' : 'Stopped'}
              </p>
            </div>
          </div>

          <button
            onClick={handleToggle}
            disabled={isLoading || pumpState.mode === 'automatic'}
            className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
              pumpState.isRunning ? 'bg-green-500' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform shadow-lg ${
                pumpState.isRunning ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">Control Mode</p>
          <div className="flex gap-3">
            <button
              onClick={() => handleModeChange('automatic')}
              disabled={isLoading}
              className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                pumpState.mode === 'automatic'
                  ? 'bg-green-500 text-white shadow-lg shadow-green-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Automatic
            </button>
            <button
              onClick={() => handleModeChange('manual')}
              disabled={isLoading}
              className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                pumpState.mode === 'manual'
                  ? 'bg-green-500 text-white shadow-lg shadow-green-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Manual
            </button>
          </div>
        </div>

        {pumpState.mode === 'automatic' && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="text-sm text-green-800">
              Pump is controlled automatically based on soil moisture levels and schedules.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
