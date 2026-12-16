type Phase = 'disconnected' | 'scanning' | 'connecting' | 'ready' | 'lifting' | 'resting';

interface Workout {
    appState: Phase;
    reps: number;
    sets: number;
    heartRate: number;
    velocity: number;
    restDuration: number;
    restProgress: number;
}

type Action =
    | { type: 'scan' | 'select' | 'connected' | 'start' | 'finish' | 'recover' | 'disconnect' }
    | { type: 'lift'; heartRateIncrease: number };

export const initialWorkout: Workout = {
    appState: 'disconnected',
    reps: 0,
    sets: 0,
    heartRate: 80,
    velocity: 100,
    restDuration: 0,
    restProgress: 0,
};

const recoveryThreshold = 110;
const bpmPerSecond = 2;

function secondsToRecover(heartRate: number) {
    return Math.max(0, Math.ceil((heartRate - recoveryThreshold) / bpmPerSecond));
}

export function workoutReducer(state: Workout, action: Action): Workout {
    switch (action.type) {
        case 'scan':
            return state.appState === 'disconnected' ? { ...state, appState: 'scanning' } : state;
        case 'select':
            return state.appState === 'scanning' ? { ...state, appState: 'connecting' } : state;
        case 'connected':
            return state.appState === 'connecting' ? { ...state, appState: 'ready' } : state;
        case 'start':
            if (state.appState !== 'ready') return state;
            return {
                ...initialWorkout,
                appState: 'lifting',
                sets: state.sets + 1,
                heartRate: Math.max(90, state.heartRate),
            };
        case 'lift':
            if (state.appState !== 'lifting') return state;
            return {
                ...state,
                reps: Math.min(12, state.reps + 1),
                heartRate: Math.min(165, state.heartRate + action.heartRateIncrease),
                velocity: Math.max(40, state.velocity - 3),
            };
        case 'finish':
            if (state.appState !== 'lifting') return state;
            return {
                ...state,
                appState: 'resting',
                restDuration: Math.max(1, secondsToRecover(state.heartRate)),
            };
        case 'recover': {
            if (state.appState !== 'resting') return state;
            const heartRate = state.heartRate <= recoveryThreshold
                ? state.heartRate
                : Math.max(recoveryThreshold, state.heartRate - bpmPerSecond);
            const remaining = secondsToRecover(heartRate);
            return {
                ...state,
                appState: remaining === 0 ? 'ready' : 'resting',
                heartRate,
                restProgress: 1 - remaining / state.restDuration,
            };
        }
        case 'disconnect':
            return initialWorkout;
    }
}
