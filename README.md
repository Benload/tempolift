# Tempolift

Tempolift is a React Native prototype for a smart dumbbell companion app. It walks a lifter through pairing, a set of repetitions, and recovery before the next set. The interface is in Spanish.

**Simulation scope** — The app generates device names, heart rate, repetitions, and lifting speed locally. It uses no Bluetooth connection or backend. Reloading clears the workout. The statistics tab displays fixed sample data independent of the current session.

<p>
  <img src="docs/workout.png" width="260" alt="Simulated workout with a repetition count and lifting speed">
  <img src="docs/stats.png" width="260" alt="Sample monthly training volume and summary statistics">
</p>

## Run the demo

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci --ignore-scripts
npm run web
```

Open the URL printed by Expo and use a phone-sized viewport. For a mobile simulator, run `npm run ios` or `npm run android` with the corresponding platform tools installed.

1. Tap **CONECTAR MANCUERNA** and select **Tempolift-A7B4** when the simulated scan finishes.
2. Tap **COMENZAR**. Every 1.2 seconds, the app updates heart rate and speed. The repetition counter stops at 12.
3. Tap **FINALIZAR SERIE**. During **RECUPERANDO...**, the app lowers the simulated heart rate toward 110 BPM. A short set can finish recovery in a single second.
4. Tap **SIGUIENTE SERIE**. Check that **Serie** advances to 2 and **Reps** starts at 0.
5. Open **Estadísticas** to see six months of sample training volume and summary metrics.

## Implementation

Expo SDK 53 and Expo Router provide the shared mobile and web interface. The workout logic is split into three parts.

- [Workout screen](app/%28tabs%29/index.tsx) renders the current metrics and connects the pairing dialog to the session.
- [Session hook](hooks/useTempolift.ts) schedules updates for the active phase and clears timers when the phase changes or the screen unmounts.
- [Workout reducer](lib/workout.ts) handles transitions, set counts, and recovery. It receives simulated heart rate changes as input so tests can replay a session without waiting for timers.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run export:web
```

[GitHub Actions](.github/workflows/ci.yml) runs these checks on pull requests and pushes to `main`. The [tests](tests/workout.test.cjs) exercise pairing, repeated sets, recovery, metric limits, and late events after disconnection.

### Preview the web build

The export renders the app in the browser from a single `dist/index.html`. After running `npm run export:web`, serve the folder locally with Python 3.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [the demo](http://127.0.0.1:8080/) and switch tabs inside the app. To support direct links or reloads on `/stats` in a deployment, configure the host to serve `index.html` for client-side routes.
