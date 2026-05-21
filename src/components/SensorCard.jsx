import React from 'react';
import { Sun } from 'lucide-react';

export default function SensorCard({ sensor }) {
  const value = sensor?.light_value !== undefined ? sensor.light_value : 0;
  
  // Phân loại mức ánh sáng dựa trên logic của hệ thống
  let classification = 'Bright';
  let classificationVi = 'Sáng';
  
  if (value > 3200) {
    classification = 'Very Dark';
    classificationVi = 'Rất tối';
  } else if (value > 2500) {
    classification = 'Dark';
    classificationVi = 'Tối';
  } else if (value > 1800) {
    classification = 'Normal';
    classificationVi = 'Trung bình';
  } else if (value > 1000) {
    classification = 'Bright';
    classificationVi = 'Sáng';
  } else {
    classification = 'Very Bright';
    classificationVi = 'Rất sáng';
  }

  // Tính phần trăm cảm biến (0 - 4095)
  const percentage = Math.min(100, Math.max(0, (value / 4095) * 100));
  
  // Tạo 24 vạch nhỏ (ticks) cho thanh đo dạng lưới nét đứt
  const totalTicks = 24;
  const activeTicks = Math.round((percentage / 100) * totalTicks);

  return (
    <div className="mono-card p-6 flex flex-col justify-between h-full min-h-[140px]">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Cảm biến ánh sáng LDR</span>
        <Sun size={16} className="text-zinc-400" />
      </div>

      <div className="flex items-baseline justify-between mb-2">
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-bold font-mono-data text-zinc-950">{value}</span>
          <span className="text-xs text-zinc-400 font-mono-data">/ 4095</span>
        </div>
        <div className="text-right">
          <span className="text-sm font-bold text-zinc-900 block leading-tight">{classificationVi}</span>
          <span className="text-[9px] text-zinc-400 font-mono-data uppercase tracking-wider">{classification}</span>
        </div>
      </div>

      {/* Thanh đo nét đứt (Dashed Grid Indicator) */}
      <div className="mt-2">
        <div className="flex justify-between items-center gap-[3px] h-2 bg-zinc-100 p-0.5 rounded border border-zinc-200">
          {Array.from({ length: totalTicks }).map((_, index) => {
            const isActive = index < activeTicks;
            return (
              <div
                key={index}
                className={`h-full flex-1 transition-all duration-300 rounded-sm ${
                  isActive 
                    ? 'bg-black' 
                    : 'bg-zinc-250 bg-zinc-300/40'
                }`}
              />
            );
          })}
        </div>
        <div className="flex justify-between text-[8px] font-mono-data text-zinc-400 mt-1">
          <span>0 (SÁNG)</span>
          <span>4095 (TỐI)</span>
        </div>
      </div>
    </div>
  );
}
