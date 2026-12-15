const { Plugin, Modal, FuzzySuggestModal, Notice, Platform, PluginSettingTab, Setting, getLanguage, moment } = require("obsidian");

// 下に引っ張ったときに実行するコマンドの設定名（Obsidian の非公開の仕組み）
const PULL_KEY = "mobilePullAction";
const PAD_COMMAND = "gesture-pad:open-pad";
const DEFAULT_PULL_ACTION = "command-palette:open";

// 1画とみなす長さ（px）
const STEP = 30;
// 長い方の動きが短い方の何倍あれば、上下左右と判定するか
const DOMINANCE = 1.5;

// Mac・Linux で、右ダブルクリックとみなす間隔（ms）と位置のずれ（px）
const DOUBLE_CLICK_MS = 500;
const DOUBLE_CLICK_DISTANCE = 10;

// 描いている途中に出す、続きの候補の上限
const MAX_CANDIDATES = 6;

const ARROWS = { U: "↑", D: "↓", L: "←", R: "→" };

// 画面に出す文言。言語を足すときは、同じ項目を持つ表を1つ追加する
const STRINGS = {
  en: {
    openPad: "Open pad",
    notFound: (id) => `${id} (not found)`,
    unassigned: "Not assigned",
    runFailed: (name) => `Could not run “${name}”`,
    searchCommands: "🔍 Search commands…",
    swipeHere: "Swipe here",
    recordTitle: "Draw a gesture",
    drawHere: "Draw here",
    taken: (name) => `Already used by “${name}”. Draw a different one.`,
    confirm: "OK",
    pickCommand: "Search for a command to assign…",
    otherRightDragName: "Right-drag (Mac and Linux, untested)",
    otherRightDragDesc:
      "When on, you can draw while holding the right button. Open the context menu with a right double-click instead.",
    gestures: "Gestures",
    gesturesDesc: (needsSwitch) =>
      `Draw a gesture, then choose a command. Drawing with the right button held works on desktop${needsSwitch ? " (on Mac and Linux, turn on the “Right-drag” setting)" : ""}. The order here is used in the list below the pad.`,
    add: "Add",
    moveUp: "Move up",
    moveDown: "Move down",
    redraw: "Redraw",
    changeCommand: "Change command",
    remove: "Delete",
    pullName: "Pull down to open the pad (mobile)",
    pullUnsupported:
      "This can’t be set automatically in your version of Obsidian. Go to Settings → Interface and, under Mobile, choose “Open pad” for “Configure mobile Quick Action” (called “Pull-down command” in newer versions).",
    pullDesc:
      "The command palette is still available from the search bar at the top of the pad. Turning this off, or disabling the plugin, restores your previous action. If it is not restored, or a device without this plugin shows a notice, choose the action again in Settings → Interface, under Mobile: “Configure mobile Quick Action” (called “Pull-down command” in newer versions). Not tested on Android.",
  },
  ja: {
    openPad: "パッドを開く",
    notFound: (id) => `${id}（見つかりません）`,
    unassigned: "割り当てなし",
    runFailed: (name) => `「${name}」を実行できませんでした`,
    searchCommands: "🔍 コマンドを検索…",
    swipeHere: "ここで指を動かす",
    recordTitle: "ジェスチャを描く",
    drawHere: "ここに描く",
    taken: (name) => `「${name}」で使っています。描き直してください。`,
    confirm: "決定",
    pickCommand: "割り当てるコマンドを検索…",
    otherRightDragName: "右ドラッグ（Mac・Linux、動作未確認）",
    otherRightDragDesc:
      "オンにすると、右ボタンを押したまま描けます。右クリックのメニューは、右ダブルクリックで開くようになります。",
    gestures: "ジェスチャ",
    gesturesDesc: (needsSwitch) =>
      `描いてから、割り当てるコマンドを選びます。右ボタンを押したまま描く操作は PC で使えます${needsSwitch ? "（Mac・Linux では「右ドラッグ」の設定をオンにしてください）" : ""}。並び順は、パッドの下の一覧に反映されます。`,
    add: "追加",
    moveUp: "上へ移動",
    moveDown: "下へ移動",
    redraw: "描き直す",
    changeCommand: "コマンド変更",
    remove: "削除",
    pullName: "下に引っ張ってパッドを開く（モバイル）",
    pullUnsupported:
      "この版の Obsidian では自動で変更できません。設定 → インターフェース → モバイルの「モバイルクイックアクション」で「パッドを開く」を選んでください。",
    pullDesc:
      "コマンドパレットは、パッドの上部の検索欄から開けます。オフにするか、プラグインを無効にすると、元の割り当てに戻ります。戻らないときや、このプラグインを使わない端末で通知が出るときは、設定 → インターフェース → モバイル → モバイルクイックアクションで選び直してください。Android では未確認です。",
  },
  // 簡体字中国語（Obsidian の言語コードは zh。繁体字の zh-TW は英語になる）
  zh: {
    openPad: "打开手势板",
    notFound: (id) => `${id}（未找到）`,
    unassigned: "未分配",
    runFailed: (name) => `无法执行“${name}”`,
    searchCommands: "🔍 搜索命令…",
    swipeHere: "在此滑动",
    recordTitle: "绘制手势",
    drawHere: "在此绘制",
    taken: (name) => `“${name}”已使用此手势，请重新绘制。`,
    confirm: "确定",
    pickCommand: "搜索要分配的命令…",
    otherRightDragName: "右键拖动（Mac、Linux，未经测试）",
    otherRightDragDesc: "开启后，可以按住右键绘制手势。右键菜单改为双击右键打开。",
    gestures: "手势",
    gesturesDesc: (needsSwitch) =>
      `先绘制手势，再选择要分配的命令。按住右键绘制的操作仅适用于电脑${needsSwitch ? "（Mac、Linux 需开启“右键拖动”设置）" : ""}。此处的顺序会体现在手势板下方的列表中。`,
    add: "添加",
    moveUp: "上移",
    moveDown: "下移",
    redraw: "重新绘制",
    changeCommand: "更换命令",
    remove: "删除",
    pullName: "下拉打开手势板（移动端）",
    pullUnsupported: "此版本的 Obsidian 无法自动修改。请在 设置 → 界面 → 移动端 的“设置快捷命令”中选择“打开手势板”。",
    pullDesc:
      "仍可通过手势板顶部的搜索栏打开命令面板。关闭此选项或停用插件后，将恢复原来的设置。如果没有恢复，或在未启用本插件的设备上出现提示，请在 设置 → 界面 → 移动端 的“设置快捷命令”中重新选择。尚未在 Android 上测试。",
  },
};

