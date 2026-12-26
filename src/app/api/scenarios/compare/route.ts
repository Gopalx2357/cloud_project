import { NextResponse } from "next/server";
import { getScenarioById, listScenarios } from "@/lib/scenarioStore";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const aId = searchParams.get("a");
  const bId = searchParams.get("b");

  if (!aId && !bId) {
    const all = await listScenarios();
    return NextResponse.json({
      a: all[0] ?? null,
      b: all[1] ?? all[0] ?? null,
    });
  }

  const [a, b] = await Promise.all([
    aId ? getScenarioById(aId) : null,
    bId ? getScenarioById(bId) : null,
  ]);
  return NextResponse.json({ a, b });
}
