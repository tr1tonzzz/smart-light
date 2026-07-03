# Smart Light IoT

Hệ thống đèn IoT thông minh sử dụng ESP32, cảm biến LDR, cảm biến PIR, Firebase Realtime Database và web dashboard React.

## Chức năng chính

- Đọc giá trị ánh sáng môi trường từ LDR qua chân analog `GPIO34`.
- Đọc trạng thái chuyển động từ PIR qua chân digital `GPIO27`.
- Điều khiển 4 LED độc lập qua `GPIO2`, `GPIO4`, `GPIO5`, `GPIO18`.
- Hỗ trợ 3 chế độ hoạt động: `PRESENCE`, `WORKING`, `MANUAL`.
- Đồng bộ cảm biến, trạng thái đèn và công suất ước tính lên Firebase Realtime Database.
- Web dashboard hiển thị cảm biến, trạng thái đèn, biểu đồ ánh sáng, log hệ thống và điều khiển Manual Mode.

## Cấu trúc thư mục

```text
smart-light/
├─ arduino/
│  └─ smart_light_esp32/
│     ├─ smart_light_esp32.ino
│     ├─ config.example.h
│     └─ README.md
├─ docs/
│  └─ smart_light_report.tex
├─ public/
├─ src/
│  ├─ assets/
│  ├─ components/
│  ├─ App.jsx
│  ├─ firebase.js
│  └─ main.jsx
├─ package.json
└─ vite.config.js
```

## Chạy web dashboard

```bash
npm install
npm run dev
```

Nếu chưa cấu hình Firebase trong `src/firebase.js`, web dashboard dùng dữ liệu cục bộ để hiển thị và kiểm thử giao diện.

## Nạp mã Arduino cho ESP32

1. Mở thư mục `arduino/smart_light_esp32`.
2. Sao chép `config.example.h` thành `config.h`.
3. Điền WiFi và Firebase Realtime Database trong `config.h`.
4. Mở `smart_light_esp32.ino` bằng Arduino IDE.
5. Cài board ESP32 và thư viện `Firebase ESP Client`.
6. Nạp chương trình vào ESP32.

`config.h` đã được đưa vào `.gitignore` để tránh đưa thông tin WiFi/Firebase cá nhân lên Git.

## Cấu trúc Firebase

```json
{
  "SmartLighting": {
    "selectedRoomId": "room_1",
    "rooms": {
      "room_1": {
        "name": "Phòng 1",
        "deviceId": "esp32_001",
        "system": {
          "mode": "WORKING",
          "activeLights": 2,
          "totalPower": 20,
          "workingModeTimeout": 60
        },
        "lights": {
          "light1": { "status": true },
          "light2": { "status": true },
          "light3": { "status": false },
          "light4": { "status": false }
        },
        "sensors": {
          "lightSensor1": { "value": 3200, "updatedAt": 0 },
          "motionSensor1": { "motionDetected": true, "updatedAt": 0 }
        }
      }
    }
  }
}
```

Dashboard hiện đọc và ghi dữ liệu tại `SmartLighting/rooms/room_1`. Khi mở rộng nhiều phòng, có thể thêm `room_2`, `room_3` và đổi phòng đang chọn trên giao diện mà vẫn giữ nguyên cấu trúc `system`, `lights`, `sensors` bên trong mỗi phòng.
