# Web Serial Terminal v1.1.1: verification

The browser tests use a synthetic serial port. They exercise the same app entry point and byte streams as the interface, but are not a hardware certification. The README screenshots use sample traffic from that port. The two MP4s in `assets/` show an earlier interface; use the PNGs for the current layout.

## Repeat on the candidate

1. Build both single-file variants with `build-standalone.ps1`. Open each directly from disk with the network disconnected. Confirm the header contains only the app identity, language, and Help; the Help build instant must come from this artifact, not the time the page is opened.
2. Run the source tests in [Validate standalone HTML](../.github/workflows/build-standalone.yml). For release gates, see the [preview](../.github/workflows/preview.yml) and [main build](../.github/workflows/deploy-pages.yml). Inspect the checks for the exact commit; the presence of this checklist is not a pass.
3. Switch JA/EN. At desktop width, confirm the console and command field remain alongside expanded settings. At 320px and short landscape sizes, operate Help, macro and marker dialogs by keyboard. Close Help with ×, Escape and a backdrop click; reach the build time without scrolling the page behind the dialog.
4. With the mock port, choose, cancel and retry; connect, send Text/HEX, receive fragmented UTF-8, search/filter, add a marker and export. Check invalid input, repeated sends, explicit disconnect, reload and restoration of previous-version preferences/macros. Logs and draft session history must not become persistent.

During preparation the PowerShell build verified both HTML variants and their CSP. The readable file was opened offline in Chromium at desktop and mobile widths, including 320px. The header title, Help focus return and UTC time, and corrected workbench layout were inspected from the rendered UI.

## Not established by browser CI

Real serial permissions, cable removal/reconnection, UART timing, DTR/RTS/BREAK, high-rate sustained throughput, and an actual phone/IME require physical hardware. Historical [Pico measurements](RC_VERIFICATION.md) and [v1.1.0 checks](RELEASE_VERIFICATION_V1_1.md) are not v1.1.1 hardware results.

After the owner merges, compare the version tag with the verified main commit and open both release assets. Check the deployed Pages app and its version independently: a PR preview is not the production deployment.
