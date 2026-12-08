"use client";
/* eslint-disable react-hooks/set-state-in-effect -- restores a persisted timer after hydration */
/* eslint-disable react-hooks/exhaustive-deps -- the ticking interval captures elapsed time when a run starts */

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Pause, Play, Square } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { enableTomatoMotionSensors, TomatoPhysics } from "./tomato-physics";
import { getShanghaiWeekKey } from "@/lib/week";

export type TimerDirection = "up" | "down";

interface TimerSnapshot {
  direction: TimerDirection;
  targetMinutes: number;
  elapsedSeconds: number;
  isRunning: boolean;
  startedAt: number | null;
  sessionId: string;
  settled: boolean;
}

const STORAGE_KEY = "immersive-focus-timer-v3";
const MAX_MINUTES = 24 * 60;
const LONG_PRESS_MS = 900;

function newSessionId() {
  const value = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `focus-${value}`;
}

function loadSnapshot(): TimerSnapshot | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<TimerSnapshot>;
    if ((value.direction !== "up" && value.direction !== "down") ||
      typeof value.targetMinutes !== "number" || !Number.isInteger(value.targetMinutes) || value.targetMinutes < 0 || value.targetMinutes > MAX_MINUTES ||
      typeof value.elapsedSeconds !== "number" || value.elapsedSeconds < 0 ||
      typeof value.isRunning !== "boolean" || typeof value.sessionId !== "string") return null;
    return {
      direction: value.direction,
      targetMinutes: value.targetMinutes,
      elapsedSeconds: value.elapsedSeconds,
      isRunning: value.isRunning,
      startedAt: typeof value.startedAt === "number" ? value.startedAt : null,
      sessionId: value.sessionId,
      settled: Boolean(value.settled),
    };
  } catch {
    return null;
  }
}

function saveSnapshot(snapshot: TimerSnapshot) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot)); } catch {}
}

function formatTime(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
}

function playFinishSound() {
  try {
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.frequency.value = 760;
    gain.gain.value = 0.1;
    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 1.2);
    oscillator.stop(context.currentTime + 1.2);
  } catch {}
}

type SettledSession = { recordId: string; coins?: number; tomatoes?: number; weeklyTomatoCount?: number };

type WeeklyTomatoData = {
  weekly: { tomatoCount: number } | null;
  wallet: { activeStyle?: { color: string; accent: string } | null };
};

async function settleSession(targetMinutes: number, sessionId: string): Promise<SettledSession | null> {
  try {
    const response = await fetch("/api/focus/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ durationMinutes: targetMinutes, sessionId }),
    });
    if (!response.ok) return null;
    const result = await response.json() as SettledSession;
    window.dispatchEvent(new CustomEvent("focus:completed", { detail: result }));
    return result;
  } catch {
    return null;
  }
}

