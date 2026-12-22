# Offline and Standalone Verification — Web Serial Terminal

1. Build with `build-standalone.bat` or download a verified CI Artifact.
2. Open `dist/index.html` and `dist/index.self-extract.html` directly. Open Help, expand **About this app**, and confirm version 1.2.0, the embedded MIT license and the build time (UTC). The favicon and header must use the same embedded SVG. The build-generated `web-serial-terminal.html` should be identical to `dist/index.html`.
3. Check both HTML files in a browser with the network disconnected. No CDN, external fonts, API, or analytics requests should be required. CSP includes `connect-src 'none'`.
4. Feature-detect Web Serial: local `file://` permissions differ from HTTPS. An unsupported state is expected when the browser does not expose `navigator.serial`; this is not a failed download.
5. With Web Serial disabled and the browser offline, select **View JSONL** and open an app-exported log in both HTML variants. Switch Text/HEX, check RX/TX/markers and UTC timestamps, then close the viewer and reopen it. Check that no port chooser appears and no log data persists on reload. Try an empty or malformed file, cancel the picker, and then open a valid file.
6. On a supported browser, connect a Raspberry Pi Pico USB CDC device and test Text/LF `PING` → `PONG` and HEX `RAW 4` → `00 01 7F FF`.
7. Test a stream using `STREAM 10` / `STREAM STOP`; verify split CR / LF / CRLF and that Text joins RX chunks while HEX retains original bytes.
8. During streaming, pause following and test Latest, Search, Filter (highlight / matching-only), Clear/Undo, and Text/HEX command macros.
9. Add a timestamped Marker. Confirm that nothing is transmitted; compare TXT/JSONL contents and check the original RX bytes in JSONL.
10. Expand Filename, customize TXT/JSONL download names (including unsafe filesystem characters), and verify extensions. Test invalid HEX and the send preview.
11. With a mock serial port or a compatible test device sending complete lines such as `temp:24.1`, open **Plot RX** and track `temp`. Verify incoming samples and latest/min/max, then clear and start a new connection to check that earlier values do not carry over. Transmitted data, nonmatching lines, and opened files must not add a sample.
12. Unplug/replug, then use explicit Reconnect. Neither connection nor transmission should start automatically.
13. Verify that the Help dialog allows internal scrolling but locks background scrolling. Close, Escape and backdrop click must restore the previous page position.
14. Confirm that only user-created macros and preferences persist across reload; serial RX/TX records, opened files, and chart samples should not persist.
15. Repeat Japanese and English UI checks, including the mobile 320–390px layout, portrait/landscape, long labels, and software keyboard on real hardware.
16. On GitHub Pages, distinguish the initial HTTPS HTML transfer from serial-data operations. Verify in DevTools Network that user RX/TX content is not transmitted.

USB CDC tests do not establish physical UART baud/parity/stop bits, control-signal electrical behavior, or all browser compatibility. See `docs/RELEASE_VERIFICATION_V1_2_0.md` for current release checks. The older `docs/RELEASE_VERIFICATION.md` is the v1.0.0 release record.
