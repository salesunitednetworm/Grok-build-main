"use client";

import { useEffect, useState } from "react";
import { CalendarBoard } from "@/components/calendar-board";
import { PhoneThread } from "@/components/phone-thread";
import { money, shortDate } from "@/lib/format";
import { revivalConfirmationForSlot } from "@/lib/simulate-revival";
import { getTrade } from "@/lib/trades";
import type { Brand, RevivalRun } from "@/lib/types";

export function RevivalStudio({ brand }: { brand: Brand }) {
  const trade = getTrade(brand.trade);
  const [presetId, setPresetId] = useState(trade.deadQuotes[0].id);
  const [customer, setCustomer] = useState(trade.deadQuotes[0].customer);
  const [job, setJob] = useState(trade.deadQuotes[0].job);
  const [amount, setAmount] = useState(String(trade.deadQuotes[0].amount));
  const [ageDays, setAgeDays] = useState(String(trade.deadQuotes[0].ageDays));
  const [run, setRun] = useState<RevivalRun | null>(null);
  const [activeDay, setActiveDay] = useState<number>(1);
  const [error, setError] = useState("");
  const [recovering, setRecovering] = useState(false);
  const [smsCount, setSmsCount] = useState(0);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    if (!recovering || !run) return;
    const timers = run.recoverySms.map((message, index) =>
      window.setTimeout(() => setSmsCount(index + 1), message.offsetSec * 350),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [recovering, run]);

  function loadPreset(id: string) {
    const preset = trade.deadQuotes.find((item) => item.id === id);
    if (!preset) return;
    setPresetId(id);
    setCustomer(preset.customer);
    setJob(preset.job);
    setAmount(String(preset.amount));
    setAgeDays(String(preset.ageDays));
  }

  async function generate() {
    setError("");
    setRecovering(false);
    setSmsCount(0);
    setSlotId(null);
    setBooked(false);
    const response = await fetch("/api/simulate/revival", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        trade: brand.trade,
        companyName: brand.companyName.trim(),
        city: brand.city.trim(),
        presetId,
        customer,
        job,
        amount: Number(amount),
        ageDays: Number(ageDays),
      }),
    });
    const data = (await response.json()) as RevivalRun & { error?: string };
    if (!response.ok) {
      setError(data.error || "The revival sequence could not be built.");
      return;
    }
    setRun(data);
    setActiveDay(1);
  }

  const active = run?.touches.find((touch) => touch.day === activeDay) ?? run?.touches[0];
  const confirmation = run && slotId ? revivalConfirmationForSlot(run, slotId) : null;

  return (
    <section id="revival" className="panel p-5 sm:p-7">
      <p className="kicker">Dead-quote revival</p>
      <h2 className="display mt-2 max-w-3xl text-4xl">A 30-day sequence that reopens the file and books the work.</h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
        Load a quote that has been sitting for weeks, or type the customer, job, and amount. Every touch is rewritten
        for {brand.companyName} in {brand.city}.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {trade.deadQuotes.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`chip ${presetId === preset.id ? "is-on" : ""}`}
            onClick={() => loadPreset(preset.id)}
          >
            {preset.customer} · {money(preset.amount)} · {preset.ageDays} days
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm text-[var(--muted)]">
          Customer
          <input className="field mt-1" value={customer} onChange={(event) => { setCustomer(event.target.value); setPresetId(""); }} />
        </label>
        <label className="text-sm text-[var(--muted)]">
          Job
          <input className="field mt-1" value={job} onChange={(event) => { setJob(event.target.value); setPresetId(""); }} />
        </label>
        <label className="text-sm text-[var(--muted)]">
          Quote amount
          <input className="field mt-1" inputMode="numeric" value={amount} onChange={(event) => { setAmount(event.target.value); setPresetId(""); }} />
        </label>
        <label className="text-sm text-[var(--muted)]">
          Days sitting
          <input className="field mt-1" inputMode="numeric" value={ageDays} onChange={(event) => { setAgeDays(event.target.value); setPresetId(""); }} />
        </label>
      </div>

      <button
        type="button"
        className="btn btn-primary mt-4"
        onClick={generate}
        disabled={brand.companyName.trim().length < 2 || brand.city.trim().length < 2}
      >
        Build the 30-day sequence
      </button>
      {brand.companyName.trim().length < 2 || brand.city.trim().length < 2 ? (
        <p className="mt-3 text-sm text-[var(--muted)]">Enter a company name and city to build the sequence.</p>
      ) : null}
      {error ? <p className="mt-3 text-sm text-[var(--bad)]">{error}</p> : null}

      {run ? (
        <div className="reveal mt-6 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-2">
            <p className="text-sm text-[var(--muted)]">
              Quoted {shortDate(run.quoteDate)} · {run.ageDays} days cold · {money(run.amount)}
            </p>
            {run.touches.map((touch) => (
              <button
                key={touch.day}
                type="button"
                className={`w-full rounded-2xl border p-3 text-left ${
                  activeDay === touch.day ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-[var(--line)] bg-[var(--bg)]"
                }`}
                onClick={() => setActiveDay(touch.day)}
              >
                <p className="kicker">
                  Day {touch.day} · {touch.channel === "sms" ? "Text" : touch.channel === "email" ? "Email" : "Owner call"}
                </p>
                <p className="mt-1 font-semibold">{touch.title}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">{touch.preview}</p>
              </button>
            ))}
          </div>
          <article className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
            <p className="kicker">Preview · Day {active?.day}</p>
            <h3 className="mt-2 text-xl font-semibold">{active?.title}</h3>
            {active?.subject ? <p className="mt-2 text-sm font-medium">{active.subject}</p> : null}
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{active?.body}</p>
            <button
              type="button"
              className="btn btn-primary mt-5"
              onClick={() => {
                setSmsCount(0);
                setRecovering(true);
              }}
            >
              Simulate the homeowner coming back
            </button>
          </article>
        </div>
      ) : null}

      {run && recovering ? (
        <div className="reveal mt-6 grid gap-5 lg:grid-cols-[320px_1fr]">
          <PhoneThread
            companyName={brand.companyName}
            homeowner={run.customer}
            startedAt={run.startedAt}
            messages={run.recoverySms}
            visibleCount={smsCount}
          />
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
            <p className="kicker">Recovery booking</p>
            <h3 className="mt-2 text-xl font-semibold">
              {smsCount >= 3 ? "Put the revived job on the calendar." : "Waiting for the homeowner reply…"}
            </h3>
            <div className="mt-4">
              <CalendarBoard
                slots={run.slots}
                selectedId={slotId}
                onSelect={setSlotId}
                disabled={smsCount < 3 || booked}
              />
            </div>
            <button
              type="button"
              className="btn btn-primary mt-4"
              disabled={!slotId || booked || smsCount < 3}
              onClick={() => setBooked(true)}
            >
              {booked ? "Revival booked" : "Confirm revived appointment"}
            </button>
            {booked && confirmation ? (
              <div className="mt-4 space-y-3 text-sm leading-6">
                <p>{confirmation.sms}</p>
                <p className="whitespace-pre-wrap text-[var(--muted)]">{confirmation.emailBody}</p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
