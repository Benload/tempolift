import { useEffect, useReducer } from 'react';
import { initialWorkout, workoutReducer } from '@/lib/workout';

export function useTempolift() {
    const [workout, dispatch] = useReducer(workoutReducer, initialWorkout);

    useEffect(() => {
        if (workout.appState === 'connecting') {
            const timer = setTimeout(() => dispatch({ type: 'connected' }), 2000);
            return () => clearTimeout(timer);
        }

        if (workout.appState === 'lifting') {
            const timer = setInterval(() => {
                dispatch({ type: 'lift', heartRateIncrease: Math.floor(Math.random() * 4) + 1 });
            }, 1200);
            return () => clearInterval(timer);
        }

        if (workout.appState === 'resting') {
            const timer = setInterval(() => dispatch({ type: 'recover' }), 1000);
            return () => clearInterval(timer);
        }
    }, [workout.appState]);

    return {
        ...workout,
        connect: () => dispatch({ type: 'scan' }),
        selectDevice: () => dispatch({ type: 'select' }),
        startWorkout: () => dispatch({ type: 'start' }),
        finishSet: () => dispatch({ type: 'finish' }),
        disconnect: () => dispatch({ type: 'disconnect' }),
    };
}