// Obsidian の表示言語。表にない言語は英語にする
// getLanguage は Obsidian 1.8.7 以降。古い版は moment の言語を使う（簡体字中国語は zh-cn）
const LANGUAGE = (getLanguage?.() ?? moment?.locale() ?? "en").replace(/^zh-cn$/i, "zh");
const TEXT = STRINGS[LANGUAGE] ?? STRINGS.en;

const DEFAULT_GESTURES = [
  { strokes: "U", command: "file-explorer:new-file" },
  { strokes: "D", command: "daily-notes" },
  { strokes: "L", command: "app:go-back" },
  { strokes: "R", command: "app:go-forward" },
];

function arrows(strokes) {
  return [...strokes].map((s) => ARROWS[s]).join("");
}

// 指やマウスの軌跡を、"RLR" のような向きの並びに変える
class StrokeTracker {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.strokes = "";
  }

  add(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    let dir = null;
    if (ax > ay * DOMINANCE) dir = dx > 0 ? "R" : "L";
    else if (ay > ax * DOMINANCE) dir = dy > 0 ? "D" : "U";

    // 同じ向きに進んでいる間は基準点を先端に合わせ、折り返しをすぐ拾う
    const continuing = dir && dir === this.strokes.slice(-1);
    if (!continuing && Math.hypot(dx, dy) < STEP) return this.strokes;
    if (dir && !continuing) this.strokes += dir;
    this.x = x;
    this.y = y;
    return this.strokes;
  }
}

