# Gesture Pad

Run any Obsidian command with a gesture: hold the right button and draw on desktop, or draw on a pop-up pad on mobile.

[日本語](README.ja.md)

## Features

- Free-form gestures made of up, down, left and right strokes, such as `→←→` or `↑→`. Assign any command to each one.
- While drawing, the matching command and the possible continuations are listed, with the current match highlighted.
- A pad with a command palette shortcut at the top, which can replace the pull-down action on mobile.
- English, Japanese and Simplified Chinese, following Obsidian's display language.

## Screenshots

Right-drag on desktop. The candidates update while you draw, and the current match is highlighted.

![Drawing gestures with the right button on desktop](images/gesture-pc.gif)

The pad on iPad (left) and iPhone (right).

<img src="images/pad-ipad.gif" alt="Drawing gestures on the pad on iPad" width="300"> <img src="images/pad-iphone.gif" alt="Drawing gestures on the pad on iPhone" width="200">

Settings on desktop:

<img src="images/settings-pc.png" alt="Settings on desktop" width="420">

On iPad and iPhone (Android is untested), turn on the switch outlined in red, **Pull down to open the pad**. Once it is on, pulling the screen down opens the pad.

<img src="images/switch-ipad.png" alt="The pull-down switch in the settings on iPad" width="460"> <img src="images/switch-iphone.png" alt="The pull-down switch in the settings on iPhone" width="260">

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

## Compatibility

Requires Obsidian 1.5.0 or later.

| Platform | Status |
|---|---|
| Windows | Tested (split panes, pop-out windows, Canvas) |
| iPhone, iPad | Tested |
| macOS, Linux | Not tested on real hardware |
| Android | Not tested |

**Help wanted:** I don't have macOS, Linux or Android devices to test on. If you use one, please let me know in [Issues](https://github.com/shali-note/gesture-pad/issues) whether drawing a gesture and opening the context menu work, along with your OS and Obsidian version. Reports that it works are just as helpful.

## Limitations

- Right-drag is for desktop. On iPhone, iPad and Android it is not available, even with an external mouse. Use the pad instead.

## Notes on undocumented APIs

The **Pull down to open the pad** switch changes Obsidian's `mobilePullAction` setting through `vault.getConfig` / `vault.setConfig`, and commands are listed and run through `app.commands`. These are not part of the public API and may change in a future version. Turning the switch off or disabling the plugin restores your previous pull-down action.

The plugin does not use the network and collects no data.

## Manual installation

Copy `main.js`, `manifest.json` and `styles.css` into `<your vault>/.obsidian/plugins/gesture-pad/`, then enable **Gesture Pad** under Community plugins.

## License

[MIT](LICENSE)
