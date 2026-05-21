import React from 'react';
import { Cpu, User } from 'lucide-react';

export default function ModeSwitch({ mode, onToggleMode }) {
  const isAuto = mode === 'auto';
  
  return (
    <div className="mono-card p-6 flex flex-col justify-between h-full min-h-[140px]">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Chế độ vận hành</span>
        <span className={`text-[10px] uppercase font-mono-data px-2 py-0.5 rounded tracking-wider font-bold ${
          isAuto 
            ? 'bg-black text-white' 
            : 'border border-zinc-200 text-zinc-500 bg-zinc-50'
        }`}>
          {isAuto ? 'Auto active' : 'Manual active'}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1">
          <h2 className="text-xl font-bold text-zinc-950 mb-1">
            {isAuto ? 'Tự động (Auto)' : 'Thủ công (Manual)'}
          </h2>
          <p className="text-xs text-zinc-500 leading-relaxed">
            {isAuto 
              ? 'ESP32 tự điều khiển số đèn theo cảm biến LDR' 
              : 'Người dùng bật/tắt thủ công từng đèn'}
          </p>
        </div>
        
        <div className="flex items-center bg-zinc-100 border border-zinc-200 rounded-full p-1 gap-1">
          <button
            onClick={() => onToggleMode('manual')}
            className={`p-2.5 rounded-full transition-all duration-300 ${
              !isAuto 
                ? 'bg-black text-white scale-105 shadow-sm' 
                : 'text-zinc-400 hover:text-zinc-600'
            }`}
            title="Chế độ Thủ công"
          >
            <User size={18} />
          </button>
          
          <button
            onClick={() => onToggleMode('auto')}
            className={`p-2.5 rounded-full transition-all duration-300 ${
              isAuto 
                ? 'bg-black text-white scale-105 shadow-sm' 
                : 'text-zinc-400 hover:text-zinc-600'
            }`}
            title="Chế độ Tự động"
          >
            <Cpu size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
