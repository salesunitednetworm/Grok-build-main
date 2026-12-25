"use client";

import { formatPayback } from "@/lib/roi";
import { money } from "@/lib/format";
import type { RoiInput, RoiResult } from "@/lib/types";

function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-sm">
        <span>{label}</span>
        <strong>{display}</strong>
      </span>
      <input
        className="range mt-2"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function RoiPanel({
  value,
  onChange,
  result,
}: {
  value: RoiInput;
  onChange: (value: RoiInput) => void;
  result: RoiResult;
}) {
  return (
    <section id="roi" className="panel p-5 sm:p-7">
      <p className="kicker">Revenue recovery calculator</p>
      <h2 className="display mt-2 text-4xl">Put a monthly number on the leak.</h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
        Missed-call leak uses 4.33 weeks per month and the shop&apos;s close rate. Sitting quotes are treated as a
        book, with 25% modeled as closable this month if someone actually follows up. Recovery rates stay
        conservative: 42% of missed-call leak and 38% of quote leak.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          <Slider
            label="Missed calls per week"
            value={value.missedCallsPerWeek}
            min={1}
            max={40}
            step={1}
            display={String(value.missedCallsPerWeek)}
            onChange={(missedCallsPerWeek) => onChange({ ...value, missedCallsPerWeek })}
          />
          <Slider
            label="Unclosed quotes in the inbox"
            value={value.unclosedQuotes}
            min={0}
            max={80}
            step={1}
            display={String(value.unclosedQuotes)}
            onChange={(unclosedQuotes) => onChange({ ...value, unclosedQuotes })}
          />
          <Slider
            label="Average job ticket"
            value={value.avgTicket}
            min={250}
            max={18000}
            step={50}
            display={money(value.avgTicket)}
            onChange={(avgTicket) => onChange({ ...value, avgTicket })}
          />
          <Slider
            label="Close rate"
            value={value.closeRate}
            min={10}
            max={70}
            step={1}
            display={`${value.closeRate}%`}
            onChange={(closeRate) => onChange({ ...value, closeRate })}
          />
        </div>

        <div className="grid gap-3">
          <Metric label="Monthly leaked revenue" value={money(result.monthlyLeaked)} hint="Missed calls plus quotes that go cold" />
          <Metric
            label="Conservative monthly recovered"
            value={money(result.monthlyRecovered)}
            hint={`${money(result.recoveredFromCalls)} from rescued calls · ${money(result.recoveredFromQuotes)} from revived quotes`}
          />
          <Metric
            label="Core plan payback"
            value={formatPayback(result.corePaybackMonths)}
            hint="$5,000 setup after the $1,200 monthly fee"
          />
          <Metric
            label="Full suite payback"
            value={formatPayback(result.fullPaybackMonths)}
            hint="$8,000 setup after the $2,000 monthly fee"
          />
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
      <p className="kicker">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-sm text-[var(--muted)]">{hint}</p>
    </div>
  );
}
