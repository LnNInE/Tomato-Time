"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import {
  SCENE_COPY,
  DEFAULT_SCENE,
  SCENE_STORAGE_KEY,
  asSceneType,
  getSceneCopy,
  type SceneCopy,
  type SceneType,
} from "@/lib/scene-meta";

export type { SceneType, SceneCopy };
export { SCENE_COPY, DEFAULT_SCENE, SCENE_STORAGE_KEY, asSceneType, getSceneCopy };

interface SceneContextValue {
  scene: SceneType;
  setScene: (scene: SceneType) => void;
  copy: SceneCopy;
}

const SceneContext = createContext<SceneContextValue | undefined>(undefined);
const SCENE_CHANGE_EVENT = "tomato-time:scene-change";

function readStoredScene(): SceneType {
  return asSceneType(window.localStorage.getItem(SCENE_STORAGE_KEY));
}

function subscribeToScene(onStoreChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === SCENE_STORAGE_KEY) onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SCENE_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SCENE_CHANGE_EVENT, onStoreChange);
  };
}

function applySceneToDOM(scene: SceneType) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (root.dataset.scene !== scene) {
    root.dataset.scene = scene;
  }
}

export function SceneProvider({ children }: { children: ReactNode }) {
  const scene = useSyncExternalStore(subscribeToScene, readStoredScene, () => DEFAULT_SCENE);

  useEffect(() => {
    applySceneToDOM(scene);
  }, [scene]);

  const setScene = (next: SceneType) => {
    applySceneToDOM(next);
    window.localStorage.setItem(SCENE_STORAGE_KEY, next);
    window.dispatchEvent(new Event(SCENE_CHANGE_EVENT));
  };

  const copy = useMemo<SceneCopy>(() => SCENE_COPY[scene], [scene]);

  return <SceneContext.Provider value={{ scene, setScene, copy }}>{children}</SceneContext.Provider>;
}

export function useScene() {
  const ctx = useContext(SceneContext);
  if (!ctx) {
    throw new Error("useScene must be used within a SceneProvider");
  }
  return ctx;
}

export function useSceneCopy(): SceneCopy {
  return useScene().copy;
}
