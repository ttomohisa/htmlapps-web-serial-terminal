# Web Serial Terminal v1.2.0: pre-release checks

[日本語](RELEASE_VERIFICATION_V1_2_0.ja.md)

This is a verification checklist, not a record of successful runs. Use the checks for the actual PR or `main` commit. Browser CI uses a mock serial port and synthetic sample traffic, as do the README screenshots. No physical-device coverage is implied.

## Build and browser checks

1. Run `scripts/check-powershell-syntax.ps1`, then `scripts/check-repository.ps1`. Open both generated HTML variants directly from disk with the browser offline. The readable root copy must match `dist/index.html`.
2. Check the [source validation](../.github/workflows/build-standalone.yml), [PR browser checks](../.github/workflows/preview.yml) and [main release gate](../.github/workflows/deploy-pages.yml). Use `node scripts/serial-features.browser.cjs` for mocked serial/browser checks and `node scripts/mobile-help.browser.cjs` for Help, layout and language checks with Playwright installed as shown in the workflows.
3. In both languages, check the desktop and mobile layouts, including 320px and a short landscape layout. Reach and expand **About this app** and MIT license by keyboard. Confirm the version is 1.2.0 and the build UTC agrees with the artifact's manifest, not the time the file was opened. Close Help via ×, Escape and the backdrop; check the return focus and page scroll.
4. In a live mock session, choose a port, cancel and retry, connect, send Text/HEX, receive split UTF-8 and control newlines, search, filter, add a marker, and export TXT and JSONL with a custom filename. Verify Clear/Undo, rejected sends, repeated operations, disconnect, and stored preferences and macros after reload.
5. Open an app-generated JSONL file. Verify file order, UTC timestamps, text/raw HEX, marker notes, and paging. Try empty, malformed, and over-limit files, a cancelled selection, and rapid replacement or close during loading. On both standalone HTML variants verify the viewer without Web Serial and without network access; verify it does not call the port chooser, transmit, alter the live session, or recover the opened file after reload.
6. Plot `temp` and send split, complete mock RX lines such as `temp:24.1`, plus unrelated, malformed and incomplete lines. Test TX and imported-file isolation, the 120-point limit, latest/min/max, clear, key changes, reconnect and reload. Confirm the terminal and saved bytes remain unaffected.
7. Inspect UI captures from the real rendered candidate. On the hosted preview, confirm only the initial HTML is retrieved during fixture-driven operation. Repeat the offline checks in [VERIFY_OFFLINE.md](../VERIFY_OFFLINE.md).

## Hardware and publication

Real serial permissions, UART framing and timing, electrical DTR/RTS/BREAK, cable removal/reconnection on physical hardware, sustained throughput, sensor sampling accuracy, and a phone's real IME/Web Serial support require device tests. See the [historical Pico result](HARDWARE_TEST_PICO.md) for the USB CDC procedure and its scope; it is not v1.2.0 evidence.

After the owner merges, check that `v1.2.0` resolves to the verified `main` commit. Open both GitHub Release assets (`web-serial-terminal.html` and `web-serial-terminal-self-extract.html`) and independently verify the Pages deployment and its About information. A Cloudflare preview is not a production release, and the release workflow can succeed when Pages is not configured.
