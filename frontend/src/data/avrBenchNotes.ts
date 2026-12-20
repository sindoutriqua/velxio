/**
 * SerialFlow Hardware-to-Sim Bench Notes & Troubleshooting FAQs.
 *
 * Rendered into both client views and SSR-prerendered static HTML on
 * /examples/:exampleId (with FAQPage JSON-LD) so every AVR example page on
 * sim.serialflow.io carries unique, bench-verified hardware engineering context
 * beyond browser simulation.
 */

export interface BenchFaqItem {
  q: string;
  a: string;
}

export interface BenchResourceLink {
  label: string;
  href: string;
}

export interface ExampleBenchGuide {
  /** Short hardware takeaway shown at the top of the bench card. */
  summary: string;
  /** Concrete differences between avr8js browser emulation and a physical board. */
  hardwareDiffs: string[];
  /** Board / OTG flashing specifics (e.g., bootloader, power budget, pins). */
  flashNotes: string[];
  /** Real developer troubleshooting Q&A (also emitted as FAQPage JSON-LD). */
  faqs: BenchFaqItem[];
  /** Relevant links into serialflow.io tutorials, HIL report, or forum. */
  links: BenchResourceLink[];
}

const HIL_REPORT_LINK: BenchResourceLink = {
  label: '2026-12-13 15-Board HIL Verification Report',
  href: 'https://serialflow.io/en/ide/hardware-tests/2026-12-13/?utm_source=simulator&utm_medium=bench_notes',
};

const UNO_OTG_GUIDE_LINK: BenchResourceLink = {
  label: 'Arduino Uno & CH340 Android USB OTG Setup Guide',
  href: 'https://serialflow.io/en/guides/arduino-uno-ch340-otg/?utm_source=simulator&utm_medium=bench_notes',
};

const SERIAL_FILTER_GUIDE_LINK: BenchResourceLink = {
  label: 'Serial Monitor Filter & Debugging Tips',
  href: 'https://serialflow.io/en/guides/serial-monitor-filter-tips/?utm_source=simulator&utm_medium=bench_notes',
};

const FORUM_IDE_LINK: BenchResourceLink = {
  label: 'Ask in SerialFlow Community Forum',
  href: 'https://forum.serialflow.io/t/ide',
};

