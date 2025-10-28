import { LucideIcon } from 'lucide-react';


interface SensorCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  unit: string;
  color: string;
}

export function SensorCard({ 
  icon: Icon, 
  label, 
  value,
  unit, 
  color
}: SensorCardProps) {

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