// 指やマウスで描ける四角い領域。離したときに向きの並びを返す
function setUpPad(pad, onMove, onEnd) {
  let tracker = null;
  let pointer = null;

  pad.addEventListener("pointerdown", (e) => {
    if (tracker || (e.button !== 0 && e.button !== 2)) return;
    tracker = new StrokeTracker(e.clientX, e.clientY);
    pointer = e.pointerId;
    pad.setPointerCapture(pointer);
  });
  pad.addEventListener("pointermove", (e) => {
    if (tracker && e.pointerId === pointer) onMove(tracker.add(e.clientX, e.clientY));
  });
  pad.addEventListener("pointerup", (e) => {
    if (!tracker || e.pointerId !== pointer) return;
    const strokes = tracker.add(e.clientX, e.clientY);
    tracker = null;
    onEnd(strokes);
  });
  pad.addEventListener("pointercancel", () => {
    tracker = null;
    onMove("");
  });
  pad.addEventListener("contextmenu", (e) => e.preventDefault());

  // Obsidian 側のスワイプ操作に指の動きを渡さない
  for (const type of ["touchstart", "touchmove", "touchend"]) {
    pad.addEventListener(type, (e) => e.stopPropagation(), { passive: true });
  }
}

module.exports = class GesturePadPlugin extends Plugin {
  async onload() {
    this.drag = null;
    this.suppressMenu = false;
    // 動かさずに離した直前の右クリック
    this.lastClick = null;
    this.data = (await this.loadData()) ?? {};
    this.data.gestures ??= DEFAULT_GESTURES.map((g) => ({ ...g }));
    this.addSettingTab(new GesturePadSettingTab(this));
    await this.resumePullAction();

    this.addCommand({
      id: "open-pad",
      name: TEXT.openPad,
      callback: () => new PadModal(this).open(),
    });

    if (Platform.isDesktopApp) this.registerRightDrag();
  }

  registerRightDrag() {
    // 別ウィンドウに切り離したタブでも使えるよう、ウィンドウごとに監視を付ける
    this.attachedWindows = new Set();
    const { workspace } = this.app;
    this.registerEvent(workspace.on("window-open", (_split, win) => this.attachWindow(win)));
    this.attachWindow(window);
    // すでに開いている別ウィンドウ
    workspace.iterateAllLeaves((leaf) => this.attachWindow(leaf.view?.containerEl?.ownerDocument?.defaultView));
  }

  attachWindow(win) {
    if (!win || this.attachedWindows.has(win)) return;
    this.attachedWindows.add(win);
    const doc = win.document;
    this.registerDomEvent(doc, "mousedown", (e) => this.onMouseDown(e), true);
    this.registerDomEvent(doc, "mousemove", (e) => this.onMouseMove(e), true);
    this.registerDomEvent(doc, "mouseup", (e) => this.onMouseUp(e), true);
    this.registerDomEvent(doc, "contextmenu", (e) => this.onContextMenu(e), true);
    this.registerDomEvent(doc, "keydown", () => (this.suppressMenu = false), true);
    this.registerDomEvent(win, "blur", () => this.endDrag());
  }

  onunload() {
    this.endDrag();
    // 無効化や削除で、引っ張り操作が無いコマンドを指したまま残らないようにする
    if (this.canChangePullAction()) this.restorePullAction();
  }

  // Windows は常に使える。Mac と Linux は設定でオンにした人だけ
  rightDragEnabled() {
    return Platform.isWin || Boolean(this.data.otherRightDrag);
  }

  async setOtherRightDrag(on) {
    this.data.otherRightDrag = on;
    await this.saveData(this.data);
  }

  find(strokes) {
    return this.data.gestures.find((g) => g.strokes === strokes);
  }

  commandName(id) {
    return this.app.commands.findCommand(id)?.name ?? TEXT.notFound(id);
  }

  label(strokes, gesture) {
    return `${arrows(strokes)} ${gesture ? this.commandName(gesture.command) : TEXT.unassigned}`;
  }

  // 今の動きと、そこから描き足せる候補を el に並べる。
  // 色の帯が付くのは、今離すと実行される行だけ
  showCandidates(el, strokes) {
    el.empty();
    if (!strokes) return el.setText("…");

    const gesture = this.find(strokes);
    el.createDiv({
      cls: gesture ? "gesture-pad-row is-current" : "gesture-pad-row",
      text: this.label(strokes, gesture),
    });
    this.data.gestures
      .filter((g) => g.strokes !== strokes && g.strokes.startsWith(strokes))
      .sort((a, b) => a.strokes.length - b.strokes.length)
      .slice(0, MAX_CANDIDATES)
      .forEach((g) => el.createDiv({ cls: "gesture-pad-row", text: this.label(g.strokes, g) }));
  }

  run(gesture) {
    if (!this.app.commands.executeCommandById(gesture.command)) {
      new Notice(TEXT.runFailed(this.commandName(gesture.command)));
    }
  }

  // old を渡すと置き換え、渡さなければ追加する
  async saveGesture(gesture, old) {
    const list = this.data.gestures;
    const index = list.indexOf(old);
    if (index >= 0) list[index] = gesture;
    else list.push(gesture);
    await this.saveData(this.data);
  }

  // delta が -1 なら1つ上へ、1 なら1つ下へ
  async moveGesture(gesture, delta) {
    const list = this.data.gestures;
    const from = list.indexOf(gesture);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= list.length) return;
    [list[from], list[to]] = [list[to], list[from]];
    await this.saveData(this.data);
  }

  async removeGesture(gesture) {
    this.data.gestures = this.data.gestures.filter((g) => g !== gesture);
    await this.saveData(this.data);
  }

  canChangePullAction() {
    const { vault } = this.app;
    return typeof vault.getConfig === "function" && typeof vault.setConfig === "function";
  }

  isPullAssigned() {
    return this.app.vault.getConfig(PULL_KEY) === PAD_COMMAND;
  }

  // スイッチがオンなら、無効化のときに戻した割り当てをもう一度入れる
  async resumePullAction() {
    if (!this.canChangePullAction()) return;
    let enabled = this.data.pullEnabled;
    if (this.isPullAssigned()) enabled = true;
    else if (enabled) {
      // その間に利用者が別のコマンドを選んでいたら、上書きせずオフにする
      const restored = this.data.previousPullAction ?? DEFAULT_PULL_ACTION;
      if (this.app.vault.getConfig(PULL_KEY) === restored) this.app.vault.setConfig(PULL_KEY, PAD_COMMAND);
      else enabled = false;
    }
    if (enabled !== this.data.pullEnabled) {
      this.data.pullEnabled = enabled;
      await this.saveData(this.data);
    }
  }

  async assignPullAction() {
    // 元に戻せるように、今の割り当てを先に保存する
    if (!this.isPullAssigned()) this.data.previousPullAction = this.app.vault.getConfig(PULL_KEY);
    this.data.pullEnabled = true;
    await this.saveData(this.data);
    this.app.vault.setConfig(PULL_KEY, PAD_COMMAND);
  }

  async disablePullAction() {
    this.data.pullEnabled = false;
    await this.saveData(this.data);
    this.restorePullAction();
  }

  restorePullAction() {
    // 利用者が別のコマンドに変えていたら触らない
    if (!this.isPullAssigned()) return;
    // 空文字は「何もしない」という設定なので、そのまま戻す
    this.app.vault.setConfig(PULL_KEY, this.data.previousPullAction ?? DEFAULT_PULL_ACTION);
  }

  onMouseDown(e) {
    this.suppressMenu = false;
    this.endDrag();
    // パッドの中はパッド側で扱う
    if (e.button !== 2 || e.target.closest(".gesture-pad-modal") || !this.rightDragEnabled()) return;
    const tracker = new StrokeTracker(e.clientX, e.clientY);
    this.drag = { tracker, target: e.target, x: e.clientX, y: e.clientY, hint: null };
  }

  onMouseMove(e) {
    const drag = this.drag;
    if (!drag) return;
    // ウィンドウの外で右ボタンを離した場合
    if (!(e.buttons & 2)) return this.endDrag();

    const strokes = drag.tracker.add(e.clientX, e.clientY);
    if (!strokes) return;
    drag.hint ??= drag.target.ownerDocument.body.createDiv({ cls: "gesture-pad-hint" });
    this.showCandidates(drag.hint, strokes);
  }

  onMouseUp(e) {
    const drag = this.drag;
    if (!drag || e.button !== 2) return;
    const strokes = drag.tracker.add(e.clientX, e.clientY);
    this.endDrag();
    if (!strokes) {
      // 動いていなければ普通の右クリック
      this.lastClick = { time: Date.now(), x: drag.x, y: drag.y };
      return;
    }

    // Windows は mouseup のあとに contextmenu が来る
    this.suppressMenu = true;
    const gesture = this.find(strokes);
    if (!gesture) return;
    this.activateLeafAt(drag.target);
    this.run(gesture);
  }

  // 画面を分けているときは、描き始めたカラムにコマンドが効くようにする。
  // サイドバーの上で描いた場合は、今の選択のまま
  activateLeafAt(target) {
    const { workspace } = this.app;
    let found = null;
    workspace.iterateAllLeaves((leaf) => {
      const root = leaf.getRoot();
      if (root === workspace.leftSplit || root === workspace.rightSplit) return;
      if (leaf.view.containerEl.contains(target)) found = leaf;
    });
    if (found) workspace.setActiveLeaf(found, { focus: true });
  }

  onContextMenu(e) {
    // Mac と Linux は、右ボタンを押した時点でメニューが来る（Windows は離したあと）
    if (this.drag && e.buttons & 2) return this.onMenuOnPress(e);
    if (!this.suppressMenu) return;
    this.suppressMenu = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  }

  // ドラッグかどうかはまだ分からないので、メニューは止める。
  // 右ダブルクリックの2回目だけは、そのまま通して本物のメニューを出す
  onMenuOnPress(e) {
    const last = this.lastClick;
    this.lastClick = null;
    const isDouble =
      last &&
      Date.now() - last.time < DOUBLE_CLICK_MS &&
      Math.hypot(e.clientX - last.x, e.clientY - last.y) < DOUBLE_CLICK_DISTANCE;
    if (isDouble) return this.endDrag();
    e.preventDefault();
    e.stopImmediatePropagation();
  }

  endDrag() {
    this.drag?.hint?.remove();
    this.drag = null;
  }
};

