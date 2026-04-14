import React from 'react';
import { Marker, Status } from '../types';
import { cn } from '../lib/utils';

interface MarkerCardProps {
  marker: Marker;
}

const MarkerCard: React.FC<MarkerCardProps> = ({ marker }) => {
  const { name, abbr, value, unit, status, refRange, optimalRange, displayRange, description } = marker;

  const getStatusColor = (s: Status) => {
    switch (s) {
      case 'optimal': return 'text-brand-accent bg-brand-main/10 border-brand-main/20';
      case 'attention': return 'text-amber-600 bg-amber-50 border-amber-100';
      case 'alert': return 'text-red-600 bg-red-50 border-red-100';
    }
  };

  const getStatusLabel = (s: Status) => {
    switch (s) {
      case 'optimal': return 'Ótimo';
      case 'attention': return 'Atenção';
      case 'alert': return 'Alterado';
    }
  };

  const getDotColor = (s: Status) => {
    switch (s) {
      case 'optimal': return 'bg-brand-main';
      case 'attention': return 'bg-amber-500';
      case 'alert': return 'bg-red-500';
    }
  };

  // Calculate positions for the bar
  const calculatePercent = (val: number) => {
    const min = displayRange.min;
    const max = displayRange.max;
    return Math.min(Math.max(((val - min) / (max - min)) * 100, 0), 100);
  };

  const valuePos = calculatePercent(value);
  const optimalStart = calculatePercent(optimalRange.min);
  const optimalEnd = calculatePercent(optimalRange.max);
  const refStart = calculatePercent(refRange.min);
  const refEnd = calculatePercent(refRange.max);

  return (
    <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-2">
          <div className={cn("w-2 h-2 rounded-full", getDotColor(status))} />
          <h3 className="font-semibold text-gray-800">{name}</h3>
          <span className="text-xs text-gray-400 font-medium">{abbr}</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-xl font-bold text-gray-900">{value}</span>
          <span className="text-xs text-gray-500">{unit}</span>
          <span className={cn("ml-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border", getStatusColor(status))}>
            {getStatusLabel(status)}
          </span>
        </div>
      </div>

      <div className="relative h-2 w-full bg-gray-100 rounded-full mb-6 mt-8">
        {/* Reference Range (Light Yellow) */}
        <div 
          className="absolute h-full bg-amber-100 opacity-50"
          style={{ left: `${refStart}%`, width: `${refEnd - refStart}%` }}
        />
        {/* Optimal Range (Brand Main) */}
        <div 
          className="absolute h-full bg-brand-main/30"
          style={{ left: `${optimalStart}%`, width: `${optimalEnd - optimalStart}%` }}
        />
        {/* Value Marker */}
        <div 
          className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow-sm z-10", getDotColor(status))}
          style={{ left: `${valuePos}%`, transform: 'translate(-50%, -50%)' }}
        />
      </div>

      <div className="flex justify-between text-xs text-gray-400 font-medium mb-4">
        <div>Ref. lab: {refRange.min}–{refRange.max} {unit}</div>
        <div className="text-right">Ótimo integrativo: {optimalRange.min}–{optimalRange.max} {unit}</div>
      </div>

      {description && (
        <p className="text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3 italic">
          {description}
        </p>
      )}
    </div>
  );
};

export default MarkerCard;
