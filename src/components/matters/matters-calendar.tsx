"use client";
/* eslint-disable react-hooks/set-state-in-effect -- month changes load the corresponding authenticated records */

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarBlank, CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type FocusRecord = { id: string; date: string; totalMinutes: number; subject: string | null };
const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];
const COLORS = [
  ["rgba(244,114,182,.74)", "rgba(251,207,232,.95)"],
  ["rgba(56,189,248,.68)", "rgba(186,230,253,.95)"],
  ["rgba(74,222,128,.66)", "rgba(187,247,208,.95)"],
  ["rgba(250,204,21,.66)", "rgba(254,240,138,.95)"],
  ["rgba(167,139,250,.72)", "rgba(221,214,254,.95)"],
  ["rgba(251,146,60,.7)", "rgba(254,215,170,.95)"],
] as const;

export function MattersCalendar() {
  const today = useMemo(() => new Date(), []);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [records, setRecords] = useState<FocusRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileTimelineOpen, setMobileTimelineOpen] = useState(false);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    const response = await fetch(`/api/focus/sessions?month=${year}-${String(month).padStart(2, "0")}`);
    if (response.ok) {
      const data = await response.json() as { records: FocusRecord[] };
      setRecords(data.records);
    } else {
      setRecords([]);
    }
    setLoading(false);
  }, [month, year]);

  useEffect(() => { void loadRecords(); }, [loadRecords]);

  const daysInMonth = new Date(year, month, 0).getDate();
  const leadingBlanks = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const yearOptions = Array.from({ length: 11 }, (_, index) => today.getFullYear() - 7 + index);
  const selectedRecords = records.filter((record) => {
    const date = new Date(record.date);
    return date.getFullYear() === year && date.getMonth() + 1 === month && date.getDate() === selectedDay;
  });

  function chooseDay(day: number) {
    setSelectedDay(day);
    setMobileTimelineOpen(true);
  }

  function changeMonth(delta: number) {
    const date = new Date(year, month - 1 + delta, 1);
    setYear(date.getFullYear());
    setMonth(date.getMonth() + 1);
    setSelectedDay(1);
  }

  return (
    <main className="mx-auto min-h-[100dvh] w-full max-w-7xl px-4 pb-28 pt-24 text-white md:px-8 lg:flex lg:h-[100dvh] lg:min-h-0 lg:flex-col lg:overflow-hidden lg:pb-6 lg:pt-6">
      <header className="mb-6 shrink-0">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary/70">Focus timeline</p>
        <h1 className="mt-2 text-3xl font-semibold">事项</h1>
        <p className="mt-2 text-sm text-white/45">从日历回看每段专注时间，以及当时完成的事情。</p>
      </header>

      <div className="grid gap-5 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(340px,.88fr)_minmax(500px,1.12fr)] lg:overflow-hidden">
        <section className="rounded-3xl border border-white/12 bg-white/[0.045] p-4 shadow-2xl backdrop-blur-md md:p-5 lg:min-h-0 lg:overflow-y-auto">
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={() => changeMonth(-1)} className="grid size-9 place-items-center rounded-full text-white/52 transition hover:bg-white/10 hover:text-white" aria-label="上个月"><CaretLeft className="size-4" /></button>
            <div className="flex items-center gap-2">
              <select value={year} onChange={(event) => { setYear(Number(event.target.value)); setSelectedDay(1); }} className="rounded-full border border-white/10 bg-black/18 px-3 py-2 text-sm outline-none">
                {yearOptions.map((value) => <option key={value} value={value}>{value} 年</option>)}
              </select>
              <select value={month} onChange={(event) => { setMonth(Number(event.target.value)); setSelectedDay(1); }} className="rounded-full border border-white/10 bg-black/18 px-3 py-2 text-sm outline-none">
                {Array.from({ length: 12 }, (_, index) => index + 1).map((value) => <option key={value} value={value}>{value} 月</option>)}
              </select>
            </div>
            <button type="button" onClick={() => changeMonth(1)} className="grid size-9 place-items-center rounded-full text-white/52 transition hover:bg-white/10 hover:text-white" aria-label="下个月"><CaretRight className="size-4" /></button>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((day) => <div key={day} className="py-2 text-[11px] text-white/34">{day}</div>)}
            {Array.from({ length: leadingBlanks }, (_, index) => <div key={`blank-${index}`} />)}
            {Array.from({ length: daysInMonth }, (_, index) => index + 1).map((day) => {
              const dayRecords = records.filter((record) => new Date(record.date).getDate() === day);
              const active = day === selectedDay;
              const isToday = year === today.getFullYear() && month === today.getMonth() + 1 && day === today.getDate();
              return (
                <button key={day} type="button" onClick={() => chooseDay(day)} className={cn("relative aspect-square rounded-2xl text-sm transition", active ? "bg-primary text-primary-foreground" : "text-white/68 hover:bg-white/9 hover:text-white", isToday && !active && "ring-1 ring-primary/55")}>
                  {day}
                  {dayRecords.length > 0 && <span className={cn("absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full", active ? "bg-primary-foreground" : "bg-primary")} />}
                </button>
              );
            })}
          </div>
          {loading && <p className="mt-4 text-center text-xs text-white/32">正在读取事项…</p>}
        </section>

        <section className="hidden min-h-0 overflow-hidden rounded-3xl border border-white/12 bg-white/[0.04] p-5 shadow-2xl backdrop-blur-md lg:block">
          <Timeline year={year} month={month} day={selectedDay} records={selectedRecords} />
        </section>
      </div>

      {mobileTimelineOpen && (
        <div className="fixed inset-0 z-[70] bg-black/55 p-3 pt-16 backdrop-blur-sm lg:hidden" onClick={() => setMobileTimelineOpen(false)}>
          <div className="relative mx-auto h-full max-w-xl overflow-hidden rounded-3xl border border-white/12 bg-background p-4 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setMobileTimelineOpen(false)} className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-white/8 text-white/62" aria-label="关闭"><X className="size-4" /></button>
            <Timeline year={year} month={month} day={selectedDay} records={selectedRecords} />
          </div>
        </div>
      )}
    </main>
  );
}

