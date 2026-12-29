import { describe, expect, it } from "vitest";
import type {
  OperationName,
  OperationRequest,
  StructureType,
} from "../../models/types";
import {
  DEFAULT_PLAYBACK_SPEED_MS,
  initialSimulationState,
  selectVisualizationState,
  simulationReducer,
  type SimulationAction,
  type SimulationState,
} from "../simulation";

function request(
  structure: StructureType,
  operation: OperationName,
  value?: number,
): OperationRequest {
  return value === undefined
    ? { structure, operation }
    : { structure, operation, value };
}

function apply(
  state: SimulationState,
  ...actions: readonly SimulationAction[]
): SimulationState {
  return actions.reduce(simulationReducer, state);
}

describe("simulationReducer — state awal dan sesi per struktur", () => {
  it("memulai dengan empat sesi kosong, stack aktif, dan kecepatan default", () => {
    expect(initialSimulationState.activeStructure).toBe("stack");
    expect(initialSimulationState.playbackSpeedMs).toBe(
      DEFAULT_PLAYBACK_SPEED_MS,
    );

    for (const structure of [
      "stack",
      "queue",
      "linked-list",
      "bst",
    ] as const) {
      const session = initialSimulationState.sessions[structure];
      expect(session).toEqual({
        committedNodes: [],
        nextIdCounter: 1,
        run: null,
        feedback: null,
      });
    }
  });

  it("menyimpan progres per struktur dan mem-pause playback saat pindah tab", () => {
    let state = apply(
      initialSimulationState,
      { type: "RUN_OPERATION", request: request("stack", "push", 10) },
      { type: "RUN_OPERATION", request: request("stack", "push", 20) },
      { type: "RUN_OPERATION", request: request("stack", "peek") },
    );

    expect(state.sessions.stack.committedNodes.map((node) => node.value)).toEqual(
      [10, 20],
    );
    expect(state.sessions.stack.nextIdCounter).toBe(3);

    state = apply(
      state,
      { type: "PLAY" },
      { type: "TICK" },
    );
    expect(state.sessions.stack.run?.playback).toBe("playing");
    expect(state.sessions.stack.run?.stepIndex).toBe(1);

    state = simulationReducer(state, {
      type: "SELECT_STRUCTURE",
      structure: "queue",
    });

    expect(state.activeStructure).toBe("queue");
    expect(state.sessions.stack.run?.playback).toBe("paused");
    expect(state.sessions.stack.run?.stepIndex).toBe(1);
    expect(state.sessions.stack.committedNodes.map((node) => node.value)).toEqual(
      [10, 20],
    );
    expect(state.sessions.stack.nextIdCounter).toBe(3);
    expect(state.sessions.queue.committedNodes).toEqual([]);
    expect(state.sessions.queue.run).toBeNull();

    state = simulationReducer(state, {
      type: "RUN_OPERATION",
      request: request("queue", "enqueue", 7),
    });
    expect(state.sessions.queue.committedNodes).toEqual([
      { id: "queue-1", value: 7, status: "active" },
    ]);
    expect(state.sessions.queue.nextIdCounter).toBe(2);

    state = simulationReducer(state, {
      type: "SELECT_STRUCTURE",
      structure: "stack",
    });
    expect(state.activeStructure).toBe("stack");
    expect(state.sessions.stack.run?.playback).toBe("paused");
    expect(state.sessions.stack.run?.stepIndex).toBe(1);
    expect(state.sessions.queue.committedNodes).toHaveLength(1);
  });
});

