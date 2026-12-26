import { promises as fs } from "fs";
import path from "path";
import { analyzeWorkload } from "./engine";
import { WORKLOAD_TEMPLATES } from "./presets";
import type { SavedScenario, WorkloadInput } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "scenarios.json");

function createSeedScenarios(): SavedScenario[] {
  const now = new Date().toISOString();
  const biteRush = WORKLOAD_TEMPLATES.find((t) => t.id === "food-delivery")!.workload;
  const campusErp = WORKLOAD_TEMPLATES.find((t) => t.id === "college-erp")!.workload;

  return [
    {
      id: "lyr5pdzy",
      title: "BiteRush Food Delivery - Peak Hours",
      createdAt: "2026-12-20T10:15:00.000Z",
      updatedAt: now,
      workload: biteRush,
      analysis: analyzeWorkload(biteRush),
    },
    {
      id: "j1hpj4oy",
      title: "ABES Campus ERP - Exam Week",
      createdAt: "2026-12-22T14:30:00.000Z",
      updatedAt: now,
      workload: campusErp,
      analysis: analyzeWorkload(campusErp),
    },
  ];
}

let memoryStore: SavedScenario[] | null = null;

async function readStore(): Promise<SavedScenario[]> {
  if (memoryStore) return memoryStore;
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as SavedScenario[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      memoryStore = parsed;
      return memoryStore;
    }
  } catch {
    // Seed fresh store when file doesn't exist yet
  }
  const seeded = createSeedScenarios();
  memoryStore = seeded;
  await persistStore(seeded);
  return seeded;
}

async function persistStore(items: SavedScenario[]): Promise<void> {
  memoryStore = items;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), "utf8");
  } catch {
    // Read-only filesystem fallback (e.g., serverless cold environments)
  }
}

function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export async function listScenarios(): Promise<SavedScenario[]> {
  const items = await readStore();
  return [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getScenarioById(id: string): Promise<SavedScenario | null> {
  const items = await readStore();
  return items.find((s) => s.id === id) ?? null;
}

export async function createScenario(
  title: string,
  workload: WorkloadInput
): Promise<SavedScenario> {
  const items = await readStore();
  const now = new Date().toISOString();
  const analysis = analyzeWorkload(workload);
  const scenario: SavedScenario = {
    id: generateId(),
    title: title.trim() || `${workload.name} Scenario`,
    createdAt: now,
    updatedAt: now,
    workload: analysis.workload,
    analysis,
  };
  await persistStore([scenario, ...items]);
  return scenario;
}

export async function updateScenario(
  id: string,
  patch: { title?: string; workload?: WorkloadInput }
): Promise<SavedScenario | null> {
  const items = await readStore();
  const idx = items.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  const existing = items[idx];
  const nextWorkload = patch.workload ?? existing.workload;
  const nextAnalysis = analyzeWorkload(nextWorkload);
  const updated: SavedScenario = {
    ...existing,
    title: patch.title?.trim() || existing.title,
    updatedAt: new Date().toISOString(),
    workload: nextAnalysis.workload,
    analysis: nextAnalysis,
  };
  const next = [...items];
  next[idx] = updated;
  await persistStore(next);
  return updated;
}

export async function deleteScenario(id: string): Promise<boolean> {
  const items = await readStore();
  const next = items.filter((s) => s.id !== id);
  if (next.length === items.length) return false;
  await persistStore(next);
  return true;
}
