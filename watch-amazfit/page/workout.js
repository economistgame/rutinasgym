import { ROUTINES, REST_SECONDS, WEIGHT_STEP } from "../utils/routines";
import { loadData, saveData } from "../utils/storage";

const { width: DEVICE_WIDTH } = hmSetting.getDeviceInfo();

function fmtWeight(w) {
  return (Math.round(w * 10) / 10).toString();
}

function fmtClock(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m + ":" + (s < 10 ? "0" : "") + s;
}

Page({
  state: {
    steps: [], // [{ name, setNo, setsTotal, reps }]
    current: 0,
    weight: 0,
    log: [], // [{ ex, reps, weight }]
    data: null,
    routineName: "",
    startedAt: 0,
    mode: "set", // "set" | "rest" | "done"
    restEnd: 0,
    tick: null,
    vibrate: null,
  },

  onInit() {
    const routine = ROUTINES[getApp()._options.globalData.routineIndex] || ROUTINES[0];
    const steps = [];
    routine.exercises.forEach((ex) => {
      for (let i = 1; i <= ex.sets; i++) {
        steps.push({ name: ex.name, setNo: i, setsTotal: ex.sets, reps: ex.reps, base: ex.weight });
      }
    });
    this.state.steps = steps;
    this.state.routineName = routine.name;
    this.state.startedAt = Date.now();
    this.state.data = loadData();
    this.state.weight = this.initialWeight(steps[0]);
    try {
      hmApp.setScreenKeep(true);
    } catch (e) {}
  },

  initialWeight(step) {
    const saved = this.state.data.weights[step.name];
    return typeof saved === "number" ? saved : step.base;
  },

  build() {
    const cx = Math.round((DEVICE_WIDTH - px(300)) / 2);

    this.title = hmUI.createWidget(hmUI.widget.TEXT, {
      x: px(40), y: px(46), w: DEVICE_WIDTH - px(80), h: px(50),
      color: 0xffffff, text_size: px(30),
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text_style: hmUI.text_style.NONE, text: "",
    });
    this.subtitle = hmUI.createWidget(hmUI.widget.TEXT, {
      x: px(40), y: px(98), w: DEVICE_WIDTH - px(80), h: px(40),
      color: 0x8b93a3, text_size: px(26),
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text_style: hmUI.text_style.NONE, text: "",
    });
    this.big = hmUI.createWidget(hmUI.widget.TEXT, {
      x: px(110), y: px(150), w: DEVICE_WIDTH - px(220), h: px(90),
      color: 0xffffff, text_size: px(54),
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text_style: hmUI.text_style.NONE, text: "",
    });
    this.detail = hmUI.createWidget(hmUI.widget.TEXT, {
      x: px(40), y: px(240), w: DEVICE_WIDTH - px(80), h: px(44),
      color: 0x4f8cff, text_size: px(28),
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text_style: hmUI.text_style.NONE, text: "",
    });

    this.minus = hmUI.createWidget(hmUI.widget.BUTTON, {
      x: px(30), y: px(160), w: px(80), h: px(80), radius: px(40),
      normal_color: 0x2a2e38, press_color: 0x4f8cff,
      color: 0xffffff, text_size: px(40), text: "-",
      click_func: () => this.changeWeight(-WEIGHT_STEP),
    });
    this.plus = hmUI.createWidget(hmUI.widget.BUTTON, {
      x: DEVICE_WIDTH - px(110), y: px(160), w: px(80), h: px(80), radius: px(40),
      normal_color: 0x2a2e38, press_color: 0x4f8cff,
      color: 0xffffff, text_size: px(40), text: "+",
      click_func: () => this.changeWeight(WEIGHT_STEP),
    });
    this.action = hmUI.createWidget(hmUI.widget.BUTTON, {
      x: cx, y: px(310), w: px(300), h: px(80), radius: px(30),
      normal_color: 0x1f9d6b, press_color: 0x3ecf8e,
      color: 0xffffff, text_size: px(34), text: "HECHA",
      click_func: () => this.onAction(),
    });

    try {
      this.state.vibrate = hmSensor.createSensor(hmSensor.id.VIBRATE);
    } catch (e) {
      this.state.vibrate = null;
    }
    this.render();
  },

  // --- Lógica -------------------------------------------------------------

  changeWeight(delta) {
    if (this.state.mode !== "set") return;
    this.state.weight = Math.max(0, this.state.weight + delta);
    this.render();
  },

  onAction() {
    const s = this.state;
    if (s.mode === "set") {
      const step = s.steps[s.current];
      s.log.push({ ex: step.name, reps: step.reps, weight: s.weight });
      s.data.weights[step.name] = s.weight;
      this.buzz(24);
      if (s.current + 1 >= s.steps.length) {
        this.finish();
      } else {
        this.startRest();
      }
    } else if (s.mode === "rest") {
      this.endRest();
    } else {
      this.leave();
    }
  },

  startRest() {
    const s = this.state;
    s.mode = "rest";
    s.restEnd = Date.now() + REST_SECONDS * 1000;
    this.stopTick();
    s.tick = timer.createTimer(0, 1000, () => this.onTick(), {});
    this.render();
  },

  onTick() {
    const left = Math.ceil((this.state.restEnd - Date.now()) / 1000);
    if (left <= 0) {
      this.buzz(9); // aviso fuerte de fin de descanso
      this.endRest();
    } else {
      this.big.setProperty(hmUI.prop.MORE, { text: fmtClock(left) });
    }
  },

  endRest() {
    const s = this.state;
    this.stopTick();
    s.current += 1;
    s.weight = this.initialWeight(s.steps[s.current]);
    s.mode = "set";
    this.render();
  },

  finish() {
    const s = this.state;
    this.stopTick();
    s.mode = "done";
    s.data.workouts.push({
      routine: s.routineName,
      start: s.startedAt,
      end: Date.now(),
      sets: s.log,
    });
    saveData(s.data);
    this.buzz(27);
    this.render();
  },

  leave() {
    try {
      hmApp.goBack();
    } catch (e) {
      hmApp.gotoPage({ file: "page/index" });
    }
  },

  stopTick() {
    if (this.state.tick) {
      timer.stopTimer(this.state.tick);
      this.state.tick = null;
    }
  },

  buzz(scene) {
    const v = this.state.vibrate;
    if (!v) return;
    try {
      v.stop();
      v.scene = scene;
      v.start();
    } catch (e) {}
  },

  // --- Pintado ------------------------------------------------------------

  render() {
    const s = this.state;
    const setMode = s.mode === "set";
    this.minus.setProperty(hmUI.prop.VISIBLE, setMode);
    this.plus.setProperty(hmUI.prop.VISIBLE, setMode);

    if (s.mode === "set") {
      const step = s.steps[s.current];
      this.title.setProperty(hmUI.prop.MORE, { text: step.name });
      this.subtitle.setProperty(hmUI.prop.MORE, { text: "Serie " + step.setNo + "/" + step.setsTotal });
      this.big.setProperty(hmUI.prop.MORE, { text: fmtWeight(s.weight) + " kg" });
      this.detail.setProperty(hmUI.prop.MORE, { text: step.reps + " reps" });
      this.action.setProperty(hmUI.prop.MORE, { text: "HECHA" });
    } else if (s.mode === "rest") {
      const next = s.steps[s.current + 1];
      this.title.setProperty(hmUI.prop.MORE, { text: "Descanso" });
      this.subtitle.setProperty(hmUI.prop.MORE, { text: "" });
      this.big.setProperty(hmUI.prop.MORE, { text: fmtClock(REST_SECONDS) });
      this.detail.setProperty(hmUI.prop.MORE, { text: "Sigue: " + next.name });
      this.action.setProperty(hmUI.prop.MORE, { text: "SALTAR" });
    } else {
      let volume = 0;
      s.log.forEach((x) => (volume += x.weight * x.reps));
      this.title.setProperty(hmUI.prop.MORE, { text: "¡Entreno listo!" });
      this.subtitle.setProperty(hmUI.prop.MORE, { text: s.log.length + " series" });
      this.big.setProperty(hmUI.prop.MORE, { text: Math.round(volume) + " kg" });
      this.detail.setProperty(hmUI.prop.MORE, { text: "volumen total" });
      this.action.setProperty(hmUI.prop.MORE, { text: "SALIR" });
    }
  },

  onDestroy() {
    this.stopTick();
    try {
      this.state.vibrate && this.state.vibrate.stop();
      hmApp.setScreenKeep(false);
    } catch (e) {}
  },
});
