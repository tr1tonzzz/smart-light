# ESP32 Smart Light Firmware

Thư mục này chứa mã Arduino chạy trên ESP32 cho hệ thống đèn IoT thông minh.

## Cấu hình

1. Sao chép `config.example.h` thành `config.h`.
2. Điền WiFi và Firebase Realtime Database của hệ thống.
3. Mở `smart_light_esp32.ino` bằng Arduino IDE.
4. Cài board ESP32 và thư viện `Firebase ESP Client`.
5. Nạp chương trình vào ESP32.

## Kết nối chân

| Thiết bị | Chân ESP32 | Kiểu tín hiệu |
| --- | --- | --- |
| LDR AO | GPIO34 | Analog input |
| PIR OUT | GPIO27 | Digital input |
| LED1 | GPIO2 | Digital output |
| LED2 | GPIO4 | Digital output |
| LED3 | GPIO5 | Digital output |
| LED4 | GPIO18 | Digital output |
