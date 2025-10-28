import { Activity, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import type { PumpHistoryEntry } from '../types/garden';

interface HistoryPanelProps {
  entries: PumpHistoryEntry[];
}

export function HistoryPanel({ entries }: HistoryPanelProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(date);
  };

  const getTriggerColor = (trigger: string) => {
    switch (trigger) {
      case 'manual':
        return 'bg-blue-100 text-blue-700';
      case 'automatic':
        return 'bg-green-100 text-green-700';
      case 'scheduled':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gray-900 rounded-lg flex items-center justify-center">
          <Activity className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">Activity History</h3>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {entries.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No activity recorded yet</p>
          </div>
        ) : (
          entries.map((entry: PumpHistoryEntry) => (
            <div
              key={entry.id}
              className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                entry.action === 'ON' ? 'bg-green-500' : 'bg-red-500'
              }`}>
                {entry.action === 'ON' ? (
                  <ArrowUpCircle className="w-5 h-5 text-white" />
                ) : (
                  <ArrowDownCircle className="w-5 h-5 text-white" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-gray-900">
                    Pump turned {entry.action}
                  </p>
                  <span className={`px-2 py-1 rounded-md text-xs font-medium ${getTriggerColor(entry.trigger)}`}>
                    {entry.trigger}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <p className="text-sm text-gray-600">{formatDate(entry.created_at)}</p>
                  {entry.soil_moisture !== null && (
                    <p className="text-sm text-gray-500">
                      Moisture: {entry.soil_moisture.toFixed(1)}%
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
