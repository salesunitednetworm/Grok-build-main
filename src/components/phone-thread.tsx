"use client";

import { addSeconds, clock } from "@/lib/format";
import type { SmsMessage } from "@/lib/types";

export function PhoneThread({
  companyName,
  homeowner,
  startedAt,
  messages,
  visibleCount,
}: {
  companyName: string;
  homeowner: string;
  startedAt: string;
  messages: SmsMessage[];
  visibleCount: number;
}) {
  const shown = messages.slice(0, visibleCount);

  return (
    <div className="phone" aria-label="Homeowner text thread">
      <div className="phone-screen">
        <div className="flex items-center justify-between px-4 pb-2 pt-3 text-[11px] text-white/70">
          <span>{clock(startedAt).replace(/:\d\d\s/, " ")}</span>
          <span className="h-4 w-16 rounded-full bg-black" />
          <span>5G</span>
        </div>
        <div className="border-b border-white/10 px-4 pb-3">
          <p className="text-[11px] uppercase tracking-[0.14em] text-white/45">Messages</p>
          <p className="truncate text-sm font-semibold">{companyName}</p>
          <p className="truncate text-xs text-white/55">{homeowner}</p>
        </div>
        <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-3 py-3">
          {shown.length === 0 ? (
            <p className="m-auto max-w-[220px] text-center text-xs leading-5 text-white/45">
              Missed call logged. The rescue text leaves in a few seconds.
            </p>
          ) : (
            shown.map((message) => (
              <div
                key={message.id}
                className={`bubble ${message.from === "system" ? "bubble-system" : "bubble-homeowner"}`}
              >
                <p>{message.text}</p>
                <p className="mt-1 text-[10px] text-white/45">{clock(addSeconds(startedAt, message.offsetSec))}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
