export type SceneType = "cloud" | "sakura" | "snow";

export interface SceneCopy {
  labelShort: string;
  labelLong: string;
  roomTitle: string;
  roomSlogan: string;
  explorerTitle: string;
  explorerSubtitle: string;
  explorerButtonLabel: string;
  footprintLabel: string;
  footprintHeading: string;
  visitButtonLabel: string;
  visitSuccessToast: string;
  visitRecordText: string;
  sceneHint: string;
}

export const SCENE_COPY: Record<SceneType, SceneCopy> = {
  cloud: {
    labelShort: "云",
    labelLong: "云层",
    roomTitle: "云层自习室",
    roomSlogan: "在云影里舒展，让每一段专注柔和而悠长。",
    explorerTitle: "云层专注",
    explorerSubtitle: "给学习留一点呼吸感",
    explorerButtonLabel: "打开云层专注空间",
    footprintLabel: "足迹",
    footprintHeading: "云层足迹",
    visitButtonLabel: "记录云层",
    visitSuccessToast: "云层里留下了新的学习印记",
    visitRecordText: "到访云层",
    sceneHint: "云层视频背景",
  },
  sakura: {
    labelShort: "樱",
    labelLong: "樱花",
    roomTitle: "樱花自习室",
    roomSlogan: "在花影里安静落座，让专注轻一点，也稳一点。",
    explorerTitle: "樱花专注",
    explorerSubtitle: "把心绪放慢一点",
    explorerButtonLabel: "打开樱花专注空间",
    footprintLabel: "足迹",
    footprintHeading: "樱花足迹",
    visitButtonLabel: "记录樱花",
    visitSuccessToast: "樱花里留下了新的学习足迹",
    visitRecordText: "到访樱花",
    sceneHint: "樱花视频背景",
  },
  snow: {
    labelShort: "雪",
    labelLong: "雪日",
    roomTitle: "雪日自习室",
    roomSlogan: "在雪落中入定，让每一段专注安静而坚定。",
    explorerTitle: "雪日专注",
    explorerSubtitle: "把心绪放慢一点",
    explorerButtonLabel: "打开雪日专注空间",
    footprintLabel: "足迹",
    footprintHeading: "雪日足迹",
    visitButtonLabel: "记录雪日",
    visitSuccessToast: "雪地里留下了新的学习脚印",
    visitRecordText: "到访雪日",
    sceneHint: "冬日雪景视频背景",
  },
};

export const DEFAULT_SCENE: SceneType = "cloud";

export const SCENE_STORAGE_KEY = "this-is-tomato-scene";

export function asSceneType(value: unknown): SceneType {
  return value === "cloud" || value === "sakura" || value === "snow" ? value : DEFAULT_SCENE;
}

export function getSceneCopy(scene: SceneType): SceneCopy {
  return SCENE_COPY[scene];
}
