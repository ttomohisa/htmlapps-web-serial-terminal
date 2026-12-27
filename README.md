# Web Serial Terminal

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-web-serial-terminal/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-web-serial-terminal/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-16624F)](https://ttomohisa.github.io/htmlapps-web-serial-terminal/)

[日本語版 README](README.ja.md)

**Web Serial Terminal** connects a supported browser to a serial device. Inspect incoming Text or HEX bytes, send commands, track a sensor value, and save or review session logs without uploading them. It is distributed as a single HTML file, with Japanese and English interfaces.

## Live demo

### [Open Web Serial Terminal on GitHub Pages](https://ttomohisa.github.io/htmlapps-web-serial-terminal/)

GitHub Pages delivers the initial HTML. After the page loads, serial communication takes place directly between the browser and the device you authorize. The app does not upload serial payloads to a server.

[![Web Serial Terminal desktop screenshot (English)](assets/screenshot-en.png)](https://ttomohisa.github.io/htmlapps-web-serial-terminal/)

[View the mobile screenshot](assets/screenshot-mobile-en.png)

*The screenshots use sample traffic from a mocked serial device, not a physical hardware test. The MP4 recordings in `assets/` show an older interface.*

## Features

- **Text and HEX serial communication** — Select a permitted device, set baud rate and framing, receive data in Text or HEX, and transmit UTF-8 Text or exact raw bytes.
- **Configurable commands** — Choose None, LF, CR, or CRLF for Text sends; enable local echo or timestamps; use session-only command history.
- **Device controls** — Explicitly set DTR/RTS, send a short BREAK pulse, inspect available input signals, and send ESC, Ctrl+C, Ctrl+D, Ctrl+Z, or Tab.
- **Readable receive logs** — Text display joins read chunks into lines. Pause follow by scrolling, search, filter to matching lines or highlight text, copy, or clear with Undo.
- **Send preview and notes** — Preview the bytes and line ending before sending. Add timestamped markers to the displayed and saved logs without transmitting to the device.
- **Reusable command macros** — Save up to 12 named Text/HEX commands locally, edit their framing, and run them explicitly while connected.
- **Session logs** — Save TXT or JSONL, then reopen an app-exported JSONL file to review RX, TX and markers without a serial connection. The approximate 20 MiB export-log budget stops *recording* when full, not serial communication.
- **Live RX chart** — Follow one named numeric value, such as temperature or light level, next to the terminal without changing what is recorded or sent.
- **Mobile-aware interface** — Larger touch targets, quick access to settings/device controls/macros, and software-keyboard-aware sizing. Actual USB serial availability still depends on the browser and device.

## Quick start

### Use the web app

Open the [GitHub Pages demo](https://ttomohisa.github.io/htmlapps-web-serial-terminal/) in a browser that exposes Web Serial. No account or companion terminal software is required in supported desktop Chrome/Edge browsers. Firefox may require installation of a browser-generated site-permission add-on. Connect the device; the browser asks you to authorize the port.

### Use a standalone HTML file

1. Open the [latest GitHub Release](https://github.com/ttomohisa/htmlapps-web-serial-terminal/releases/latest).
2. Under **Assets**, download `web-serial-terminal.html` (readable) or `web-serial-terminal-self-extract.html` (smaller, self-extracting). Each works on its own.
3. Open the downloaded file in a browser. No network connection is needed to use the log viewer. Connecting to hardware requires a browser that permits Web Serial for local files.

The repository also generates a readable repository-root `web-serial-terminal.html` copy during the build. Generated HTML artifacts are **not committed** to the source tree. Browser file:// permissions may differ from HTTPS; check the in-app compatibility notice.

### Build it yourself (Windows)

1. Download or clone this repository.
2. Run `build-standalone.bat` (or `./build-standalone.ps1` in PowerShell).
3. Use the generated `dist/index.html` for the readable single-file version or `dist/index.self-extract.html` for the self-extracting version.
4. Keep the file on your device for later use; the runtime does not require a CDN or application server.

The standard build uses PowerShell. There are no third-party runtime packages to download for this application.

## Usage

On first use, select **Choose device**. If the browser already shows a previously permitted device, check that it is the intended port before selecting **Connect**. On a wide screen the connection settings and macros are to the left of the receive log; the command field is directly below the log. On a phone the panels are above the log. The shortcuts below the command field take you back to them.

1. Attach a USB serial device (or other serial transport supported by the browser) and choose **Choose device**.
2. Under **Connection settings**, set baud rate, data bits, stop bits, parity, and flow control as required by the hardware. Select **Connect**.
3. Watch incoming data in **Text** or **HEX**. Optionally enable timestamps and Local echo.
4. Set the send mode to **Text** or **HEX**. For Text, choose the desired line ending; HEX sends exactly the bytes entered, without an added line ending.
5. Review the byte count and line ending, then press **Send**. **Device control** provides DTR/RTS, BREAK, input signals and control keys.
6. Text view joins incoming data into lines at CR / LF / CRLF (including treating CR as a newline). HEX view shows received bytes.
7. Scroll upward to pause following and choose **Latest** to return. **Search** finds literal text. **Filter** highlights matches or shows only matching lines.
8. Use **Marker** to add a timestamped note. Nothing is sent to the device; the note is included in saved logs unless recording has reached its limit.
9. Save commands under **Command macros** for reuse while connected.
10. Save the session as **TXT** or **JSONL**. Expand **Filename** to customize the download name. **Clear** affects only the display; **Clear log** removes recorded export data after confirmation.
11. Select **Disconnect** when finished. After unplugging, reconnect explicitly; the app never automatically reopens or transmits.

### Review a saved session without the device

Next to the log download buttons, select **View JSONL** and choose a `.jsonl` file exported by this app. Use **Text** or **HEX** to inspect records in file order, with UTC timestamps and separate RX, TX and marker entries. HEX shows the original saved bytes; the viewer does not join receive chunks into lines the way the live Text display does. The file is read-only: it is not transferred, changed, or replayed. You can do this with a downloaded copy of the app, offline and without Web Serial.

The viewer shows 100 records per page. It accepts files up to 64 MiB and shows up to 165,000 valid records. It skips malformed or overlong lines and reports when some data isn't shown. Text and HEX previews are capped per record; the original file stays intact. TXT and other JSONL formats are not supported.

[View the saved-log viewer screenshot](assets/screenshot-log-en.png)

### Track one live value

For example, while bringing up a temperature sensor whose serial output includes `temp:24.1` on its own line, open **Plot RX**, enter `temp`, and choose **Track**. The chart shows the most recent 120 matching samples in arrival order, with the latest, lowest, and highest values in that window. The horizontal axis is sample order, not elapsed time. Regular terminal output continues alongside it.

Use one numeric field per complete received line: `name:value` or `name=value`. The name is case-sensitive; it starts with an ASCII letter or underscore and can contain up to 32 characters (ASCII letters, digits, underscores, dots or hyphens). Integers, decimals and scientific notation work within ±10¹². Text that doesn't match, transmissions, and opened files do not feed the chart. Closing the panel, clearing its readings, or starting a new connection discards the plotted values. Chart data is not saved separately.

### Common controls

| Control | Behavior |
| --- | --- |
| `↑` / `↓` in the command field | Recall previously typed commands from this page session |
| Text / HEX send mode | Text is UTF-8 plus selected line ending; HEX is exact raw bytes |
| Auto-scroll / Latest | Pauses when reading older output; Latest resumes following |
| Filter / Search | Display matching lines or highlights; Copy uses the currently displayed text |
| Marker | Timestamped local note; never transmitted to the device |
| Filename | Set the TXT/JSONL download base name; the correct extension is appended |
| Clear / Undo | Hides the current terminal display; undo is available briefly |
| Clear log | Confirms removal of in-memory records used for TXT/JSONL export |
| EN / JA | Switch languages without interrupting the current session; the choice is remembered in this browser |
| ? (Help) | Expand **About this app** at the end of Help for the version, the MIT license, and the build time in UTC. Close with ×, Escape, or the backdrop. |

## GitHub Pages publishing

The [Deploy standalone app to GitHub Pages](.github/workflows/deploy-pages.yml) workflow runs on pushes to `main` or by manual dispatch. It builds and verifies the standalone HTML, checks whether GitHub Pages is enabled, and publishes `dist/` when Pages has been configured to use GitHub Actions. A skipped deployment does not imply that the build failed.

Pull requests run [source/Node validation](.github/workflows/build-standalone.yml) and [browser tests with a mocked serial port](.github/workflows/preview.yml) for mobile, desktop and both languages.

A verified push to `main` (normally from a merged PR) automatically creates the version tag from `app.config.json` and publishes a GitHub Release after the standalone build, regression tests and browser checks pass and the Pages deployment succeeds or is skipped because Pages is not configured. A manual Pages run does not publish a Release. The version tag must point to the verified main commit; a conflicting tag is never moved. An already published release is not overwritten. Its two HTML assets can be opened independently.

## Development and build layout

```text
.
├─ src/index.template.html             # Application source
├─ app.config.json                     # Version, name, build outputs, privacy flags
├─ assets/favicon.svg                  # Canonical embedded app icon
├─ assets/screenshot*.png              # Japanese / English desktop and mobile captures
├─ examples/pico-usb-web-serial-test.py # USB CDC hardware test fixture
├─ examples/pico-uart-echo-test.py      # Real UART test fixture
├─ docs/HARDWARE_TEST_PICO.md          # Pico hardware test procedure
├─ docs/RELEASE_VERIFICATION_V1_2_0.md # v1.2.0 checks and hardware limits
├─ tests/                              # Automated regression tests
├─ build-standalone.bat                # Windows build entry
├─ build-standalone.ps1                # Standalone builder
├─ dist/index.html                     # Generated readable standalone file
├─ dist/index.self-extract.html        # Generated self-extracting version
└─ .github/workflows/                  # Build, Pages and preview workflows
```

The build also writes `web-serial-terminal.html` to the repository root as an exact copy of the readable standalone build. Edit `src/index.template.html`, **not** generated output. `scripts/check-repository.ps1` validates PowerShell syntax, asset embedding, CSP, generated outputs, and artifact consistency.

## Privacy and runtime network protection

- The selected serial device exchanges bytes with the browser directly. Serial RX/TX contents are not sent to an application server.
- The hosted demo **downloads its HTML over HTTPS**. “Fully local processing” describes serial data and file operations after loading; it does not mean opening the site itself requires no network access.
- `connect-src 'none'` in the generated HTML's Content Security Policy blocks runtime network connections. The app contains no external runtime CDN, font, analytics, or telemetry dependency.
- Received/transmitted session records stay in memory and are written to a local TXT/JSONL file only on explicit export. The export log has an approximate 20 MiB memory budget; the display has separate size limits.
- Opened JSONL files and plotted readings are processed in memory, not uploaded or saved to browser storage. Viewing a file does not affect the live terminal, macros or any port.
- Display preferences, serial settings, language, and user-created macros may be stored in the browser's localStorage. Clearing site data can remove them. No serial session log is stored there.

## Browser and hardware compatibility

Serial connections require a **secure context** and the `navigator.serial` API. The app detects those conditions at runtime instead of enabling an unsupported connection button. The saved JSONL viewer does not require this API.

Desktop Chrome and Edge are the primary intended targets; the precise browser version used in the earlier Pico USB CDC tests was not recorded. Firefox Desktop 151+ exposes Web Serial but requires installation of a browser-generated site-permission add-on to authorize access. This application's hardware regression on Firefox remains outstanding. On Android, Web Serial availability and supported transports vary; some Bluetooth RFCOMM use cases may be possible, but **general wired USB serial support is not claimed**. Browsers on iPhone/iPad and Safari environments without Web Serial cannot connect.

An earlier release was tested with a Raspberry Pi Pico through MicroPython USB CDC: Text/HEX round trips, streamed output, macros, TXT/JSONL exports, persistence, manual reconnection, and the log limit passed. USB CDC testing does **not** validate real UART baud/parity/stop-bit signaling, DTR/RTS/BREAK, or every control byte. A separate 3.3 V USB-UART adapter is needed for that.

See [Pico hardware test instructions](docs/HARDWARE_TEST_PICO.md) and the [v1.2.0 verification checklist](docs/RELEASE_VERIFICATION_V1_2_0.md). The [v1.1.0 matrix](docs/RELEASE_VERIFICATION_V1_1.md) and older Pico hardware results describe those versions only.

## Limitations

- This is a basic raw serial terminal, **not** an ANSI/VT100 emulator, Modbus tool, or firmware flasher. The chart is a short, single-value visual check, not a multi-channel plotter or measurement tool.
- It works with one selected port at a time and does not automatically reconnect or transmit.
- Device/driver/OS support determines which baud rates, line settings, USB permissions, and signal controls work.
- USB VID/PID may be available without a friendly port name. Devices sharing identifiers may require manual selection after reattachment.
- The approximate 20 MiB log budget estimates memory usage, not precise JavaScript heap use. Markers added after recording stops are not exported. Save required logs before clearing.
- The Text display normalizes CR / LF / CRLF to visual newlines. JSONL retains original incoming bytes and read boundaries. Filtering changes only the display and highlighting is capped at the first 400 matches.
- Browser preferences and macros are not synchronized, and macros cannot be imported or exported.

## Dependencies

The runtime uses native browser APIs with **no third-party JavaScript/WASM packages**. Build workflow actions and the template's reusable components are documented in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Contributing

Bug reports and feature requests are welcome through [GitHub Issues](https://github.com/ttomohisa/htmlapps-web-serial-terminal/issues). See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidance.

## License

Copyright © 2026 ttomohisa

Licensed under the [MIT License](LICENSE).

## Version and licensing

In Help, open **About this app** for the version, UTC build time, full app license and source address. This works even in a saved HTML file with no connection. **Copy version info** copies only public build details. Input and filenames stay out of the clipboard.

## v1.2.1

The receive terminal is a named region for easier navigation with assistive technology.

## v1.2.2

Saving keeps macros added in other tabs. If the macro being edited was changed or deleted elsewhere, the editor keeps your input and stops the update.
