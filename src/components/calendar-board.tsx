"use client";

import type { CalendarSlot } from "@/lib/types";

export function CalendarBoard({
  slots,
  selectedId,
  onSelect,
  disabled,
}: {
  slots: CalendarSlot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  disabled?: boolean;
}) {
  const days = [...new Set(slots.map((slot) => slot.dayLabel))];

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {days.map((day) => (
        <div key={day} className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
          <p className="mb-2 text-sm font-semibold">{day}</p>
          <div className="flex flex-wrap gap-2">
            {slots
              .filter((slot) => slot.dayLabel === day)
              .map((slot) => {
                const on = selectedId === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    className={`chip ${on ? "is-on" : ""}`}
                    aria-pressed={on}
                    disabled={disabled}
                    onClick={() => onSelect(slot.id)}
                  >
                    {slot.timeLabel}
                  </button>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}
