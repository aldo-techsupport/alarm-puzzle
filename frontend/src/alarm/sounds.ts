import { AlarmSound } from "./types";

export interface BuiltinSound {
  id: string;
  name: string;
  module: number; // require() asset
  // notification sound filename (bundled via app.json expo-notifications plugin)
  notificationFile: string;
}

// require() must be static for Metro to bundle the assets.
export const BUILTIN_SOUNDS: BuiltinSound[] = [
  {
    id: "beep-klasik",
    name: "Beep Klasik",
    module: require("../../assets/sounds/beep-klasik.wav"),
    notificationFile: "beep-klasik.wav",
  },
  {
    id: "digital",
    name: "Digital Urgent",
    module: require("../../assets/sounds/digital.wav"),
    notificationFile: "digital.wav",
  },
  {
    id: "lonceng",
    name: "Lonceng",
    module: require("../../assets/sounds/lonceng.wav"),
    notificationFile: "lonceng.wav",
  },
  {
    id: "sirine",
    name: "Sirine",
    module: require("../../assets/sounds/sirine.wav"),
    notificationFile: "sirine.wav",
  },
  {
    id: "lembut",
    name: "Lembut",
    module: require("../../assets/sounds/lembut.wav"),
    notificationFile: "lembut.wav",
  },
];

export const DEFAULT_SOUND_ID = "beep-klasik";

export function getBuiltinSound(id: string): BuiltinSound {
  return BUILTIN_SOUNDS.find((s) => s.id === id) ?? BUILTIN_SOUNDS[0];
}

// Resolve an AlarmSound to an expo-audio source (asset module or { uri }).
export function resolveSoundSource(sound: AlarmSound): number | { uri: string } {
  if (sound.kind === "uri") return { uri: sound.uri };
  return getBuiltinSound(sound.id).module;
}

export function soundDisplayName(sound: AlarmSound): string {
  if (sound.kind === "uri") return sound.name;
  return getBuiltinSound(sound.id).name;
}
