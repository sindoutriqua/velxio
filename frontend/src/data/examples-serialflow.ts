/**
 * Exclusive SerialFlow AVR runnable examples.
 *
 * Designed specifically for sim.serialflow.io and aligned with SerialFlow IDE's
 * bench-verified hardware tutorials and built-in starter templates.
 */

import type { ExampleProject } from './examples';

export const serialflowExamples: ExampleProject[] = [
  {
    id: 'uno-blink-serial',
    title: 'Arduino Uno: Blink + Serial Heartbeat Counter',
    description:
      'Official SerialFlow IDE starter sketch: blinks LED_BUILTIN (D13) every second while logging tick counts and LED state at 9600 baud. Bench-verified on Arduino Uno R3 (ATmega16U2) and CH340 clones over Android USB OTG.',
    category: 'basics',
    difficulty: 'beginner',
    boardFilter: 'arduino-uno',
    boardType: 'arduino-uno',
    tags: ['serialflow', 'blink', 'serial', 'ch340', 'otg', 'starter'],
    code: `// Arduino Uno Blink + Serial: blinks LED_BUILTIN every second and logs state at 9600 baud.
// Matches the built-in UnoBlinkSerial template in SerialFlow IDE (Android).
unsigned long tickCount = 0;
bool ledOn = false;

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(9600);
  Serial.println(F("Uno Blink + Serial ready!"));
}

void loop() {
  ledOn = !ledOn;
  digitalWrite(LED_BUILTIN, ledOn ? HIGH : LOW);
  Serial.print(F("Tick #"));
  Serial.print(tickCount++);
  Serial.print(F(" - "));
  Serial.println(ledOn ? F("LED ON") : F("LED OFF"));
  delay(1000);
}`,
    components: [
      {
        type: 'wokwi-led',
        id: 'sf-led1',
        x: 420,
        y: 120,
        properties: { color: 'red' },
      },
      {
        type: 'wokwi-resistor',
        id: 'sf-r1',
        x: 340,
        y: 190,
        properties: { value: '220' },
      },
    ],
    wires: [
      {
        id: 'sf-blink-d13',
        start: { componentId: 'arduino-uno', pinName: '13' },
        end: { componentId: 'sf-r1', pinName: '1' },
        color: '#DA291C',
      },
      {
        id: 'sf-blink-ra',
        start: { componentId: 'sf-r1', pinName: '2' },
        end: { componentId: 'sf-led1', pinName: 'A' },
        color: '#DA291C',
      },
      {
        id: 'sf-blink-gnd',
        start: { componentId: 'sf-led1', pinName: 'C' },
        end: { componentId: 'arduino-uno', pinName: 'GND.1' },
        color: '#111218',
      },
    ],
  },
  {
    id: 'uno-plotter-sine',
    title: 'Arduino Uno: Dual-Channel Sine & Cosine Serial Plotter',
    description:
      'Streams live labeled sine and cosine telemetry at 115200 baud for Serial Plotter and waveform debugging. Matches the PlotterSine starter template in SerialFlow IDE.',
    category: 'communication',
    difficulty: 'beginner',
    boardFilter: 'arduino-uno',
    boardType: 'arduino-uno',
    tags: ['serialflow', 'plotter', 'waveform', 'telemetry', 'uart'],
    code: `// Arduino Uno — Dual-Channel Sine & Cosine Waveform Stream (115200 baud)
// Format: "sin:<value>,cos:<value>" — compatible with Arduino & SerialFlow Plotter.
#include <math.h>

float phase = 0.0f;
const float STEP = 0.15f;

void setup() {
  Serial.begin(115200);
  Serial.println(F("sin,cos"));
}

void loop() {
  float s = sinf(phase) * 50.0f + 50.0f;
  float c = cosf(phase) * 50.0f + 50.0f;

  Serial.print(F("sin:"));
  Serial.print(s, 2);
  Serial.print(F(",cos:"));
  Serial.println(c, 2);

  phase += STEP;
  if (phase >= 6.283185f) {
    phase -= 6.283185f;
  }
  delay(80);
}`,
    components: [],
    wires: [],
  },
  {
    id: 'uno-serial-cli',
    title: 'Arduino Uno: Non-Blocking Serial Command Parser (CLI)',
    description:
      'Production-style non-blocking UART line parser supporting ON, OFF, BLINK, STATUS, and HELP commands without stalling loop(). Ideal for testing interactive commands before flashing to hardware.',
    category: 'communication',
    difficulty: 'intermediate',
    boardFilter: 'arduino-uno',
    boardType: 'arduino-uno',
    tags: ['serialflow', 'cli', 'parser', 'uart', 'non-blocking', 'millis'],
    code: `// Arduino Uno — Non-Blocking Serial Command Parser (9600 baud)
// Type ON, OFF, BLINK, STATUS, or HELP in the Serial Monitor.
const byte LED_PIN = 13;
const byte BUF_LEN = 32;

char cmdBuf[BUF_LEN];
byte cmdPos = 0;
bool blinkMode = false;
bool ledState = false;
unsigned long lastToggleMs = 0;

void printHelp() {
  Serial.println(F("Commands: ON | OFF | BLINK | STATUS | HELP"));
}

void handleCommand(char *line) {
  for (byte i = 0; line[i]; i++) {
    if (line[i] >= 'a' && line[i] <= 'z') line[i] -= 32;
  }
  if (strcmp(line, "ON") == 0) {
    blinkMode = false;
    ledState = true;
    digitalWrite(LED_PIN, HIGH);
    Serial.println(F("OK: LED ON"));
  } else if (strcmp(line, "OFF") == 0) {
    blinkMode = false;
    ledState = false;
    digitalWrite(LED_PIN, LOW);
    Serial.println(F("OK: LED OFF"));
  } else if (strcmp(line, "BLINK") == 0) {
    blinkMode = true;
    lastToggleMs = millis();
    Serial.println(F("OK: BLINKING (500ms)"));
  } else if (strcmp(line, "STATUS") == 0) {
    Serial.print(F("STATE="));
    Serial.print(ledState ? F("HIGH") : F("LOW"));
    Serial.print(F(" BLINK="));
    Serial.print(blinkMode ? F("ON") : F("OFF"));
    Serial.print(F(" UPTIME_MS="));
    Serial.println(millis());
  } else if (strcmp(line, "HELP") == 0) {
    printHelp();
  } else if (line[0] != '\\0') {
    Serial.print(F("ERR: Unknown command: "));
    Serial.println(line);
    printHelp();
  }
}

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println(F("SerialFlow CLI ready."));
  printHelp();
}

void loop() {
  while (Serial.available() > 0) {
    char ch = (char)Serial.read();
    if (ch == '\\n' || ch == '\\r') {
      if (cmdPos > 0) {
        cmdBuf[cmdPos] = '\\0';
        handleCommand(cmdBuf);
        cmdPos = 0;
      }
    } else if (cmdPos < BUF_LEN - 1) {
      cmdBuf[cmdPos++] = ch;
    }
  }

  if (blinkMode && (millis() - lastToggleMs >= 500)) {
    lastToggleMs = millis();
    ledState = !ledState;
    digitalWrite(LED_PIN, ledState ? HIGH : LOW);
  }
}`,
    components: [
      {
        type: 'wokwi-led',
        id: 'cli-led',
        x: 420,
        y: 120,
        properties: { color: 'green' },
      },
      {
        type: 'wokwi-resistor',
        id: 'cli-r1',
        x: 340,
        y: 190,
        properties: { value: '220' },
      },
    ],
    wires: [
      {
        id: 'cli-d13',
        start: { componentId: 'arduino-uno', pinName: '13' },
        end: { componentId: 'cli-r1', pinName: '1' },
        color: '#22aaff',
      },
      {
        id: 'cli-ra',
        start: { componentId: 'cli-r1', pinName: '2' },
        end: { componentId: 'cli-led', pinName: 'A' },
        color: '#22aaff',
      },
      {
        id: 'cli-gnd',
        start: { componentId: 'cli-led', pinName: 'C' },
        end: { componentId: 'arduino-uno', pinName: 'GND.1' },
        color: '#111218',
      },
    ],
  },
  {
    id: 'uno-oled-dht22-monitor',
    title: 'Arduino Uno: DHT22 + SSD1306 OLED Live Telemetry Monitor',
    description:
      'Reads temperature and humidity from a DHT22 sensor (pin 7), renders live readouts on a 4-pin I2C SSD1306 128x64 OLED (A4/A5), and prints CSV telemetry at 9600 baud using flash-safe F() strings.',
    libraries: ['DHT sensor library', 'Adafruit SSD1306', 'Adafruit GFX Library'],
    category: 'sensors',
    difficulty: 'intermediate',
    boardFilter: 'arduino-uno',
    boards: [
      {
        boardKind: 'arduino-uno',
        x: 60,
        y: 60,
        code: `// Arduino Uno — DHT22 + SSD1306 OLED (0x3C) + Serial CSV Telemetry
// Wiring:
//   OLED: VCC -> 5V, GND -> GND, SDA -> A4, SCL -> A5
//   DHT22: VCC -> 5V, GND -> GND, DATA -> D7
// Uses F() macros to preserve ATmega328P SRAM alongside the 1 KB OLED framebuffer.
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>

#define DHT_PIN 7
#define DHT_TYPE DHT22

Adafruit_SSD1306 display(128, 64, &Wire, -1);
DHT dht(DHT_PIN, DHT_TYPE);

void setup() {
  Serial.begin(9600);
  dht.begin();
  Wire.begin();

  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println(F("ERR: SSD1306 init failed (check 0x3C / 0x3D)"));
    while (true) delay(100);
  }
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println(F("SerialFlow Monitor"));
  display.println(F("Reading DHT22..."));
  display.display();
  Serial.println(F("temp_c,humidity_pct"));
}

void loop() {
  float h = dht.readHumidity();
  float t = dht.readTemperature();

  if (isnan(h) || isnan(t)) {
    Serial.println(F("ERR: DHT22 read failed"));
    delay(2000);
    return;
  }

  Serial.print(F("temp_c:"));
  Serial.print(t, 1);
  Serial.print(F(",humidity_pct:"));
  Serial.println(h, 1);

  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println(F("UNO ENV TELEMETRY"));
  display.drawFastHLine(0, 12, 128, SSD1306_WHITE);

  display.setTextSize(2);
  display.setCursor(0, 20);
  display.print(t, 1);
  display.println(F(" C"));

  display.setCursor(0, 44);
  display.print(h, 1);
  display.println(F(" %RH"));
  display.display();

  delay(2000);
}`,
      },
    ],
    code: '',
    components: [
      {
        type: 'velxio-ssd1306-i2c-4pin',
        id: 'mon-oled',
        x: 470,
        y: 50,
        properties: {},
      },
      {
        type: 'wokwi-dht22',
        id: 'mon-dht',
        x: 470,
        y: 230,
        properties: { temperature: '24.5', humidity: '52' },
      },
    ],
    wires: [
      {
        id: 'mon-oled-vcc',
        start: { componentId: 'arduino-uno', pinName: '5V' },
        end: { componentId: 'mon-oled', pinName: 'VCC' },
        color: '#ff4444',
      },
      {
        id: 'mon-oled-gnd',
        start: { componentId: 'arduino-uno', pinName: 'GND.2' },
        end: { componentId: 'mon-oled', pinName: 'GND' },
        color: '#111218',
      },
      {
        id: 'mon-oled-sda',
        start: { componentId: 'arduino-uno', pinName: 'A4' },
        end: { componentId: 'mon-oled', pinName: 'SDA' },
        color: '#22aaff',
      },
      {
        id: 'mon-oled-scl',
        start: { componentId: 'arduino-uno', pinName: 'A5' },
        end: { componentId: 'mon-oled', pinName: 'SCL' },
        color: '#ff8800',
      },
      {
        id: 'mon-dht-vcc',
        start: { componentId: 'arduino-uno', pinName: '5V' },
        end: { componentId: 'mon-dht', pinName: 'VCC' },
        color: '#ff4444',
      },
      {
        id: 'mon-dht-gnd',
        start: { componentId: 'arduino-uno', pinName: 'GND.3' },
        end: { componentId: 'mon-dht', pinName: 'GND' },
        color: '#111218',
      },
      {
        id: 'mon-dht-data',
        start: { componentId: 'arduino-uno', pinName: '7' },
        end: { componentId: 'mon-dht', pinName: 'SDA' },
        color: '#22c55e',
      },
    ],
  },
];
