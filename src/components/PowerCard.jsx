import React from 'react';
import { Activity } from 'lucide-react';

export default function PowerCard({ lights }) {
  const lightList = Object.values(lights || {});
  const isLightOn = (l) => l.status === 'ON' || l.status === true;
  const activeCount = lightList.filter(isLightOn).length;
  const totalCount = lightList.length || 4;
  
  // Tính tổng công suất thực tế dựa trên các đèn đang bật (bóng tiêu chuẩn 15W)
  const totalPower = lightList.reduce((sum, light) => {
    if (isLightOn(light)) {
      return sum + 15;
    }
    return sum;
  }, 0);

  return (
    <div className="mono-card p-6 flex flex-col justify-between h-full min-h-[140px]">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Năng lượng & Thiết bị</span>
        <Activity size={16} className="text-zinc-400" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <span className="text-xs text-zinc-500 block mb-1">Đèn đang bật</span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold font-mono-data text-zinc-950">{activeCount}</span>
            <span className="text-zinc-400 font-mono-data text-sm">/ {totalCount}</span>
          </div>
        </div>

        <div>
          <span className="text-xs text-zinc-500 block mb-1">Công suất tổng</span>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold font-mono-data text-zinc-950">{totalPower}</span>
            <span className="text-zinc-400 font-mono-data text-sm">W</span>
          </div>
        </div>
      </div>
    </div>
  );
}