const EXAMPLE_BENCH_GUIDES: Record<string, ExampleBenchGuide> = {
  'uno-blink-serial': {
    summary:
      'Matches SerialFlow IDE\'s built-in UnoBlinkSerial starter verbatim. Bench-verified on both an official Arduino Uno R3 (ATmega16U2) and a CH340 Uno Mini clone over Android USB OTG.',
    hardwareDiffs: [
      'In the browser, Serial Monitor connects without resetting the MCU. On physical Uno hardware, opening the USB serial port pulses DTR/RTS and reboots the ATmega328P, restarting Tick #0 from setup().',
      'Cheap USB charging cords omit the D+ and D- data lines: the Uno power LED lights up, yet Android or a PC enumerates no USB serial device.',
      'ColorOS, OxygenOS (OPPO, OnePlus, realme) and FuntouchOS (vivo) automatically turn USB OTG back off after 10 minutes idle—re-enable OTG right before plugging in the Uno.',
    ],
    flashNotes: [
      '2026-12-13 HIL benchmark: 6.0s local offline build on Android with SerialFlow IDE, STK500v1 upload at 115200 bps, and 100% flash readback verification.',
      'No CH340 driver installation is required on Android: SerialFlow IDE uses the Android USB Host API directly for both ATmega16U2 and CH340 bridges.',
    ],
    faqs: [
      {
        q: 'Why does the Uno power LED turn on over USB OTG, but no serial port appears?',
        a: 'Most often the cable is charge-only (missing D+/D- data wires) or USB OTG is toggled off in Android Settings (especially on OPPO, OnePlus, realme, and vivo phones where OTG auto-disables after 10 minutes).',
      },
      {
        q: 'Why does my CH340 Arduino Uno clone fail sync on upload?',
        a: 'Many CH340 clones wire auto-reset to RTS instead of DTR, or ship with an older 57600-baud bootloader. SerialFlow IDE pulses both DTR and RTS and automatically falls back from 115200 to 57600 baud.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK, HIL_REPORT_LINK, FORUM_IDE_LINK],
  },

  'blink-led': {
    summary:
      'The fastest sanity test for both the ATmega328P execution loop and a real USB-to-serial upload chain.',
    hardwareDiffs: [
      'Arduino Uno R3 drives the onboard L LED on D13 through an op-amp buffer (LM358), so you can blink LED_BUILTIN without wiring an external resistor. Always add a 220 Ω–330 Ω series resistor when attaching an external LED.',
      'On physical boards, D13 also acts as the hardware SPI SCK clock line—keep that in mind if you later add an SD card or SPI display.',
    ],
    flashNotes: [
      'Verified on physical Arduino Uno R3 (ATmega16U2) and CH340 Uno Mini: 115200 bps STK500v1 upload with 100% readback check in SerialFlow IDE.',
      'If you want simultaneous serial verification on real hardware, try the Uno Blink + Serial Heartbeat Counter starter next.',
    ],
    faqs: [
      {
        q: 'Can I connect an LED directly to Arduino Uno pin 13 without a resistor?',
        a: 'Do not wire an external LED directly between pin 13 and GND on physical hardware. Always add a 220 Ω to 330 Ω resistor to limit pin current below the ATmega328P 20 mA recommended continuous rating.',
      },
      {
        q: 'How do I flash Blink to an Arduino Uno from an Android phone without a PC?',
        a: 'Connect the Uno with a data-capable USB-C OTG adapter, install SerialFlow IDE, download the Arduino AVR platform once (~100 MB), and tap Upload—compilation and STK500v1 flashing run 100% offline.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK, HIL_REPORT_LINK],
  },

  'uno-oled-4pin-i2c': {
    summary:
      'SSD1306 128x64 I2C OLEDs look identical in photos, but SRAM budget and I2C address jumpers are the two biggest real-hardware failure modes on Arduino Uno.',
    hardwareDiffs: [
      'The Adafruit_SSD1306 128x64 framebuffer allocates 1,024 bytes of SRAM at runtime—exactly half of the ATmega328P\'s 2,048 bytes. Always wrap static strings in F("...") or your real Uno will silently reboot or show a blank screen.',
      'Browser emulation responds at 0x3C by default, while many 0.96-inch modules ship with the back-side resistor soldered to 0x3D (often silkscreened as 0x78 / 0x7A in 8-bit notation).',
      'Some inexpensive 4-pin OLED boards swap VCC and GND (VCC-GND-SCL-SDA vs GND-VCC-SCL-SDA). Verify the silkscreen before powering on.',
    ],
    flashNotes: [
      'Run the I2C Scanner example first on physical hardware if display.begin() returns false.',
      'Need custom bitmap icons for this 128x64 panel? Use our built-in OLED Image to C Array Converter at /tools/image-to-code/.',
    ],
    faqs: [
      {
        q: 'Why does SSD1306 work in the simulator but stay blank on a real Arduino Uno?',
        a: 'Check three things in order: (1) I2C address 0x3C vs 0x3D (0x78/0x7A on the PCB silkscreen means 7-bit 0x3C/0x3D), (2) SDA=A4 and SCL=A5 wiring, and (3) free SRAM—keep string literals inside F("...") so the 1 KB framebuffer allocation succeeds.',
      },
      {
        q: 'What does 0x78 / 0x7A printed on the back of an SSD1306 OLED mean?',
        a: 'Those are 8-bit shifted write addresses. Arduino Wire.h expects 7-bit addresses, so divide by two: 0x78 maps to 0x3C and 0x7A maps to 0x3D.',
      },
    ],
    links: [
      { label: 'OLED Image to C Array Converter (/tools/image-to-code/)', href: 'https://sim.serialflow.io/tools/image-to-code/' },
      UNO_OTG_GUIDE_LINK,
    ],
  },

  'uno-oled-dht22-monitor': {
    summary:
      'Combines DHT22 single-wire timing, I2C SSD1306 graphics, and 9600-baud CSV serial output within ATmega328P\'s tight 2 KB SRAM budget.',
    hardwareDiffs: [
      'A bare 4-pin DHT22 sensor requires a 4.7 kΩ–10 kΩ pull-up resistor between DATA and VCC (3-pin breakout modules already include one on the PCB).',
      'DHT22 needs at least 2 seconds between reads on physical silicon; polling faster returns NaN or stale cached samples.',
      'All display labels and serial headers in this sketch use F() flash macros so the 1,024-byte OLED framebuffer never collides with the AVR stack.',
    ],
    flashNotes: [
      'All three required libraries (DHT sensor library, Adafruit SSD1306, Adafruit GFX Library) are preinstalled in this simulator and installable offline-capable via SerialFlow IDE Library Manager.',
      'Serial output uses key:value pairs (temp_c:24.5,humidity_pct:52.0) that plot directly in SerialFlow IDE\'s live Waveform Plotter.',
    ],
    faqs: [
      {
        q: 'Why does DHT22 return NaN on real hardware when combined with an OLED display?',
        a: 'First confirm a 4.7 kΩ–10 kΩ pull-up resistor is present on the DATA pin and delay at least 2000 ms between reads. If it still fails only when the OLED is enabled, check SRAM usage—keep all constant strings in F() macros.',
      },
      {
        q: 'Can I plot the DHT22 temperature and humidity live on Android?',
        a: 'Yes. Flash the sketch with SerialFlow IDE over USB OTG, open Serial Plotter at 9600 baud, and the temp_c and humidity_pct channels render as live dual-trace curves.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK, SERIAL_FILTER_GUIDE_LINK, HIL_REPORT_LINK],
  },

  'uno-plotter-sine': {
    summary:
      'Matches the PlotterSine starter template in SerialFlow IDE to verify high-rate numeric telemetry plotting at 115200 baud.',
    hardwareDiffs: [
      'At 115200 baud on a 16 MHz ATmega328P, hardware UART has a ~2.1% clock error, which is well within tolerance for Uno R3 (ATmega16U2) and CH340 USB bridges.',
      'Avoid printing long prose alongside numeric streams when using Serial Plotter; stick to clean label:value CSV lines.',
    ],
    flashNotes: [
      'Tap Flash on Android to open the matching PlotterSine template in SerialFlow IDE, upload over USB OTG, and switch to the Waveform Plotter tab.',
    ],
    faqs: [
      {
        q: 'What serial format works with both Arduino Serial Plotter and SerialFlow IDE Plotter?',
        a: 'Comma-separated label:value pairs terminated with a newline—such as sin:50.00,cos:100.00—are parsed cleanly into named multi-channel traces.',
      },
    ],
    links: [SERIAL_FILTER_GUIDE_LINK, UNO_OTG_GUIDE_LINK],
  },

  'uno-serial-cli': {
    summary:
      'Uses a fixed 32-byte char buffer and millis() instead of String or delay(), eliminating heap fragmentation on long-running AVR firmware.',
    hardwareDiffs: [
      'Arduino\'s String class fragments ATmega328P\'s 2 KB SRAM after hours of serial parsing; fixed char arrays keep memory usage 100% deterministic on real hardware.',
      'Make sure your Serial Monitor line ending is set to Newline (LF) or Both NL & CR so commands execute immediately on Enter.',
    ],
    flashNotes: [
      'Pairs naturally with SerialFlow Terminal\'s Quick Command buttons on Android so you can tap ON / OFF / BLINK / STATUS without retyping.',
    ],
    faqs: [
      {
        q: 'Why does Arduino ignore my Serial Monitor commands until I change line ending?',
        a: 'Line-buffered parsers wait for \\n or \\r to terminate a command. Set the Serial Monitor line ending dropdown to LF (\\n) or CRLF (\\r\\n) instead of None.',
      },
      {
        q: 'Why avoid String and delay() in an Arduino serial command parser?',
        a: 'delay() blocks Serial.read() and can overflow the 64-byte hardware RX buffer, while repeated String concatenation fragments AVR\'s 2 KB RAM and causes random lockups.',
      },
    ],
    links: [SERIAL_FILTER_GUIDE_LINK, UNO_OTG_GUIDE_LINK],
  },

  'uno-servo': {
    summary:
      'Browser emulation never browns out, but a real SG90 or MG996R servo stall spike is the #1 cause of Arduino resets and Android OTG disconnects.',
    hardwareDiffs: [
      'A single SG90 micro servo can spike 500–700 mA at startup or stall, and an MG996R can draw over 1.5 A. Powering servos directly from the Uno 5V pin while tethered to a phone\'s USB OTG port frequently trips overcurrent protection.',
      'On physical hardware, power the servo from an external 5V–6V supply and tie the external supply\'s GND to Arduino GND (common ground).',
      'Servo.h uses ATmega328P Timer1, which disables hardware PWM (analogWrite) on pins 9 and 10 on Arduino Uno.',
    ],
    flashNotes: [
      'Always unplug high-current servo power from the Uno 5V rail before flashing over USB OTG.',
    ],
    faqs: [
      {
        q: 'Why does my Arduino Uno keep rebooting when the servo starts moving?',
        a: 'The servo\'s inrush current pulls the 5V rail down below the ATmega328P brown-out threshold (or trips USB OTG current limiting). Supply the servo from a separate 5V power source and connect both grounds together.',
      },
      {
        q: 'Why did analogWrite() stop working on pins 9 and 10 after adding Servo.h?',
        a: 'On ATmega328P (Uno/Nano), the Servo library claims Timer1, which normally drives PWM on pins 9 and 10. Move LED/motor PWM outputs to pins 3, 5, 6, or 11.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK, FORUM_IDE_LINK],
  },

  'uno-hcsr04': {
    summary:
      'HC-SR04 ultrasonic sensors depend on clean 5V power, acoustic surface angle, and non-blocking timeouts to avoid 1-second stalls.',
    hardwareDiffs: [
      'In simulation, distance changes instantaneously and cleanly. On real hardware, soft fabrics or angled walls absorb or deflect 40 kHz sonar pulses, causing pulseIn() to wait for its full timeout.',
      'Always pass an explicit timeout to pulseIn(ECHO_PIN, HIGH, 30000) (~5 m max range) instead of the default 1,000,000 µs (1 second) blocking wait.',
      'Standard HC-SR04 modules require 5V (ideal for Uno/Nano/Mega); 3.3V-only modules are marked HC-SR04P.',
    ],
    flashNotes: [
      'Wait at least 60 ms between measurements so lingering room echoes decay before the next trigger pulse.',
    ],
    faqs: [
      {
        q: 'Why does HC-SR04 randomly return 0 cm on a real Arduino?',
        a: 'A return value of 0 means pulseIn() timed out waiting for the echo—caused by a loose ECHO wire, a target beyond ~4 m, an angled/soft surface, or triggering faster than every 60 ms.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK, SERIAL_FILTER_GUIDE_LINK],
  },

  'uno-dht22': {
    summary:
      'DHT22 uses microsecond-sensitive single-wire bit-banging and strict 2-second sampling intervals on physical hardware.',
    hardwareDiffs: [
      'Bare 4-pin DHT22 sensors require a 4.7 kΩ–10 kΩ pull-up resistor between VCC and DATA; 3-pin PCB breakouts usually include one.',
      'DHT22 cannot be sampled faster than 0.5 Hz (once every 2 seconds). Shorter delays cause checksum failures and NaN readings.',
      'Long sensor leads (>1 m) pick up noise—keep wires short or use a 4.7 kΩ pull-up and a 100 nF decoupling capacitor across VCC/GND.',
    ],
    flashNotes: [
      'The Adafruit DHT sensor library and Adafruit Unified Sensor dependency are both preinstalled in this simulator.',
    ],
    faqs: [
      {
        q: 'Why does DHT22 print "Failed to read from DHT22" or NaN on physical hardware?',
        a: 'Verify the pin number matches your DATA wire, ensure a 4.7 kΩ–10 kΩ pull-up resistor is present on bare 4-pin sensors, confirm DHT22 vs DHT11 in #define DHT_TYPE, and keep at least 2000 ms between reads.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK, FORUM_IDE_LINK],
  },

  'uno-stepper-a4988': {
    summary:
      'Stepper drivers require external motor power (8V–35V) and current-limit Vref calibration—never disconnect a motor while VMOT is energized.',
    hardwareDiffs: [
      'The simulator hides electrical faults, but on real hardware A4988 requires a 100 µF electrolytic decoupling capacitor across VMOT and GND to prevent voltage spikes from destroying the driver.',
      'Never unplug or hot-swap stepper motor coils while motor power is on—inductive kickback can instantly burn out the A4988 H-bridges.',
      'Tie RESET and SLEEP together on real A4988 boards (or drive SLEEP HIGH) or the motor will never energize.',
    ],
    flashNotes: [
      'Adjust the A4988 potentiometer (Vref = I_max × 8 × R_sense) before connecting your NEMA 17 motor to avoid overheating.',
    ],
    faqs: [
      {
        q: 'Why does my NEMA 17 stepper vibrate without rotating on a real A4988 driver?',
        a: 'Either the step pulse interval is too fast for the motor\'s startup torque (add acceleration ramping or slow down delayMicroseconds), one coil pair is wired wrong, or the A4988 Vref current limit is set too low.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK, FORUM_IDE_LINK],
  },

  'uno-neopixel-colours': {
    summary:
      'WS2812B / NeoPixel strips have strict 800 kHz timing and high current draw (~60 mA per LED at full white).',
    hardwareDiffs: [
      'Never power more than ~8 NeoPixels at full brightness from the Arduino Uno 5V pin or a phone USB OTG port. Use an external 5V supply with a 1000 µF capacitor across +5V/GND and a common ground with the Uno.',
      'Place a 330 Ω–470 Ω resistor in series with the DIN data line close to the first LED to damp ringing and protect the first pixel.',
      'NeoPixel.show() disables AVR interrupts during transmission, which can drop incoming UART bytes if you stream high-speed serial data at the same time.',
    ],
    flashNotes: [
      'Set strip.setBrightness(40) during bench testing over USB OTG to keep peak current safely under 150 mA.',
    ],
    faqs: [
      {
        q: 'Why do NeoPixel colors look wrong (red and green swapped) on a real strip?',
        a: 'Different WS2812B batches use GRB vs RGB byte order. Change NEO_GRB to NEO_RGB (or NEO_GRBW for RGBW strips) in the Adafruit_NeoPixel constructor.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK, FORUM_IDE_LINK],
  },

  'lcd-hello': {
    summary:
      'HD44780 16x2 and 20x4 character LCDs require a contrast voltage on VO (pin 3) and a backlight current-limiting resistor on real hardware.',
    hardwareDiffs: [
      'In the simulator, text appears immediately with default contrast. On a real LCD, leaving VO (pin 3) floating leaves the screen completely blank—wire a 10 kΩ potentiometer wiper to VO and turn it until solid blocks appear.',
      'If you only see one row of solid white/black rectangles on a 16x2 LCD, contrast is fine but the 4-bit initialization sequence failed (usually a swapped RS, E, or D4–D7 wire).',
    ],
    flashNotes: [
      'For fewer wires on real breadboards, consider a PCF8574 I2C backpack (address 0x27 or 0x3F) with the LiquidCrystal I2C library.',
    ],
    faqs: [
      {
        q: 'Why does my real 16x2 LCD show a row of solid boxes instead of text?',
        a: 'Solid boxes on line 1 mean power and contrast work, but the LCD never completed initialization. Double-check that RW is tied to GND and that RS, E, D4, D5, D6, D7 match the pins passed to LiquidCrystal().',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK],
  },

  'ir-remote-uno': {
    summary:
      '38 kHz IR receivers (VS1838B / TSOP4838) output active-low demodulated pulses and vary in pinout across packages.',
    hardwareDiffs: [
      'Check your receiver\'s datasheet before wiring: VS1838B is OUT-GND-VCC from left to right facing the dome, whereas some TSOP models swap GND and VCC and overheat if reversed.',
      'IRremote v4.x uses IrReceiver.begin() and IrReceiver.decodedIRData.command—older v2.x tutorials using decode(&results) will not compile cleanly without updates.',
    ],
    flashNotes: [
      'IRremote is preinstalled in this simulator and compatible with Arduino Uno, Nano, and Mega 2560.',
    ],
    faqs: [
      {
        q: 'Why does my real IR remote print 0x0 or repeat codes when holding a button?',
        a: 'NEC protocol sends a special repeat frame while a key is held down. Check (IrReceiver.decodedIRData.flags & IRDATA_FLAGS_IS_REPEAT) to ignore or handle repeats cleanly.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK, SERIAL_FILTER_GUIDE_LINK],
  },

  'ky-040-rotary-encoder': {
    summary:
      'Mechanical rotary encoders like the KY-040 exhibit contact bounce on real hardware that ideal browser switches do not produce.',
    hardwareDiffs: [
      'Cheap KY-040 modules have mechanical chatter on CLK, DT, and SW. Adding 100 nF capacitors from CLK/DT to GND or using a state-table / interrupt decoder prevents skipped or double-counted detents.',
      'The push switch (SW) on many KY-040 boards has no populated pull-up resistor—always initialize it with pinMode(SW_PIN, INPUT_PULLUP).',
    ],
    flashNotes: [
      'On Arduino Uno/Nano, hardware external interrupts live only on digital pins D2 (INT0) and D3 (INT1).',
    ],
    faqs: [
      {
        q: 'Why does turning the KY-040 encoder one click jump by 2 or bounce backwards?',
        a: 'Mechanical contact bounce triggers multiple edges per detent, and some encoders emit 2 or 4 quadrature transitions per click. Debounce the inputs or divide the state-machine count by 2/4.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK],
  },

  'uno-7segment': {
    summary:
      'Every physical 7-segment LED digit comes in either Common Cathode or Common Anode polarity—reversing it inverts every segment.',
    hardwareDiffs: [
      'Always wire individual current-limiting resistors (220 Ω–330 Ω) on each segment pin (a–g, dp) rather than a single shared resistor on the common pin, or digit brightness will dim whenever more segments light up (e.g., "8" vs "1").',
      'Check whether your physical part is Common Cathode (COM → GND, HIGH lights segment) or Common Anode (COM → 5V, LOW lights segment).',
    ],
    flashNotes: [
      'Total current across all ATmega328P VCC/GND pins must stay below 200 mA; use 330 Ω resistors when driving multi-digit displays directly.',
    ],
    faqs: [
      {
        q: 'Why are the segments inverted (all lit except the number) on my real 7-segment display?',
        a: 'Your physical display has the opposite common polarity (Common Anode vs Common Cathode). Swap COM between 5V and GND and invert HIGH/LOW in your segment lookup table.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK],
  },

  'uno-potentiometer': {
    summary:
      'ATmega328P\'s 10-bit ADC (0–1023) reads ratiometric voltage relative to AVCC (~5V), making potentiometers ideal for quick analog input tests.',
    hardwareDiffs: [
      'Real 5V USB rails vary between 4.6V and 5.1V (especially over long OTG cables). Because a potentiometer is ratiometric to VCC, raw 0–1023 readings stay stable, but absolute voltage math assuming 5.00V will drift slightly.',
      'Use a 10 kΩ linear potentiometer (B10K) to match ATmega328P\'s recommended <=10 kΩ ADC source impedance; higher values (100 kΩ+) add jitter unless you add a 100 nF cap on the analog pin.',
    ],
    flashNotes: [
      'Pair analogRead(A0) with Serial.println() and open SerialFlow IDE\'s Waveform Plotter to inspect real-time ADC noise and smoothing filters.',
    ],
    faqs: [
      {
        q: 'Why does analogRead(A0) fluctuate randomly when nothing is wired to A0?',
        a: 'An unconnected AVR analog pin is high-impedance and floats like an antenna. Connect a potentiometer, voltage divider, or pull-down resistor before reading.',
      },
    ],
    links: [SERIAL_FILTER_GUIDE_LINK, UNO_OTG_GUIDE_LINK],
  },

  'i2c-scanner': {
    summary:
      'The single most useful diagnostic sketch before debugging any I2C OLED, RTC, EEPROM, or sensor on physical Arduino hardware.',
    hardwareDiffs: [
      'Uno and Nano expose hardware I2C on A4 (SDA) and A5 (SCL); Arduino Mega 2560 uses D20 (SDA) and D21 (SCL)—not A4/A5.',
      'Internal AVR pull-ups (~30–50 kΩ) are often too weak for real breadboard capacitance or multi-device buses; add external 4.7 kΩ pull-up resistors to VCC if Wire.endTransmission() hangs or misses devices.',
      'Keep 3.3V-only I2C sensors (like bare BMP280/MPU6050 chips without level shifters) behind a bidirectional I2C logic level shifter when connecting to a 5V AVR board.',
    ],
    flashNotes: [
      'Keep I2C Scanner saved in SerialFlow IDE on your phone so you can probe unknown sensor modules on any workbench in seconds.',
    ],
    faqs: [
      {
        q: 'Why does I2C Scanner hang on "Scanning..." on a physical Arduino Uno?',
        a: 'A stuck SDA or SCL line held LOW (shorted to GND, missing pull-ups, or an unpowered sensor clamping the bus) blocks AVR\'s TWI hardware state machine. Disconnect modules one by one to isolate the fault.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK, SERIAL_FILTER_GUIDE_LINK],
  },

  'button-led': {
    summary:
      'Matches the ButtonInput workflow in SerialFlow IDE: use internal pull-ups and debouncing so real tactile switches do not misfire.',
    hardwareDiffs: [
      'Real 4-pin tactile pushbuttons have two pairs of permanently connected legs; wiring across the wrong pair makes the button appear permanently pressed. Wiring diagonally opposite corners always crosses the switch contact.',
      'Use pinMode(BTN_PIN, INPUT_PULLUP) and wire the button to GND (pressed = LOW) to avoid needing an external pull-down resistor and prevent floating-pin noise.',
    ],
    flashNotes: [
      'Add a 20–50 ms debounce window if you count button presses on physical hardware.',
    ],
    faqs: [
      {
        q: 'Why does my LED flicker randomly even when I am not pressing the button?',
        a: 'The input pin is floating without a pull-up or pull-down resistor. Switch to pinMode(pin, INPUT_PULLUP) and wire the switch between the pin and GND, checking for LOW when pressed.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK],
  },

  'serial-hello': {
    summary:
      'Matches SerialFlow IDE\'s SerialHello starter for verifying USB-to-UART drivers, baud rate matching, and DTR/RTS auto-reset.',
    hardwareDiffs: [
      'Mismatched baud rates between Serial.begin(9600) and the Serial Monitor produce garbled characters—always match both sides.',
      'On physical AVR boards, opening a serial connection asserts DTR and resets the chip automatically so you see the startup banner from setup().',
    ],
    flashNotes: [
      'Verified across ATmega16U2 and CH340 USB bridges on Android 10–15 via USB OTG without external drivers.',
    ],
    faqs: [
      {
        q: 'Why does Serial Monitor show gibberish symbols instead of readable text?',
        a: 'The Serial Monitor baud rate does not match the value passed to Serial.begin() in your sketch (for example, 115200 selected when the sketch runs at 9600).',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK, SERIAL_FILTER_GUIDE_LINK],
  },

  'nano-blink': {
    summary:
      'Arduino Nano shares the ATmega328P MCU with Uno, but physical CH340 Nano clones have the infamous Old vs New Bootloader baud split.',
    hardwareDiffs: [
      'Official post-2018 Arduino Nano boards flash at 115200 baud (Optiboot), while most CH340 Nano clones still ship with the legacy ATmega328P Old Bootloader at 57600 baud.',
      'Arduino Nano exposes two extra analog-only pins (A6 and A7) that cannot be used as digital I/O with digitalWrite() or digitalRead().',
    ],
    flashNotes: [
      'SerialFlow IDE automatically retries 57600 baud if a 115200-baud STK500v1 sync receives no response, saving you from manual bootloader guesswork on CH340 clones.',
    ],
    faqs: [
      {
        q: 'Why does Arduino Nano upload fail with avrdude: stk500_recv(): programmer is not responding?',
        a: 'Most CH340 Nano clones use the Old Bootloader (57600 baud) instead of the newer 115200 baud Optiboot. Switch the processor option to ATmega328P (Old Bootloader), or flash with SerialFlow IDE which auto-falls back to 57600 baud.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK, HIL_REPORT_LINK],
  },

  'mega-blink': {
    summary:
      'Arduino Mega 2560 upgrades from ATmega328P to ATmega2560 (256 KB flash, 8 KB SRAM, 4 hardware UARTs) and uses the STK500v2 upload protocol.',
    hardwareDiffs: [
      'Unlike Uno/Nano (STK500v1), physical Mega 2560 boards flash using the STK500v2 (wiring) protocol at 115200 baud.',
      'Hardware bus pins move on Mega 2560: I2C is on D20 (SDA) / D21 (SCL) instead of A4/A5, and SPI is on D50–D53 instead of D10–D13.',
    ],
    flashNotes: [
      'With 4 hardware serial ports (Serial, Serial1, Serial2, Serial3), avoid SoftwareSerial on Mega 2560 whenever possible.',
    ],
    faqs: [
      {
        q: 'Why did my Uno I2C or SPI shield stop working on Arduino Mega 2560?',
        a: 'Mega 2560 places hardware I2C on pins 20/21 (plus the dedicated SDA/SCL pins near AREF) and SPI on pins 50–53 (plus the 6-pin ICSP header) instead of Uno\'s A4/A5 and 10–13.',
      },
    ],
    links: [HIL_REPORT_LINK, FORUM_IDE_LINK],
  },
};

function boardFallbackGuide(boardKind: string): ExampleBenchGuide {
  if (boardKind === 'arduino-nano') {
    return {
      summary:
        'Runs at 16 MHz on an ATmega328P (32 KB flash, 2 KB SRAM) in a breadboard-friendly Nano footprint.',
      hardwareDiffs: [
        'Most CH340 Arduino Nano clones use the Old Bootloader (57600 bps) rather than the newer 115200 bps Optiboot.',
        'Pins A6 and A7 on Arduino Nano are analog-input only and do not support digitalWrite() or digitalRead().',
      ],
      flashNotes: [
        'Connect via a data-capable USB-C OTG adapter to flash offline from Android with SerialFlow IDE (no CH340 driver install needed).',
      ],
      faqs: [
        {
          q: 'How do I flash this Arduino Nano sketch to real hardware without a laptop?',
          a: 'Use SerialFlow IDE on Android with a data-capable USB OTG cable. Select Arduino Nano (arduino:avr:nano), compile 100% offline, and flash directly over USB.',
        },
      ],
      links: [UNO_OTG_GUIDE_LINK, HIL_REPORT_LINK],
    };
  }
  if (boardKind === 'arduino-mega') {
    return {
      summary:
        'Runs on an ATmega2560 (256 KB flash, 8 KB SRAM, 54 digital I/O, 4 hardware UARTs).',
      hardwareDiffs: [
        'Physical Mega 2560 boards place I2C on D20/D21 and SPI on D50–D53 rather than Uno\'s A4/A5 and D10–D13.',
        'Mega 2560 uploads use STK500v2 at 115200 bps instead of Uno\'s STK500v1.',
      ],
      flashNotes: [
        'Verify logic levels and total current budget (<200 mA across MCU VCC/GND) before powering external modules over USB.',
      ],
      faqs: [
        {
          q: 'Where are the I2C and SPI pins on a physical Arduino Mega 2560?',
          a: 'Hardware I2C is on D20 (SDA) and D21 (SCL), and hardware SPI is on D50 (MISO), D51 (MOSI), D52 (SCK), and D53 (SS).',
        },
      ],
      links: [HIL_REPORT_LINK, FORUM_IDE_LINK],
    };
  }
  return {
    summary:
      'Runs on an ATmega328P (16 MHz, 32 KB flash, 2 KB SRAM). Test wiring and logic here first, then flash to physical hardware offline on Android.',
    hardwareDiffs: [
      'Always keep per-pin current under 20 mA (use 220 Ω–330 Ω resistors for LEDs) and power motors, servos, or LED strips from an external 5V supply with a common ground.',
      'Use a data-capable USB cable when flashing real Uno R3 (ATmega16U2) or CH340 boards over Android USB OTG; on OPPO, OnePlus, realme, and vivo phones enable OTG in Settings first.',
    ],
    flashNotes: [
      'Bench-verified on Uno R3 and CH340 Uno Mini in our 2026-12-13 HIL report: 6.0s local offline build, 115200 bps STK500v1 upload, and 100% readback check.',
    ],
    faqs: [
      {
        q: 'Can I compile and flash this Arduino Uno sketch from an Android phone?',
        a: 'Yes. Tap Flash on Android above to open SerialFlow IDE, which compiles AVR sketches 100% offline and flashes official Uno R3 (ATmega16U2) and CH340 clones over USB OTG without drivers.',
      },
    ],
    links: [UNO_OTG_GUIDE_LINK, HIL_REPORT_LINK],
  };
}

export function getBenchGuideForExample(
  exampleId: string,
  primaryBoardKind = 'arduino-uno',
): ExampleBenchGuide {
  return EXAMPLE_BENCH_GUIDES[exampleId] ?? boardFallbackGuide(primaryBoardKind);
}
