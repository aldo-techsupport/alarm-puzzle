export type PuzzleType = "math" | "logic" | "word" | "random";
export type PuzzleDifficulty = "mudah" | "sedang" | "sulit";

export type AlarmSound =
  | { kind: "builtin"; id: string }
  | { kind: "uri"; uri: string; name: string };

export interface Alarm {
  id: string;
  label: string;
  hour: number; // 0-23
  minute: number; // 0-59
  enabled: boolean;
  repeatDays: number[]; // 0=Sun ... 6=Sat. Empty = one-time.
  sound: AlarmSound;
  volume: number; // 0..1, per-alarm override of default
  vibrate: boolean;
  snoozeEnabled: boolean;
  snoozeMinutes: number;
  puzzleType: PuzzleType;
  puzzleDifficulty: PuzzleDifficulty;
  createdAt: string;
}

export interface AppSettings {
  defaultSoundId: string;
  defaultVolume: number; // 0..1 — the dedicated alarm volume (separate from media)
  defaultSnoozeMinutes: number;
  defaultVibrate: boolean;
}

export const DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
export const DAY_LABELS_FULL = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

export const PUZZLE_LABELS: Record<PuzzleType, string> = {
  math: "Matematika",
  logic: "Logika",
  word: "Kata",
  random: "Acak (Semua)",
};

export const DIFFICULTY_LABELS: Record<PuzzleDifficulty, string> = {
  mudah: "Mudah",
  sedang: "Sedang",
  sulit: "Sulit",
};
