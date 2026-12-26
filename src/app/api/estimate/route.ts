import { NextResponse } from "next/server";
import { analyzeWorkload } from "@/lib/engine";
import { DEFAULT_WORKLOAD } from "@/lib/presets";
import type { SimulationConfig, WorkloadInput } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      workload?: Partial<WorkloadInput>;
      simulation?: Partial<SimulationConfig>;
    };
    const merged: WorkloadInput = {
      ...DEFAULT_WORKLOAD,
      ...(body.workload ?? {}),
      hourlyRps:
        Array.isArray(body.workload?.hourlyRps) &&
        body.workload.hourlyRps.length === 24
          ? body.workload.hourlyRps.map((n) => Math.max(0, Number(n) || 0))
          : DEFAULT_WORKLOAD.hourlyRps,
    };
    const result = analyzeWorkload(merged, body.simulation);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid workload payload" },
      { status: 400 }
    );
  }
}
