import React from 'react';
import { UserCheck, Briefcase, Sliders } from 'lucide-react';

export default function ModeSwitch({ mode = 'MANUAL', onToggleMode }) {
  const currentMode = mode.toUpperCase();

  const modes = [
    {
      id: 'PRESENCE',
      name: 'Hiện diện (Presence)',
      desc: 'Bật 1 đèn cơ bản khi có người, tắt hết khi rời phòng.',
      icon: UserCheck,
      color: 'bg-indigo-500'
    },
    {
      id: 'WORKING',
      name: 'Làm việc (Working)',
      desc: 'Tự điều chỉnh số lượng đèn theo LDR, tắt khi không có người.',
      icon: Briefcase,
      color: 'bg-emerald-500'
    },
    {
      id: 'MANUAL',
      name: 'Thủ công (Manual)',
      desc: 'Người dùng bật/tắt thủ công độc lập từng đèn.',
      icon: Sliders,
      color: 'bg-amber-500'
    }
  ];

  return (
    <div className="mono-card p-6 flex flex-col justify-between h-full min-h-[220px]">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Chế độ vận hành</span>
        <span className="text-[10px] uppercase font-mono-data px-2 py-0.5 rounded tracking-wider font-bold bg-black text-white">
          {currentMode} Active
        </span>
      </div>

      <div className="space-y-2">
        {modes.map((item) => {
          const isActive = currentMode === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => onToggleMode(item.id.toLowerCase())}
              className={`w-full text-left p-2.5 rounded border transition-all duration-200 flex items-start gap-3 ${
                isActive
                  ? 'bg-zinc-950 border-zinc-950 text-white shadow-sm scale-[1.01]'
                  : 'bg-white border-zinc-200 text-zinc-800 hover:border-zinc-400 hover:bg-zinc-50'
              }`}
            >
              <div className={`p-1.5 rounded-full mt-0.5 flex-shrink-0 ${
                isActive ? 'bg-zinc-800 text-white' : 'bg-zinc-100 text-zinc-500'
              }`}>
                <Icon size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <div className={`text-xs font-bold ${isActive ? 'text-white' : 'text-zinc-900'}`}>
                  {item.name}
                </div>
                <div className={`text-[10px] truncate ${isActive ? 'text-zinc-300' : 'text-zinc-400'}`}>
                  {item.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
