import { PuzzleDifficulty, PuzzleType } from "@/src/alarm/types";

export interface Puzzle {
  type: "math" | "logic" | "word";
  prompt: string; // instruction text
  question: string; // the thing to solve (problem / scrambled word / sentence)
  // For multiple-choice (logic) puzzles:
  choices?: string[];
  // The correct answer as a normalized string.
  answer: string;
  // input mode for the answer
  input: "numpad" | "choice" | "text";
  hint?: string;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------- MATH ----------------
function makeMath(diff: PuzzleDifficulty): Puzzle {
  let question = "";
  let answer = 0;
  if (diff === "mudah") {
    const a = randInt(2, 19);
    const b = randInt(2, 19);
    const op = pick(["+", "-"]);
    if (op === "+") {
      answer = a + b;
      question = `${a} + ${b}`;
    } else {
      const hi = Math.max(a, b);
      const lo = Math.min(a, b);
      answer = hi - lo;
      question = `${hi} − ${lo}`;
    }
  } else if (diff === "sedang") {
    const a = randInt(3, 12);
    const b = randInt(3, 12);
    const op = pick(["×", "+"]);
    if (op === "×") {
      answer = a * b;
      question = `${a} × ${b}`;
    } else {
      const c = randInt(10, 40);
      answer = a + b + c;
      question = `${a} + ${b} + ${c}`;
    }
  } else {
    // sulit: two-step / larger
    const a = randInt(6, 15);
    const b = randInt(6, 15);
    const c = randInt(2, 9);
    const mode = pick(["mul-add", "mul-sub", "big-mul"]);
    if (mode === "mul-add") {
      answer = a * b + c;
      question = `${a} × ${b} + ${c}`;
    } else if (mode === "mul-sub") {
      answer = a * b - c;
      question = `${a} × ${b} − ${c}`;
    } else {
      const x = randInt(12, 25);
      const y = randInt(12, 25);
      answer = x * y;
      question = `${x} × ${y}`;
    }
  }
  return {
    type: "math",
    prompt: "Hitung jawabannya",
    question,
    answer: String(answer),
    input: "numpad",
  };
}

// ---------------- LOGIC (multiple choice) ----------------
interface SeqDef {
  prompt: string;
  build: () => { question: string; answer: number };
}

const SEQUENCES: SeqDef[] = [
  {
    prompt: "Lanjutkan pola angka",
    build: () => {
      const start = randInt(1, 6);
      const step = randInt(2, 5);
      const s = [start, start + step, start + step * 2, start + step * 3];
      return { question: `${s.join(", ")}, ?`, answer: start + step * 4 };
    },
  },
  {
    prompt: "Lanjutkan pola angka",
    build: () => {
      const start = randInt(1, 4);
      const ratio = 2;
      const s = [start, start * ratio, start * ratio ** 2, start * ratio ** 3];
      return { question: `${s.join(", ")}, ?`, answer: start * ratio ** 4 };
    },
  },
  {
    prompt: "Lanjutkan pola angka",
    build: () => {
      // squares
      const n = randInt(2, 5);
      const s = [n, n + 1, n + 2, n + 3].map((x) => x * x);
      return { question: `${s.join(", ")}, ?`, answer: (n + 4) * (n + 4) };
    },
  },
  {
    prompt: "Lanjutkan pola (Fibonacci)",
    build: () => {
      let a = randInt(1, 4);
      let b = randInt(2, 6);
      const s = [a, b];
      for (let i = 0; i < 3; i++) {
        const c = a + b;
        s.push(c);
        a = b;
        b = c;
      }
      const ans = s.pop() as number;
      return { question: `${s.join(", ")}, ?`, answer: ans };
    },
  },
];

function makeLogic(diff: PuzzleDifficulty): Puzzle {
  const def = pick(SEQUENCES);
  const { question, answer } = def.build();
  // build distractors
  const set = new Set<number>([answer]);
  const spread = diff === "mudah" ? 3 : diff === "sedang" ? 5 : 9;
  while (set.size < 4) {
    const delta = randInt(-spread, spread);
    const cand = answer + (delta === 0 ? spread + 1 : delta);
    if (cand >= 0) set.add(cand);
  }
  const choices = shuffle([...set]).map(String);
  return {
    type: "logic",
    prompt: def.prompt,
    question,
    choices,
    answer: String(answer),
    input: "choice",
  };
}

// ---------------- WORD ----------------
const WORDS = [
  "matahari",
  "semangat",
  "bangun",
  "kopi",
  "pagi",
  "produktif",
  "fokus",
  "olahraga",
  "sarapan",
  "senyum",
  "berkah",
  "rezeki",
  "disiplin",
  "tujuan",
  "harapan",
];

const PHRASES = [
  "Saya bangun pagi ini",
  "Hari ini penuh semangat",
  "Waktunya memulai hari",
  "Jangan menyerah hari ini",
  "Bangun dan raih mimpi",
];

function scramble(word: string): string {
  const letters = word.split("");
  let out = letters;
  // ensure scrambled != original
  for (let attempt = 0; attempt < 8; attempt++) {
    out = shuffle(letters);
    if (out.join("") !== word) break;
  }
  return out.join(" ").toUpperCase();
}

function makeWord(diff: PuzzleDifficulty): Puzzle {
  // mudah/sedang -> susun ulang kata, sulit -> ketik ulang kalimat
  if (diff === "sulit") {
    const phrase = pick(PHRASES);
    return {
      type: "word",
      prompt: "Ketik ulang kalimat ini dengan tepat",
      question: phrase,
      answer: phrase.toLowerCase().replace(/\s+/g, " ").trim(),
      input: "text",
      hint: "Perhatikan ejaan dan spasi",
    };
  }
  const word = pick(WORDS);
  return {
    type: "word",
    prompt: "Susun ulang huruf menjadi kata yang benar",
    question: scramble(word),
    answer: word.toLowerCase(),
    input: "text",
    hint: `${word.length} huruf`,
  };
}

export function generatePuzzle(
  type: PuzzleType,
  diff: PuzzleDifficulty,
): Puzzle {
  let resolved = type;
  if (type === "random") {
    resolved = pick(["math", "logic", "word"]) as PuzzleType;
  }
  if (resolved === "logic") return makeLogic(diff);
  if (resolved === "word") return makeWord(diff);
  return makeMath(diff);
}

// number of puzzles required based on difficulty
export function puzzleCountFor(diff: PuzzleDifficulty): number {
  if (diff === "mudah") return 1;
  if (diff === "sedang") return 2;
  return 3;
}

export function normalizeAnswer(raw: string): string {
  return raw.toLowerCase().replace(/\s+/g, " ").trim();
}
