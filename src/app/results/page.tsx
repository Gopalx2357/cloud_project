"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  ArrowRight,
  ChartColumn,
  CheckCircle2,
  Database,
  Download,
  Edit3,
  AlertTriangle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Eyebrow, StatCard } from "@/components/UiPrimitives";
import { useDraft } from "@/components/DraftProvider";
import { formatINR } from "@/lib/format";

export default function ResultsPage() {
  const { analysis, workload } = useDraft();
  const [title, setTitle] = useState(`${workload.name} - Strategy`);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, workload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save scenario");
      setSavedId(data.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="flex flex-col items-start justify-between gap-4 border-b border-[#F2EEE6]/[0.08] pb-6 md:flex-row md:items-end">
        <div>
          <Eyebrow>RECOMMENDATION RESULTS</Eyebrow>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
            {analysis.recommendation.serviceModel} on{" "}
            <span className="text-[#FF5722]">
              {analysis.recommendation.deploymentModel} Cloud
            </span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#A6A098]">
            {analysis.recommendation.summary}
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-sm border border-[#F2EEE6]/20 bg-[#191919] px-4 py-2 text-sm text-[#F2EEE6] hover:border-[#F2EEE6]/40"
          >
            <Download className="h-4 w-4" />
            <span>Export PDF Report</span>
          </button>
          <Link
            href="/advisor"
            className="inline-flex items-center gap-2 rounded-sm bg-[#FF5722] px-4 py-2 text-sm font-medium text-[#101010] hover:bg-[#FF7043]"
          >
            <Edit3 className="h-4 w-4" />
            <span>Edit Inputs</span>
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Service Model"
          value={analysis.recommendation.serviceModel}
          sublabel="Primary compute layer"
          accent="amber"
        />
        <StatCard
          label="Deployment Model"
          value={`${analysis.recommendation.deploymentModel} Cloud`}
          sublabel="Governance placement"
        />
        <StatCard
          label="Cheapest Monthly"
          value={formatINR(analysis.cheapestModel.total)}
          sublabel={analysis.cheapestModel.name}
          accent="orange"
        />
        <StatCard
          label="Elasticity Savings"
          value={`${analysis.elasticity.savingsPct.toFixed(1)}%`}
          sublabel={`${formatINR(analysis.elasticity.elasticitySavings)}/mo vs fixed peak`}
          accent="amber"
        />
      </div>

      {/* Save Scenario Card */}
      <div className="cw-panel no-print mt-6 p-5">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFB547]">
          <Database className="h-3.5 w-3.5 text-[#FF5722]" />
          <span>Save Scenario & Generate Shareable URL</span>
        </div>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Scenario title..."
            className="flex-1 rounded-sm border border-[#F2EEE6]/15 bg-[#121212] px-3.5 py-2.5 text-sm text-[#F2EEE6] focus:border-[#FF5722] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm bg-[#FF5722] px-5 py-2.5 text-sm font-medium text-[#101010] hover:bg-[#FF7043] disabled:opacity-50"
          >
            <Database className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save Scenario"}</span>
          </button>
        </div>
        {savedId && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#FFB547]/35 bg-[#221D14] px-3.5 py-2.5 font-mono text-xs text-[#FFB547]">
            <span>Saved with shareable ID: {savedId}</span>
            <Link
              href={`/scenario/${savedId}`}
              className="underline hover:text-[#F2EEE6]"
            >
              Open /scenario/{savedId} →
            </Link>
          </div>
        )}
        {error && (
          <div className="mt-3 rounded-sm border border-[#FF5722]/40 bg-[#241612] px-3.5 py-2 font-mono text-xs text-[#FF8A65]">
            {error}
          </div>
        )}
      </div>

      {/* Reasoning & Rules */}
      <div className="cw-panel-elevated mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-[#F2EEE6]">
            Why CloudWise Recommended This
          </h2>
          <Link
            href="/how-we-decide"
            className="font-mono text-xs text-[#FF8A65] hover:text-[#FF5722]"
          >
            All Rules →
          </Link>
        </div>

        <ul className="mt-4 space-y-2 text-sm text-[#A6A098]">
          {analysis.recommendation.reasoning.map((line) => (
            <li key={line} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[#FF5722]" />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#736E68]">
            Triggered Rules ({analysis.recommendation.triggeredRules.length})
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {analysis.recommendation.triggeredRules.map((rule) => (
              <span
                key={rule.id}
                className="rounded-[2px] border border-[#FFB547]/35 bg-[#221D14] px-2.5 py-1 font-mono text-xs text-[#FFB547]"
              >
                {rule.id}: {rule.target} (+{rule.points})
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#F2EEE6]/[0.08] pt-6 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FFB547]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Key Advantages</span>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-[#A6A098]">
              {analysis.recommendation.advantages.map((a) => (
                <li key={a}>• {a}</li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FF8A65]">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Trade-Offs</span>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-[#A6A098]">
              {analysis.recommendation.tradeOffs.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A6A098]">
              Alternative Considerations
            </div>
            <div className="mt-3 space-y-2.5">
              {analysis.recommendation.alternatives.map((alt) => (
                <div
                  key={alt.label}
                  className="rounded-sm border border-[#F2EEE6]/[0.08] bg-[#141414] p-3"
                >
                  <div className="text-xs font-semibold text-[#F2EEE6]">
                    {alt.label}
                  </div>
                  <div className="mt-1 text-xs text-[#A6A098]">{alt.note}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2 navigation cards */}
      <div className="no-print mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Link
          href="/costs"
          className="cw-panel group flex items-center justify-between gap-4 p-6 transition-colors hover:border-[#FF5722]/45"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-[#FF5722]/35 bg-[#241612]">
              <ChartColumn className="h-5 w-5 text-[#FF5722]" />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold text-[#F2EEE6] group-hover:text-[#FF8A65]">
                Inspect 5-Model Cost Comparison & Break-Even
              </h3>
              <p className="mt-1 text-xs text-[#A6A098]">
                Stacked breakdown, VM tier ledger, 48-month On-Premise curve, and Mixed Reserved optimization.
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-[#FF5722]" />
        </Link>

        <Link
          href="/simulator"
          className="cw-panel group flex items-center justify-between gap-4 p-6 transition-colors hover:border-[#FFB547]/45"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-[#FFB547]/35 bg-[#221D14]">
              <Activity className="h-5 w-5 text-[#FFB547]" />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold text-[#F2EEE6] group-hover:text-[#FFB547]">
                Play Back 24-Hour Elasticity Simulation
              </h3>
              <p className="mt-1 text-xs text-[#A6A098]">
                Tune utilization, minimum nodes, and scale-up delay with live SLA breach detection.
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-[#FFB547]" />
        </Link>
      </div>
    </AppShell>
  );
}
