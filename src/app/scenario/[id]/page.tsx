"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Copy, Download, Edit3 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { Eyebrow, StatCard } from "@/components/UiPrimitives";
import { useDraft } from "@/components/DraftProvider";
import { formatINR, formatINRCompact } from "@/lib/format";
import type { SavedScenario } from "@/lib/types";

export default function ScenarioDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { setWorkload } = useDraft();
  const [scenario, setScenario] = useState<SavedScenario | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    fetch(`/api/scenarios/${params.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setScenario(data))
      .catch(() => setScenario(null))
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return (
      <AppShell>
        <div className="cw-panel p-10 text-center font-mono text-xs text-[#736E68]">
          Loading scenario...
        </div>
      </AppShell>
    );
  }

  if (!scenario) {
    return (
      <AppShell>
        <div className="cw-panel p-10 text-center">
          <h1 className="font-display text-xl font-semibold text-[#F2EEE6]">
            Scenario Not Found
          </h1>
          <Link
            href="/scenarios"
            className="mt-4 inline-flex items-center gap-2 rounded-sm bg-[#FF5722] px-4 py-2 text-sm font-medium text-[#101010]"
          >
            Back to Saved Scenarios
          </Link>
        </div>
      </AppShell>
    );
  }

  const { analysis } = scenario;

  return (
    <AppShell>
      <Link
        href="/scenarios"
        className="no-print inline-flex items-center gap-1.5 font-mono text-xs text-[#A6A098] hover:text-[#F2EEE6]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>All Scenarios</span>
      </Link>

      <div className="mt-4 flex flex-col items-start justify-between gap-4 border-b border-[#F2EEE6]/[0.08] pb-6 md:flex-row md:items-end">
        <div>
          <Eyebrow>SHARED SCENARIO · ID {scenario.id}</Eyebrow>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
            {scenario.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#A6A098]">
            {scenario.workload.description}
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            }}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#F2EEE6]/20 bg-[#191919] px-3.5 py-2 text-xs text-[#F2EEE6]"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>{copied ? "Copied!" : "Share URL"}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#F2EEE6]/20 bg-[#191919] px-3.5 py-2 text-xs text-[#F2EEE6]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setWorkload({ ...scenario.workload });
              router.push("/advisor");
            }}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#FF5722] px-4 py-2 text-xs font-medium text-[#101010]"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Load & Edit</span>
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Recommendation"
          value={`${analysis.recommendation.serviceModel} · ${analysis.recommendation.deploymentModel}`}
          sublabel="Rule engine winner"
          accent="amber"
        />
        <StatCard
          label="Lowest Monthly Cost"
          value={formatINR(analysis.cheapestModel.total)}
          sublabel={analysis.cheapestModel.name}
          accent="orange"
        />
        <StatCard
          label="Elasticity Savings"
          value={formatINR(analysis.elasticity.elasticitySavings)}
          sublabel={`${analysis.elasticity.savingsPct.toFixed(1)}% vs fixed peak`}
        />
        <StatCard
          label="SLA Breach Hours"
          value={`${analysis.elasticity.slaBreachHours.length} hrs`}
          sublabel={`Peak ${analysis.peakRps} RPS`}
          accent={analysis.elasticity.slaBreachHours.length > 0 ? "red" : "ivory"}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="cw-panel-elevated p-5">
          <h2 className="font-display text-lg font-semibold text-[#F2EEE6]">
            Monthly Cost Comparison
          </h2>
          <div className="mt-4 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analysis.models.map((m) => ({
                  name: m.shortName,
                  total: m.total,
                  isCheapest: m.isCheapest,
                }))}
              >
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
                <Bar dataKey="total" name="Monthly Total" radius={[2, 2, 0, 0]}>
                  {analysis.models.map((m) => (
                    <Cell
                      key={m.id}
                      fill={m.isCheapest ? "#FF5722" : "#5A5550"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="cw-panel-elevated p-5">
          <h2 className="font-display text-lg font-semibold text-[#F2EEE6]">
            24-Hour Elasticity Profile
          </h2>
          <div className="mt-4 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analysis.elasticity.rows}>
                <CartesianGrid stroke="#F2EEE6" strokeOpacity={0.08} vertical={false} />
                <XAxis dataKey="label" stroke="#736E68" fontSize={10} interval={2} />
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
                <Bar dataKey="serving" name="Serving Instances" radius={[2, 2, 0, 0]}>
                  {analysis.elasticity.rows.map((r) => (
                    <Cell
                      key={r.hour}
                      fill={r.breach ? "#FF5722" : "#FFB547"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="cw-panel mt-6 p-6">
        <h2 className="font-display text-lg font-semibold text-[#F2EEE6]">
          Decision Reasoning
        </h2>
        <ul className="mt-3 space-y-2 text-sm text-[#A6A098]">
          {analysis.recommendation.reasoning.map((line) => (
            <li key={line} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[#FF5722]" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </AppShell>
  );
}
