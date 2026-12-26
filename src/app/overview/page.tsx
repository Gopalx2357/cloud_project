"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Plus, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Eyebrow, StatCard } from "@/components/UiPrimitives";
import { useDraft } from "@/components/DraftProvider";
import { formatINR, formatINRCompact } from "@/lib/format";
import type { SavedScenario } from "@/lib/types";

export default function OverviewPage() {
  const { analysis } = useDraft();
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/scenarios")
      .then((r) => r.json())
      .then((data: { scenarios?: SavedScenario[] }) => {
        setScenarios(data.scenarios ?? []);
      })
      .catch(() => setScenarios([]))
      .finally(() => setLoading(false));
  }, []);

  const avgMonthly =
    scenarios.length > 0
      ? scenarios.reduce((acc, s) => acc + s.analysis.cheapestModel.total, 0) /
        scenarios.length
      : analysis.cheapestModel.total;

  const totalSavings = scenarios.reduce(
    (acc, s) => acc + s.analysis.elasticity.elasticitySavings,
    0
  );
  const totalBreaches = scenarios.reduce(
    (acc, s) => acc + s.analysis.elasticity.slaBreachHours.length,
    0
  );

  return (
    <AppShell>
      <div className="flex flex-col items-start justify-between gap-4 border-b border-[#F2EEE6]/[0.08] pb-6 sm:flex-row sm:items-end">
        <div>
          <Eyebrow>COMMAND OVERVIEW</Eyebrow>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Cloud Intelligence Workspace
          </h1>
        </div>
        <Link
          href="/advisor"
          className="inline-flex items-center gap-2 rounded-sm bg-[#FF5722] px-4 py-2.5 text-sm font-medium text-[#101010] transition-colors hover:bg-[#FF7043]"
        >
          <Plus className="h-4 w-4" />
          <span>New Assessment</span>
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Saved Scenarios"
          value={loading ? "—" : String(scenarios.length)}
          sublabel="Persisted workspace runs"
        />
        <StatCard
          label="Avg Monthly Cost"
          value={loading ? "—" : formatINRCompact(avgMonthly)}
          sublabel="Best model average"
          accent="amber"
        />
        <StatCard
          label="Potential Savings"
          value={loading ? "—" : formatINRCompact(totalSavings)}
          sublabel="Elasticity vs fixed peak"
          accent="orange"
        />
        <StatCard
          label="Simulated SLA Breaches"
          value={loading ? "—" : String(totalBreaches)}
          sublabel="Hours across saved runs"
          accent={totalBreaches > 0 ? "red" : "ivory"}
        />
      </div>

      {/* Current Session Draft */}
      <div className="cw-panel-elevated mt-8 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#FF5722]/40 bg-[#241612] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#FF8A65]">
                <Sparkles className="h-3 w-3" />
                Current Session Draft
              </span>
              <span className="rounded-[2px] border border-[#FFB547]/35 bg-[#FFB547]/10 px-2 py-0.5 font-mono text-[10px] uppercase text-[#FFB547]">
                {analysis.recommendation.serviceModel}
              </span>
              <span className="rounded-[2px] border border-[#F2EEE6]/15 bg-[#191919] px-2 py-0.5 font-mono text-[10px] uppercase text-[#A6A098]">
                {analysis.recommendation.deploymentModel} Cloud
              </span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-semibold text-[#F2EEE6]">
              {analysis.workload.name}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-[#A6A098]">
              {analysis.workload.description}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/results"
              className="inline-flex items-center gap-2 rounded-sm bg-[#FF5722] px-4 py-2 text-sm font-medium text-[#101010] hover:bg-[#FF7043]"
            >
              <span>Open Strategy</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/simulator"
              className="inline-flex items-center gap-2 rounded-sm border border-[#F2EEE6]/20 bg-[#191919] px-4 py-2 text-sm text-[#F2EEE6] hover:border-[#F2EEE6]/40"
            >
              <span>Elasticity Lab</span>
            </Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#F2EEE6]/[0.08] pt-5 sm:grid-cols-3">
          <div className="rounded-sm bg-[#141414] p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#736E68]">
              Best Monthly
            </div>
            <div className="mt-1 font-display text-xl font-semibold text-[#F2EEE6] tabular-nums">
              {formatINR(analysis.cheapestModel.total)}
            </div>
            <div className="text-xs text-[#A6A098]">
              {analysis.cheapestModel.name}
            </div>
          </div>
          <div className="rounded-sm bg-[#141414] p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#736E68]">
              Peak RPS
            </div>
            <div className="mt-1 font-display text-xl font-semibold text-[#FFB547] tabular-nums">
              {analysis.peakRps} req/s
            </div>
            <div className="text-xs text-[#A6A098]">
              {analysis.peakToAvgRatio.toFixed(1)}× peak-to-avg ratio
            </div>
          </div>
          <div className="rounded-sm bg-[#141414] p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#736E68]">
              SLA Breaches
            </div>
            <div className="mt-1 font-display text-xl font-semibold text-[#FF5722] tabular-nums">
              {analysis.elasticity.slaBreachHours.length} hrs
            </div>
            <div className="text-xs text-[#A6A098]">
              With {analysis.elasticity.config.scaleUpDelayHours}h scale-up delay
            </div>
          </div>
        </div>
      </div>

      {/* Recent Saved Runs */}
      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[#F2EEE6]">
            Recent Saved Runs
          </h2>
          <Link
            href="/scenarios"
            className="font-mono text-xs text-[#FF8A65] hover:text-[#FF5722]"
          >
            View All →
          </Link>
        </div>

        {loading ? (
          <div className="cw-panel p-8 text-center font-mono text-xs text-[#736E68]">
            Loading scenarios...
          </div>
        ) : scenarios.length === 0 ? (
          <div className="cw-panel p-8 text-center text-sm text-[#A6A098]">
            No saved scenarios yet. Run the Cloud Advisor and save your first strategy.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {scenarios.slice(0, 4).map((s) => (
              <Link
                key={s.id}
                href={`/scenario/${s.id}`}
                className="cw-panel group flex flex-col justify-between p-5 transition-colors hover:border-[#FF5722]/45"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#736E68]">
                      ID {s.id}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#F2EEE6] group-hover:text-[#FF8A65]">
                      {s.title}
                    </h3>
                  </div>
                  <span className="rounded-[2px] border border-[#FFB547]/35 bg-[#FFB547]/10 px-2 py-0.5 font-mono text-[10px] text-[#FFB547]">
                    {s.analysis.recommendation.serviceModel}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2EEE6]/[0.08] pt-3 font-mono text-xs text-[#A6A098]">
                  <span>
                    Best:{" "}
                    <strong className="text-[#F2EEE6]">
                      {formatINR(s.analysis.cheapestModel.total)}/mo
                    </strong>
                  </span>
                  <span>Peak: {s.analysis.peakRps} RPS</span>
                  <span className="text-[#FF8A65]">
                    {s.analysis.elasticity.slaBreachHours.length} breach hrs
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
