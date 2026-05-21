import React from 'react';
import { Activity } from 'lucide-react';

export default function PowerCard({ lights, activeLights, totalPower }) {
  const lightList = Object.values(lights || {});
  const isLightOn = (l) => l.status === 'ON' || l.status === true;
  const computedActiveCount = lightList.filter(isLightOn).length;
  const totalCount = 4; // Fixed 4 channels/lights mapping to the 4 LEDs

  // Use props from Firebase if they exist, otherwise fall back to local calculations
  const displayActiveCount = activeLights !== undefined && activeLights !== null ? activeLights : computedActiveCount;

  // Fallback calculations: 10W per active light (matching the JSON system design: 2 lights = 20W)
  const computedPower = computedActiveCount * 10;
  const displayTotalPower = totalPower !== undefined && totalPower !== null ? totalPower : computedPower;

  return (
    <div className="mono-card p-6 flex flex-col justify-between h-full min-h-[220px]">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Năng lượng & Thiết bị</span>
        <Activity size={16} className="text-zinc-400" />
      </div>

      <div className="space-y-4">
        <div className="bg-zinc-50 border border-zinc-200 rounded p-3">
          <span className="text-[10px] text-zinc-400 font-bold uppercase block mb-1">Đèn đang hoạt động</span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold font-mono-data text-zinc-950">{displayActiveCount}</span>
            <span className="text-zinc-400 font-mono-data text-sm">/ {totalCount}</span>
          </div>
          <span className="text-[9px] text-zinc-400 block mt-1">Đọc trực tiếp từ Firebase RTDB</span>
        </div>

        <div className="bg-zinc-50 border border-zinc-200 rounded p-3">
          <span className="text-[10px] text-zinc-400 font-bold uppercase block mb-1">Tổng công suất tiêu thụ</span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold font-mono-data text-zinc-950">{displayTotalPower}</span>
            <span className="text-zinc-400 font-mono-data text-sm">W</span>
          </div>
          <span className="text-[9px] text-zinc-400 block mt-1">Chuẩn 10W / đèn đang bật</span>
        </div>
      </div>
    </div>
  );
}
