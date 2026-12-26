"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  Wand2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Eyebrow } from "@/components/UiPrimitives";
import { useDraft } from "@/components/DraftProvider";
import { TRAFFIC_PRESETS, WORKLOAD_TEMPLATES } from "@/lib/presets";
import { computeTrafficStats } from "@/lib/engine";
import { cn, formatHour, formatINR } from "@/lib/format";
import type { AppCategory, WorkloadType } from "@/lib/types";

const STEPS = [
  { id: 1, title: "Workload Details" },
  { id: 2, title: "24-Hour Traffic" },
  { id: 3, title: "Infrastructure" },
  { id: 4, title: "Review & Generate" },
];

export default function AdvisorPage() {
  const router = useRouter();
  const { workload, setWorkload, updateWorkload } = useDraft();
  const [step, setStep] = useState(1);
  const [nlPrompt, setNlPrompt] = useState("");
  const [parsing, setParsing] = useState(false);
  const [parseNotice, setParseNotice] = useState<string | null>(null);

  const stats = computeTrafficStats(workload.hourlyRps);

  const handleAutoFill = async () => {
    if (!nlPrompt.trim()) return;
    setParsing(true);
    setParseNotice(null);
    try {
      const res = await fetch("/api/parse-workload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: nlPrompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Parse failed");
      if (data.workload) {
        updateWorkload(data.workload);
      }
      setParseNotice(data.message ?? "Workload fields populated automatically.");
    } catch (err) {
      setParseNotice(
        err instanceof Error ? err.message : "Could not parse description."
      );
    } finally {
      setParsing(false);
    }
  };

  const setHourRps = (hour: number, value: number) => {
    const next = [...workload.hourlyRps];
    next[hour] = Math.max(0, Math.min(50000, Number(value) || 0));
    updateWorkload({ hourlyRps: next });
  };

  return (
    <AppShell>
      <div className="border-b border-[#F2EEE6]/[0.08] pb-6">
        <Eyebrow>CLOUD ADVISOR</Eyebrow>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
          Workload Assessment
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#A6A098]">
          Model your application profile, 24-hour request curve, storage, and
          residency constraints to generate an explainable cloud recommendation.
        </p>
      </div>

      {/* Plain-English Workload Parser */}
      <div className="cw-panel mt-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFB547]">
            <Wand2 className="h-3.5 w-3.5 text-[#FF5722]" />
            <span>Bonus D · Plain-English Workload Parser</span>
          </div>
          <span className="rounded-[2px] border border-[#F2EEE6]/15 bg-[#141414] px-2 py-0.5 font-mono text-[10px] text-[#A6A098]">
            Optional · Card-Free Fallback
          </span>
        </div>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={nlPrompt}
            onChange={(e) => setNlPrompt(e.target.value)}
            placeholder='e.g. "An e-commerce app with 5000 users, 600 peak RPS, 800 GB storage, flash sales..."'
            className="flex-1 rounded-sm border border-[#F2EEE6]/15 bg-[#121212] px-3.5 py-2.5 text-sm text-[#F2EEE6] placeholder-[#736E68] focus:border-[#FF5722] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAutoFill}
            disabled={parsing || !nlPrompt.trim()}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm bg-[#FF5722] px-4 py-2.5 text-sm font-medium text-[#101010] transition-colors hover:bg-[#FF7043] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            <span>{parsing ? "Parsing..." : "Auto-Fill Form"}</span>
          </button>
        </div>
        {parseNotice && (
          <div className="mt-3 rounded-sm border border-[#FFB547]/30 bg-[#221D14] px-3 py-2 font-mono text-xs text-[#FFB547]">
            {parseNotice}
          </div>
        )}
      </div>

      {/* Stepper Tabs */}
      <div className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-4">
        {STEPS.map((s) => {
          const active = step === s.id;
          const completed = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={cn(
                "flex items-center gap-2.5 rounded-sm border px-3.5 py-3 text-left transition-colors",
                active
                  ? "border-[#FF5722] bg-[#241612] text-[#F2EEE6]"
                  : completed
                  ? "border-[#FFB547]/35 bg-[#191919] text-[#F2EEE6]"
                  : "border-[#F2EEE6]/[0.08] bg-[#141414] text-[#A6A098] hover:border-[#F2EEE6]/25"
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] font-mono text-xs",
                  active
                    ? "bg-[#FF5722] font-semibold text-[#101010]"
                    : completed
                    ? "bg-[#FFB547]/20 text-[#FFB547]"
                    : "bg-[#222222] text-[#A6A098]"
                )}
              >
                {completed ? <Check className="h-3.5 w-3.5" /> : s.id}
              </span>
              <span className="text-xs font-medium sm:text-sm">{s.title}</span>
            </button>
          );
        })}
      </div>

      {/* Step Body */}
      <div className="cw-panel-elevated mt-5 p-6">
        {step === 1 && (
          <div>
            <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#736E68]">
              Quick-Start Templates
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {WORKLOAD_TEMPLATES.map((tpl) => {
                const selected = workload.name === tpl.workload.name;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setWorkload({ ...tpl.workload })}
                    className={cn(
                      "rounded-sm border p-3.5 text-left transition-colors",
                      selected
                        ? "border-[#FF5722] bg-[#241612]"
                        : "border-[#F2EEE6]/[0.09] bg-[#151515] hover:border-[#F2EEE6]/30"
                    )}
                  >
                    <div className="font-display text-sm font-semibold text-[#F2EEE6]">
                      {tpl.label}
                    </div>
                    <div className="mt-1 text-xs text-[#A6A098]">
                      {tpl.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A098]">
                  Application / Startup Name
                </label>
                <input
                  type="text"
                  value={workload.name}
                  onChange={(e) => updateWorkload({ name: e.target.value })}
                  className="w-full rounded-sm border border-[#F2EEE6]/15 bg-[#121212] px-3.5 py-2.5 text-sm text-[#F2EEE6] focus:border-[#FF5722] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A098]">
                  Number of Active Users
                </label>
                <input
                  type="number"
                  min={1}
                  max={1000000}
                  value={workload.users}
                  onChange={(e) =>
                    updateWorkload({
                      users: Math.max(
                        1,
                        Math.min(1000000, Number(e.target.value) || 1)
                      ),
                    })
                  }
                  className="w-full rounded-sm border border-[#F2EEE6]/15 bg-[#121212] px-3.5 py-2.5 font-mono text-sm text-[#F2EEE6] tabular-nums focus:border-[#FF5722] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A098]">
                Workload Description
              </label>
              <textarea
                rows={3}
                value={workload.description}
                onChange={(e) => updateWorkload({ description: e.target.value })}
                className="w-full rounded-sm border border-[#F2EEE6]/15 bg-[#121212] px-3.5 py-2.5 text-sm text-[#F2EEE6] focus:border-[#FF5722] focus:outline-none"
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A098]">
                  Application Category
                </label>
                <select
                  value={workload.category}
                  onChange={(e) =>
                    updateWorkload({ category: e.target.value as AppCategory })
                  }
                  className="w-full rounded-sm border border-[#F2EEE6]/15 bg-[#121212] px-3.5 py-2.5 text-sm text-[#F2EEE6] focus:border-[#FF5722] focus:outline-none"
                >
                  <option value="education">education</option>
                  <option value="food-delivery">food-delivery</option>
                  <option value="ecommerce">ecommerce</option>
                  <option value="social">social</option>
                  <option value="saas-tool">saas-tool</option>
                  <option value="other">other</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A098]">
                  Workload Type
                </label>
                <select
                  value={workload.workloadType}
                  onChange={(e) =>
                    updateWorkload({
                      workloadType: e.target.value as WorkloadType,
                    })
                  }
                  className="w-full rounded-sm border border-[#F2EEE6]/15 bg-[#121212] px-3.5 py-2.5 text-sm text-[#F2EEE6] focus:border-[#FF5722] focus:outline-none"
                >
                  <option value="web-app">web-app</option>
                  <option value="off-the-shelf">off-the-shelf</option>
                  <option value="compute-intensive">compute-intensive</option>
                  <option value="shared-consortium">shared-consortium</option>
                  <option value="burst-api">burst-api</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F2EEE6]">
                  24-Hour Request Profile (RPS)
                </h2>
                <p className="text-xs text-[#A6A098]">
                  Pick a preset traffic curve or customize each hour individually.
                </p>
              </div>
              <div className="flex gap-3">
                <div className="rounded-sm border border-[#F2EEE6]/10 bg-[#141414] px-3.5 py-2 text-center">
                  <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#736E68]">
                    Peak
                  </div>
                  <div className="font-mono text-base font-semibold text-[#FF5722] tabular-nums">
                    {stats.peakRps} RPS
                  </div>
                </div>
                <div className="rounded-sm border border-[#F2EEE6]/10 bg-[#141414] px-3.5 py-2 text-center">
                  <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#736E68]">
                    Avg
                  </div>
                  <div className="font-mono text-base font-semibold text-[#FFB547] tabular-nums">
                    {stats.avgRps} RPS
                  </div>
                </div>
                <div className="rounded-sm border border-[#F2EEE6]/10 bg-[#141414] px-3.5 py-2 text-center">
                  <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#736E68]">
                    Ratio
                  </div>
                  <div className="font-mono text-base font-semibold text-[#F2EEE6] tabular-nums">
                    {stats.peakToAvgRatio.toFixed(1)}×
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {TRAFFIC_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    updateWorkload({ hourlyRps: [...preset.hourlyRps] })
                  }
                  className="rounded-sm border border-[#F2EEE6]/15 bg-[#151515] px-3 py-1.5 font-mono text-xs text-[#A6A098] transition-colors hover:border-[#FFB547]/50 hover:text-[#FFB547]"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Mini preview bars */}
            <div className="mt-5 rounded-sm border border-[#F2EEE6]/[0.08] bg-[#121212] p-3">
              <div className="flex h-24 items-end gap-1">
                {stats.hourlyRps.map((rps, h) => {
                  const pct = Math.max(
                    6,
                    Math.round((rps / Math.max(stats.peakRps, 1)) * 100)
                  );
                  return (
                    <div
                      key={h}
                      className="flex-1 rounded-[1px]"
                      style={{
                        height: `${pct}%`,
                        background:
                          rps === stats.peakRps
                            ? "#FF5722"
                            : "linear-gradient(180deg,#FFB547,#5D4724)",
                      }}
                      title={`${formatHour(h)}: ${rps} RPS`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-6 lg:grid-cols-8">
              {stats.hourlyRps.map((rps, h) => (
                <div
                  key={h}
                  className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-2"
                >
                  <label className="block font-mono text-[10px] text-[#736E68]">
                    {formatHour(h)}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={rps}
                    onChange={(e) => setHourRps(h, Number(e.target.value))}
                    className="mt-1 w-full bg-transparent font-mono text-sm text-[#F2EEE6] tabular-nums focus:text-[#FF5722] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-4">
                <div className="flex items-center justify-between">
                  <label className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A098]">
                    Persistent Storage (GB-Month)
                  </label>
                  <span className="font-mono text-[11px] text-[#FFB547]">
                    ABES Rate: ₹2/GB-mo
                  </span>
                </div>
                <input
                  type="number"
                  min={0}
                  value={workload.storageGb}
                  onChange={(e) =>
                    updateWorkload({
                      storageGb: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="mt-2.5 w-full rounded-sm border border-[#F2EEE6]/15 bg-[#101010] px-3.5 py-2.5 font-mono text-sm text-[#F2EEE6] tabular-nums focus:border-[#FF5722] focus:outline-none"
                />
                <div className="mt-2 font-mono text-xs text-[#736E68]">
                  Estimated monthly storage:{" "}
                  <span className="text-[#F2EEE6]">
                    {formatINR(workload.storageGb * 2)}
                  </span>
                </div>
              </div>

              <div className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-4">
                <div className="flex items-center justify-between">
                  <label className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A098]">
                    Monthly Data Transfer Out (GB)
                  </label>
                  <span className="font-mono text-[11px] text-[#FFB547]">
                    ABES Rate: ₹5/GB
                  </span>
                </div>
                <input
                  type="number"
                  min={0}
                  value={workload.transferGb}
                  onChange={(e) =>
                    updateWorkload({
                      transferGb: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="mt-2.5 w-full rounded-sm border border-[#F2EEE6]/15 bg-[#101010] px-3.5 py-2.5 font-mono text-sm text-[#F2EEE6] tabular-nums focus:border-[#FF5722] focus:outline-none"
                />
                <div className="mt-2 font-mono text-xs text-[#736E68]">
                  Estimated monthly egress:{" "}
                  <span className="text-[#F2EEE6]">
                    {formatINR(workload.transferGb * 5)}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-4">
                <div className="font-display text-sm font-semibold text-[#F2EEE6]">
                  Requires OS-Level Control?
                </div>
                <p className="mt-1 text-xs text-[#A6A098]">
                  Triggers Rule S1 hard override toward IaaS if root/kernel access is mandatory.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateWorkload({ requiresOsControl: true })}
                    className={cn(
                      "rounded-sm border px-3 py-2 font-mono text-xs transition-colors",
                      workload.requiresOsControl
                        ? "border-[#FF5722] bg-[#241612] text-[#FF8A65]"
                        : "border-[#F2EEE6]/15 bg-[#101010] text-[#A6A098]"
                    )}
                  >
                    Yes — Prefer IaaS
                  </button>
                  <button
                    type="button"
                    onClick={() => updateWorkload({ requiresOsControl: false })}
                    className={cn(
                      "rounded-sm border px-3 py-2 font-mono text-xs transition-colors",
                      !workload.requiresOsControl
                        ? "border-[#FFB547] bg-[#221D14] text-[#FFB547]"
                        : "border-[#F2EEE6]/15 bg-[#101010] text-[#A6A098]"
                    )}
                  >
                    No — Managed OK
                  </button>
                </div>
              </div>

              <div className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-4">
                <div className="font-display text-sm font-semibold text-[#F2EEE6]">
                  Must Data Remain On Campus?
                </div>
                <p className="mt-1 text-xs text-[#A6A098]">
                  Triggers Private (D1) or Hybrid (D2) Cloud deployment depending on traffic burstiness.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateWorkload({ mustStayOnCampus: true })}
                    className={cn(
                      "rounded-sm border px-3 py-2 font-mono text-xs transition-colors",
                      workload.mustStayOnCampus
                        ? "border-[#FF5722] bg-[#241612] text-[#FF8A65]"
                        : "border-[#F2EEE6]/15 bg-[#101010] text-[#A6A098]"
                    )}
                  >
                    Yes — On Campus
                  </button>
                  <button
                    type="button"
                    onClick={() => updateWorkload({ mustStayOnCampus: false })}
                    className={cn(
                      "rounded-sm border px-3 py-2 font-mono text-xs transition-colors",
                      !workload.mustStayOnCampus
                        ? "border-[#FFB547] bg-[#221D14] text-[#FFB547]"
                        : "border-[#F2EEE6]/15 bg-[#101010] text-[#A6A098]"
                    )}
                  >
                    No — Flexible
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FFB547]">
                Application Profile
              </div>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#A6A098]">Application</dt>
                  <dd className="font-medium text-[#F2EEE6]">{workload.name}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#A6A098]">Active Users</dt>
                  <dd className="font-mono text-[#F2EEE6] tabular-nums">
                    {workload.users.toLocaleString("en-IN")}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#A6A098]">Category</dt>
                  <dd className="font-mono text-[#FFB547]">{workload.category}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#A6A098]">Workload Type</dt>
                  <dd className="font-mono text-[#F2EEE6]">
                    {workload.workloadType}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FFB547]">
                Traffic & Infrastructure
              </div>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#A6A098]">Peak / Avg RPS</dt>
                  <dd className="font-mono text-[#F2EEE6] tabular-nums">
                    {stats.peakRps} / {stats.avgRps} ({stats.peakToAvgRatio.toFixed(1)}×)
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#A6A098]">Storage / Egress</dt>
                  <dd className="font-mono text-[#F2EEE6] tabular-nums">
                    {workload.storageGb} GB / {workload.transferGb} GB
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#A6A098]">OS-Level Control</dt>
                  <dd className="font-mono text-[#FF8A65]">
                    {workload.requiresOsControl ? "Required (IaaS)" : "Not Required"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#A6A098]">Campus Residency</dt>
                  <dd className="font-mono text-[#FFB547]">
                    {workload.mustStayOnCampus ? "Must Stay On Campus" : "Flexible"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {/* Footer controls */}
        <div className="mt-8 flex items-center justify-between border-t border-[#F2EEE6]/[0.08] pt-5">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-2 rounded-sm border border-[#F2EEE6]/15 bg-[#191919] px-4 py-2 text-sm text-[#F2EEE6] transition-colors hover:border-[#F2EEE6]/35 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="inline-flex items-center gap-2 rounded-sm bg-[#FF5722] px-5 py-2 text-sm font-medium text-[#101010] transition-colors hover:bg-[#FF7043]"
            >
              <span>Next Step</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => router.push("/results")}
              className="inline-flex items-center gap-2 rounded-sm bg-[#FF5722] px-5 py-2.5 text-sm font-medium text-[#101010] transition-colors hover:bg-[#FF7043]"
            >
              <Sparkles className="h-4 w-4" />
              <span>Generate Cloud Strategy</span>
            </button>
          )}
        </div>
      </div>
    </AppShell>
  );
}
