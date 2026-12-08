"use client";

import { FocusTimer } from "./focus-timer";

export function PomodoroStation({ onExit = () => undefined }: { immersive?: boolean; onStart?: () => void; onExit?: () => void }) {
  return <FocusTimer onExit={onExit} />;
}
