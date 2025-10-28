import { Power } from 'lucide-react';
import { useState } from 'react';
interface PumpControlProps {
  isOn: boolean;
  mode: 'automatic' | 'manual';
  onToggle: (isOn: boolean) => Promise<void>;
  onModeChange: (mode: 'automatic' | 'manual') => Promise<void>;
}

export function PumpControl({ isOn, mode, onToggle, onModeChange }: PumpControlProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      await onToggle(!isOn);
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeChange = async (newMode: 'automatic' | 'manual') => {
    setIsLoading(true);
    try {
      await onModeChange(newMode);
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
              isOn ? 'bg-green-500' : 'bg-gray-400'
            }`}>
              <Power className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Water Pump</p>
              <p className={`text-sm ${isOn ? 'text-green-600' : 'text-gray-500'}`}>
                {isOn ? 'Running' : 'Stopped'}
              </p>
            </div>
          </div>

          <button
            onClick={handleToggle}
            disabled={isLoading || mode === 'automatic'}
            className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
              isOn ? 'bg-green-500' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform shadow-lg ${
                isOn ? 'translate-x-7' : 'translate-x-1'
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
                mode === 'automatic'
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
                mode === 'manual'
                  ? 'bg-green-500 text-white shadow-lg shadow-green-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Manual
            </button>
          </div>
        </div>

        {mode === 'automatic' && (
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
