"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, Edit3 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { Eyebrow, StatCard } from "@/components/UiPrimitives";
import { useDraft } from "@/components/DraftProvider";
import { cn, formatINR, formatINRCompact } from "@/lib/format";
import type { CostModelId } from "@/lib/types";

export default function CostsPage() {
  const { analysis } = useDraft();
  const [selectedModelId, setSelectedModelId] = useState<CostModelId>(
    analysis.cheapestModel.id
  );

  const selectedModel =
    analysis.models.find((m) => m.id === selectedModelId) ??
    analysis.cheapestModel;

  const maxSavings = analysis.highestModel.total - analysis.cheapestModel.total;

  const chartData = analysis.models.map((m) => ({
    name: m.shortName,
    Compute: m.compute,
    Storage: m.storage,
    Transfer: m.transfer,
  }));

  const breakEvenData = analysis.breakEven.points.filter((p) => p.month % 3 === 0);

  return (
    <AppShell>
      <div className="flex flex-col items-start justify-between gap-4 border-b border-[#F2EEE6]/[0.08] pb-6 md:flex-row md:items-end">
        <div>
          <Eyebrow>COST INTELLIGENCE</Eyebrow>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Monthly Cloud Economics
          </h1>
          <p className="mt-1 font-mono text-xs text-[#736E68]">
            {analysis.workload.name} · 30 Days · 720 Hours ·{" "}
            {analysis.workload.users.toLocaleString("en-IN")} users ·{" "}
            {analysis.peakRps} peak RPS
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-sm border border-[#F2EEE6]/20 bg-[#191919] px-4 py-2 text-sm text-[#F2EEE6] hover:border-[#F2EEE6]/40"
          >
            <Download className="h-4 w-4" />
            <span>Export PDF</span>
          </button>
          <Link
            href="/advisor"
            className="inline-flex items-center gap-2 rounded-sm bg-[#FF5722] px-4 py-2 text-sm font-medium text-[#101010] hover:bg-[#FF7043]"
          >
            <Edit3 className="h-4 w-4" />
            <span>Modify Workload</span>
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Best Value Model"
          value={formatINR(analysis.cheapestModel.total)}
          sublabel={analysis.cheapestModel.name}
          accent="orange"
        />
        <StatCard
          label="Max Savings vs Highest"
          value={formatINRCompact(maxSavings)}
          sublabel={`vs ${analysis.highestModel.shortName}`}
          accent="amber"
        />
        <StatCard
          label="Storage + Transfer"
          value={formatINR(analysis.storageCost + analysis.transferCost)}
          sublabel={`${analysis.workload.storageGb}GB + ${analysis.workload.transferGb}GB`}
        />
        <StatCard
          label="Bonus B · Mixed IaaS"
          value={formatINR(analysis.mixed.totalMonthly)}
          sublabel={`${analysis.mixed.reservedCount} resv + up to ${analysis.mixed.maxBurstCount} OD`}
          accent="amber"
        />
      </div>

      {/* 5 Clickable Cost Model Cards */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {analysis.models.map((m) => {
          const active = m.id === selectedModel.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedModelId(m.id)}
              className={cn(
                "flex flex-col justify-between rounded-sm border p-4 text-left transition-colors",
                active
                  ? "border-[#FF5722] bg-[#241612]"
                  : "border-[#F2EEE6]/[0.09] bg-[#161616] hover:border-[#F2EEE6]/30"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A6A098]">
                    {m.shortName}
                  </span>
                  {m.isCheapest && (
                    <span className="rounded-[2px] border border-[#FF5722]/45 bg-[#FF5722]/15 px-1.5 py-0.5 font-mono text-[9px] text-[#FF8A65]">
                      CHEAPEST
                    </span>
                  )}
                </div>
                <div className="mt-2 font-display text-xl font-semibold text-[#F2EEE6] tabular-nums">
                  {formatINR(m.total)}
                </div>
                <div className="text-[11px] text-[#736E68]">per month</div>
              </div>
              <div className="mt-3 space-y-1 border-t border-[#F2EEE6]/[0.08] pt-2.5 font-mono text-[10px] text-[#A6A098]">
                <div className="flex justify-between">
                  <span>Compute</span>
                  <span className="text-[#F2EEE6] tabular-nums">
                    {formatINRCompact(m.compute)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Storage</span>
                  <span className="tabular-nums">
                    {formatINRCompact(m.storage)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Transfer</span>
                  <span className="tabular-nums">
                    {formatINRCompact(m.transfer)}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Dynamic Modelling Assumptions */}
      <div className="cw-panel mt-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFB547]">
            Modelling Assumptions · {selectedModel.name}
          </div>
          <span className="font-mono text-xs text-[#736E68]">
            {selectedModel.sizing}
          </span>
        </div>
        <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-[#A6A098] md:grid-cols-2">
          {selectedModel.assumptions.map((line) => (
            <li key={line} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[#FF5722]" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Stacked Bar Chart */}
      <div className="cw-panel-elevated mt-6 p-6">
        <h2 className="font-display text-lg font-semibold text-[#F2EEE6]">
          Cost Breakdown: Compute vs. Storage vs. Transfer
        </h2>
        <p className="mt-1 text-xs text-[#A6A098]">
          Click any model card above to inspect its assumptions.
        </p>
        <div className="mt-5 h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid stroke="#F2EEE6" strokeOpacity={0.08} vertical={false} />
              <XAxis dataKey="name" stroke="#736E68" fontSize={12} />
              <YAxis
                stroke="#736E68"
                fontSize={11}
                tickFormatter={(v) => formatINRCompact(Number(v))}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#191919",
                  border: "1px solid rgba(242,238,230,0.18)",
                  borderRadius: "4px",
                  color: "#F2EEE6",
                  fontSize: "12px",
                }}
                formatter={(value: number) => formatINR(value)}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="Compute" stackId="a" fill="#FF5722" />
              <Bar dataKey="Storage" stackId="a" fill="#FFB547" />
              <Bar dataKey="Transfer" stackId="a" fill="#6D6862" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* IaaS VM Size Evaluation + Monthly Cost Ledger */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="cw-panel overflow-hidden lg:col-span-5">
          <div className="border-b border-[#F2EEE6]/[0.08] px-5 py-4">
            <h2 className="font-display text-base font-semibold text-[#F2EEE6]">
              IaaS VM Size Evaluation
            </h2>
            <p className="text-xs text-[#736E68]">
              Auto-selects cheapest Small / Medium / Large tier.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#F2EEE6]/[0.08] bg-[#141414] font-mono text-[10px] uppercase tracking-[0.14em] text-[#736E68]">
                <tr>
                  <th className="px-4 py-3">Tier</th>
                  <th className="px-3 py-3">Peak</th>
                  <th className="px-3 py-3">On-Demand</th>
                  <th className="px-3 py-3">Reserved</th>
                  <th className="px-3 py-3">Breach</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EEE6]/[0.06] font-mono tabular-nums">
                {analysis.iaasTiers.map((t) => (
                  <tr key={t.tierId} className="hover:bg-[#1E1E1E]">
                    <td className="px-4 py-3 text-[#F2EEE6]">{t.label}</td>
                    <td className="px-3 py-3 text-[#A6A098]">
                      {t.peakInstances}
                    </td>
                    <td
                      className={cn(
                        "px-3 py-3",
                        t.isCheapestOnDemand
                          ? "font-semibold text-[#FF5722]"
                          : "text-[#F2EEE6]"
                      )}
                    >
                      {formatINR(t.onDemandMonthly)}
                    </td>
                    <td
                      className={cn(
                        "px-3 py-3",
                        t.isCheapestReserved
                          ? "font-semibold text-[#FFB547]"
                          : "text-[#A6A098]"
                      )}
                    >
                      {formatINR(t.reservedMonthly)}
                    </td>
                    <td className="px-3 py-3 text-[#FF8A65]">
                      {t.breachHours}h
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="cw-panel overflow-hidden lg:col-span-7">
          <div className="border-b border-[#F2EEE6]/[0.08] px-5 py-4">
            <h2 className="font-display text-base font-semibold text-[#F2EEE6]">
              Detailed Monthly Cost Ledger
            </h2>
            <p className="text-xs text-[#736E68]">
              Full compute, storage, egress, and delta vs cheapest model.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#F2EEE6]/[0.08] bg-[#141414] font-mono text-[10px] uppercase tracking-[0.14em] text-[#736E68]">
                <tr>
                  <th className="px-4 py-3">Model</th>
                  <th className="px-3 py-3">Compute</th>
                  <th className="px-3 py-3">Storage</th>
                  <th className="px-3 py-3">Transfer</th>
                  <th className="px-3 py-3">Total / Mo</th>
                  <th className="px-4 py-3">Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EEE6]/[0.06] font-mono tabular-nums">
                {analysis.models.map((m) => (
                  <tr key={m.id} className="hover:bg-[#1E1E1E]">
                    <td className="px-4 py-3">
                      <div className="font-sans text-sm text-[#F2EEE6]">
                        {m.name}
                      </div>
                      <div className="text-[10px] text-[#736E68]">
                        {m.sizing}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[#A6A098]">
                      {formatINR(m.compute)}
                    </td>
                    <td className="px-3 py-3 text-[#A6A098]">
                      {formatINR(m.storage)}
                    </td>
                    <td className="px-3 py-3 text-[#A6A098]">
                      {formatINR(m.transfer)}
                    </td>
                    <td className="px-3 py-3 font-semibold text-[#F2EEE6]">
                      {formatINR(m.total)}
                    </td>
                    <td className="px-4 py-3 text-[#FFB547]">
                      {m.isCheapest ? "BEST" : `+${formatINR(m.deltaVsBest)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bonus A: 48-Month Break-Even Analysis */}
      <div className="cw-panel-elevated mt-6 p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Eyebrow>BONUS A · 48-MONTH BREAK-EVEN ANALYSIS</Eyebrow>
            <h2 className="mt-2 font-display text-xl font-semibold text-[#F2EEE6]">
              Cumulative On-Premise CapEx vs. Cloud Models
            </h2>
          </div>
          <span className="font-mono text-xs text-[#736E68]">
            Upfront CapEx: {formatINR(analysis.breakEven.onPremCapexTotal)} (
            {analysis.breakEven.onPremServers} servers)
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "vs On-Demand", value: analysis.breakEven.breakEvenMonths.onDemand },
            { label: "vs Reserved", value: analysis.breakEven.breakEvenMonths.reserved },
            { label: "vs PaaS", value: analysis.breakEven.breakEvenMonths.paas },
            { label: "vs SaaS", value: analysis.breakEven.breakEvenMonths.saas },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-3.5"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#736E68]">
                {item.label}
              </div>
              <div className="mt-1 font-display text-lg font-semibold text-[#FFB547]">
                {item.value ? `Month ${item.value}` : "> 48 months"}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={breakEvenData}>
              <CartesianGrid stroke="#F2EEE6" strokeOpacity={0.08} vertical={false} />
              <XAxis
                dataKey="month"
                stroke="#736E68"
                fontSize={11}
                tickFormatter={(m) => `M${m}`}
              />
              <YAxis
                stroke="#736E68"
                fontSize={11}
                tickFormatter={(v) => formatINRCompact(Number(v))}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#191919",
                  border: "1px solid rgba(242,238,230,0.18)",
                  borderRadius: "4px",
                  color: "#F2EEE6",
                  fontSize: "12px",
                }}
                formatter={(value: number) => formatINR(value)}
                labelFormatter={(m) => `Month ${m}`}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Line
                type="monotone"
                dataKey="onPrem"
                name="On-Premise"
                stroke="#F2EEE6"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="onDemand"
                name="On-Demand IaaS"
                stroke="#FF5722"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="reserved"
                name="Reserved IaaS"
                stroke="#FFB547"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="paas"
                name="PaaS"
                stroke="#8E8983"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bonus B: Mixed Reserved + On-Demand Optimizer */}
      <div className="cw-panel-elevated mt-6 p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Eyebrow>BONUS B · MIXED RESERVED + ON-DEMAND OPTIMIZER</Eyebrow>
            <h2 className="mt-2 font-display text-xl font-semibold text-[#F2EEE6]">
              Optimal Baseline Reserved + Burst On-Demand ({analysis.mixed.tierLabel})
            </h2>
          </div>
          <span className="font-mono text-xs text-[#FFB547]">
            {analysis.mixed.reservedCount} Reserved · up to{" "}
            {analysis.mixed.maxBurstCount} On-Demand Burst
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#736E68]">
              Mixed Total / Mo
            </div>
            <div className="mt-1 font-display text-xl font-semibold text-[#F2EEE6] tabular-nums">
              {formatINR(analysis.mixed.totalMonthly)}
            </div>
          </div>
          <div className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#736E68]">
              Savings vs Pure On-Demand
            </div>
            <div className="mt-1 font-display text-xl font-semibold text-[#FF5722] tabular-nums">
              {formatINR(analysis.mixed.savingsVsPureOd)}
            </div>
          </div>
          <div className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#736E68]">
              Savings vs Pure Reserved
            </div>
            <div className="mt-1 font-display text-xl font-semibold text-[#FFB547] tabular-nums">
              {formatINR(analysis.mixed.savingsVsPureReserved)}
            </div>
          </div>
        </div>

        <div className="mt-5 h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analysis.mixed.hourly}>
              <CartesianGrid stroke="#F2EEE6" strokeOpacity={0.08} vertical={false} />
              <XAxis dataKey="hour" stroke="#736E68" fontSize={10} interval={2} />
              <YAxis stroke="#736E68" fontSize={11} allowDecimals={false} />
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
                dataKey="reserved"
                name="Reserved Baseline"
                stackId="mix"
                fill="#FFB547"
              />
              <Bar
                dataKey="onDemand"
                name="On-Demand Burst"
                stackId="mix"
                fill="#FF5722"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AppShell>
  );
}
