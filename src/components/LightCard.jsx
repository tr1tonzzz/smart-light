import React from 'react';
import { Lightbulb, Lock } from 'lucide-react';

export default function LightCard({ 
  id, 
  name, 
  gpio,
  status, 
  isAuto, 
  onToggle 
}) {
  const isOn = status === 'ON' || status === true;
  
  // Power consumption is 10W per active lamp to match the system configuration (e.g., 2 active lights = 20W)
  const currentPower = isOn ? 10 : 0;
  
  return (
    <div className={`rounded-lg p-5 flex flex-col justify-between transition-all duration-300 border ${
      isOn 
        ? 'bg-zinc-950 border-zinc-950 text-white shadow-[0_4px_16px_rgba(0,0,0,0.15)]' 
        : 'bg-white border-zinc-200 text-zinc-400'
    }`}>
      
      {/* Header card */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full ${
            isOn ? 'bg-zinc-900 text-white animate-pulse' : 'bg-zinc-100 text-zinc-400'
          }`}>
            <Lightbulb size={18} className={isOn ? 'fill-yellow-350 text-yellow-350 fill-white' : ''} />
          </div>
          <div>
            <h3 className={`font-bold text-sm leading-tight ${isOn ? 'text-white' : 'text-zinc-800'}`}>
              {name}
            </h3>
            <span className="text-[9px] uppercase font-mono-data tracking-wider block mt-0.5 text-zinc-400">
              {gpio || 'GPIO'} • {isOn ? 'Bật' : 'Tắt'}
            </span>
          </div>
        </div>
        
        {/* Toggle switch */}
        <div className="flex items-center gap-1.5">
          {isAuto && (
            <Lock 
              size={12} 
              className={isOn ? 'text-zinc-500' : 'text-zinc-300'} 
              title="Chế độ Tự động: Đèn bị khóa" 
            />
          )}
          <label className="mono-switch">
            <input 
              type="checkbox" 
              checked={isOn}
              disabled={isAuto}
              onChange={(e) => onToggle(id, e.target.checked ? 'ON' : 'OFF')}
            />
            <span className="mono-slider"></span>
          </label>
        </div>
      </div>

      {/* Footer stats */}
      <div className={`flex justify-between items-center pt-2.5 border-t border-dashed mt-6 text-xs font-mono-data ${
        isOn ? 'border-zinc-850 text-zinc-400' : 'border-zinc-100 text-zinc-400'
      }`}>
        <span className="text-[10px] uppercase font-semibold">Công suất</span>
        <span className={`font-bold ${isOn ? 'text-white' : 'text-zinc-700'}`}>{currentPower} W</span>
      </div>
    </div>
  );
}