export function FocusTimer({ onExit }: { onExit: () => void }) {
  const [direction, setDirection] = useState<TimerDirection>("up");
  const [targetMinutes, setTargetMinutes] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [sessionId, setSessionId] = useState(newSessionId);
  const [settled, setSettled] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [holdingEnd, setHoldingEnd] = useState(false);
  const [memoOpen, setMemoOpen] = useState(false);
  const [memo, setMemo] = useState("");
  const [recordId, setRecordId] = useState<string | null>(null);
  const [savingRecord, setSavingRecord] = useState(false);
  const [savingMemo, setSavingMemo] = useState(false);
  const [memoError, setMemoError] = useState<string | null>(null);
  const [weeklyTomatoes, setWeeklyTomatoes] = useState(0);
  const [weeklyRewardApplied, setWeeklyRewardApplied] = useState(false);
  const [tomatoStyle, setTomatoStyle] = useState({ color: "#ef4444", accent: "#f97316" });
  const settlingRef = useRef(false);
  const longPressRef = useRef<number | null>(null);
  const totalSeconds = targetMinutes * 60;

  const finish = useCallback((withSound = true) => {
    if (settlingRef.current || settled) return;
    settlingRef.current = true;
    setElapsedSeconds(totalSeconds);
    setIsRunning(false);
    setStartedAt(null);
    setSettled(true);
    setMemoOpen(true);
    setSavingRecord(true);
    if (withSound) playFinishSound();
    saveSnapshot({ direction, targetMinutes, elapsedSeconds: totalSeconds, isRunning: false, startedAt: null, sessionId, settled: true });
    void settleSession(targetMinutes, sessionId).then((result) => {
      setRecordId(result?.recordId ?? null);
      setSavingRecord(false);
      if (typeof result?.weeklyTomatoCount === "number") {
        setWeeklyTomatoes(result.weeklyTomatoCount);
        setWeeklyRewardApplied(true);
      }
      if (!result) setMemoError("专注记录保存失败，请稍后再试。");
    });
  }, [direction, sessionId, settled, targetMinutes, totalSeconds]);

  useEffect(() => {
    const saved = loadSnapshot();
    if (saved) {
      const restoredElapsed = saved.isRunning && saved.startedAt
        ? saved.elapsedSeconds + Math.floor((Date.now() - saved.startedAt) / 1000)
        : saved.elapsedSeconds;
      setDirection(saved.direction);
      setTargetMinutes(saved.targetMinutes);
      setSessionId(saved.sessionId);
      setSettled(saved.settled);
      if (saved.direction === "down" && !saved.settled && restoredElapsed >= saved.targetMinutes * 60) {
        setElapsedSeconds(saved.targetMinutes * 60);
        settlingRef.current = true;
        setSettled(true);
        setMemoOpen(true);
        setSavingRecord(true);
        saveSnapshot({ ...saved, elapsedSeconds: saved.targetMinutes * 60, isRunning: false, startedAt: null, settled: true });
        void settleSession(saved.targetMinutes, saved.sessionId).then((result) => {
          setRecordId(result?.recordId ?? null);
          setSavingRecord(false);
          if (typeof result?.weeklyTomatoCount === "number") {
            setWeeklyTomatoes(result.weeklyTomatoCount);
            setWeeklyRewardApplied(true);
          }
          if (!result) setMemoError("专注记录保存失败，请稍后再试。");
        });
      } else {
        setElapsedSeconds(restoredElapsed);
        setIsRunning(saved.isRunning);
        setStartedAt(saved.isRunning ? Date.now() : null);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    let disposed = false;
    let weekKey = getShanghaiWeekKey();

    const loadWeeklyTomatoes = async () => {
      const response = await fetch("/api/social/wallet").catch(() => null);
      if (!response?.ok || disposed) return;
      const data = await response.json() as WeeklyTomatoData;
      if (disposed) return;
      setWeeklyTomatoes(data.weekly?.tomatoCount ?? 0);
      if (data.wallet.activeStyle) setTomatoStyle(data.wallet.activeStyle);
    };

    void loadWeeklyTomatoes();
    const rolloverCheck = window.setInterval(() => {
      const nextWeekKey = getShanghaiWeekKey();
      if (nextWeekKey === weekKey) return;
      weekKey = nextWeekKey;
      setWeeklyTomatoes(0);
      setWeeklyRewardApplied(false);
      void loadWeeklyTomatoes();
    }, 60_000);
    return () => {
      disposed = true;
      window.clearInterval(rolloverCheck);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveSnapshot({ direction, targetMinutes, elapsedSeconds, isRunning, startedAt, sessionId, settled });
  }, [direction, elapsedSeconds, hydrated, isRunning, sessionId, settled, startedAt, targetMinutes]);

  useEffect(() => {
    if (!isRunning || !startedAt) return;
    const baseElapsed = elapsedSeconds;
    const tick = () => {
      const next = direction === "up"
        ? baseElapsed + Math.floor((Date.now() - startedAt) / 1000)
        : Math.min(totalSeconds, baseElapsed + Math.floor((Date.now() - startedAt) / 1000));
      setElapsedSeconds(next);
      if (direction === "down" && next >= totalSeconds) finish();
    };
    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [direction, finish, isRunning, startedAt, totalSeconds]);

  useEffect(() => () => {
    if (longPressRef.current !== null) window.clearTimeout(longPressRef.current);
  }, []);

  const completed = direction === "down" && settled && elapsedSeconds >= totalSeconds;
  const editing = !isRunning && elapsedSeconds === 0 && !completed;
  const displaySeconds = editing
    ? totalSeconds
    : direction === "down" ? totalSeconds - elapsedSeconds : elapsedSeconds;

  function startOrPause() {
    if (completed || (direction === "down" && targetMinutes < 1)) return;
    if (isRunning) {
      setIsRunning(false);
      setStartedAt(null);
    } else {
      enableTomatoMotionSensors();
      setStartedAt(Date.now());
      setIsRunning(true);
    }
  }

  function adjustTime(delta: number) {
    if (!editing) return;
    const next = Math.min(MAX_MINUTES, Math.max(0, targetMinutes + delta));
    if (next === targetMinutes) return;
    setTargetMinutes(next);
    setSessionId(newSessionId());
  }

  function onTimeWheel(event: React.WheelEvent<HTMLDivElement>) {
    if (!editing) return;
    event.preventDefault();
    adjustTime(event.deltaY < 0 ? 1 : -1);
  }

  function selectDirection(nextDirection: TimerDirection) {
    if (!editing) return;
    settlingRef.current = false;
    setDirection(nextDirection);
    setTargetMinutes(0);
    setElapsedSeconds(0);
    setSettled(false);
    setSessionId(newSessionId());
  }

  function endSession() {
    if (longPressRef.current !== null) window.clearTimeout(longPressRef.current);
    longPressRef.current = null;
    setHoldingEnd(false);
    if (elapsedSeconds < 1) {
      leaveImmersive();
      return;
    }
    const durationMinutes = Math.max(1, Math.min(MAX_MINUTES, Math.round(elapsedSeconds / 60)));
    setIsRunning(false);
    setStartedAt(null);
    setSettled(true);
    setMemoOpen(true);
    setSavingRecord(true);
    void settleSession(durationMinutes, sessionId).then((result) => {
      setRecordId(result?.recordId ?? null);
      setSavingRecord(false);
      if (typeof result?.weeklyTomatoCount === "number") {
        setWeeklyTomatoes(result.weeklyTomatoCount);
        setWeeklyRewardApplied(true);
      }
      if (!result) setMemoError("专注记录保存失败，请稍后再试。");
    });
  }

  function beginLongPress() {
    if (longPressRef.current !== null) return;
    setHoldingEnd(true);
    longPressRef.current = window.setTimeout(endSession, LONG_PRESS_MS);
  }

  function cancelLongPress() {
    if (longPressRef.current !== null) window.clearTimeout(longPressRef.current);
    longPressRef.current = null;
    setHoldingEnd(false);
  }

  function leaveImmersive() {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    onExit();
  }

  async function saveMemo() {
    const value = memo.trim();
    if (!value || !recordId) return;
    setSavingMemo(true);
    setMemoError(null);
    const response = await fetch(`/api/focus/sessions/${recordId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memo: value }),
    }).catch(() => null);
    setSavingMemo(false);
    if (!response?.ok) {
      setMemoError("备忘录保存失败，请重试。");
      return;
    }
    leaveImmersive();
  }

  if (!hydrated) return null;

  const currentSessionTomatoes = Math.floor(elapsedSeconds / 900);
  const visibleWeeklyTomatoes = weeklyTomatoes + (weeklyRewardApplied ? 0 : currentSessionTomatoes);

  return (
    <div className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden px-5 text-white">
      <TomatoPhysics count={visibleWeeklyTomatoes} color={tomatoStyle.color} accent={tomatoStyle.accent} />
      <div className="relative z-10 flex flex-col items-center">
      <div className="mb-8 flex items-center rounded-full border border-white/10 bg-black/12 p-1 backdrop-blur-xl">
        {(["up", "down"] as const).map((item) => (
          <button key={item} type="button" disabled={!editing} onClick={() => selectDirection(item)} className={cn("rounded-full px-5 py-2 text-xs font-medium transition disabled:cursor-default", direction === item ? "bg-white/14 text-white" : "text-white/38 hover:text-white/70")}>
            {item === "up" ? "正计时" : "倒计时"}
          </button>
        ))}
      </div>

      <div onWheel={onTimeWheel} title={editing ? "上下滚动调整时间" : undefined} className={cn("font-mono text-[clamp(4rem,14vw,11rem)] font-light leading-none tracking-[-0.08em] tabular-nums text-white drop-shadow-2xl", editing && "cursor-ns-resize")}>
        {formatTime(displaySeconds)}
      </div>

      <div className="mt-10 flex items-center justify-center gap-4">
        <button type="button" onClick={startOrPause} disabled={completed || (direction === "down" && targetMinutes < 1)} className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-2xl shadow-primary/25 transition hover:scale-105 active:scale-95 disabled:opacity-35" aria-label={isRunning ? "暂停" : "开始"}>
          {isRunning ? <Pause className="size-7" weight="fill" /> : completed ? <Check className="size-7" weight="bold" /> : <Play className="ml-1 size-7" weight="fill" />}
        </button>
        <button
          type="button"
          onPointerDown={beginLongPress}
          onPointerUp={cancelLongPress}
          onPointerLeave={cancelLongPress}
          onPointerCancel={cancelLongPress}
          onContextMenu={(event) => event.preventDefault()}
          className={cn("grid size-14 touch-none place-items-center rounded-full border border-white/18 bg-white/7 text-white/58 transition duration-700 hover:bg-white/12 hover:text-white", holdingEnd && "scale-90 border-red-300/70 bg-red-400/18 text-red-100")}
          aria-label="长按结束专注"
        >
          <Square className="size-5" weight="fill" />
        </button>
      </div>
      </div>

      {memoOpen && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-black/36 p-5 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/14 bg-background/92 p-5 text-left shadow-2xl">
            <h2 className="text-lg font-semibold">这次专注做了什么？</h2>
            <p className="mt-1 text-xs text-white/42">写一个简短事项，稍后会显示在日历时间轴里。</p>
            <textarea autoFocus value={memo} onChange={(event) => setMemo(event.target.value.slice(0, 120))} placeholder="例如：复习第三章、完成报告初稿" className="mt-5 min-h-28 w-full resize-none rounded-xl border border-white/12 bg-white/7 p-3 text-sm leading-6 text-white outline-none placeholder:text-white/28 focus:border-primary/45" />
            {memoError && <p className="mt-2 text-xs text-red-300">{memoError}</p>}
            <div className="mt-5 flex items-center justify-end gap-2">
              <button type="button" onClick={leaveImmersive} className="rounded-full px-4 py-2 text-xs text-white/45 transition hover:bg-white/8 hover:text-white">暂不填写</button>
              <button type="button" onClick={() => void saveMemo()} disabled={savingRecord || savingMemo || !recordId || !memo.trim()} className="rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-40">
                {savingRecord ? "正在保存记录…" : savingMemo ? "正在保存…" : "保存事项"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
