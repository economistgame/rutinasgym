import { ROUTINES } from "../utils/routines";

const { width: DEVICE_WIDTH } = hmSetting.getDeviceInfo();

Page({
  build() {
    hmUI.createWidget(hmUI.widget.TEXT, {
      x: 0,
      y: px(44),
      w: DEVICE_WIDTH,
      h: px(60),
      color: 0xffffff,
      text_size: px(38),
      align_h: hmUI.align.CENTER_H,
      align_v: hmUI.align.CENTER_V,
      text_style: hmUI.text_style.NONE,
      text: "Entrenos",
    });

    ROUTINES.forEach((routine, index) => {
      hmUI.createWidget(hmUI.widget.BUTTON, {
        x: Math.round((DEVICE_WIDTH - px(340)) / 2),
        y: px(125 + index * 90),
        w: px(340),
        h: px(76),
        radius: px(24),
        normal_color: 0x2a4f9e,
        press_color: 0x4f8cff,
        color: 0xffffff,
        text_size: px(30),
        text: routine.name,
        click_func: () => {
          getApp()._options.globalData.routineIndex = index;
          hmApp.gotoPage({ file: "page/workout" });
        },
      });
    });
  },
});
