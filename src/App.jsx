import React, { useState, useEffect, useRef } from 'react';
import Dashboard from './components/Dashboard';
import { subscribeToPath, updateData, isMock } from './firebase';

export default function App() {
  const [systemState, setSystemState] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [logs, setLogs] = useState([]);
  const [simulatorActive, setSimulatorActive] = useState(isMock);
  const [countdown, setCountdown] = useState(60);

  // Lưu trữ trạng thái trước đó để so sánh và tạo log hoạt động
  const prevStatesRef = useRef({
    mode: null,
    lights: {},
    sensorValue: null,
    motionDetected: undefined
  });

  // 1. Đăng ký nhận dữ liệu thời gian thực từ Firebase (hoặc Mock DB)
  useEffect(() => {
    const unsubscribe = subscribeToPath('SmartLighting', (data) => {
      if (data) {
        setSystemState(data);
      } else {
        // Tự động khởi tạo cấu trúc dữ liệu nếu Database trống rỗng
        const defaultData = {
          sensors: {
            lightSensor1: {
              value: 3200,
              updatedAt: Math.floor(Date.now() / 1000)
            },
            motionSensor1: {
              motionDetected: true,
              updatedAt: Math.floor(Date.now() / 1000)
            }
          },
          lights: {
            light1: { status: true },
            light2: { status: true },
            light3: { status: false },
            light4: { status: false }
          },
          system: {
            mode: "WORKING",
            activeLights: 2,
            totalPower: 20,
            workingModeTimeout: 60
          }
        };
        updateData('SmartLighting', defaultData);
      }
    });
    return () => unsubscribe();
  }, []);

  // Simulator core logic for simulating ESP32 behavior
  useEffect(() => {
    if (!simulatorActive || !systemState) return;

    const interval = setInterval(() => {
      const systemNode = systemState.system || {};
      const mode = (systemNode.mode || 'WORKING').toUpperCase();
      const timeout = systemNode.workingModeTimeout !== undefined ? systemNode.workingModeTimeout : 60;

      const sensors = systemState.sensors || {};
      const lightSensor1 = sensors.lightSensor1 || { value: 3200 };
      const ldrValue = lightSensor1.value !== undefined ? lightSensor1.value : 3200;

      const motionSensor1 = sensors.motionSensor1 || { motionDetected: false };
      const motionDetected = motionSensor1.motionDetected === true;

      const lights = systemState.lights || {};
      const currentLights = {
        light1: lights.light1?.status === true,
        light2: lights.light2?.status === true,
        light3: lights.light3?.status === true,
        light4: lights.light4?.status === true,
      };

      let nextLights = { ...currentLights };
      let nextMode = mode;
      let nextCountdown = countdown;

      if (mode === 'PRESENCE') {
        if (motionDetected) {
          nextLights = { light1: true, light2: false, light3: false, light4: false };
        } else {
          nextLights = { light1: false, light2: false, light3: false, light4: false };
        }
        nextCountdown = timeout;
      } else if (mode === 'WORKING') {
        if (motionDetected) {
          nextCountdown = timeout;
        } else {
          nextCountdown = Math.max(0, countdown - 1);
        }

        if (nextCountdown > 0 || motionDetected) {
          if (ldrValue > 3200) {
            nextLights = { light1: true, light2: true, light3: true, light4: true };
          } else if (ldrValue > 2500) {
            nextLights = { light1: true, light2: true, light3: true, light4: false };
          } else if (ldrValue > 1800) {
            nextLights = { light1: true, light2: true, light3: false, light4: false };
          } else if (ldrValue > 1000) {
            nextLights = { light1: true, light2: false, light3: false, light4: false };
          } else {
            nextLights = { light1: false, light2: false, light3: false, light4: false };
          }
        } else {
          nextMode = 'PRESENCE';
          nextLights = { light1: false, light2: false, light3: false, light4: false };
        }
      } else if (mode === 'MANUAL') {
        nextCountdown = timeout;
      }

      setCountdown(nextCountdown);

      const activeCount = Object.values(nextLights).filter(Boolean).length;
      const totalPower = activeCount * 10;

      const lightChanged = (
        nextLights.light1 !== currentLights.light1 ||
        nextLights.light2 !== currentLights.light2 ||
        nextLights.light3 !== currentLights.light3 ||
        nextLights.light4 !== currentLights.light4
      );

      const modeChanged = nextMode !== mode;
      const statsChanged = (systemNode.activeLights !== activeCount || systemNode.totalPower !== totalPower);

      if (lightChanged) {
        updateData('SmartLighting/lights', {
          light1: { status: nextLights.light1 },
          light2: { status: nextLights.light2 },
          light3: { status: nextLights.light3 },
          light4: { status: nextLights.light4 }
        });
      }

      if (modeChanged || statsChanged) {
        updateData('SmartLighting/system', {
          mode: nextMode,
          activeLights: activeCount,
          totalPower: totalPower,
          workingModeTimeout: timeout
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [simulatorActive, systemState, countdown]);

  // 2. Logic tạo log hệ thống và vẽ biểu đồ LDR
  useEffect(() => {
    if (!systemState) return;

    const currentTime = new Date().toLocaleTimeString('vi-VN', { hour12: false });
    
    // Khai thác dữ liệu theo đúng cấu trúc của User
    const systemNode = systemState.system || {};
    const mode = (systemNode.mode || 'MANUAL').toUpperCase();
    
    const lights = systemState.lights || {};
    
    const sensors = systemState.sensors || {};
    const lightSensor1 = sensors.lightSensor1 || {};
    const sensorValue = lightSensor1.value !== undefined ? lightSensor1.value : 0;

    const motionSensor1 = sensors.motionSensor1 || {};
    const motionDetected = motionSensor1.motionDetected === true;

    const newLogs = [];

    // Kiểm tra thay đổi Mode vận hành
    if (prevStatesRef.current.mode !== null && prevStatesRef.current.mode !== mode) {
      let modeText = 'THỦ CÔNG (MANUAL)';
      if (mode === 'WORKING') modeText = 'LÀM VIỆC (WORKING)';
      if (mode === 'PRESENCE') modeText = 'HIỆN DIỆN (PRESENCE)';
      
      newLogs.push({
        id: `mode-${Date.now()}`,
        time: currentTime,
        message: `Hệ thống chuyển sang chế độ: ${modeText}`
      });
    }
    prevStatesRef.current.mode = mode;

    // Kiểm tra thay đổi trạng thái cảm biến PIR
    if (prevStatesRef.current.motionDetected !== undefined && prevStatesRef.current.motionDetected !== motionDetected) {
      newLogs.push({
        id: `motion-${Date.now()}`,
        time: currentTime,
        message: `Cảm biến chuyển động PIR: ${motionDetected ? 'PHÁT HIỆN CÓ NGƯỜI' : 'KHÔNG CÓ CHUYỂN ĐỘNG'}`
      });
    }
    prevStatesRef.current.motionDetected = motionDetected;

    // Kiểm tra thay đổi trạng thái từng đèn (light1, light2, light3, light4)
    const lightKeys = ['light1', 'light2', 'light3', 'light4'];
    lightKeys.forEach((key, index) => {
      const prevLight = prevStatesRef.current.lights[key];
      const currentLight = lights[key] || { status: false };
      
      if (prevLight) {
        if (prevLight.status !== currentLight.status) {
          newLogs.push({
            id: `light-status-${key}-${Date.now()}`,
            time: currentTime,
            message: `Đèn ${index + 1}: ${currentLight.status ? 'BẬT' : 'TẮT'}`
          });
        }
      }
      
      prevStatesRef.current.lights[key] = { ...currentLight };
    });

    // Kiểm tra thay đổi giá trị cảm biến LDR đáng kể (> 100 đơn vị)
    if (prevStatesRef.current.sensorValue !== null && Math.abs(prevStatesRef.current.sensorValue - sensorValue) > 100) {
      newLogs.push({
        id: `sensor-${Date.now()}`,
        time: currentTime,
        message: `Cảm biến ánh sáng LDR: ${sensorValue}`
      });
    }
    prevStatesRef.current.sensorValue = sensorValue;

    // Cập nhật mảng logs nếu có log mới
    if (newLogs.length > 0) {
      setLogs(prev => {
        const updated = [...prev, ...newLogs];
        return updated.slice(-40); // Giữ tối đa 40 logs gần nhất
      });
    }

    // Cập nhật biểu đồ lịch sử sensor (Giữ tối đa 20 điểm đo)
    setChartData(prev => {
      const lastPoint = prev[prev.length - 1];
      if (lastPoint && lastPoint.time === currentTime) {
        const updated = [...prev];
        updated[updated.length - 1] = { time: currentTime, value: sensorValue };
        return updated;
      }
      const updated = [...prev, { time: currentTime, value: sensorValue }];
      return updated.slice(-20);
    });

  }, [systemState]);

  // Các handlers điều khiển từ Dashboard
  const handleToggleMode = (newMode) => {
    const formattedMode = newMode.toUpperCase(); // 'PRESENCE', 'WORKING', 'MANUAL'
    const timeout = systemState?.system?.workingModeTimeout || 60;
    if (formattedMode === 'WORKING') {
      setCountdown(timeout);
    }
    updateData('SmartLighting/system', { mode: formattedMode });
  };

  const handleToggleLight = (id, newStatus) => {
    const isStatusTrue = newStatus === 'ON';
    updateData(`SmartLighting/lights/${id}`, { status: isStatusTrue });
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  const handleSensorChange = (value) => {
    updateData('SmartLighting/sensors/lightSensor1', {
      value: value,
      updatedAt: Math.floor(Date.now() / 1000)
    });
  };

  const handleMotionChange = (motionDetected) => {
    const timeout = systemState?.system?.workingModeTimeout || 60;
    if (motionDetected && systemState?.system?.mode === 'WORKING') {
      setCountdown(timeout);
    }
    updateData('SmartLighting/sensors/motionSensor1', {
      motionDetected: motionDetected,
      updatedAt: Math.floor(Date.now() / 1000)
    });
  };

  const handleTimeoutChange = (newTimeout) => {
    updateData('SmartLighting/system', { workingModeTimeout: newTimeout });
  };

  // Thiết lập log chào mừng khi ứng dụng mount lần đầu
  useEffect(() => {
    const initialTime = new Date().toLocaleTimeString('vi-VN', { hour12: false });
    setLogs([
      {
        id: 'init-1',
        time: initialTime,
        message: 'Khởi tạo hệ thống quản trị ánh sáng IoT-SmartLight...'
      },
      {
        id: 'init-2',
        time: initialTime,
        message: `Đồng bộ cơ sở dữ liệu: ${isMock ? 'Đang chạy Local Giả lập' : 'Firebase Cloud Realtime'}`
      }
    ]);
  }, []);

  if (!systemState) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center font-mono-data text-xs text-zinc-500">
        <div className="flex flex-col items-center gap-3">
          <span className="animate-spin h-4 w-4 border-t border-black rounded-full"></span>
          <span>Đang thiết lập kết nối realtime...</span>
        </div>
      </div>
    );
  }

  return (
    <Dashboard
      systemState={systemState}
      chartData={chartData}
      logs={logs}
      onToggleMode={handleToggleMode}
      onToggleLight={handleToggleLight}
      onClearLogs={handleClearLogs}
      simulatorActive={simulatorActive}
      onToggleSimulator={setSimulatorActive}
      countdown={countdown}
      onSensorChange={handleSensorChange}
      onMotionChange={handleMotionChange}
      onTimeoutChange={handleTimeoutChange}
    />
  );
}
