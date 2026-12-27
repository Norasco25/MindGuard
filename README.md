# MindGuard

An Android wellbeing journal built with Expo SDK 55 and TypeScript. Start offline with simulated signals or enter your own totals. No Python server, wearable, or Firebase project is required.

## Run on Android

1. Install Node 22 LTS (22.13 or newer) or Node 24 and npm. Open a terminal in the directory containing package.json.
2. Run `npm ci` and then `npm start`.
3. On a physical Android phone, install [Expo Go for SDK 55](https://expo.dev/go?sdkVersion=55&platform=android&device=true). Connect to the same Wi-Fi as the computer running Metro and scan the terminal QR code in Expo Go. If LAN traffic is blocked, try `npx expo start --tunnel` and follow Expo's dependency prompt.
4. Alternatively, install Android Studio and its SDK Platform Tools, create and boot an Android virtual device in Device Manager, and confirm it appears in `adb devices`. Install a compatible Expo Go on the emulator and press **a** in the Metro terminal.
5. Leave Demo mode enabled, choose targets, review the local tracking notice and consent to continue. Today starts empty. Explore History and tap a dated card to see its inputs and explanation. Earlier shows the previous week. Try a new check-in, change a rating, and save it again to replace today's record.
6. In Preferences, turn Demo mode off and save to use the personal journal. Check-ins are indexed by the phone's local date. Demo edits are temporary and are discarded on restart or when re-entering demo mode.

A QR code from a remote cloud machine usually needs a tunnel. For the simplest phone setup, run Metro on your own computer.

## Layout

- App.tsx owns navigation, app resume, day changes and active journal selection.
- src/screens contains the daily flow, setup, care tools, weekly charts and optional backup.
- src/ui contains shared controls and styles.
- src/domain/journal.ts contains the runtime Zod input schema, date helpers, scoring and routing. src/domain/demo.ts generates the previous 14 days relative to today.
- src/storage/vault.ts uses Expo SecureStore for preferences and one encrypted record per personal day. Uninstalling on Android clears local records. Use a private device with a screen lock. Anyone with access to the unlocked app can read local records.
- src/storage/cloud.ts implements opt-in Firebase email/password authentication and Firestore snapshots. Demo entries are excluded.
- pipeline/recommend.py evaluates validated JSON logs with the same rules using only the Python standard library. pipeline/sample.json is a fixed 14-day example. MindGuard.py is the original empty file and is unused.

## How suggestions work

Each entry contains a local ISO date, source, sleep and step goals, hours slept last night, steps and screen hours today, mood, stress, sleep quality, energy, safety response and optional note. Signals are simulated or manually entered. No live Health Connect permissions are requested. Screen time is an imperfect proxy for sedentary time and early-day activity totals may be incomplete.

Four 1–5 ratings contribute up to 80 points, with stress reversed. Sleep and steps contribute up to 10 and 6 points in proportion to targets. Screen time contributes 4 points through three hours, losing one per additional hour down to zero. Each entry retains its original targets. Higher scores indicate better self-reported wellbeing. Missing days are excluded from averages.

The first matching rule wins.

1. An explicit safety concern shows urgent help regardless of score. Help is also accessible before consent. No messages or calls are sent automatically.
2. Stress of 4 or 5 with two consecutive nights more than one hour below their respective targets suggests professional care. Mood of 1 or a score below 40 also takes this route.
3. Stress of 4 or 5 or a score below 65 suggests peer support.
4. Otherwise the app offers guided grounding.

Home uses the most recent entry in seven calendar days. Without one, it offers a general grounding exercise. Notes are never analyzed. These are unvalidated reflection prompts, unsuitable for diagnosis, crisis detection or automated triage. In immediate danger contact local emergency services. Calls need phone service and external web resources require internet.

## Optional Firebase backup

1. In a dedicated Firebase project, register a web app, enable Email/Password authentication, and create a Firestore database in production mode. Review and publish firestore.rules using the Firebase console before enabling backups. Avoid overlapping public rules.
2. Create an ignored .env.local file at the project root. Set EXPO_PUBLIC_FIREBASE_API_KEY, EXPO_PUBLIC_FIREBASE_PROJECT_ID and EXPO_PUBLIC_FIREBASE_APP_ID from the web app configuration. These values ship in the client. Never add admin credentials. Restart with `npx expo start --clear`.
3. Save a personal entry, then open Preferences → Firebase backup. Enter email and password, select account creation for the first save, and confirm upload. Each action uses an in-memory sign-in and signs out on completion.
4. View cloud history reads a separate copy without overwriting local entries. Each upload replaces the owner's journals/{uid} document, subject to Firestore's 1 MiB limit. Cloud storage includes sensitive records and is accessible to project administrators. Delete the cloud backup separately before deleting local records. Removing a backup leaves the Firebase Auth account intact.

Use synthetic records while testing. Verify authentication and access rules with two accounts and review privacy, clinical safety and retention requirements before any real-world deployment.

## Verification

Run `npm run typecheck`, `npm test` (requires Python 3 on PATH as python3), and `npx expo export --platform android`. The export produces a JS bundle and assets, not an installable APK. The UI test mocks native storage, safe areas, icons and cloud configuration.

Run `python3 pipeline/recommend.py < pipeline/sample.json` to inspect the four pathways. Expected counts are seven grounding, four peer, two professional and one urgent.
