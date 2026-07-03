import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase, ref, onValue, set, update, off } from "firebase/database";

// Web app's Firebase configuration
// TODO: Cập nhật thông số cấu hình Firebase của bạn tại đây để kết nối với ESP32 thật
const firebaseConfig = {
  apiKey: "AIzaSyDc-RJk_1q9RKVGFMf1tz4uWbwhEQkgTg4",
  authDomain: "iot-smartlight-679d3.firebaseapp.com",
  databaseURL: "https://iot-smartlight-679d3-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "iot-smartlight-679d3",
  storageBucket: "iot-smartlight-679d3.firebasestorage.app",
  messagingSenderId: "970887591022",
  appId: "1:970887591022:web:3273c1429cc90e94b0e27f"
};

let app;
let db = null;
let isMock = true;

// Kiểm tra cấu hình Firebase đã được điền đầy đủ chưa
const isFirebaseConfigured =
  firebaseConfig.apiKey &&
  firebaseConfig.apiKey !== "YOUR_API_KEY" &&
  firebaseConfig.databaseURL &&
  firebaseConfig.databaseURL.indexOf("YOUR_PROJECT_ID") === -1;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getDatabase(app);
    isMock = false;
    console.log("Firebase Realtime Database đã được kết nối.");
  } catch (error) {
    console.error("Lỗi khởi tạo Firebase, chuyển sang dữ liệu giả lập (Mock Mode):", error);
    isMock = true;
  }
} else {
  console.log("Chưa cấu hình Firebase API Key. Ứng dụng chạy ở chế độ giả lập (Mock Mode) tại Local.");
  isMock = true;
}

// Bộ nhớ giả lập lưu trữ dữ liệu nếu không dùng Firebase
const MOCK_STORAGE_KEY = "smart_light_mock_db";
const getInitialMockData = () => ({
  SmartLighting: {
    selectedRoomId: "room_1",
    rooms: {
      room_1: {
        name: "Phòng 1",
        deviceId: "esp32_001",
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
      }
    }
  }
});

const loadMockState = () => {
  try {
    const data = localStorage.getItem(MOCK_STORAGE_KEY);
    return data ? JSON.parse(data) : getInitialMockData();
  } catch {
    return getInitialMockData();
  }
};

const saveMockState = (state) => {
  try {
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
};

const mockDb = {
  state: loadMockState(),
  listeners: {},

  subscribe(path, callback) {
    if (!this.listeners[path]) {
      this.listeners[path] = [];
    }
    this.listeners[path].push(callback);

    // Phát dữ liệu khởi tạo ngay lập tức
    const data = this.getVal(path);
    callback(data);

    return () => {
      this.listeners[path] = this.listeners[path].filter(cb => cb !== callback);
    };
  },

  getVal(path) {
    const parts = path.split('/').filter(p => p !== '');
    let current = this.state;
    for (const part of parts) {
      if (current && typeof current === 'object') {
        current = current[part];
      } else {
        return null;
      }
    }
    // Deep clone to avoid mutations outside
    return current ? JSON.parse(JSON.stringify(current)) : null;
  },

  setVal(path, val) {
    const parts = path.split('/').filter(p => p !== '');
    let current = this.state;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (!current[part] || typeof current[part] !== 'object') {
        current[part] = {};
      }
      current = current[part];
    }
    current[parts[parts.length - 1]] = JSON.parse(JSON.stringify(val));
    saveMockState(this.state);
    this.notify(path);
  },

  updateVal(path, updates) {
    const parts = path.split('/').filter(p => p !== '');
    let current = this.state;
    for (const part of parts) {
      if (!current[part] || typeof current[part] !== 'object') {
        current[part] = {};
      }
      current = current[part];
    }
    Object.assign(current, JSON.parse(JSON.stringify(updates)));
    saveMockState(this.state);
    this.notify(path);
  },

  notify(path) {
    Object.keys(this.listeners).forEach(listenerPath => {
      if (path.startsWith(listenerPath) || listenerPath.startsWith(path)) {
        const data = this.getVal(listenerPath);
        this.listeners[listenerPath].forEach(callback => {
          callback(data);
        });
      }
    });
  }
};

/**
 * Đăng ký lắng nghe sự thay đổi của một đường dẫn dữ liệu realtime.
 * @param {string} path Đường dẫn trong DB (ví dụ: 'system' hoặc 'system/lights')
 * @param {function} callback Hàm callback nhận dữ liệu mới khi thay đổi
 * @returns {function} Hàm unsubscribe để hủy lắng nghe khi unmount component
 */
export function subscribeToPath(path, callback) {
  if (!isMock && db) {
    const dbRef = ref(db, path);
    onValue(dbRef,
      (snapshot) => {
        callback(snapshot.val());
      },
      (error) => {
        console.error("Lỗi kết nối Firebase (Có thể do sai cấu hình hoặc chưa mở Rules đọc/ghi). Tự động chuyển sang Giả lập cục bộ:", error);
        // Thay đổi trạng thái sang mock để các tác vụ write/update tiếp theo ghi vào LocalStorage
        isMock = true;
        mockDb.subscribe(path, callback);
      }
    );
    return () => {
      off(dbRef);
    };
  } else {
    return mockDb.subscribe(path, callback);
  }
}

/**
 * Ghi đè dữ liệu tại một đường dẫn.
 * @param {string} path Đường dẫn trong DB (ví dụ: 'system/mode')
 * @param {any} data Dữ liệu cần ghi
 * @returns {Promise} Promise hoàn thành khi ghi xong
 */
export function writeData(path, data) {
  // Đọc lại biến isMock ở runtime
  if (!isMock && db) {
    return set(ref(db, path), data).catch(err => {
      console.error("Lỗi ghi Firebase, ghi tạm vào giả lập:", err);
      mockDb.setVal(path, data);
    });
  } else {
    mockDb.setVal(path, data);
    return Promise.resolve();
  }
}

/**
 * Cập nhật một số trường dữ liệu tại một đường dẫn (không ghi đè toàn bộ).
 * @param {string} path Đường dẫn trong DB (ví dụ: 'system/lights/light_1')
 * @param {object} data Các key-value cần cập nhật
 * @returns {Promise} Promise hoàn thành khi cập nhật xong
 */
export function updateData(path, data) {
  if (!isMock && db) {
    return update(ref(db, path), data);
  } else {
    mockDb.updateVal(path, data);
    return Promise.resolve();
  }
}

export { isMock };