function Timeline({ year, month, day, records }: { year: number; month: number; day: number; records: FocusRecord[] }) {
  const rowHeight = 54;
  const pixelsPerMinute = rowHeight / 60;
  const dayStart = new Date(year, month - 1, day).getTime();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mb-4 flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-xl bg-primary/14 text-primary"><CalendarBlank className="size-5" /></span>
        <div><h2 className="font-semibold">{month} 月 {day} 日</h2><p className="text-xs text-white/38">{records.length} 个专注时段</p></div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl border border-white/8 bg-black/10">
        <div className="relative" style={{ height: 24 * rowHeight }}>
          {Array.from({ length: 24 }, (_, hour) => (
            <div key={hour} className="absolute inset-x-0 flex border-t border-white/[0.065]" style={{ top: hour * rowHeight, height: rowHeight }}>
              <span className="w-14 shrink-0 -translate-y-2 px-2 text-right text-[10px] tabular-nums text-white/30">{String(hour).padStart(2, "0")}:00</span>
            </div>
          ))}
          {records.map((record) => {
            const endMinute = Math.max(0, Math.min(1440, (new Date(record.date).getTime() - dayStart) / 60000));
            const startMinute = Math.max(0, endMinute - record.totalMinutes);
            const duration = Math.max(1, endMinute - startMinute);
            const colors = COLORS[stableColorIndex(record.id)];
            return (
              <div key={record.id} title={`专注 ${Math.round(record.totalMinutes)} 分钟 · ${formatClock(startMinute)}–${formatClock(endMinute)}`} className="group absolute left-16 right-3 rounded-[5px] border border-white/16 px-2 py-1.5 shadow-lg" style={{ top: startMinute * pixelsPerMinute, minHeight: 28, height: Math.max(28, duration * pixelsPerMinute), background: colors[0], color: colors[1] }}>
                <p className="truncate pr-16 text-xs font-semibold">{record.subject || "未填写事项"}</p>
                <span className="pointer-events-none absolute right-1.5 top-1.5 rounded bg-black/28 px-1.5 py-0.5 text-[10px] font-medium opacity-0 transition-opacity group-hover:opacity-100">{Math.round(record.totalMinutes)} 分钟</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function stableColorIndex(value: string) {
  let hash = 0;
  for (const character of value) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return hash % COLORS.length;
}

function formatClock(minutes: number) {
  const safe = Math.max(0, Math.min(1440, Math.round(minutes)));
  const hour = Math.floor(safe / 60) % 24;
  const minute = safe % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}
