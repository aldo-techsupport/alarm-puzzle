# Alarm Pintar — Product Requirements Document

## Original Problem Statement
"Buatkan saya aplikasi android berbasis react native: Aplikasi Alarm yang digunakan sehari-hari namun beda — untuk mematikannya harus menggunakan akal seperti teka-teki, jawab soal matematika serta lainnya. Ada pengaturan suara alarm yang bisa diatur sesuka hati. Saat alarm berbunyi walau HP lockscreen tetap berbunyi. Volume dipisahkan antara media HP dengan alarm aplikasi dan diatur di pengaturannya."

## Architecture
- **Frontend:** Expo (SDK 54) + expo-router (file-based), React Native 0.81, TypeScript.
- **State/Storage:** Local-first. Alarms & settings persisted via `@/src/utils/storage` (AsyncStorage). No auth, no backend usage (FastAPI template left intact but unused).
- **Key libs:** expo-audio (alarm sound + sound preview), expo-notifications (background/lock-screen scheduling — native build only), expo-document-picker (pick device audio), expo-haptics, expo-linear-gradient, react-native-reanimated + react-native-gesture-handler (slide-to-confirm, custom slider, wheel picker), expo-font (Space Grotesk + Plus Jakarta Sans).
- **Theme:** Auto follow system (light/dark) with manual override in Settings. Material-You tonal mint palette; ring screen overrides to urgent crimson/amber.

## User Personas
- Heavy sleeper / chronic snoozer who needs a forced cognitive task to truly wake up.
- Student/professional wanting a daily alarm with repeating days and custom tones.

## Core Requirements (static)
1. Daily alarm with time, label, repeating days (Mon–Sun) or one-time.
2. Dismiss requires solving a puzzle: math, logic (number sequences), word (unscramble / retype), or random (all).
3. Snooze also requires solving a puzzle (honors "tetap harus jawab soal").
4. Customizable alarm sound: 5 built-in tones + pick from device storage; per-alarm + default.
5. Alarm volume separate from media volume (in-app control), in Settings + per-alarm.
6. Vibration toggle.
7. Rings on lock screen / background (native build only via notifications channel).

## Implemented (2026-06-18)
- Bottom tabs: **Alarm** (list + FAB + next-alarm countdown + empty state) and **Pengaturan** (settings).
- Add/Edit alarm: wheel time picker, label, day pills, puzzle type chips + difficulty (mudah=1/sedang=2/sulit=3 puzzles), sound picker w/ preview + device pick, per-alarm volume slider, vibrate + snooze (with duration stepper), Save / Delete / "Tes Alarm Ini" (instant ring preview).
- Ring screen: urgent gradient, shaking clock, live time, "Tunda" button + "Geser untuk matikan" slide-to-confirm — both route into the puzzle.
- Puzzle screen: progress dots, math numpad, logic multiple-choice, word text input; haptics on key press, shake+error haptic on wrong, success haptic + advance on correct.
- Settings: default alarm volume slider, default sound (+preview), default snooze stepper, default vibrate, theme mode (system/light/dark), native-build info note.
- Foreground scheduler (1s tick) fires alarms at matching time + handles snooze re-rings; OS notification scheduling wired for background/lock-screen (native build).
- 5 generated WAV tones bundled; notification channels per tone (Android, native build).
- Verified: math/logic/word solve→dismiss, multi-puzzle difficulty, create/persist/repeat-days/label, edit-reload, scheduler auto-fire at set time, settings.

## Known limitations
- Lock-screen ringing, OS notifications, and true OS-level separate alarm audio stream require a built APK (do NOT work in Expo Go / web). In-app volume control approximates separation; player.volume is independent of device media volume.
- `firedKeys` guard is in-memory: if the app is killed and reopened within the same minute an alarm fired, it could re-fire (foreground edge case).

## Backlog
- **P1:** OS-level STREAM_ALARM separation via a small native module (full requirement #5 fidelity) — needs custom dev build.
- **P1:** Full-screen-intent notification so the ring/puzzle screen auto-opens over the lock screen (native build).
- **P2:** Persist firedKeys & a "missed alarms" recovery on app resume.
- **P2:** More puzzle types (memory grid, QR/photo, shake-to-solve), puzzle stats/streaks.
- **P2:** Gradual volume ramp-up ("crescendo"), gentle wake window.

## Next Action Items
- Optional: add full-screen-intent + foreground-service plumbing before building APK for the strongest lock-screen wake experience.
- Optional: per-alarm "snooze without puzzle" toggle if user wants a lighter mode.
