# Web Serial Terminal / シリアル通信ターミナル

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-web-serial-terminal/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-web-serial-terminal/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-16624F)](https://ttomohisa.github.io/htmlapps-web-serial-terminal/)

[English README](README.md)

**Web Serial Terminal** は、ブラウザからシリアル機器へ接続し、Text / HEXの送受信、コマンドマクロ、受信値のグラフ表示、通信ログの保存・閲覧を行う単一HTMLのツールです。シリアル通信内容をアプリのサーバーに送信せず、日本語・英語のUIを使えます。

## デモ

### [GitHub PagesでWeb Serial Terminalを開く](https://ttomohisa.github.io/htmlapps-web-serial-terminal/)

GitHub Pagesは最初のHTMLを配信します。読み込み後のシリアル通信は、ブラウザとユーザーが許可した機器の間で直接行われます。通信内容をサーバーへアップロードしません。

[![Web Serial TerminalのPC画面（日本語）](assets/screenshot.png)](https://ttomohisa.github.io/htmlapps-web-serial-terminal/)

[スマートフォン画面を確認](assets/screenshot-mobile.png)

※ スクリーンショットは模擬シリアル機器のサンプルデータで、実機試験を示すものではありません。`assets/` に残しているMP4は旧版の操作例です。

## 主な機能

- **Text / HEXの送受信** — 接続先の機器を選び、Baud rateや通信条件を設定。受信データを文字やHEXで表示し、UTF-8テキストや指定したバイト列を送れます。
- **送信方法を細かく設定** — Text送信の改行は「なし / LF / CR / CRLF」から選択。ローカルエコー、時刻表示、セッション内の送信履歴も利用できます。
- **機器の制御** — DTR / RTSを明示的に変更し、BREAKパルスや制御キー（ESC、Ctrl+C、Ctrl+D、Ctrl+Z、Tab）を送信。取得できる入力信号も表示します。
- **受信中も見返しやすい** — Text表示は受信データを改行ごとにつなぎます。追従の一時停止と再開、検索・絞り込み・強調表示、表示消去とUndoができます。
- **送信内容の確認と目印** — 送信するバイト数と改行方式を表示します。通信中のメモを時刻付きの目印として追加でき、機器へは送信しません。
- **よく使うコマンドをマクロ化** — Text / HEXの送信内容を最大12個、ブラウザ内に保存。名前・改行を指定して、接続中に明示的に実行します。
- **ログの保存・閲覧** — TXT / JSONLを端末へ保存。このアプリで保存したJSONLは、機器なしで開き、RX・TX・目印を確認できます。概算20 MiBの保存用ログ上限に達しても、**通信そのものは停止しません**。
- **受信値のグラフ** — 温度や照度など、選んだ1項目の変化を端末内で確認できます。ログの記録内容や機器への送信は変わりません。
- **スマートフォンも考慮したUI** — 通信設定・機器制御・マクロへのクイック操作、タップ領域、キーボード表示時のレイアウトに対応。ただしUSBシリアルの利用可否は端末・ブラウザに依存します。

## すぐに使う

### Webで使う

[GitHub Pagesのアプリ](https://ttomohisa.github.io/htmlapps-web-serial-terminal/)を、Web Serial対応ブラウザで開きます。デスクトップ版Chrome/Edgeでは登録や専用ターミナルソフトのインストールは不要です。Firefoxではブラウザが生成するサイト権限アドオンのインストールが必要です。機器をPCへ接続し、ブラウザのポート選択画面で許可してください。

### 単一HTMLをダウンロードして使う

1. [最新のGitHub Release](https://github.com/ttomohisa/htmlapps-web-serial-terminal/releases/latest)を開きます。
2. **Assets** から `web-serial-terminal.html`（通常版）か `web-serial-terminal-self-extract.html`（小さい自己展開版）のどちらかをダウンロードします。
3. ダウンロードしたファイルをブラウザで開きます。ログの閲覧にはネット接続もWeb Serialも不要です。実機と通信するには、ローカルHTMLでWeb Serialを使えるブラウザが必要です。

ビルド時にはリポジトリ直下にも `web-serial-terminal.html` が生成されます。**生成HTMLはソースリポジトリへコミットしていません**。なお、`file://` から開いたときの権限はHTTPSと異なる場合があり、アプリ内の対応判定で確認してください。

### 自分でビルドする（Windows）

1. このリポジトリをダウンロード、またはクローンします。
2. `build-standalone.bat` を実行します（PowerShellなら `./build-standalone.ps1`）。
3. `dist/index.html`（通常版）または `dist/index.self-extract.html`（自己展開版）が生成されます。
4. 生成したHTMLファイルを保存しておけば、以降はランタイムのCDNやサーバーを使わずに実行できます。

標準ビルドにはPowerShellを使います。このアプリにはダウンロードが必要なサードパーティの実行時ライブラリはありません。

## 使い方

初回は「機器を選択」から始めます。許可済みの機器が表示されていれば、対象を確認して「接続」を押します。広い画面では受信ログの左に通信設定とマクロ、ログのすぐ下に送信欄があります。スマホでは設定がログの上に並びます。送信欄の下にあるショートカットからも設定に戻れます。

1. USBシリアル機器などを接続し、「**機器を選択**」からポートを選びます。
2. 「**通信設定**」でBaud rate、Data bits、Stop bits、Parity、Flow controlを機器に合わせ、「**接続**」を押します。
3. 受信表示を **Text / HEX** から選び、必要なら時刻表示やローカルエコーを切り替えます。
4. 送信形式を **Text / HEX** から選びます。Textは改行方式を指定できます。HEXは入力した生バイトを追加改行なしで送ります。
5. 入力すると送信バイト数と改行方式を確認できます。「**送信**」で機器へ送ります。DTR / RTS、BREAK、制御キーは「**機器制御**」にあります。
6. 受信表示のTextは、CR / LF / CRLFで区切られる行をまとめて表示します（CRも改行として扱います）。HEX表示では受信したバイト列を確認できます。
7. 受信内容を見返すときは上へスクロール。追従が一時停止し、「**最新へ**」で戻ります。「検索」で文字列を探し、「絞り込み」で該当行の抽出や文字の強調表示ができます。
8. 「**目印**」で時刻付きのメモを追加できます。機器には送信されず、保存用ログにも記録されます。ログ記録の上限後は表示にだけ残ります。
9. 繰り返すコマンドは「**コマンドマクロ**」へ登録します。マクロはこのブラウザ内に保存され、接続中だけ実行できます。
10. 記録した通信は **TXT / JSONL** で保存します。「**ファイル名**」を開けば保存名を変更できます。「**消去**」は画面表示だけ、「**ログ消去**」は保存用ログだけを消します。
11. 終了時は「**切断**」。USBを抜き差しした場合も自動接続・自動送信はしません。「再接続」から明示的に復旧します。

### 保存したログを機器なしで確認する

ログ保存ボタンの隣にある「**JSONLを開く**」から、このアプリで保存した `.jsonl` ファイルを選びます。**Text / HEX** を切り替え、ファイルに記録された順に、UTC時刻・RX・TX・目印を確認できます。HEXでは保存された生バイトを確認できます。閲覧画面では、ライブのText表示と異なり、受信時の読み込み単位をつなぎません。ファイルは閲覧専用で、転送・変更・再送は行いません。ダウンロードしたHTMLならオフラインで、Web Serialがなくても使えます。

1ページ100件で、64 MiB以下のファイルから有効な記録を最大165,000件表示します。形式の合わない行や長すぎる行は読み飛ばし、表示できなかったデータがある場合は画面に示します。1件あたりのText / HEXプレビューにも上限がありますが、元ファイルは変わりません。TXTや他の形式のJSONLには対応していません。

[保存ログの閲覧画面を確認](assets/screenshot-log.png)

### 受信値の変化を見る

たとえば温度センサーが1行に `temp:24.1` と出力する場合、「**受信値をグラフ化**」を開き、項目名に `temp` を入力して「**計測**」を押します。直近120点の推移と、その範囲での最新値・最小値・最大値が表示されます。横軸は経過時間ではなく受信順です。ターミナルの表示はそのまま続きます。

`項目名:数値` または `項目名=数値` を、改行で区切った1行につき1組受け付けます。項目名は大文字と小文字を区別し、先頭は半角英字またはアンダースコア、残りは半角英数字・アンダースコア・ピリオド・ハイフンで、最大32文字です。値は±10¹²の範囲で、整数・小数・指数表記に対応します。一致しない行や送信内容、閲覧中のファイルはグラフに入りません。パネルを閉じる、グラフをクリアする、新しい接続を始める、のいずれかでグラフの値を消去します。グラフの値は別途保存しません。

### よく使う操作

| 操作 | 説明 |
| --- | --- |
| 入力欄で `↑` / `↓` | このページで手入力したコマンドの履歴を呼び出す |
| Text / HEX送信 | TextはUTF-8＋選択した改行、HEXは指定バイトをそのまま送信 |
| 自動追従 / 最新へ | 過去ログを読んでいる間は追従停止。「最新へ」で再開 |
| 絞り込み / 検索 | 一致する行だけの表示や強調表示。コピーは現在表示中の文字列が対象 |
| 目印 | メモを時刻付きで記録。機器には送信しない |
| ファイル名 | TXT / JSONLの保存名を変更。拡張子は保存形式に合わせて付く |
| 消去 / 元に戻す | ターミナルの表示だけを消去。一定時間はUndo可能 |
| ログ消去 | 保存用のセッションログだけを確認後に削除 |
| EN / JA | 接続したまま日本語・英語を切り替える。選んだ言語はこのブラウザに保存 |
| ？（使い方と注意事項） | 末尾の「アプリ情報」を開くと、バージョン、MITライセンス、ビルド日時（UTC）を確認できる。×、Esc、または外側を押すと閉じる |

## GitHub Pagesへの公開

[Deploy standalone app to GitHub Pages](.github/workflows/deploy-pages.yml) ワークフローは、`main` へのpushまたは手動実行で動作します。単一HTMLをビルド・検証し、PagesがGitHub Actionsを利用する設定なら `dist/` を公開します。Pages設定がない場合は公開をスキップしますが、それだけでビルド失敗という意味ではありません。

Pull Request時の静的・Node検証は [Validate standalone HTML](.github/workflows/build-standalone.yml)、日英・スマホ・模擬ポートのブラウザ検証は [Deploy PR preview](.github/workflows/preview.yml) で行います。

PRのマージなどで `main` が更新されたとき、単一HTMLのビルド・回帰テスト・ブラウザ検証が通り、Pagesの公開が成功（または未設定のためスキップ）すると、`app.config.json` のバージョンのタグとGitHub Releaseを自動作成します。手動のPages実行ではReleaseを作成しません。タグは検証したmainのコミットを指し、同名タグが別のコミットを指す場合は付け替えません。公開済みReleaseは上書きせず、配布する通常版・自己展開版のHTMLはそれぞれ単独で使えます。

## 開発とビルドの構成

```text
.
├─ src/index.template.html             # アプリ本体
├─ app.config.json                     # 名前・版数・出力先・通信制限
├─ assets/favicon.svg                  # favicon / ヘッダー共通アイコン
├─ assets/screenshot*.png              # 日英、PC・スマホの画面
├─ examples/pico-usb-web-serial-test.py # Pico USB CDCテスト
├─ examples/pico-uart-echo-test.py      # Pico実UARTテスト
├─ docs/HARDWARE_TEST_PICO.ja.md       # Pico実機確認手順
├─ docs/RELEASE_VERIFICATION_V1_2_0.ja.md # v1.2.0の検証と実機での未確認項目
├─ tests/                              # 自動回帰テスト
├─ build-standalone.bat                # Windows用ビルド
├─ build-standalone.ps1                # 単一HTML生成処理
├─ dist/index.html                     # 生成される通常版
├─ dist/index.self-extract.html        # 生成される自己展開版
└─ .github/workflows/                  # CI / Pages / Preview
```

ビルドすると通常版と同じ内容の `web-serial-terminal.html` もリポジトリ直下に生成します。生成物を直接編集せず、`src/index.template.html` を修正してください。`scripts/check-repository.ps1` はPowerShell構文、埋込アセット、CSP、生成物の整合性を検証します。

## プライバシーと実行時の通信制限

- シリアル通信内容は、ブラウザとユーザーが選んだ機器の間で直接処理されます。このアプリから通信内容をサーバーへ送信しません。
- オンライン版は最初に**HTTPSでHTMLを取得**します。「完全ローカル処理」は読み込み後のシリアル通信データやファイルの扱いについての表現であり、サイト表示まで無通信という意味ではありません。
- 生成HTMLのCSPは `connect-src 'none'`。外部API、実行時CDN、外部フォント、Analytics、Telemetryを利用しません。
- 通信ログはページを開いている間のメモリに保持し、ユーザーが選んだ場合だけTXT / JSONLを保存します。保存用ログは概算20 MiBで記録を止めます。表示履歴には別の制限があります。
- 閲覧用に開いたJSONLやグラフの値はメモリ内で処理し、アップロードやブラウザへの保存は行いません。ログ閲覧は通信中のターミナル、マクロ、ポートに影響しません。
- 言語・通信設定・表示設定・ユーザーが作成したマクロはlocalStorageに保存される場合があります。サイトデータの削除で消える場合があります。セッションの通信記録はlocalStorageには保存しません。

## ブラウザ・機器の対応

機器への接続には、安全なコンテキストと `navigator.serial` に対応するブラウザが必要です。起動時に実際のAPIを確認し、利用できない環境では接続操作を無効にします。保存したJSONLの閲覧に、このAPIは不要です。

デスクトップ版Chrome / Edgeを主な対象としています（Pico実機テスト時のブラウザの正確なバージョンは未記録です）。Firefox Desktop 151以降もWeb Serialに対応しますが、接続時にはFirefoxが生成するサイト権限アドオンのインストールが必要です。このアプリのFirefox実機回帰は未確認です。Androidはブラウザ・端末・通信方式で動作が異なり、Bluetooth RFCOMMを利用できる場合がありますが、**Androidの有線USBシリアル対応は保証しません**。iPhone / iPadやWeb Serialを公開しないSafari環境では接続できません。

以前のリリースでは、Raspberry Pi PicoのMicroPython USB CDCでText / HEX送受信、大量受信、マクロ、ログ、永続化、USB抜去・明示的な再接続、約20 MiBログ上限の実機テストに合格しました。ただしUSB CDCだけでは、実UARTのBaud rate / parity / stop bits、DTR/RTS/BREAK、すべての制御バイトの正確さを検証できません。これらの確認には3.3 V USB-UARTアダプタが必要です。

[実機テスト手順](docs/HARDWARE_TEST_PICO.ja.md)と[v1.2.0の検証手順](docs/RELEASE_VERIFICATION_V1_2_0.ja.md)を参照してください。[v1.1.0の確認表](docs/RELEASE_VERIFICATION_V1_1.ja.md)と旧版のPico実機結果は、それぞれの版の記録です。

## 制限事項

- 生のシリアルデータを扱うターミナルです。ANSI/VT100の画面再現、Modbus、ファームウェア書き込みには対応していません。グラフは直近の1項目をざっと確認するためのもので、多項目の比較や時間計測には使えません。
- 同時に扱うポートは1つで、自動接続・自動送信はしません。
- 選べるBaud rateや通信条件、OSドライバー、USB権限、制御信号は機器・環境に依存します。
- 機器名やCOM番号を取得できない場合があります。同じVID/PIDの機器が複数あれば、再接続時に選び直す必要があります。
- 約20 MiBのログ上限はJavaScriptヒープの実測値ではなく概算です。上限後の目印は保存用ログに入りません。ログを消す前に必要なファイルを保存してください。
- Text表示のCR / LF / CRLFは画面上で改行に正規化します。保存用JSONLは受信したバイト列と読み込み単位を保持します。絞り込みは表示のみを変更し、強調表示は最初の400件までです。
- 設定・マクロの端末間同期、およびマクロのインポート / エクスポートには対応していません。

## 使用ライブラリ

**サードパーティのJavaScript / WASMライブラリは使っていません**。ブラウザAPIを使用します。ビルド用Actionsやテンプレート由来の共通部品については [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) を参照してください。

## 開発への参加

不具合や追加要望は [GitHub Issues](https://github.com/ttomohisa/htmlapps-web-serial-terminal/issues) へお願いします。開発方法は [CONTRIBUTING.md](CONTRIBUTING.md) にあります。

## ライセンス

Copyright © 2026 ttomohisa

[MIT License](LICENSE) で公開しています。

## バージョンとライセンス

ヘルプの「アプリ情報」で、このファイルの版、生成日時（UTC）、本体のライセンス全文とソースコードの入手先を確認できます。画面幅が820px以下のときも同じ場所から開けます。「バージョン情報をコピー」に含まれるのは公開ビルド情報だけです。入力内容やファイル名は含みません。

## v1.2.1

受信ターミナルを名前付きの領域にし、支援技術から直接移動できるようにしました。

## v1.2.2

別のタブから追加したマクロも残して保存します。編集中のマクロがほかのタブで変更または削除された場合は、入力内容を残して上書きを止めます。