describe("simulationReducer — RUN_OPERATION", () => {
  it("operasi sukses membentuk run, memperbarui committedNodes dan nextIdCounter, lalu selesai pada step terakhir", () => {
    let state = simulationReducer(initialSimulationState, {
      type: "RUN_OPERATION",
      request: request("stack", "push", 10),
    });
    const session = state.sessions.stack;

    expect(session.committedNodes).toEqual([
      { id: "stack-1", value: 10, status: "active" },
    ]);
    expect(session.nextIdCounter).toBe(2);
    expect(session.feedback).toBeNull();
    expect(session.run).not.toBeNull();
    expect(session.run?.steps).toHaveLength(2);
    expect(session.run?.stepIndex).toBe(0);
    expect(session.run?.playback).toBe("paused");
    expect(session.run?.isWarning).toBe(false);
    expect(session.run?.errorCode).toBeUndefined();
    expect(session.run?.finalNodes).toEqual(session.committedNodes);
    expect(session.run?.output).toEqual({ kind: "none" });
    expect(session.run?.complexity.operation).toBe("push");

    state = simulationReducer(state, { type: "PLAY" });
    expect(state.sessions.stack.run?.playback).toBe("playing");

    state = simulationReducer(state, { type: "TICK" });
    expect(state.sessions.stack.run?.stepIndex).toBe(1);
    expect(state.sessions.stack.run?.playback).toBe("completed");

    state = simulationReducer(state, { type: "TICK" });
    expect(state.sessions.stack.run?.stepIndex).toBe(1);
    expect(state.sessions.stack.run?.playback).toBe("completed");
  });

  it("autoPlay langsung memulai run dalam status playing", () => {
    const state = simulationReducer(initialSimulationState, {
      type: "RUN_OPERATION",
      request: request("stack", "push", 10),
      autoPlay: true,
    });

    expect(state.sessions.stack.run?.stepIndex).toBe(0);
    expect(state.sessions.stack.run?.playback).toBe("playing");
  });

  it("VALUE_NOT_FOUND membuat run penelusuran warning tanpa mengubah committedNodes dan nextIdCounter", () => {
    let state = apply(
      initialSimulationState,
      { type: "SELECT_STRUCTURE", structure: "linked-list" },
      { type: "RUN_OPERATION", request: request("linked-list", "insertTail", 10) },
    );
    const committedBefore = state.sessions["linked-list"].committedNodes;
    const counterBefore = state.sessions["linked-list"].nextIdCounter;

    state = simulationReducer(state, {
      type: "RUN_OPERATION",
      request: request("linked-list", "search", 99),
    });
    const session = state.sessions["linked-list"];

    expect(session.committedNodes).toBe(committedBefore);
    expect(session.nextIdCounter).toBe(counterBefore);
    expect(session.feedback).toBeNull();
    expect(session.run).not.toBeNull();
    expect(session.run?.isWarning).toBe(true);
    expect(session.run?.errorCode).toBe("VALUE_NOT_FOUND");
    expect(session.run?.stepIndex).toBe(0);
    expect(session.run?.playback).toBe("paused");
    expect(session.run?.finalNodes).toEqual(committedBefore);
    expect(session.run?.output).toEqual({ kind: "none" });
    expect(session.run?.steps.length).toBeGreaterThanOrEqual(2);

    state = simulationReducer(state, { type: "PLAY" });
    while (state.sessions["linked-list"].run?.playback === "playing") {
      state = simulationReducer(state, { type: "TICK" });
    }

    const finalRun = state.sessions["linked-list"].run;
    expect(finalRun?.playback).toBe("completed");
    expect(finalRun?.stepIndex).toBe((finalRun?.steps.length ?? 1) - 1);
    expect(state.sessions["linked-list"].committedNodes).toBe(committedBefore);
    expect(state.sessions["linked-list"].nextIdCounter).toBe(counterBefore);
  });

  it("VALUE_NOT_FOUND pada BST kosong tetap membuat run penelusuran", () => {
    const state = apply(
      initialSimulationState,
      { type: "SELECT_STRUCTURE", structure: "bst" },
      { type: "RUN_OPERATION", request: request("bst", "search", 42) },
    );
    const session = state.sessions.bst;

    expect(session.run?.isWarning).toBe(true);
    expect(session.run?.errorCode).toBe("VALUE_NOT_FOUND");
    expect(session.run?.steps.length).toBeGreaterThanOrEqual(2);
    expect(session.committedNodes).toEqual([]);
    expect(session.nextIdCounter).toBe(1);
  });

  it("error validasi/aturan tidak membuat run baru dan tidak mengubah state", () => {
    let state = simulationReducer(initialSimulationState, {
      type: "RUN_OPERATION",
      request: request("stack", "pop"),
    });

    expect(state.sessions.stack.run).toBeNull();
    expect(state.sessions.stack.committedNodes).toEqual([]);
    expect(state.sessions.stack.nextIdCounter).toBe(1);
    expect(state.sessions.stack.feedback).toMatch(/kosong/i);

    state = simulationReducer(state, {
      type: "RUN_OPERATION",
      request: request("stack", "push", 1000),
    });
    expect(state.sessions.stack.run).toBeNull();
    expect(state.sessions.stack.committedNodes).toEqual([]);
    expect(state.sessions.stack.nextIdCounter).toBe(1);
    expect(state.sessions.stack.feedback).toMatch(/rentang/i);

    state = simulationReducer(state, { type: "CLEAR_FEEDBACK" });
    expect(state.sessions.stack.feedback).toBeNull();

    state = simulationReducer(state, {
      type: "RUN_OPERATION",
      request: request("stack", "push", 5),
    });
    const runBefore = state.sessions.stack.run;
    const nodesBefore = state.sessions.stack.committedNodes;
    const counterBefore = state.sessions.stack.nextIdCounter;

    state = simulationReducer(state, {
      type: "RUN_OPERATION",
      request: request("stack", "push", 5000),
    });
    expect(state.sessions.stack.run).toBe(runBefore);
    expect(state.sessions.stack.committedNodes).toBe(nodesBefore);
    expect(state.sessions.stack.nextIdCounter).toBe(counterBefore);
    expect(state.sessions.stack.feedback).not.toBeNull();

    state = simulationReducer(state, {
      type: "RUN_OPERATION",
      request: request("stack", "enqueue", 1),
    });
    expect(state.sessions.stack.run).toBe(runBefore);
    expect(state.sessions.stack.committedNodes).toBe(nodesBefore);
    expect(state.sessions.stack.nextIdCounter).toBe(counterBefore);
    expect(state.sessions.stack.feedback).toMatch(/tidak didukung/i);
  });

  it("menolak CAPACITY_EXCEEDED tanpa mutasi state", () => {
    let state = initialSimulationState;

    for (let value = 1; value <= 12; value += 1) {
      state = simulationReducer(state, {
        type: "RUN_OPERATION",
        request: request("stack", "push", value),
      });
    }

    const before = state.sessions.stack;
    expect(before.committedNodes).toHaveLength(12);
    expect(before.nextIdCounter).toBe(13);

    state = simulationReducer(state, {
      type: "RUN_OPERATION",
      request: request("stack", "push", 99),
    });

    expect(state.sessions.stack.run).toBe(before.run);
    expect(state.sessions.stack.committedNodes).toBe(before.committedNodes);
    expect(state.sessions.stack.nextIdCounter).toBe(13);
    expect(state.sessions.stack.feedback).toMatch(/penuh/i);
  });

  it("menolak DUPLICATE_VALUE dan DEPTH_LIMIT_EXCEEDED pada BST tanpa mutasi state", () => {
    let state = apply(
      initialSimulationState,
      { type: "SELECT_STRUCTURE", structure: "bst" },
      { type: "RUN_OPERATION", request: request("bst", "insert", 10) },
    );
    const duplicateBefore = state.sessions.bst;
    expect(duplicateBefore.nextIdCounter).toBe(2);

    state = simulationReducer(state, {
      type: "RUN_OPERATION",
      request: request("bst", "insert", 10),
    });
    expect(state.sessions.bst.run).toBe(duplicateBefore.run);
    expect(state.sessions.bst.committedNodes).toBe(
      duplicateBefore.committedNodes,
    );
    expect(state.sessions.bst.nextIdCounter).toBe(2);
    expect(state.sessions.bst.feedback).toMatch(/duplikat/i);

    state = apply(
      state,
      { type: "CLEAR_STRUCTURE" },
      { type: "RUN_OPERATION", request: request("bst", "insert", 10) },
      { type: "RUN_OPERATION", request: request("bst", "insert", 20) },
      { type: "RUN_OPERATION", request: request("bst", "insert", 30) },
      { type: "RUN_OPERATION", request: request("bst", "insert", 40) },
      { type: "RUN_OPERATION", request: request("bst", "insert", 50) },
      { type: "RUN_OPERATION", request: request("bst", "insert", 60) },
    );
    const depthBefore = state.sessions.bst;
    expect(depthBefore.committedNodes).toHaveLength(6);
    expect(depthBefore.nextIdCounter).toBe(7);

    state = simulationReducer(state, {
      type: "RUN_OPERATION",
      request: request("bst", "insert", 70),
    });
    expect(state.sessions.bst.run).toBe(depthBefore.run);
    expect(state.sessions.bst.committedNodes).toBe(depthBefore.committedNodes);
    expect(state.sessions.bst.nextIdCounter).toBe(7);
    expect(state.sessions.bst.feedback).toMatch(/depth/i);
  });
});

