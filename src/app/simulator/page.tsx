"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { Eyebrow, StatCard } from "@/components/UiPrimitives";
import { useDraft } from "@/components/DraftProvider";
import {
  ALL_INSTANCE_TYPES,
  CLOUD_RATES,
  type InstanceTypeId,
} from "@/config/cloudRates";
import { TRAFFIC_PRESETS } from "@/lib/presets";
import { cn, formatHour, formatINR } from "@/lib/format";

export default function SimulatorPage() {
  const { workload, updateWorkload, analysis, setSimConfig } = useDraft();
  const sim = analysis.elasticity;
  const spec = CLOUD_RATES.instances[sim.config.instanceType];

  const [activeHour, setActiveHour] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setActiveHour((prev) => {
        if (prev >= 23) {
          setPlaying(false);
          return 23;
        }
        return prev + 1;
      });
    }, 650);
    return () => window.clearInterval(timer);
  }, [playing]);

  const row = sim.rows[activeHour] ?? sim.rows[0];

  const setHourRps = (hour: number, value: number) => {
    const next = [...workload.hourlyRps];
    next[hour] = Math.max(0, Math.min(50000, Number(value) || 0));
    updateWorkload({ hourlyRps: next });
  };

  const breachLabel =
    sim.slaBreachHours.length > 0
      ? sim.slaBreachHours.map((h) => formatHour(h)).join(", ")
      : "None — 100% SLA met";

  return (
    <AppShell>
      <div className="border-b border-[#F2EEE6]/[0.08] pb-6">
        <Eyebrow>ELASTICITY LAB</Eyebrow>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
          24-Hour Elasticity & SLA Breach Simulator
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#A6A098]">
          Tune instance size, utilization ceiling, minimum baseline, and
          scale-up boot delay to see cost savings and SLA breach trade-offs in
          real time.
        </p>
      </div>

      {/* 4 Live Controls */}
      <div className="cw-panel mt-6 grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A6A098]">
            Instance Type
          </label>
          <select
            value={sim.config.instanceType}
            onChange={(e) =>
              setSimConfig((prev) => ({
                ...prev,
                instanceType: e.target.value as InstanceTypeId,
              }))
            }
            className="w-full rounded-sm border border-[#F2EEE6]/15 bg-[#121212] px-3 py-2 text-xs text-[#F2EEE6] focus:border-[#FF5722] focus:outline-none"
          >
            {ALL_INSTANCE_TYPES.map((id) => {
              const s = CLOUD_RATES.instances[id];
              return (
                <option key={id} value={id}>
                  {s.label} · ₹{s.hourlyRate}/hr · {s.rpsCapacity} RPS
                </option>
              );
            })}
          </select>
          <div className="mt-1.5 font-mono text-[11px] text-[#FFB547]">
            Eff. cap: {sim.effectiveCap} RPS/instance
          </div>
        </div>

        <div>
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
            <span className="text-[#A6A098]">Target Utilization</span>
            <span className="text-[#FFB547]">
              {Math.round(sim.config.targetUtilization * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={35}
            max={95}
            step={5}
            value={Math.round(sim.config.targetUtilization * 100)}
            onChange={(e) =>
              setSimConfig((prev) => ({
                ...prev,
                targetUtilization: Number(e.target.value) / 100,
              }))
            }
            className="cw-range mt-4 w-full"
          />
          <div className="mt-1.5 font-mono text-[10px] text-[#736E68]">
            Default 70% leaves burst headroom
          </div>
        </div>

        <div>
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
            <span className="text-[#A6A098]">Minimum Instances</span>
            <span className="text-[#FFB547]">{sim.config.minInstances}</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={sim.config.minInstances}
            onChange={(e) =>
              setSimConfig((prev) => ({
                ...prev,
                minInstances: Number(e.target.value),
              }))
            }
            className="cw-range mt-4 w-full"
          />
          <div className="mt-1.5 font-mono text-[10px] text-[#736E68]">
            Warm floor during off-peak hours
          </div>
        </div>

        <div>
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
            <span className="text-[#A6A098]">Scale-Up Delay</span>
            <span className="text-[#FF5722]">
              {sim.config.scaleUpDelayHours} hr
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={3}
            step={1}
            value={sim.config.scaleUpDelayHours}
            onChange={(e) =>
              setSimConfig((prev) => ({
                ...prev,
                scaleUpDelayHours: Number(e.target.value),
              }))
            }
            className="cw-range mt-4 w-full"
          />
          <div className="mt-1.5 font-mono text-[10px] text-[#736E68]">
            Boot warmup time causing SLA breaches
          </div>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Fixed Monthly"
          value={formatINR(sim.fixedMonthly)}
          sublabel={`${sim.fixedInstances} fixed instances`}
        />
        <StatCard
          label="Elastic Monthly"
          value={formatINR(sim.elasticMonthly)}
          sublabel={`${spec.shortLabel} · ₹${spec.hourlyRate}/hr`}
          accent="amber"
        />
        <StatCard
          label="Elasticity Savings"
          value={formatINR(sim.elasticitySavings)}
          sublabel={`${sim.savingsPct.toFixed(1)}% vs fixed peak`}
          accent="orange"
        />
        <StatCard
          label="Fixed Waste"
          value={formatINR(sim.fixedWaste)}
          sublabel="Over-provisioned hours"
        />
        <StatCard
          label="SLA Breach Hours"
          value={`${sim.slaBreachHours.length} hrs`}
          sublabel={breachLabel}
          accent={sim.slaBreachHours.length > 0 ? "red" : "ivory"}
        />
      </div>

      {/* Playback & Combined Chart */}
      <div className="cw-panel-elevated mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (!playing && activeHour === 23) setActiveHour(0);
                setPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-2 rounded-sm bg-[#FF5722] px-4 py-2 text-xs font-medium text-[#101010] hover:bg-[#FF7043]"
            >
              {playing ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Play 24h</span>
                </>
              )}
            </button>
            <button
              type="button"
              aria-label="Previous hour"
              onClick={() => {
                setPlaying(false);
                setActiveHour((h) => Math.max(0, h - 1));
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#F2EEE6]/15 bg-[#191919] text-[#F2EEE6] hover:border-[#F2EEE6]/35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next hour"
              onClick={() => {
                setPlaying(false);
                setActiveHour((h) => Math.min(23, h + 1));
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#F2EEE6]/15 bg-[#191919] text-[#F2EEE6] hover:border-[#F2EEE6]/35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Reset"
              onClick={() => {
                setPlaying(false);
                setActiveHour(0);
              }}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#F2EEE6]/15 bg-[#191919] px-3 py-2 font-mono text-[11px] text-[#A6A098] hover:text-[#F2EEE6]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-semibold text-[#F2EEE6]">
              Hour {row.label}
            </span>
            <span
              className={cn(
                "rounded-[2px] border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em]",
                row.status === "SLA BREACH"
                  ? "border-[#FF5722]/60 bg-[#2A1510] text-[#FF5722]"
                  : row.status === "SCALE UP"
                  ? "border-[#FFB547]/50 bg-[#262015] text-[#FFB547]"
                  : "border-[#F2EEE6]/15 bg-[#191919] text-[#A6A098]"
              )}
            >
              {row.status === "SCALE UP" ? "SCALE UP ACTIVE" : row.status}
            </span>
          </div>
        </div>

        {/* 6 Hourly Telemetry Tiles */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Incoming RPS", value: String(row.rps), tone: "text-[#F2EEE6]" },
            { label: "Required Inst", value: String(row.required), tone: "text-[#FFB547]" },
            {
              label: "Serving Inst",
              value: String(row.serving),
              tone: row.breach ? "text-[#FF5722]" : "text-[#F2EEE6]",
            },
            { label: "Booting (Delay)", value: String(row.booting), tone: "text-[#FF8A65]" },
            { label: "Fixed Inst", value: String(row.fixed), tone: "text-[#A6A098]" },
            { label: "Hour Cost", value: formatINR(row.cost), tone: "text-[#FFB547]" },
          ].map((tile) => (
            <div
              key={tile.label}
              className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-3"
            >
              <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#736E68]">
                {tile.label}
              </div>
              <div
                className={cn(
                  "mt-1 font-display text-xl font-semibold tabular-nums",
                  tile.tone
                )}
              >
                {tile.value}
              </div>
            </div>
          ))}
        </div>

        {/* Combined Bar + Step-Line Chart */}
        <div className="mt-6 h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={sim.rows}>
              <CartesianGrid stroke="#F2EEE6" strokeOpacity={0.08} vertical={false} />
              <XAxis dataKey="label" stroke="#736E68" fontSize={10} interval={1} />
              <YAxis
                yAxisId="inst"
                stroke="#736E68"
                fontSize={11}
                allowDecimals={false}
              />
              <YAxis
                yAxisId="rps"
                orientation="right"
                stroke="#736E68"
                fontSize={11}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#191919",
                  border: "1px solid rgba(242,238,230,0.18)",
                  borderRadius: "4px",
                  color: "#F2EEE6",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar
                yAxisId="inst"
                dataKey="serving"
                name="Actual Elastic Serving"
                radius={[2, 2, 0, 0]}
              >
                {sim.rows.map((entry) => (
                  <Cell
                    key={entry.hour}
                    fill={
                      entry.breach
                        ? "#FF5722"
                        : entry.hour === activeHour
                        ? "#FFB547"
                        : "#4E4943"
                    }
                  />
                ))}
              </Bar>
              <Line
                yAxisId="inst"
                type="stepAfter"
                dataKey="required"
                name="Required Instances"
                stroke="#FFB547"
                strokeWidth={2}
                dot={false}
              />
              <Line
                yAxisId="inst"
                type="monotone"
                dataKey="fixed"
                name="Fixed Provisioned"
                stroke="#F2EEE6"
                strokeOpacity={0.55}
                strokeDasharray="5 5"
                strokeWidth={1.5}
                dot={false}
              />
              <Line
                yAxisId="rps"
                type="monotone"
                dataKey="rps"
                name="Traffic (RPS)"
                stroke="#FF8A65"
                strokeWidth={1.5}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Scrub slider */}
        <div className="mt-4">
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#736E68]">
            <span>Scrub simulation hour</span>
            <span className="text-[#FFB547]">{formatHour(activeHour)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={23}
            step={1}
            value={activeHour}
            onChange={(e) => {
              setPlaying(false);
              setActiveHour(Number(e.target.value));
            }}
            className="cw-range mt-2 w-full"
          />
        </div>
      </div>

      {/* Edit 24-Hour Traffic Curve */}
      <div className="cw-panel mt-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F2EEE6]">
              Edit 24-Hour Traffic Curve
            </h2>
            <p className="text-xs text-[#736E68]">
              Apply a preset or tweak any hourly RPS cell — charts recalculate immediately.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {TRAFFIC_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => updateWorkload({ hourlyRps: [...preset.hourlyRps] })}
                className="rounded-sm border border-[#F2EEE6]/15 bg-[#151515] px-2.5 py-1 font-mono text-[11px] text-[#A6A098] hover:border-[#FFB547]/50 hover:text-[#FFB547]"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
          {workload.hourlyRps.map((rps, h) => (
            <div
              key={h}
              className={cn(
                "rounded-sm border bg-[#121212] p-1.5",
                h === activeHour ? "border-[#FFB547]" : "border-[#F2EEE6]/[0.08]"
              )}
            >
              <label className="block font-mono text-[9px] text-[#736E68]">
                {formatHour(h)}
              </label>
              <input
                type="number"
                min={0}
                value={rps}
                onChange={(e) => setHourRps(h, Number(e.target.value))}
                className="w-full bg-transparent font-mono text-xs text-[#F2EEE6] tabular-nums focus:text-[#FF5722] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Formula Card */}
      <div className="cw-panel mt-6 p-5">
        <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFB547]">
          Simulation Policy & Formula
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 font-mono text-xs text-[#A6A098] md:grid-cols-2">
          <div className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#121212] p-3 text-[#F2EEE6]">
            required[h] = max(minInstances, ceil(RPS[h] / (cap × targetUtil)))
          </div>
          <div className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#121212] p-3 text-[#F2EEE6]">
            SLA Breach when serving[h] &lt; required[h] during {sim.config.scaleUpDelayHours}h boot delay
          </div>
        </div>
      </div>

      {/* 24-Row Interactive Hourly Table */}
      <div className="cw-panel mt-6 overflow-hidden">
        <div className="border-b border-[#F2EEE6]/[0.08] px-5 py-4">
          <h2 className="font-display text-base font-semibold text-[#F2EEE6]">
            24-Hour Telemetry Ledger
          </h2>
        </div>
        <div className="max-h-[420px] overflow-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 border-b border-[#F2EEE6]/[0.08] bg-[#141414] font-mono text-[10px] uppercase tracking-[0.14em] text-[#736E68]">
              <tr>
                <th className="px-4 py-2.5">Hour</th>
                <th className="px-3 py-2.5">RPS</th>
                <th className="px-3 py-2.5">Req</th>
                <th className="px-3 py-2.5">Serving</th>
                <th className="px-3 py-2.5">Boot</th>
                <th className="px-3 py-2.5">Fixed</th>
                <th className="px-3 py-2.5">Cost</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EEE6]/[0.06] font-mono tabular-nums">
              {sim.rows.map((r) => (
                <tr
                  key={r.hour}
                  onClick={() => {
                    setPlaying(false);
                    setActiveHour(r.hour);
                  }}
                  className={cn(
                    "cursor-pointer transition-colors hover:bg-[#1F1F1F]",
                    r.hour === activeHour && "bg-[#241D15]"
                  )}
                >
                  <td className="px-4 py-2.5 text-[#F2EEE6]">{r.label}</td>
                  <td className="px-3 py-2.5 text-[#A6A098]">{r.rps}</td>
                  <td className="px-3 py-2.5 text-[#FFB547]">{r.required}</td>
                  <td
                    className={cn(
                      "px-3 py-2.5",
                      r.breach ? "font-semibold text-[#FF5722]" : "text-[#F2EEE6]"
                    )}
                  >
                    {r.serving}
                  </td>
                  <td className="px-3 py-2.5 text-[#FF8A65]">{r.booting}</td>
                  <td className="px-3 py-2.5 text-[#736E68]">{r.fixed}</td>
                  <td className="px-3 py-2.5 text-[#F2EEE6]">
                    {formatINR(r.cost)}
                  </td>
                  <td className="px-4 py-2.5">
                    {r.breach ? (
                      <span className="rounded-[2px] border border-[#FF5722]/50 bg-[#2A1510] px-2 py-0.5 text-[10px] text-[#FF5722]">
                        SLA BREACH (-{r.deficit})
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#A6A098]">
                        {r.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
