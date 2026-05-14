import { createEmptyRun } from "./run-pipeline.js";
import type { Run, RunEvent, RunId, RunRequest } from "./schemas.js";

type StoredRun = {
  run: Run;
  events: RunEvent[];
};

const runs = new Map<RunId, StoredRun>();

export function createStoredRun(request: RunRequest): StoredRun {
  const stored = {
    run: createEmptyRun(request.query),
    events: [],
  };
  runs.set(stored.run.id, stored);
  return stored;
}

export function getStoredRun(id: string): StoredRun | undefined {
  return Array.from(runs.values()).find((stored) => stored.run.id === id);
}

export function listStoredRuns(limit = 5): StoredRun[] {
  return Array.from(runs.values())
    .sort((left, right) => right.run.updatedAt.localeCompare(left.run.updatedAt))
    .slice(0, limit);
}

export function updateStoredRun(run: Run, events: RunEvent[]): void {
  runs.set(run.id, { run, events });
}

export function countActiveRuns(): number {
  return Array.from(runs.values()).filter((stored) => stored.run.status === "running").length;
}