describe("simulationReducer — kontrol playback", () => {
  it("mendukung STEP_FORWARD, STEP_BACKWARD, PLAY, PAUSE, TICK, dan REPLAY_STEPS", () => {
    let state = apply(
      initialSimulationState,
      { type: "RUN_OPERATION", request: request("stack", "push", 10) },
      { type: "RUN_OPERATION", request: request("stack", "push", 20) },
      { type: "RUN_OPERATION", request: request("stack", "pop") },
    );

    expect(state.sessions.stack.run?.steps).toHaveLength(3);
    expect(state.sessions.stack.run?.stepIndex).toBe(0);
    expect(state.sessions.stack.run?.playback).toBe("paused");
    const committed = state.sessions.stack.committedNodes;
    const counter = state.sessions.stack.nextIdCounter;

    state = simulationReducer(state, { type: "STEP_FORWARD" });
    expect(state.sessions.stack.run?.stepIndex).toBe(1);
    expect(state.sessions.stack.run?.playback).toBe("paused");

    state = simulationReducer(state, { type: "STEP_FORWARD" });
    expect(state.sessions.stack.run?.stepIndex).toBe(2);
    expect(state.sessions.stack.run?.playback).toBe("completed");

    state = simulationReducer(state, { type: "STEP_FORWARD" });
    expect(state.sessions.stack.run?.stepIndex).toBe(2);
    expect(state.sessions.stack.run?.playback).toBe("completed");

    state = simulationReducer(state, { type: "STEP_BACKWARD" });
    expect(state.sessions.stack.run?.stepIndex).toBe(1);
    expect(state.sessions.stack.run?.playback).toBe("paused");

    state = simulationReducer(state, { type: "STEP_BACKWARD" });
    expect(state.sessions.stack.run?.stepIndex).toBe(0);
    expect(state.sessions.stack.run?.playback).toBe("paused");

    state = simulationReducer(state, { type: "STEP_BACKWARD" });
    expect(state.sessions.stack.run?.stepIndex).toBe(0);
    expect(state.sessions.stack.run?.playback).toBe("paused");

    state = simulationReducer(state, { type: "PLAY" });
    expect(state.sessions.stack.run?.playback).toBe("playing");

    state = simulationReducer(state, { type: "PAUSE" });
    expect(state.sessions.stack.run?.playback).toBe("paused");
    expect(state.sessions.stack.run?.stepIndex).toBe(0);

    state = simulationReducer(state, { type: "TICK" });
    expect(state.sessions.stack.run?.stepIndex).toBe(0);
    expect(state.sessions.stack.run?.playback).toBe("paused");

    state = apply(
      state,
      { type: "PLAY" },
      { type: "TICK" },
    );
    expect(state.sessions.stack.run?.stepIndex).toBe(1);
    expect(state.sessions.stack.run?.playback).toBe("playing");

    state = simulationReducer(state, { type: "TICK" });
    expect(state.sessions.stack.run?.stepIndex).toBe(2);
    expect(state.sessions.stack.run?.playback).toBe("completed");

    state = simulationReducer(state, { type: "TICK" });
    expect(state.sessions.stack.run?.stepIndex).toBe(2);
    expect(state.sessions.stack.run?.playback).toBe("completed");

    state = simulationReducer(state, { type: "REPLAY_STEPS" });
    expect(state.sessions.stack.run?.stepIndex).toBe(0);
    expect(state.sessions.stack.run?.playback).toBe("paused");
    expect(state.sessions.stack.committedNodes).toBe(committed);
    expect(state.sessions.stack.nextIdCounter).toBe(counter);
  });

  it("mengabaikan aksi playback dengan aman saat belum ada run", () => {
    let state = initialSimulationState;

    for (const action of [
      { type: "STEP_FORWARD" },
      { type: "STEP_BACKWARD" },
      { type: "PLAY" },
      { type: "PAUSE" },
      { type: "TICK" },
      { type: "REPLAY_STEPS" },
    ] as const) {
      state = simulationReducer(state, action);
    }

    expect(state).toBe(initialSimulationState);
  });

  it("CLEAR_STRUCTURE mereset node, counter, run, dan feedback hanya untuk struktur aktif", () => {
    let state = apply(
      initialSimulationState,
      { type: "RUN_OPERATION", request: request("stack", "push", 10) },
      { type: "SELECT_STRUCTURE", structure: "queue" },
      { type: "RUN_OPERATION", request: request("queue", "enqueue", 20) },
      { type: "SELECT_STRUCTURE", structure: "stack" },
      { type: "RUN_OPERATION", request: request("stack", "push", 5000) },
    );

    expect(state.sessions.stack.feedback).not.toBeNull();
    expect(state.sessions.stack.run).not.toBeNull();

    state = simulationReducer(state, { type: "CLEAR_STRUCTURE" });

    expect(state.activeStructure).toBe("stack");
    expect(state.sessions.stack).toEqual({
      committedNodes: [],
      nextIdCounter: 1,
      run: null,
      feedback: null,
    });
    expect(state.sessions.queue.committedNodes).toHaveLength(1);
    expect(state.sessions.queue.nextIdCounter).toBe(2);

    state = simulationReducer(state, {
      type: "RUN_OPERATION",
      request: request("stack", "push", 30),
    });
    expect(state.sessions.stack.committedNodes[0].id).toBe("stack-1");
  });

  it("SET_SPEED mengubah kecepatan valid dan mengabaikan nilai tidak valid", () => {
    let state = simulationReducer(initialSimulationState, {
      type: "SET_SPEED",
      speedMs: 250,
    });
    expect(state.playbackSpeedMs).toBe(250);

    state = simulationReducer(state, { type: "SET_SPEED", speedMs: 0 });
    expect(state.playbackSpeedMs).toBe(250);

    state = simulationReducer(state, {
      type: "SET_SPEED",
      speedMs: Number.NaN,
    });
    expect(state.playbackSpeedMs).toBe(250);

    state = simulationReducer(state, { type: "SET_SPEED", speedMs: -100 });
    expect(state.playbackSpeedMs).toBe(250);
  });
});

