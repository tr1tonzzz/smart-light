import React from 'react';
import ModeSwitch from './ModeSwitch';
import PowerCard from './PowerCard';
import SensorCard from './SensorCard';
import LightCard from './LightCard';
import LightChart from './LightChart';
import LogPanel from './LogPanel';
import HardwareSimulator from './HardwareSimulator';
import { Cpu } from 'lucide-react';

export default function Dashboard({
  systemState,
  chartData,
  logs,
  onToggleMode,
  onToggleLight,
  onClearLogs,
  simulatorActive,
  onToggleSimulator,
  countdown,
  onSensorChange,
  onMotionChange,
  onTimeoutChange
}) {
  const systemNode = systemState?.system || {};
  const rawMode = systemNode.mode || 'MANUAL';
  const mode = rawMode.toLowerCase(); // 'presence', 'working', hoặc 'manual'
  const isManual = mode === 'manual';

  const lights = systemState?.lights || {};
  const sensors = systemState?.sensors || {};

  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-900 p-4 md:p-8 selection:bg-black selection:text-white">
      {/* Main Container */}
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Application Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between border-b border-zinc-200 pb-6 gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <Cpu size={20} className="text-zinc-700" />
              <h1 className="text-2xl font-extrabold tracking-wider text-zinc-955 uppercase font-sans">
                IoT-SmartLight
              </h1>
            </div>
            <p className="text-[10px] text-zinc-400 font-semibold tracking-widest uppercase mt-1">
              Hệ thống điều khiển & Giám sát ánh sáng thông minh ESP32
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-data">
            {simulatorActive && (
              <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-950 px-3 py-1.5 rounded text-white shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>ESP32 SIMULATOR: RUNNING</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 bg-white border border-zinc-200 px-3 py-1.5 rounded text-zinc-600 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Web Client: Connected</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white border border-zinc-200 px-3 py-1.5 rounded text-zinc-600 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>ESP32 DB: Synced</span>
            </div>
          </div>
        </header>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column (Spans 2 columns) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Row 1: System Status Cards (Mode, Energy, Sensor) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <ModeSwitch 
                mode={rawMode} 
                onToggleMode={onToggleMode} 
              />
              <PowerCard 
                lights={lights} 
                activeLights={systemNode.activeLights}
                totalPower={systemNode.totalPower}
              />
              <SensorCard 
                sensors={sensors} 
              />
            </div>

            {/* Row 2: Light Cards (4 Channels) */}
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <span className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Bảng điều khiển đèn</span>
                {!isManual && (
                  <span className="text-[10px] text-zinc-400 font-mono-data border border-zinc-200 px-2 py-0.5 rounded uppercase">
                    Auto Mode ({rawMode}): Khóa điều khiển
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                {['light1', 'light2', 'light3', 'light4'].map((key, index) => (
                  <LightCard
                    key={key}
                    id={key}
                    name={`Đèn ${index + 1}`}
                    gpio={['GPIO2', 'GPIO4', 'GPIO5', 'GPIO18'][index]}
                    status={lights[key]?.status}
                    isAuto={!isManual}
                    onToggle={onToggleLight}
                  />
                ))}
              </div>
            </div>

            {/* Row 3: Live Area Chart */}
            <LightChart data={chartData} />

          </div>

          {/* Right Column (Spans 1 column) */}
          <div className="space-y-6">
            
            {/* Terminal logs panel */}
            <LogPanel 
              logs={logs} 
              onClearLogs={onClearLogs} 
            />

            {/* Hardware Simulator Panel */}
            <HardwareSimulator
              simEnabled={simulatorActive}
              onToggleSim={onToggleSimulator}
              sensorValue={sensors.lightSensor1?.value !== undefined ? sensors.lightSensor1.value : 3200}
              onSensorChange={onSensorChange}
              motionDetected={sensors.motionSensor1?.motionDetected === true}
              onMotionChange={onMotionChange}
              timeout={systemNode.workingModeTimeout !== undefined ? systemNode.workingModeTimeout : 60}
              onTimeoutChange={onTimeoutChange}
              countdown={countdown}
              currentMode={rawMode}
            />

          </div>

        </div>

      </div>
    </div>
  );
}
