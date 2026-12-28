"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarBoard } from "@/components/calendar-board";
import { PhoneThread } from "@/components/phone-thread";
import { addSeconds, clock, money, moneyRange } from "@/lib/format";
import { confirmationForSlot } from "@/lib/simulate-inbound";
import { getTrade } from "@/lib/trades";
import type { Brand, InboundRun } from "@/lib/types";

type Pace = "live" | "quick";

const STEPS = [
  { id: "call", label: "Missed call captured", at: 0 },
  { id: "sms", label: "Instant SMS rescue", at: 8 },
  { id: "intake", label: "AI intake and score", at: 32 },
  { id: "estimate", label: "Estimate draft for approval", at: 40 },
  { id: "book", label: "Appointment booking", at: 48 },
];

export function PipelineStudio({ brand }: { brand: Brand }) {
  const trade = getTrade(brand.trade);
  const [presetId, setPresetId] = useState(trade.inboundPresets[0].id);
  const [inquiry, setInquiry] = useState(trade.inboundPresets[0].inquiry);
  const [pace, setPace] = useState<Pace>("live");
  const [run, setRun] = useState<InboundRun | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [approved, setApproved] = useState(false);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    if (!running || !run) return;
    const speed = pace === "quick" ? 4 : 1;
    const started = performance.now() - elapsed * 1000;
    const timer = window.setInterval(() => {
      const next = ((performance.now() - started) / 1000) * speed;
      setElapsed(next);
      if (next >= 56) {
        setRunning(false);
        setElapsed(56);
      }
    }, 120);
    return () => window.clearInterval(timer);
    // elapsed is only the resume point when the effect starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, run, pace]);

  const smsVisible = useMemo(() => {
    if (!run) return 0;
    return run.sms.filter((message) => elapsed >= message.offsetSec).length;
  }, [elapsed, run]);

  const confirmation = run && slotId ? confirmationForSlot(run, slotId) : null;

  async function start() {
    setError("");
    setApproved(false);
    setSlotId(null);
    setBooked(false);
    setElapsed(0);
    const response = await fetch("/api/simulate/inbound", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        trade: brand.trade,
        companyName: brand.companyName.trim(),
        city: brand.city.trim(),
        presetId,
        inquiry,
      }),
    });
    const data = (await response.json()) as InboundRun & { error?: string };
    if (!response.ok) {
      setError(data.error || "The rescue could not start. Check the company name and city, then try again.");
      return;
    }
    setRun(data);
    setRunning(true);
  }

  function choosePreset(id: string) {
    const preset = trade.inboundPresets.find((item) => item.id === id);
    if (!preset) return;
    setPresetId(id);
    setInquiry(preset.inquiry);
  }

  return (
    <section id="pipeline" className="panel p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">Missed-call rescue</p>
          <h2 className="display mt-2 text-4xl">Watch a missed call become a booked visit.</h2>
        </div>
        <div className="flex gap-2">
          <button type="button" className={`chip ${pace === "live" ? "is-on" : ""}`} onClick={() => setPace("live")}>
            Live pace
          </button>
          <button type="button" className={`chip ${pace === "quick" ? "is-on" : ""}`} onClick={() => setPace("quick")}>
            Boardroom pace
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-sm font-semibold">Homeowner inquiry</p>
          <div className="preset-row mt-3">
            {trade.inboundPresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`chip ${presetId === preset.id ? "is-on" : ""}`}
                onClick={() => choosePreset(preset.id)}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <label className="mt-3 block text-sm text-[var(--muted)]">
            Inquiry details
            <textarea
              className="field inquiry mt-1"
              value={inquiry}
              maxLength={800}
              rows={5}
              onChange={(event) => {
                setInquiry(event.target.value);
                setPresetId("");
              }}
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-primary"
              onClick={start}
              disabled={running || brand.companyName.trim().length < 2 || brand.city.trim().length < 2}
            >
              {run ? "Run again" : "Start the rescue"}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={!run}
              onClick={() => {
                setElapsed(56);
                setRunning(false);
              }}
            >
              Skip to booking
            </button>
          </div>
          {brand.companyName.trim().length < 2 || brand.city.trim().length < 2 ? (
            <p className="mt-3 text-sm text-[var(--muted)]">Enter a company name and city to start the rescue.</p>
          ) : null}
          {error ? <p className="mt-3 text-sm text-[var(--bad)]">{error}</p> : null}

          <ol className="mt-6 space-y-3">
            {STEPS.map((step) => {
              const on = Boolean(run) && elapsed >= step.at;
              return (
                <li key={step.id} className="flex items-start gap-3">
                  <span className={`timeline-dot mt-1.5 ${on ? "on" : ""}`} />
                  <div>
                    <p className="text-sm font-medium">{step.label}</p>
                    <p className="font-mono text-xs text-[var(--muted)]">
                      {run ? clock(addSeconds(run.startedAt, step.at)) : "Waiting"}
                      {on ? " · complete" : ""}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="space-y-4">
          {run ? (
            <PhoneThread
              companyName={brand.companyName}
              homeowner={run.homeowner}
              startedAt={run.startedAt}
              messages={run.sms}
              visibleCount={smsVisible}
            />
          ) : (
            <div className="rounded-[28px] border border-dashed border-[var(--line-strong)] p-8 text-sm leading-6 text-[var(--muted)]">
              Start the rescue to open the homeowner text thread. The first message leaves in under 15 seconds, branded as{" "}
              {brand.companyName || "the shop"}.
            </div>
          )}
        </div>
      </div>

      {run && elapsed >= 32 ? (
        <div className="reveal mt-6 grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="kicker">AI lead intake</p>
              <span className={`text-sm font-bold score-${run.intake.score.toLowerCase()}`}>{run.intake.score}</span>
            </div>
            <h3 className="mt-2 text-xl font-semibold">{run.intake.jobType}</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {run.intake.urgency} · {run.intake.property}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              {run.intake.extracted.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs text-[var(--muted)]">{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-4 space-y-2 text-sm leading-6 text-[var(--muted)]">
              {run.intake.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </article>

          {elapsed >= 40 ? (
            <article className="reveal rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
              <p className="kicker">Branded estimate draft</p>
              <h3 className="mt-2 text-xl font-semibold">{run.estimate.title}</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">{run.estimate.scope}</p>
              <p className="mt-3 text-2xl font-semibold">
                {run.estimate.high === 0 ? "Inspection first" : moneyRange(run.estimate.low, run.estimate.high)}
              </p>
              <ul className="mt-4 space-y-2">
                {run.estimate.lines.map((line) => (
                  <li key={line.item} className="flex items-start justify-between gap-3 border-t border-[var(--line)] pt-2 text-sm">
                    <span>
                      <strong>{line.item}</strong>
                      <span className="mt-0.5 block text-[var(--muted)]">{line.detail}</span>
                    </span>
                    <span className="whitespace-nowrap">{line.high === 0 ? money(0) : moneyRange(line.low, line.high)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-5 text-[var(--muted)]">{run.estimate.notes}</p>
              <div className="mt-4 rounded-xl border border-[var(--warn)]/40 bg-[var(--accent-soft)] p-3">
                <p className="text-sm font-semibold">Human approval gate</p>
                <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                  Nothing goes to the homeowner until {brand.companyName} approves the range.
                </p>
                <button
                  type="button"
                  className="btn btn-primary mt-3"
                  disabled={approved}
                  onClick={() => setApproved(true)}
                >
                  {approved ? "Approved for booking" : "Approve estimate range"}
                </button>
              </div>
            </article>
          ) : null}
        </div>
      ) : null}

      {run && elapsed >= 48 ? (
        <div className="reveal mt-6 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
          <p className="kicker">Live appointment booking</p>
          <h3 className="mt-2 text-xl font-semibold">
            {approved ? "Pick a window the homeowner can take." : "Approve the estimate to unlock the calendar."}
          </h3>
          <div className="mt-4">
            <CalendarBoard slots={run.slots} selectedId={slotId} onSelect={setSlotId} disabled={!approved || booked} />
          </div>
          <button
            type="button"
            className="btn btn-primary mt-4"
            disabled={!approved || !slotId || booked}
            onClick={() => setBooked(true)}
          >
            {booked ? "Appointment confirmed" : "Confirm appointment"}
          </button>
          {booked && confirmation ? (
            <div className="reveal mt-4 grid gap-3 lg:grid-cols-2">
              <div className="rounded-xl border border-[var(--line)] p-3 text-sm leading-6">
                <p className="kicker">Confirmation SMS</p>
                <p className="mt-2">{confirmation.sms}</p>
              </div>
              <div className="rounded-xl border border-[var(--line)] p-3 text-sm leading-6">
                <p className="kicker">{confirmation.emailSubject}</p>
                <p className="mt-2 whitespace-pre-wrap">{confirmation.emailBody}</p>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
