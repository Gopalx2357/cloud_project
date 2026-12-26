"use client";

import { useEffect, useState } from "react";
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
import { Eyebrow } from "@/components/UiPrimitives";
import { formatHour, formatINR, formatINRCompact } from "@/lib/format";
import type { SavedScenario } from "@/lib/types";

export default function ComparePage() {
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [aId, setAId] = useState("");
  const [bId, setBId] = useState("");

  useEffect(() => {
    fetch("/api/scenarios")
      .then((r) => r.json())
      .then((data: { scenarios?: SavedScenario[] }) => {
        const list = data.scenarios ?? [];
        setScenarios(list);
        if (list[0]) setAId(list[0].id);
        if (list[1]) setBId(list[1].id);
        else if (list[0]) setBId(list[0].id);
      })
      .catch(() => {});
  }, []);

  const a = scenarios.find((s) => s.id === aId) ?? null;
  const b = scenarios.find((s) => s.id === bId) ?? null;

  const costData =
    a && b
      ? a.analysis.models.map((m, idx) => ({
          name: m.shortName,
          A: m.total,
          B: b.analysis.models[idx]?.total ?? 0,
        }))
      : [];

  const trafficData =
    a && b
      ? Array.from({ length: 24 }, (_, h) => ({
          hour: formatHour(h),
          A: a.workload.hourlyRps[h] ?? 0,
          B: b.workload.hourlyRps[h] ?? 0,
        }))
      : [];

  return (
    <AppShell>
      <div className="border-b border-[#F2EEE6]/[0.08] pb-6">
        <Eyebrow>COMPARE SCENARIOS</Eyebrow>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
          Side-by-Side Architecture Comparison
        </h1>
      </div>

      {/* Selectors */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="cw-panel border-[#FF5722]/35 p-4">
          <label className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF5722]">
            Scenario A (Orange)
          </label>
          <select
            value={aId}
            onChange={(e) => setAId(e.target.value)}
            className="mt-2 w-full rounded-sm border border-[#F2EEE6]/15 bg-[#121212] px-3 py-2 text-sm text-[#F2EEE6] focus:border-[#FF5722] focus:outline-none"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        <div className="cw-panel border-[#FFB547]/35 p-4">
          <label className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFB547]">
            Scenario B (Amber)
          </label>
          <select
            value={bId}
            onChange={(e) => setBId(e.target.value)}
            className="mt-2 w-full rounded-sm border border-[#F2EEE6]/15 bg-[#121212] px-3 py-2 text-sm text-[#F2EEE6] focus:border-[#FFB547] focus:outline-none"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {a && b ? (
        <>
          <div className="cw-panel mt-6 overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#F2EEE6]/[0.08] bg-[#141414] font-mono text-[10px] uppercase tracking-[0.16em] text-[#736E68]">
                <tr>
                  <th className="px-5 py-3">Metric</th>
                  <th className="px-5 py-3 text-[#FF8A65]">{a.title}</th>
                  <th className="px-5 py-3 text-[#FFB547]">{b.title}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EEE6]/[0.06] font-mono text-xs tabular-nums">
                <tr>
                  <td className="px-5 py-3 font-sans text-sm text-[#A6A098]">
                    Users
                  </td>
                  <td className="px-5 py-3 text-[#F2EEE6]">
                    {a.workload.users.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-3 text-[#F2EEE6]">
                    {b.workload.users.toLocaleString("en-IN")}
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-sans text-sm text-[#A6A098]">
                    Service / Deployment
                  </td>
                  <td className="px-5 py-3 text-[#F2EEE6]">
                    {a.analysis.recommendation.serviceModel} /{" "}
                    {a.analysis.recommendation.deploymentModel}
                  </td>
                  <td className="px-5 py-3 text-[#F2EEE6]">
                    {b.analysis.recommendation.serviceModel} /{" "}
                    {b.analysis.recommendation.deploymentModel}
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-sans text-sm text-[#A6A098]">
                    Cheapest Monthly Cost
                  </td>
                  <td className="px-5 py-3 text-[#FF8A65]">
                    {formatINR(a.analysis.cheapestModel.total)} (
                    {a.analysis.cheapestModel.shortName})
                  </td>
                  <td className="px-5 py-3 text-[#FFB547]">
                    {formatINR(b.analysis.cheapestModel.total)} (
                    {b.analysis.cheapestModel.shortName})
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-sans text-sm text-[#A6A098]">
                    Peak RPS / Max Instances
                  </td>
                  <td className="px-5 py-3 text-[#F2EEE6]">
                    {a.analysis.peakRps} RPS /{" "}
                    {a.analysis.elasticity.maxServingInstances}
                  </td>
                  <td className="px-5 py-3 text-[#F2EEE6]">
                    {b.analysis.peakRps} RPS /{" "}
                    {b.analysis.elasticity.maxServingInstances}
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-sans text-sm text-[#A6A098]">
                    Elasticity Savings
                  </td>
                  <td className="px-5 py-3 text-[#F2EEE6]">
                    {formatINR(a.analysis.elasticity.elasticitySavings)} (
                    {a.analysis.elasticity.savingsPct.toFixed(1)}%)
                  </td>
                  <td className="px-5 py-3 text-[#F2EEE6]">
                    {formatINR(b.analysis.elasticity.elasticitySavings)} (
                    {b.analysis.elasticity.savingsPct.toFixed(1)}%)
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-sans text-sm text-[#A6A098]">
                    SLA Breach Hours
                  </td>
                  <td className="px-5 py-3 text-[#FF8A65]">
                    {a.analysis.elasticity.slaBreachHours.length} hrs
                  </td>
                  <td className="px-5 py-3 text-[#FFB547]">
                    {b.analysis.elasticity.slaBreachHours.length} hrs
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="cw-panel-elevated p-5">
              <h2 className="font-display text-lg font-semibold text-[#F2EEE6]">
                Cost Model Comparison
              </h2>
              <div className="mt-4 h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={costData}>
                    <CartesianGrid stroke="#F2EEE6" strokeOpacity={0.08} vertical={false} />
                    <XAxis dataKey="name" stroke="#736E68" fontSize={11} />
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
                      formatter={(v: number) => formatINR(v)}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar dataKey="A" name={a.title} fill="#FF5722" />
                    <Bar dataKey="B" name={b.title} fill="#FFB547" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="cw-panel-elevated p-5">
              <h2 className="font-display text-lg font-semibold text-[#F2EEE6]">
                24-Hour Traffic Curves
              </h2>
              <div className="mt-4 h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trafficData}>
                    <CartesianGrid stroke="#F2EEE6" strokeOpacity={0.08} vertical={false} />
                    <XAxis dataKey="hour" stroke="#736E68" fontSize={10} interval={2} />
                    <YAxis stroke="#736E68" fontSize={11} />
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
                    <Line
                      type="monotone"
                      dataKey="A"
                      name={a.title}
                      stroke="#FF5722"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="B"
                      name={b.title}
                      stroke="#FFB547"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="cw-panel mt-6 p-8 text-center font-mono text-xs text-[#736E68]">
          Loading scenarios to compare...
        </div>
      )}
    </AppShell>
  );
}
