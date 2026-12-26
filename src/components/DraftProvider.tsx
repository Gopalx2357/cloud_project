"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { analyzeWorkload } from "@/lib/engine";
import { DEFAULT_WORKLOAD } from "@/lib/presets";
import type { AnalysisResult, SimulationConfig, WorkloadInput } from "@/lib/types";

interface DraftContextValue {
  workload: WorkloadInput;
  setWorkload: React.Dispatch<React.SetStateAction<WorkloadInput>>;
  updateWorkload: (patch: Partial<WorkloadInput>) => void;
  resetWorkload: () => void;
  simConfig: Partial<SimulationConfig>;
  setSimConfig: React.Dispatch<React.SetStateAction<Partial<SimulationConfig>>>;
  analysis: AnalysisResult;
  hydrated: boolean;
}

const STORAGE_KEY = "cloudwise_draft_workload_v1";

const DraftContext = createContext<DraftContextValue | null>(null);

export function DraftProvider({ children }: { children: React.ReactNode }) {
  const [workload, setWorkload] = useState<WorkloadInput>(DEFAULT_WORKLOAD);
  const [simConfig, setSimConfig] = useState<Partial<SimulationConfig>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WorkloadInput;
        if (parsed && Array.isArray(parsed.hourlyRps) && parsed.hourlyRps.length === 24) {
          setWorkload(parsed);
        }
      }
    } catch {
      // ignore localStorage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workload));
    } catch {
      // ignore quota errors
    }
  }, [workload, hydrated]);

  const updateWorkload = (patch: Partial<WorkloadInput>) => {
    setWorkload((prev) => ({ ...prev, ...patch }));
  };

  const resetWorkload = () => {
    setWorkload(DEFAULT_WORKLOAD);
    setSimConfig({});
  };

  const analysis = useMemo(
    () => analyzeWorkload(workload, simConfig),
    [workload, simConfig]
  );

  return (
    <DraftContext.Provider
      value={{
        workload,
        setWorkload,
        updateWorkload,
        resetWorkload,
        simConfig,
        setSimConfig,
        analysis,
        hydrated,
      }}
    >
      {children}
    </DraftContext.Provider>
  );
}

export function useDraft() {
  const ctx = useContext(DraftContext);
  if (!ctx) {
    throw new Error("useDraft must be used inside DraftProvider");
  }
  return ctx;
}
