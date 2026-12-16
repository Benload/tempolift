const assert = require('node:assert/strict');
const { test } = require('node:test');
const { initialWorkout, workoutReducer } = require('../lib/workout.ts');

function run(state, ...events) {
    return events.reduce((current, type) => workoutReducer(current, { type }), state);
}

const ready = run(initialWorkout, 'scan', 'select', 'connected');
const lifting = run(ready, 'start');

function lift(state, ticks) {
    for (let i = 0; i < ticks; i++) {
        state = workoutReducer(state, { type: 'lift', heartRateIncrease: 4 });
    }
    return state;
}

test('pairing requires a selection before a connection can complete', () => {
    const scanning = run(initialWorkout, 'scan');
    assert.equal(scanning.appState, 'scanning');
    assert.equal(run(scanning, 'connected', 'start'), scanning);
    assert.equal(run(scanning, 'select').appState, 'connecting');
    assert.equal(ready.appState, 'ready');
    assert.equal(ready.sets, 0);
});

test('each start counts once and clears the previous set metrics', () => {
    assert.equal(lifting.sets, 1);
    const resting = run(lift(lifting, 2), 'finish');
    assert.equal(run(resting, 'start'), resting);
    const recovered = run(resting, 'recover');
    assert.equal(recovered.appState, 'ready');
    assert.equal(recovered.heartRate, 98);
    const next = run(recovered, 'start', 'start');
    assert.equal(next.appState, 'lifting');
    assert.equal(next.sets, 2);
    assert.equal(next.reps, 0);
    assert.equal(next.velocity, 100);
    assert.equal(next.restProgress, 0);
});

test('recovery progresses across ticks until the threshold is reached', () => {
    let state = run(lift(lifting, 7), 'finish');
    assert.equal(state.heartRate, 118);
    for (let tick = 1; tick <= 4; tick++) {
        state = run(state, 'recover');
        assert.equal(state.heartRate, 118 - 2 * tick);
        assert.equal(state.restProgress, tick / 4);
        assert.equal(state.appState, tick < 4 ? 'resting' : 'ready');
    }
    assert.equal(run(state, 'recover'), state);
});

test('long sets respect simulated limits and recover from an odd heart rate', () => {
    const longSet = lift(lifting, 100);
    assert.equal(longSet.heartRate, 165);
    assert.equal(longSet.reps, 12);
    assert.equal(longSet.velocity, 40);
    const resting = run(longSet, 'finish');
    const recovered = run(resting, ...Array(28).fill('recover'));
    assert.equal(recovered.appState, 'ready');
    assert.equal(recovered.heartRate, 110);
    assert.equal(recovered.restProgress, 1);
});

test('stale timer events cannot restart a disconnected session', () => {
    const connecting = run(initialWorkout, 'scan', 'select');
    const resting = run(lift(lifting, 8), 'finish', 'recover');
    for (const phase of [connecting, lifting, resting]) {
        const reset = run(phase, 'disconnect');
        assert.deepEqual(reset, initialWorkout);
        assert.equal(lift(run(reset, 'connected', 'recover'), 1), initialWorkout);
    }
});
