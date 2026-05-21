import React from 'react';
import { Sliders, HelpCircle } from 'lucide-react';

export default function HardwareSimulator({ 
  sensorValue, 
  onSensorChange, 
  simEnabled, 
  onToggleSim 
}) {
  return (
    <div className="mono-card p-6 flex flex-col justify-between h-full bg-zinc-50/50 border-dashed border-zinc-200">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sliders size={16} className="text-zinc-400" />
          <span className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Giả lập phần cứng (ESP32 Sim)</span>
        </div>
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <span className="text-[10px] text-zinc-400 font-mono-data">MÔ PHỎNG ESP32</span>
          <input 
            type="checkbox" 
            checked={simEnabled} 
            onChange={(e) => onToggleSim(e.target.checked)}
            className="rounded border-zinc-300 bg-white text-black focus:ring-0 focus:ring-offset-0 h-4 w-4 cursor-pointer accent-black"
          />
        </label>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-xs mb-1 font-mono-data">
            <span className="text-zinc-500">Giả lập giá trị LDR</span>
            <span className="font-bold text-zinc-950">{sensorValue}</span>
          </div>
          <input 
            type="range"
            min="0"
            max="4095"
            value={sensorValue}
            onChange={(e) => onSensorChange(parseInt(e.target.value))}
            className="w-full h-[3px] bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-black"
          />
        </div>

        <div className="bg-zinc-50 border border-zinc-200 rounded p-3 text-[11px] text-zinc-500 leading-relaxed space-y-1.5 font-mono-data">
          <div className="font-bold text-zinc-700 flex items-center gap-1 mb-1 font-sans">
            <HelpCircle size={12} className="text-zinc-400" />
            Logic hoạt động tự động (AUTO):
          </div>
          <div className="flex justify-between">
            <span>&gt; 3200 (Rất tối):</span>
            <span className="text-zinc-800 font-bold">Bật 4 Đèn</span>
          </div>
          <div className="flex justify-between">
            <span>&gt; 2500 (Tối):</span>
            <span className="text-zinc-800 font-bold">Bật 3 Đèn (1, 2, 3)</span>
          </div>
          <div className="flex justify-between">
            <span>&gt; 1800 (Trung bình):</span>
            <span className="text-zinc-800 font-bold">Bật 2 Đèn (1, 2)</span>
          </div>
          <div className="flex justify-between">
            <span>&gt; 1000 (Sáng):</span>
            <span className="text-zinc-800 font-bold">Bật 1 Đèn (1)</span>
          </div>
          <div className="flex justify-between">
            <span>&le; 1000 (Rất sáng):</span>
            <span className="text-zinc-800 font-bold">Tắt tất cả</span>
          </div>
        </div>
      </div>
    </div>
  );
}
