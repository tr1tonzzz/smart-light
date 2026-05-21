import React from 'react';
import { Sun, Radar } from 'lucide-react';

export default function SensorCard({ sensors }) {
  const lightSensor = sensors?.lightSensor1 || {};
  const motionSensor = sensors?.motionSensor1 || {};

  const ldrValue = lightSensor.value !== undefined ? lightSensor.value : 0;
  const motionDetected = motionSensor.motionDetected === true;

  // LDR Classification based on logic
  let classification = 'Rất sáng';
  let classificationEn = 'Very Bright';
  let subdesc = 'Tắt toàn bộ đèn';

  if (ldrValue > 3200) {
    classification = 'Rất tối';
    classificationEn = 'Very Dark';
    subdesc = 'Bật 4 cụm đèn';
  } else if (ldrValue > 2500) {
    classification = 'Tối';
    classificationEn = 'Dark';
    subdesc = 'Bật 3 cụm đèn';
  } else if (ldrValue > 1800) {
    classification = 'Trung bình';
    classificationEn = 'Normal';
    subdesc = 'Bật 2 cụm đèn';
  } else if (ldrValue > 1000) {
    classification = 'Sáng';
    classificationEn = 'Bright';
    subdesc = 'Bật 1 cụm đèn';
  }

  // Calculate LDR percentage (0-4095)
  const ldrPercentage = Math.min(100, Math.max(0, (ldrValue / 4095) * 100));
  const totalTicks = 24;
  const activeTicks = Math.round((ldrPercentage / 100) * totalTicks);

  return (
    <div className="mono-card p-6 flex flex-col justify-between h-full min-h-[220px]">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Cảm biến môi trường</span>
        <Sun size={16} className="text-zinc-400 animate-spin-slow" />
      </div>

      <div className="space-y-4">
        {/* LDR Section */}
        <div className="border-b border-zinc-100 pb-3">
          <div className="flex items-baseline justify-between mb-1.5">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold font-mono-data text-zinc-950">{ldrValue}</span>
              <span className="text-[10px] text-zinc-405 text-zinc-400 font-mono-data">LDR (GPIO34)</span>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-zinc-900 block leading-tight">{classification}</span>
              <span className="text-[8px] text-zinc-400 font-mono-data uppercase tracking-wider">{classificationEn} ({subdesc})</span>
            </div>
          </div>

          {/* Dash Grid Indicator for LDR */}
          <div className="flex justify-between items-center gap-[3px] h-1.5 bg-zinc-100 p-0.5 rounded border border-zinc-200">
            {Array.from({ length: totalTicks }).map((_, index) => {
              const isActive = index < activeTicks;
              return (
                <div
                  key={index}
                  className={`h-full flex-1 transition-all duration-300 rounded-sm ${
                    isActive 
                      ? 'bg-black' 
                      : 'bg-zinc-350 bg-zinc-300/30'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* PIR Section */}
        <div className="flex items-center justify-between bg-zinc-50 border border-zinc-200 rounded p-2.5">
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-full ${
              motionDetected ? 'bg-zinc-900 text-white animate-pulse' : 'bg-zinc-150 bg-zinc-200/50 text-zinc-400'
            }`}>
              <Radar size={13} className={motionDetected ? 'animate-pulse' : ''} />
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold block">Chuyển động PIR (GPIO27)</span>
              <span className="text-xs font-bold text-zinc-800">
                {motionDetected ? 'Có người trong phòng' : 'Không phát hiện ai'}
              </span>
            </div>
          </div>
          <span className={`h-2.5 w-2.5 rounded-full ${
            motionDetected ? 'bg-emerald-500 animate-ping shadow-[0_0_8px_#10b981]' : 'bg-zinc-300'
          }`}></span>
        </div>
      </div>
    </div>
  );
}
