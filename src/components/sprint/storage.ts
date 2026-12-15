// A sprint's clock and the student's selections live on this device until submit,
// so answers can change freely and nothing is revealed early.
export type SprintRecord = {
  minutes: number;
  /** Server-clock ms when the student pressed Start. */
  begin: number;
  answers?: { selected: string | null; flagged: boolean }[];
  times?: number[];
};

const key = (id: number) => `raynuc.sprint.${id}`;

export function readSprint(id: number): SprintRecord | null {
  try {
    const raw = localStorage.getItem(key(id));
    return raw ? (JSON.parse(raw) as SprintRecord) : null;
  } catch {
    return null;
  }
}

export function writeSprint(id: number, rec: SprintRecord) {
  try {
    localStorage.setItem(key(id), JSON.stringify(rec));
  } catch {
    /* storage unavailable: the sprint still works for this tab */
  }
}

export function clearSprint(id: number) {
  try {
    localStorage.removeItem(key(id));
  } catch {
    /* ignore */
  }
}

export const SPRINT_PRESETS = [
  { count: 10, minutes: 7, label: "Quick" },
  { count: 20, minutes: 14, label: "Standard" },
  { count: 30, minutes: 20, label: "Full sprint" },
] as const;
