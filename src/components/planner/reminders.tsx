"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { fmtTime, todayYmd, toMin, useOccurrences } from "./lib";

/**
 * Block reminders while Raynuc is open: a browser notification when permission was granted,
 * otherwise an in-app toast. (No push service, so nothing fires when every tab is closed.)
 */
export function PlannerReminders() {
  const today = todayYmd();
  const q = useOccurrences(today, today);
  const fired = useRef(new Set<string>());

  useEffect(() => {
    const timers: number[] = [];
    const now = new Date();
    const nowMs = now.getTime();
    for (const b of q.data ?? []) {
      if (b.reminder_minutes == null || b.status !== "planned") continue;
      const key = `${b.id}|${b.date}`;
      if (fired.current.has(key)) continue;
      const at = new Date(now);
      at.setHours(0, toMin(b.start_time) - b.reminder_minutes, 0, 0);
      const wait = at.getTime() - nowMs;
      if (wait < -60_000 || wait > 12 * 3600_000) continue;
      timers.push(
        window.setTimeout(() => {
          fired.current.add(key);
          const body = b.reminder_minutes ? `Starts at ${fmtTime(b.start_time)} (in ${b.reminder_minutes} min)` : `Starting now, until ${fmtTime(b.end_time)}`;
          try {
            if ("Notification" in window && Notification.permission === "granted" && document.visibilityState !== "visible") {
              new Notification(b.title, { body, icon: "/raynuc-mark.png", tag: key });
              return;
            }
          } catch {
            /* some mobile browsers only allow notifications from a service worker */
          }
          toast(b.title, { description: body, duration: 15_000 });
        }, Math.max(0, wait)),
      );
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [q.data]);

  return null;
}