class PadModal extends Modal {
  constructor(plugin) {
    super(plugin.app);
    this.plugin = plugin;
  }

  onOpen() {
    this.modalEl.addClass("gesture-pad-modal");

    const search = this.contentEl.createEl("button", { cls: "gesture-pad-search", text: TEXT.searchCommands });
    search.addEventListener("click", () => {
      this.close();
      this.app.commands.executeCommandById("command-palette:open");
    });

    const pad = this.contentEl.createDiv({ cls: "gesture-pad-area" });
    const current = pad.createDiv({ cls: "gesture-pad-current", text: TEXT.swipeHere });
    setUpPad(
      pad,
      (strokes) => this.plugin.showCandidates(current, strokes),
      (strokes) => {
        const gesture = this.plugin.find(strokes);
        // 割り当てのない動きは、描き直せるように開いたままにする
        if (!gesture) return this.plugin.showCandidates(current, strokes);
        this.close();
        this.plugin.run(gesture);
      }
    );

    const list = this.contentEl.createDiv({ cls: "gesture-pad-list" });
    for (const g of this.plugin.data.gestures) {
      const row = list.createDiv();
      row.createSpan({ cls: "gesture-pad-arrows", text: arrows(g.strokes) });
      row.createSpan({ text: this.plugin.commandName(g.command) });
    }
  }

