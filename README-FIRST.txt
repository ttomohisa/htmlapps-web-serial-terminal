Web Serial Terminal v1.2.2
==========================

Browser Kitty's browser-only serial terminal: Text/HEX, command macros, local logs and a live chart for one named RX value.
Open an app-exported JSONL file for inspection without a serial device, even offline.

Live app: https://ttomohisa.github.io/htmlapps-web-serial-terminal/

Read README.ja.md (日本語) or README.md (English) to learn the browser and device requirements.

Windows build: build-standalone.bat
Generated artifacts:
  dist/index.html              Readable single HTML
  dist/index.self-extract.html Self-extracting single HTML
  web-serial-terminal.html     Repository-root copy of dist/index.html

Edit src/index.template.html, never generated HTML. The app never connects to a device automatically.

Pico USB CDC test: docs/HARDWARE_TEST_PICO.ja.md
v1.2.0 verification: docs/RELEASE_VERIFICATION_V1_2_0.ja.md
English verification: docs/RELEASE_VERIFICATION_V1_2_0.md
Historical v1.0.0 record: docs/RELEASE_VERIFICATION.ja.md

Download the ready-to-use HTML from https://github.com/ttomohisa/htmlapps-web-serial-terminal/releases/latest

v1.2.1
The receive terminal is a named region for easier navigation with assistive technology.
受信ターミナルを名前付きの領域にし、支援技術から直接移動できるようにしました。

v1.2.2
Saving keeps macros added in other tabs. If the macro being edited was changed or deleted elsewhere, the editor keeps your input and stops the update.
別のタブから追加したマクロも残して保存します。編集中のマクロがほかのタブで変更または削除された場合は、入力内容を残して上書きを止めます。
