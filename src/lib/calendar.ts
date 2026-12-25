import type { CalendarSlot } from "./types";

const TIMES = [
  { hour: 8, minute: 30, label: "8:30 AM" },
  { hour: 11, minute: 0, label: "11:00 AM" },
  { hour: 14, minute: 30, label: "2:30 PM" },
  { hour: 16, minute: 30, label: "4:30 PM" },
];

function nextBusinessDays(from: Date, count: number): Date[] {
  const days: Date[] = [];
  const cursor = new Date(from);
  cursor.setHours(12, 0, 0, 0);
  cursor.setDate(cursor.getDate() + 1);
  while (days.length < count) {
    const weekday = cursor.getDay();
    if (weekday !== 0 && weekday !== 6) {
      days.push(new Date(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export function buildSlots(startedAt: string): CalendarSlot[] {
  const start = new Date(startedAt);
  const days = nextBusinessDays(start, 4);
  const slots: CalendarSlot[] = [];
  days.forEach((day, dayIndex) => {
    const dayLabel = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(day);
    TIMES.forEach((time, timeIndex) => {
      if (dayIndex === 0 && timeIndex === 3) return;
      const when = new Date(day);
      when.setHours(time.hour, time.minute, 0, 0);
      slots.push({
        id: `${dayIndex}-${timeIndex}`,
        dayLabel,
        timeLabel: time.label,
        iso: when.toISOString(),
      });
    });
  });
  return slots;
}

export function slotLabel(slot: CalendarSlot): string {
  return `${slot.dayLabel} at ${slot.timeLabel}`;
}