describe("selectVisualizationState", () => {
  it("selalu sinkron dengan step aktif dan state idle", () => {
    let state = initialSimulationState;
    let visualization = selectVisualizationState(state);

    expect(visualization).toMatchObject({
      structure: "stack",
      nodes: [],
      stepIndex: 0,
      stepCount: 0,
      playback: "idle",
      description: "",
      output: { kind: "none" },
    });

    state = apply(
      state,
      { type: "RUN_OPERATION", request: request("stack", "push", 10) },
      { type: "RUN_OPERATION", request: request("stack", "push", 20) },
      { type: "RUN_OPERATION", request: request("stack", "pop") },
    );
    const run = state.sessions.stack.run;
    expect(run).not.toBeNull();
    if (run === null) {
      return;
    }

    visualization = selectVisualizationState(state);
    expect(visualization.nodes).toBe(run.steps[0].nodes);
    expect(visualization.stepIndex).toBe(0);
    expect(visualization.stepCount).toBe(run.steps.length);
    expect(visualization.playback).toBe("paused");
    expect(visualization.description).toBe(run.steps[0].description);
    expect(visualization.output).toEqual({ kind: "value", value: 20 });
    expect(visualization.complexity).toEqual(run.complexity);

    state = simulationReducer(state, { type: "STEP_FORWARD" });
    visualization = selectVisualizationState(state);
    expect(visualization.nodes).toBe(run.steps[1].nodes);
    expect(visualization.stepIndex).toBe(1);
    expect(visualization.description).toBe(run.steps[1].description);
    expect(visualization.playback).toBe("paused");

    state = simulationReducer(state, { type: "STEP_FORWARD" });
    visualization = selectVisualizationState(state);
    expect(visualization.nodes).toEqual(state.sessions.stack.committedNodes);
    expect(visualization.stepIndex).toBe(2);
    expect(visualization.playback).toBe("completed");

    state = simulationReducer(state, {
      type: "SELECT_STRUCTURE",
      structure: "queue",
    });
    visualization = selectVisualizationState(state);
    expect(visualization).toMatchObject({
      structure: "queue",
      nodes: [],
      stepIndex: 0,
      stepCount: 0,
      playback: "idle",
    });

    state = apply(
      state,
      { type: "SELECT_STRUCTURE", structure: "stack" },
      { type: "CLEAR_STRUCTURE" },
    );
    visualization = selectVisualizationState(state);
    expect(visualization.nodes).toEqual([]);
    expect(visualization.playback).toBe("idle");
    expect(visualization.stepCount).toBe(0);
  });

  it("memakai outputSoFar traversal pada langkah aktif", () => {
    let state = apply(
      initialSimulationState,
      { type: "SELECT_STRUCTURE", structure: "bst" },
      { type: "RUN_OPERATION", request: request("bst", "insert", 2) },
      { type: "RUN_OPERATION", request: request("bst", "insert", 1) },
      { type: "RUN_OPERATION", request: request("bst", "insert", 3) },
      { type: "RUN_OPERATION", request: request("bst", "inOrder") },
    );
    const run = state.sessions.bst.run;
    expect(run).not.toBeNull();
    if (run === null) {
      return;
    }

    let visualization = selectVisualizationState(state);
    expect(visualization.output).toEqual({ kind: "values", values: [] });

    state = simulationReducer(state, { type: "STEP_FORWARD" });
    visualization = selectVisualizationState(state);
    expect(visualization.output).toEqual({
      kind: "values",
      values: run.steps[1].outputSoFar,
    });

    state = simulationReducer(state, { type: "PLAY" });
    while (state.sessions.bst.run?.playback === "playing") {
      state = simulationReducer(state, { type: "TICK" });
    }

    visualization = selectVisualizationState(state);
    expect(visualization.output).toEqual({
      kind: "values",
      values: [1, 2, 3],
    });
    expect(visualization.nodes).toEqual(state.sessions.bst.committedNodes);
    expect(visualization.playback).toBe("completed");
  });
});