  onClose() {
    this.contentEl.empty();
  }
}

// ジェスチャを描いて登録する画面
class RecordModal extends Modal {
  constructor(plugin, old, onDone) {
    super(plugin.app);
    this.plugin = plugin;
    this.old = old;
    this.onDone = onDone;
  }

  onOpen() {
    this.modalEl.addClass("gesture-pad-modal");
    this.titleEl.setText(TEXT.recordTitle);

    const pad = this.contentEl.createDiv({ cls: "gesture-pad-area" });
    const current = pad.createDiv({ cls: "gesture-pad-current", text: TEXT.drawHere });
    const message = this.contentEl.createDiv({ cls: "gesture-pad-message" });
    const next = this.contentEl.createEl("button", { cls: "mod-cta gesture-pad-next", text: TEXT.confirm });
    next.disabled = true;

    let drawn = "";
    const show = (strokes) => {
      current.setText(strokes ? arrows(strokes) : TEXT.drawHere);
      const used = this.plugin.find(strokes);
      const taken = used && used !== this.old;
      message.setText(taken ? TEXT.taken(this.plugin.commandName(used.command)) : "");
      next.disabled = !strokes || Boolean(taken);
    };
    setUpPad(pad, show, (strokes) => {
      drawn = strokes;
      show(strokes);
    });

    next.addEventListener("click", () => {
      this.close();
      this.onDone(drawn);
    });
  }

