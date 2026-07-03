#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include "config.h"

// ================= PIN =================
#define LDR_PIN 34
#define PIR_PIN 27

#define LED1_PIN 2
#define LED2_PIN 4
#define LED3_PIN 5
#define LED4_PIN 18

// ================= THRESHOLD =================
#define LEVEL_1 1000
#define LEVEL_2 1800
#define LEVEL_3 2500
#define LEVEL_4 3200

#define WORKING_TIMEOUT 60000
#define ROOM_PATH "SmartLighting/rooms/room_1"

FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

// ================= VARIABLE =================
int lightValue = 0;
bool motionDetected = false;

String currentMode = "PRESENCE";

unsigned long lastMotionTime = 0;
bool hasMotionHistory = false;

// ================= SENSOR =================
int readLightValue() {
  return analogRead(LDR_PIN);
}

bool readMotion() {
  return digitalRead(PIR_PIN) == HIGH;
}

// ================= LIGHT CONTROL =================
void setLights(bool l1, bool l2, bool l3, bool l4) {
  digitalWrite(LED1_PIN, l1);
  digitalWrite(LED2_PIN, l2);
  digitalWrite(LED3_PIN, l3);
  digitalWrite(LED4_PIN, l4);

  Firebase.RTDB.setBool(&fbdo, ROOM_PATH "/lights/light1/status", l1);
  Firebase.RTDB.setBool(&fbdo, ROOM_PATH "/lights/light2/status", l2);
  Firebase.RTDB.setBool(&fbdo, ROOM_PATH "/lights/light3/status", l3);
  Firebase.RTDB.setBool(&fbdo, ROOM_PATH "/lights/light4/status", l4);
}

// ================= COUNT ACTIVE LIGHT =================
int countActiveLights() {
  int count = 0;

  if (digitalRead(LED1_PIN)) count++;
  if (digitalRead(LED2_PIN)) count++;
  if (digitalRead(LED3_PIN)) count++;
  if (digitalRead(LED4_PIN)) count++;

  return count;
}

// ================= FIREBASE =================
String getModeFromFirebase() {
  if (Firebase.RTDB.getString(&fbdo, ROOM_PATH "/system/mode")) {
    return fbdo.stringData();
  }

  return "PRESENCE";
}

// ================= SEND DATA =================
void sendSensorsToFirebase() {
  int activeLights = countActiveLights();

  Firebase.RTDB.setInt(&fbdo, ROOM_PATH "/sensors/lightSensor1/value", lightValue);
  Firebase.RTDB.setBool(&fbdo, ROOM_PATH "/sensors/motionSensor1/motionDetected", motionDetected);
  Firebase.RTDB.setInt(&fbdo, ROOM_PATH "/system/activeLights", activeLights);
  Firebase.RTDB.setInt(&fbdo, ROOM_PATH "/system/totalPower", activeLights * 10);
}

// ================= PRESENCE MODE =================
void presenceMode() {
  if (motionDetected && lightValue > LEVEL_1) {
    setLights(true, false, false, false);
  } else {
    setLights(false, false, false, false);
  }
}

// ================= WORKING MODE =================
void workingMode() {
  if (motionDetected) {
    lastMotionTime = millis();
    hasMotionHistory = true;
  }

  if (!hasMotionHistory || millis() - lastMotionTime > WORKING_TIMEOUT) {
    setLights(false, false, false, false);
    return;
  }

  if (lightValue > LEVEL_4) {
    setLights(true, true, true, true);
  } else if (lightValue > LEVEL_3) {
    setLights(true, true, true, false);
  } else if (lightValue > LEVEL_2) {
    setLights(true, true, false, false);
  } else if (lightValue > LEVEL_1) {
    setLights(true, false, false, false);
  } else {
    setLights(false, false, false, false);
  }
}

// ================= MANUAL MODE =================
void manualMode() {
  bool l1 = false;
  bool l2 = false;
  bool l3 = false;
  bool l4 = false;

  if (Firebase.RTDB.getBool(&fbdo, ROOM_PATH "/lights/light1/status")) {
    l1 = fbdo.boolData();
  }

  if (Firebase.RTDB.getBool(&fbdo, ROOM_PATH "/lights/light2/status")) {
    l2 = fbdo.boolData();
  }

  if (Firebase.RTDB.getBool(&fbdo, ROOM_PATH "/lights/light3/status")) {
    l3 = fbdo.boolData();
  }

  if (Firebase.RTDB.getBool(&fbdo, ROOM_PATH "/lights/light4/status")) {
    l4 = fbdo.boolData();
  }

  digitalWrite(LED1_PIN, l1);
  digitalWrite(LED2_PIN, l2);
  digitalWrite(LED3_PIN, l3);
  digitalWrite(LED4_PIN, l4);
}

// ================= SETUP =================
void setup() {
  Serial.begin(115200);

  pinMode(LDR_PIN, INPUT);
  pinMode(PIR_PIN, INPUT);

  pinMode(LED1_PIN, OUTPUT);
  pinMode(LED2_PIN, OUTPUT);
  pinMode(LED3_PIN, OUTPUT);
  pinMode(LED4_PIN, OUTPUT);

  setLights(false, false, false, false);

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(500);
  }

  Serial.println();
  Serial.println("WiFi Connected");

  config.api_key = API_KEY;
  config.database_url = DATABASE_URL;

  if (Firebase.signUp(&config, &auth, "", "")) {
    Serial.println("Firebase SignUp OK");
  } else {
    Serial.print("Firebase SignUp Failed: ");
    Serial.println(config.signer.signupError.message.c_str());
  }

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);

  Serial.println("Firebase Connected");

  delay(30000);
}

// ================= LOOP =================
void loop() {
  lightValue = readLightValue();
  motionDetected = readMotion();
  currentMode = getModeFromFirebase();

  if (currentMode == "PRESENCE") {
    presenceMode();
  } else if (currentMode == "WORKING") {
    workingMode();
  } else if (currentMode == "MANUAL") {
    manualMode();
  }

  sendSensorsToFirebase();

  Serial.print("Mode: ");
  Serial.print(currentMode);
  Serial.print(" | Light: ");
  Serial.print(lightValue);
  Serial.print(" | Motion: ");
  Serial.print(motionDetected);
  Serial.print(" | Active Lights: ");
  Serial.println(countActiveLights());

  delay(1000);
}
