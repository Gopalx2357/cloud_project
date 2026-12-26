import { NextResponse } from "next/server";
import { createScenario, listScenarios } from "@/lib/scenarioStore";
import { DEFAULT_WORKLOAD } from "@/lib/presets";
import type { WorkloadInput } from "@/lib/types";

export async function GET() {
  const items = await listScenarios();
  return NextResponse.json({ scenarios: items });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      title?: string;
      workload?: Partial<WorkloadInput>;
    };
    const workload: WorkloadInput = {
      ...DEFAULT_WORKLOAD,
      ...(body.workload ?? {}),
      hourlyRps:
        Array.isArray(body.workload?.hourlyRps) &&
        body.workload.hourlyRps.length === 24
          ? body.workload.hourlyRps.map((n) => Math.max(0, Number(n) || 0))
          : DEFAULT_WORKLOAD.hourlyRps,
    };
    const title = body.title?.trim() || `${workload.name} Scenario`;
    const created = await createScenario(title, workload);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save scenario" },
      { status: 400 }
    );
  }
}