  onClose() {
    this.contentEl.empty();
  }
}

class CommandModal extends FuzzySuggestModal {
  constructor(app, onChoose) {
    super(app);
    this.onChoose = onChoose;
    this.setPlaceholder(TEXT.pickCommand);
  }

  getItems() {
    return Object.values(this.app.commands.commands);
  }

  getItemText(command) {
    return command.name;
  }

  onChooseItem(command) {
    this.onChoose(command);
  }
}

class GesturePadSettingTab extends PluginSettingTab {
  constructor(plugin) {
    super(plugin.app, plugin);
    this.plugin = plugin;
  }

  display() {
    this.containerEl.empty();
    this.displayPullAction();
    this.displayOtherRightDrag();
    this.displayGestures();
  }

  displayOtherRightDrag() {
    if (!Platform.isDesktopApp || Platform.isWin) return;
    new Setting(this.containerEl)
      .setName(TEXT.otherRightDragName)
      .setDesc(TEXT.otherRightDragDesc)
      .addToggle((toggle) =>
        toggle.setValue(Boolean(this.plugin.data.otherRightDrag)).onChange((on) => this.plugin.setOtherRightDrag(on))
      );
  }

  displayGestures() {
    const { plugin, containerEl } = this;
    new Setting(containerEl)
      .setName(TEXT.gestures)
      .setDesc(TEXT.gesturesDesc(Platform.isDesktopApp && !Platform.isWin))
      .setHeading()
      .addButton((button) =>
        button.setButtonText(TEXT.add).onClick(() =>
          new RecordModal(plugin, null, (strokes) =>
            this.chooseCommand((command) => plugin.saveGesture({ strokes, command: command.id }))
          ).open()
        )
      );

    for (const [index, gesture] of plugin.data.gestures.entries()) {
      new Setting(containerEl)
        .setClass("gesture-pad-setting")
        .setName(arrows(gesture.strokes))
        .setDesc(plugin.commandName(gesture.command))
        .addExtraButton((button) =>
          button
            .setIcon("chevron-up")
            .setTooltip(TEXT.moveUp)
            .setDisabled(index === 0)
            .onClick(() => this.move(gesture, -1))
        )
        .addExtraButton((button) =>
          button
            .setIcon("chevron-down")
            .setTooltip(TEXT.moveDown)
            .setDisabled(index === plugin.data.gestures.length - 1)
            .onClick(() => this.move(gesture, 1))
        )
        .addButton((button) =>
          button.setButtonText(TEXT.redraw).onClick(() =>
            new RecordModal(plugin, gesture, async (strokes) => {
              await plugin.saveGesture({ ...gesture, strokes }, gesture);
              this.display();
            }).open()
          )
        )
        .addButton((button) =>
          button.setButtonText(TEXT.changeCommand).onClick(() =>
            this.chooseCommand((command) => plugin.saveGesture({ ...gesture, command: command.id }, gesture))
          )
        )
        .addButton((button) =>
          button.setButtonText(TEXT.remove).onClick(async () => {
            await plugin.removeGesture(gesture);
            this.display();
          })
        );
    }
  }

  async move(gesture, delta) {
    await this.plugin.moveGesture(gesture, delta);
    // 続けて押せるように、描き直したあとも画面の位置を保つ
    const top = this.containerEl.scrollTop;
    this.display();
    this.containerEl.scrollTop = top;
  }

  chooseCommand(save) {
    new CommandModal(this.app, async (command) => {
      await save(command);
      this.display();
    }).open();
  }

  displayPullAction() {
    const setting = new Setting(this.containerEl).setName(TEXT.pullName);

    if (!this.plugin.canChangePullAction()) {
      setting.setDesc(TEXT.pullUnsupported);
      return;
    }

    setting.setDesc(TEXT.pullDesc);
    // setValue は onChange を呼ぶので、onChange より先に設定する
    setting.addToggle((toggle) =>
      toggle.setValue(this.plugin.isPullAssigned()).onChange(async (on) => {
        if (on) await this.plugin.assignPullAction();
        else await this.plugin.disablePullAction();
      })
    );
  }
}
