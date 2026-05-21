import React, { useState, useEffect, useRef } from 'react';
import Dashboard from './components/Dashboard';
import { subscribeToPath, updateData, isMock } from './firebase';

export default function App() {
  const [systemState, setSystemState] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [logs, setLogs] = useState([]);

  // Lưu trữ trạng thái trước đó để so sánh và tạo log hoạt động
  const prevStatesRef = useRef({
    mode: null,
    lights: {},
    sensorValue: null
  });

  // 1. Đăng ký nhận dữ liệu thời gian thực từ Firebase (hoặc Mock DB)
  useEffect(() => {
    const unsubscribe = subscribeToPath('SmartLighting', (data) => {
      if (data) {
        setSystemState(data);
      } else {
        // Tự động khởi tạo cấu trúc dữ liệu nếu Database trống rỗng
        const defaultData = {
          system: {
            mode: "MANUAL"
          },
          lights: {
            light1: { status: false },
            light2: { status: false },
            light3: { status: false },
            light4: { status: false }
          },
          sensors: {
            lightSensor1: {
              value: 1200
            }
          }
        };
        updateData('SmartLighting', defaultData);
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Logic tạo log hệ thống và vẽ biểu đồ LDR
  useEffect(() => {
    if (!systemState) return;

    const currentTime = new Date().toLocaleTimeString('vi-VN', { hour12: false });
    
    // Khai thác dữ liệu theo đúng cấu trúc của User
    const systemNode = systemState.system || {};
    const mode = (systemNode.mode || 'MANUAL').toUpperCase(); // AUTO hoặc MANUAL
    
    const lights = systemState.lights || {};
    
    const sensors = systemState.sensors || {};
    const lightSensor1 = sensors.lightSensor1 || {};
    const sensorValue = lightSensor1.value !== undefined ? lightSensor1.value : 0;

    const newLogs = [];

    // Kiểm tra thay đổi Mode vận hành
    if (prevStatesRef.current.mode !== null && prevStatesRef.current.mode !== mode) {
      newLogs.push({
        id: `mode-${Date.now()}`,
        time: currentTime,
        message: `Hệ thống chuyển sang chế độ: ${mode === 'AUTO' ? 'Tự động (AUTO)' : 'Thủ công (MANUAL)'}`
      });
    }
    prevStatesRef.current.mode = mode;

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
            message: `Đèn ${index + 1}: ${currentLight.status ? 'ON' : 'OFF'}`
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
    const formattedMode = newMode.toUpperCase(); // 'AUTO' hoặc 'MANUAL'
    updateData('SmartLighting/system', { mode: formattedMode });
  };

  const handleToggleLight = (id, newStatus) => {
    // id là 'light1', 'light2', 'light3', 'light4'
    // newStatus là 'ON' hoặc 'OFF'
    const isStatusTrue = newStatus === 'ON';
    updateData(`SmartLighting/lights/${id}`, { status: isStatusTrue });
  };

  const handleClearLogs = () => {
    setLogs([]);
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
    />
  );
}
