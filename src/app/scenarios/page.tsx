"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Copy,
  Edit3,
  ExternalLink,
  GitCompareArrows,
  Plus,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Eyebrow } from "@/components/UiPrimitives";
import { useDraft } from "@/components/DraftProvider";
import { formatINR } from "@/lib/format";
import type { SavedScenario } from "@/lib/types";

export default function ScenariosPage() {
  const router = useRouter();
  const { setWorkload } = useDraft();
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetch("/api/scenarios")
      .then((r) => r.json())
      .then((data: { scenarios?: SavedScenario[] }) => {
        setScenarios(data.scenarios ?? []);
      })
      .catch(() => setScenarios([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    await fetch(`/api/scenarios/${id}`, { method: "DELETE" });
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  };

  const handleCopy = async (id: string) => {
    const url = `${window.location.origin}/scenario/${id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore clipboard errors
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleEdit = (s: SavedScenario) => {
    setWorkload({ ...s.workload });
    router.push("/advisor");
  };

  return (
    <AppShell>
      <div className="flex flex-col items-start justify-between gap-4 border-b border-[#F2EEE6]/[0.08] pb-6 sm:flex-row sm:items-end">
        <div>
          <Eyebrow>PERSISTENT STORAGE</Eyebrow>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Saved Scenarios
          </h1>
          <p className="mt-1 text-sm text-[#A6A098]">
            Manage, share, reload, or compare saved cloud strategy assessments.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/compare"
            className="inline-flex items-center gap-2 rounded-sm border border-[#F2EEE6]/20 bg-[#191919] px-4 py-2 text-sm text-[#F2EEE6] hover:border-[#F2EEE6]/40"
          >
            <GitCompareArrows className="h-4 w-4" />
            <span>Compare Two</span>
          </Link>
          <Link
            href="/advisor"
            className="inline-flex items-center gap-2 rounded-sm bg-[#FF5722] px-4 py-2 text-sm font-medium text-[#101010] hover:bg-[#FF7043]"
          >
            <Plus className="h-4 w-4" />
            <span>New Scenario</span>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="cw-panel mt-8 p-10 text-center font-mono text-xs text-[#736E68]">
          Loading saved scenarios...
        </div>
      ) : scenarios.length === 0 ? (
        <div className="cw-panel mt-8 p-10 text-center">
          <p className="text-sm text-[#A6A098]">No saved scenarios found.</p>
          <Link
            href="/advisor"
            className="mt-4 inline-flex items-center gap-2 rounded-sm bg-[#FF5722] px-4 py-2 text-sm font-medium text-[#101010]"
          >
            Create First Scenario
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {scenarios.map((s) => (
            <div
              key={s.id}
              className="cw-panel flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#736E68]">
                      ID {s.id}
                    </span>
                    <h2 className="mt-1 font-display text-lg font-semibold text-[#F2EEE6]">
                      {s.title}
                    </h2>
                  </div>
                  <span className="rounded-[2px] border border-[#FFB547]/35 bg-[#221D14] px-2 py-0.5 font-mono text-[10px] text-[#FFB547]">
                    {s.analysis.recommendation.serviceModel} ·{" "}
                    {s.analysis.recommendation.deploymentModel}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-xs text-[#A6A098]">
                  {s.workload.description}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 border-y border-[#F2EEE6]/[0.08] py-3 font-mono text-xs">
                  <div>
                    <div className="text-[9px] uppercase text-[#736E68]">
                      Best / Mo
                    </div>
                    <div className="mt-0.5 text-[#F2EEE6] tabular-nums">
                      {formatINR(s.analysis.cheapestModel.total)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase text-[#736E68]">
                      Peak RPS
                    </div>
                    <div className="mt-0.5 text-[#FFB547] tabular-nums">
                      {s.analysis.peakRps}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase text-[#736E68]">
                      SLA Breach
                    </div>
                    <div className="mt-0.5 text-[#FF8A65] tabular-nums">
                      {s.analysis.elasticity.slaBreachHours.length} hrs
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link
                  href={`/scenario/${s.id}`}
                  className="inline-flex items-center gap-1.5 rounded-sm bg-[#FF5722] px-3 py-1.5 text-xs font-medium text-[#101010] hover:bg-[#FF7043]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open</span>
                </Link>
                <button
                  type="button"
                  onClick={() => handleCopy(s.id)}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-[#F2EEE6]/15 bg-[#191919] px-3 py-1.5 text-xs text-[#A6A098] hover:text-[#F2EEE6]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copiedId === s.id ? "Copied!" : "Copy Link"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleEdit(s)}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-[#F2EEE6]/15 bg-[#191919] px-3 py-1.5 text-xs text-[#A6A098] hover:text-[#F2EEE6]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(s.id)}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-sm border border-[#FF5722]/30 bg-[#241612] px-3 py-1.5 text-xs text-[#FF8A65] hover:border-[#FF5722]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
