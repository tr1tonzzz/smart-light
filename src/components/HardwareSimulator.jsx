import React from 'react';
import { Sliders, HelpCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';

export default function HardwareSimulator({ 
  simEnabled, 
  onToggleSim,
  sensorValue, 
  onSensorChange, 
  motionDetected,
  onMotionChange,
  timeout,
  onTimeoutChange,
  countdown,
  currentMode
}) {
  const isWorkingMode = currentMode === 'WORKING';
  
  return (
    <div className="mono-card p-6 flex flex-col justify-between h-full bg-zinc-50/50 border-dashed border-zinc-200 min-h-[350px]">
      {/* Header section */}
      <div className="flex items-center justify-between mb-4 border-b border-zinc-200 pb-3">
        <div className="flex items-center gap-2">
          <Sliders size={16} className="text-zinc-500" />
          <span className="text-xs uppercase tracking-widest text-zinc-500 font-semibold">Giả lập phần cứng ESP32</span>
        </div>
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <span className="text-[10px] text-zinc-400 font-mono-data font-bold">KÍCH HOẠT SIM</span>
          <input 
            type="checkbox" 
            checked={simEnabled} 
            onChange={(e) => onToggleSim(e.target.checked)}
            className="rounded border-zinc-300 bg-white text-black focus:ring-0 focus:ring-offset-0 h-4 w-4 cursor-pointer accent-black"
          />
        </label>
      </div>

      {/* Simulator Inputs */}
      <div className="space-y-4 flex-1">
        {/* LDR Input */}
        <div>
          <div className="flex justify-between text-[11px] mb-1 font-mono-data">
            <span className="text-zinc-500 font-bold">CẢM BIẾN LDR (GPIO34)</span>
            <span className="font-extrabold text-zinc-950">{sensorValue}</span>
          </div>
          <input 
            type="range"
            min="0"
            max="4095"
            disabled={!simEnabled}
            value={sensorValue}
            onChange={(e) => onSensorChange(parseInt(e.target.value))}
            className="w-full h-1 bg-zinc-250 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-black disabled:opacity-30 disabled:cursor-not-allowed"
          />
        </div>

        {/* PIR Input */}
        <div>
          <div className="flex justify-between text-[11px] mb-1 font-mono-data">
            <span className="text-zinc-500 font-bold">CẢM BIẾN PIR (GPIO27)</span>
            <span className={`font-extrabold uppercase ${motionDetected ? 'text-emerald-600' : 'text-zinc-400'}`}>
              {motionDetected ? 'Motion Active' : 'No Motion'}
            </span>
          </div>
          <button
            type="button"
            disabled={!simEnabled}
            onClick={() => onMotionChange(!motionDetected)}
            className={`w-full py-2 px-4 rounded border text-xs font-mono-data font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
              !simEnabled 
                ? 'bg-zinc-100 border-zinc-200 text-zinc-350 cursor-not-allowed'
                : motionDetected
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-[0_0_8px_rgba(16,185,129,0.1)]'
                  : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400'
            }`}
          >
            {motionDetected ? (
              <>
                <Eye size={14} className="animate-pulse" />
                ĐANG PHÁT HIỆN NGƯỜI
              </>
            ) : (
              <>
                <EyeOff size={14} />
                KÍCH HOẠT CHUYỂN ĐỘNG
              </>
            )}
          </button>
        </div>

        {/* Timeout Configuration */}
        <div>
          <div className="flex justify-between text-[11px] mb-1 font-mono-data">
            <span className="text-zinc-500 font-bold">WORKING MODE TIMEOUT</span>
            <span className="font-extrabold text-zinc-950">{timeout} giây</span>
          </div>
          <input 
            type="range"
            min="10"
            max="180"
            step="10"
            disabled={!simEnabled}
            value={timeout}
            onChange={(e) => onTimeoutChange(parseInt(e.target.value))}
            className="w-full h-1 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-black disabled:opacity-30 disabled:cursor-not-allowed"
          />
        </div>

        {/* Live countdown */}
        {isWorkingMode && simEnabled && (
          <div className="bg-zinc-950 border border-zinc-950 rounded p-3 text-white">
            <div className="flex justify-between items-center text-[10px] font-mono-data mb-1.5 uppercase font-bold text-zinc-400">
              <span>Đếm ngược tắt đèn (WORKING)</span>
              <span className="text-white font-extrabold">{countdown}s / {timeout}s</span>
            </div>
            <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-400 h-full transition-all duration-1000"
                style={{ width: `${(countdown / timeout) * 100}%` }}
              />
            </div>
            {countdown === 0 && (
              <span className="text-[9px] text-red-400 block mt-1 font-mono-data">
                Quá thời gian: Đèn tự tắt, chuyển sang PRESENCE.
              </span>
            )}
          </div>
        )}

        {!simEnabled && (
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded p-3 text-amber-800 text-[10px] leading-relaxed font-sans">
            <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
            <div>
              <strong>Lưu ý:</strong> Trình giả lập ESP32 đang tắt. Web Dashboard sẽ chỉ hiển thị trạng thái và gửi lệnh điều khiển. Vui lòng kết nối ESP32 vật lý hoặc bật trình giả lập để chạy thử logic tự động tại local.
            </div>
          </div>
        )}

        {/* GPIO Mapping Cheat Sheet */}
        <div className="bg-zinc-50 border border-zinc-200 rounded p-2.5 text-[10px] text-zinc-500 font-mono-data">
          <div className="font-bold text-zinc-700 flex items-center gap-1 mb-1.5 font-sans uppercase tracking-wider">
            <HelpCircle size={12} className="text-zinc-450 text-zinc-400" />
            GPIO Mapping (Sơ đồ kết nối)
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <div className="flex justify-between border-b border-zinc-200/50 pb-0.5">
              <span>LDR Cảm biến:</span>
              <span className="font-bold text-zinc-700">GPIO34</span>
            </div>
            <div className="flex justify-between border-b border-zinc-200/50 pb-0.5">
              <span>PIR Cảm biến:</span>
              <span className="font-bold text-zinc-700">GPIO27</span>
            </div>
            <div className="flex justify-between border-b border-zinc-200/50 pb-0.5">
              <span>Cụm Đèn 1 (LED1):</span>
              <span className="font-bold text-zinc-700">GPIO2</span>
            </div>
            <div className="flex justify-between border-b border-zinc-200/50 pb-0.5">
              <span>Cụm Đèn 2 (LED2):</span>
              <span className="font-bold text-zinc-700">GPIO4</span>
            </div>
            <div className="flex justify-between border-b border-zinc-200/50 pb-0.5">
              <span>Cụm Đèn 3 (LED3):</span>
              <span className="font-bold text-zinc-700">GPIO5</span>
            </div>
            <div className="flex justify-between border-b border-zinc-200/50 pb-0.5">
              <span>Cụm Đèn 4 (LED4):</span>
              <span className="font-bold text-zinc-700">GPIO18</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
