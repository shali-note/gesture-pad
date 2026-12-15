# Gesture Pad

Run any Obsidian command with a gesture: hold the right button and draw on desktop, or draw on a pop-up pad on mobile.

[日本語](#日本語)

## Features

- Free-form gestures made of up, down, left and right strokes, such as `→←→` or `↑→`. Assign any command to each one.
- While drawing, the matching command and the possible continuations are listed, with the current match highlighted.
- A pad with a command palette shortcut at the top, which can replace the pull-down action on mobile.
- English, Japanese and Simplified Chinese, following Obsidian's display language.

## Screenshots

Right-drag on desktop. The candidates update while you draw, and the current match is highlighted.

![Drawing gestures with the right button on desktop](images/gesture-pc.gif)

The pad on iPad. The same pad opens on iPhone.

<img src="images/pad-ipad.gif" alt="Drawing gestures on the pad on iPad" width="360">

Settings on desktop and on iPad:

<img src="images/settings-pc.png" alt="Settings on desktop" width="420"> <img src="images/settings-ipad.jpg" alt="Settings on iPad" width="330">

## Usage

| Device | How to draw | Setup |
|---|---|---|
| Windows | Hold the right button and move, then release | None |
| macOS, Linux (**untested**) | Same as Windows | Turn on **Right-drag** in the plugin settings |
| iPhone, iPad | On the pad | Turn on **Pull down to open the pad**, or run the **Open pad** command |

A right-click without movement opens the context menu as usual. On macOS and Linux, while **Right-drag** is on, the context menu opens with a right **double**-click instead, because those systems send the menu request when the button is pressed.

Default gestures:

| Gesture | Command |
|---|---|
| `↑` | New note |
| `↓` | Daily note |
| `←` | Navigate back |
| `→` | Navigate forward |

Add, redraw, reorder and delete gestures in the plugin settings.

## Limitations

- Right-drag does not work in tabs moved to a separate window. It does work in split panes.
- Android has not been tested.
- macOS and Linux have not been tested on real hardware.

**Help wanted:** I don't have macOS, Linux or Android devices to test on. If you use one, please let me know in [Issues](https://github.com/shali-note/gesture-pad/issues) whether drawing a gesture and opening the context menu work, along with your OS and Obsidian version. Reports that it works are just as helpful.

## Notes on undocumented APIs

The **Pull down to open the pad** switch changes Obsidian's `mobilePullAction` setting through `vault.getConfig` / `vault.setConfig`, and commands are listed and run through `app.commands`. These are not part of the public API and may change in a future version. Turning the switch off or disabling the plugin restores your previous pull-down action.

The plugin does not use the network and collects no data.

## Manual installation

Copy `main.js`, `manifest.json` and `styles.css` into `<your vault>/.obsidian/plugins/gesture-pad/`, then enable **Gesture Pad** under Community plugins.

## License

[MIT](LICENSE)

---

## 日本語

ジェスチャで Obsidian の好きなコマンドを実行するプラグインです。PC では右ボタンを押したまま描き、モバイルでは表示されるパッドに描きます。

- 上下左右を組み合わせた自由なジェスチャ(`→←→`、`↑→` など)に、コマンドを割り当てられます
- 描いている途中に、一致するコマンドと続きの候補が出ます
- iPhone・iPad は、設定をオンにすると、下に引っ張る操作でパッドが開きます
- Mac・Linux は、設定の「右ドラッグ」をオンにします。その間、右クリックのメニューは右ダブルクリックで開きます

未確認:macOS、Linux、Android。タブを切り離して開いた別ウィンドウでは、右ドラッグは使えません(画面を分割した場合は使えます)。

macOS・Linux・Android は、手元にテストできる環境がありません。お使いの方は、ジェスチャとメニューが動くかを、OS と Obsidian のバージョンを添えて [Issues](https://github.com/shali-note/gesture-pad/issues) で教えてもらえると助かります。「動いた」という報告も歓迎です。
