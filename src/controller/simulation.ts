import { executeOperation } from "../core/engines";
import type {
  ComplexityInfo,
  ErrorCode,
  NodeModel,
  OperationOutput,
  OperationName,
  OperationRequest,
  OperationStep,
  PlaybackStatus,
  StructureType,
  VisualizationState,
} from "../models/types";

/** Maksimal entri riwayat yang dipertahankan; entri terlama dibuang dulu. */
export const HISTORY_LIMIT = 15;

export const DEFAULT_PLAYBACK_SPEED_MS = 700;

export const STRUCTURES: readonly StructureType[] = [
  "stack",
  "queue",
  "linked-list",
  "bst",
];

export interface SimulationRun {
  readonly steps: readonly OperationStep[];
  readonly stepIndex: number;
  readonly playback: PlaybackStatus;
  readonly finalNodes: readonly NodeModel[];
  readonly output: OperationOutput;
  readonly complexity: ComplexityInfo;
  readonly message: string;
  readonly errorCode?: ErrorCode;
  readonly isWarning: boolean;
}

export interface SimulationSession {
  readonly committedNodes: readonly NodeModel[];
  readonly nextIdCounter: number;
  readonly run: SimulationRun | null;
  readonly feedback: string | null;
}

/**
 * Riwayat satu operasi yang telah dijalankan. Disimpan di level atas
 * `SimulationState` (bukan di dalam `SimulationSession`) agar riwayat tetap
 * terhubung ke state utama dan pengujian `toEqual` eksak pada sesi tidak
 * terpengaruh.
 */
export interface HistoryEntry {
  readonly structure: StructureType;
  readonly operation: OperationName;
  readonly value?: number;
}

export interface SimulationState {
  readonly activeStructure: StructureType;
  readonly playbackSpeedMs: number;
  readonly sessions: Readonly<Record<StructureType, SimulationSession>>;
  readonly history: readonly HistoryEntry[];
}

export type SimulationAction =
  | { readonly type: "SELECT_STRUCTURE"; readonly structure: StructureType }
  | {
      readonly type: "RUN_OPERATION";
      readonly request: OperationRequest;
      readonly autoPlay?: boolean;
    }
  | { readonly type: "STEP_FORWARD" }
  | { readonly type: "STEP_BACKWARD" }
  | { readonly type: "PLAY" }
  | { readonly type: "PAUSE" }
  | { readonly type: "TICK" }
  | { readonly type: "REPLAY_STEPS" }
  | { readonly type: "CLEAR_STRUCTURE" }
  | {
      readonly type: "LOAD_PRESET";
      readonly structure: StructureType;
      readonly nodes: readonly NodeModel[];
      readonly nextIdCounter: number;
    }
  | { readonly type: "SET_SPEED"; readonly speedMs: number }
  | { readonly type: "CLEAR_FEEDBACK" }
  | { readonly type: "GO_TO_STEP"; readonly stepIndex: number };

const IDLE_COMPLEXITY: ComplexityInfo = {
  operation: "push",
  timeBest: "-",
  timeAverage: "-",
  timeWorst: "-",
  space: "-",
};

function createEmptySession(): SimulationSession {
  return {
    committedNodes: [],
    nextIdCounter: 1,
    run: null,
    feedback: null,
  };
}

function createInitialSessions(): Readonly<
  Record<StructureType, SimulationSession>
> {
  return {
    stack: createEmptySession(),
    queue: createEmptySession(),
    "linked-list": createEmptySession(),
    bst: createEmptySession(),
  };
}

export const initialSimulationState: SimulationState = {
  activeStructure: "stack",
  playbackSpeedMs: DEFAULT_PLAYBACK_SPEED_MS,
  sessions: createInitialSessions(),
  history: [],
};

function updateActiveSession(
  state: SimulationState,
  updater: (session: SimulationSession) => SimulationSession,
): SimulationState {
  const current = state.sessions[state.activeStructure];
  const next = updater(current);

  if (next === current) {
    return state;
  }

  return {
    ...state,
    sessions: {
      ...state.sessions,
      [state.activeStructure]: next,
    },
  };
}

function updateActiveRun(
  state: SimulationState,
  updater: (run: SimulationRun) => SimulationRun,
): SimulationState {
  return updateActiveSession(state, (session) => {
    if (session.run === null) {
      return session;
    }

    const nextRun = updater(session.run);

    if (nextRun === session.run) {
      return session;
    }

    return {
      ...session,
      run: nextRun,
    };
  });
}

function createRun(
  result: {
    readonly steps: readonly OperationStep[];
    readonly finalNodes: readonly NodeModel[];
    readonly output: OperationOutput;
    readonly complexity: ComplexityInfo;
    readonly message: string;
    readonly errorCode?: ErrorCode;
  },
  isWarning: boolean,
  autoPlay: boolean,
): SimulationRun {
  const run: SimulationRun = {
    steps: result.steps,
    stepIndex: 0,
    playback: autoPlay ? "playing" : "paused",
    finalNodes: result.finalNodes,
    output: result.output,
    complexity: result.complexity,
    message: result.message,
    isWarning,
  };

  if (result.errorCode !== undefined) {
    return { ...run, errorCode: result.errorCode };
  }

  return run;
}

export function simulationReducer(
  state: SimulationState,
  action: SimulationAction,
): SimulationState {
  switch (action.type) {
    case "SELECT_STRUCTURE": {
      if (action.structure === state.activeStructure) {
        return state;
      }

      const previous = state.sessions[state.activeStructure];
      let sessions = state.sessions;

      if (previous.run !== null && previous.run.playback === "playing") {
        sessions = {
          ...state.sessions,
          [state.activeStructure]: {
            ...previous,
            run: {
              ...previous.run,
              playback: "paused",
            },
          },
        };
      }

      return {
        ...state,
        activeStructure: action.structure,
        sessions,
      };
    }

    case "RUN_OPERATION": {
      const structure = state.activeStructure;
      const session = state.sessions[structure];
      const outcome = executeOperation(
        structure,
        session.committedNodes,
        action.request,
        session.nextIdCounter,
      );
      const { result } = outcome;

      if (result.success || result.errorCode === "VALUE_NOT_FOUND") {
        const isWarning = result.errorCode === "VALUE_NOT_FOUND";
        const nextSession: SimulationSession = {
          committedNodes: result.success
            ? result.finalNodes
            : session.committedNodes,
          nextIdCounter: result.success
            ? outcome.nextIdCounter
            : session.nextIdCounter,
          run: createRun(result, isWarning, action.autoPlay === true),
          feedback: null,
        };
        const entry: HistoryEntry = {
          structure,
          operation: action.request.operation,
          ...(typeof action.request.value === "number"
            ? { value: action.request.value }
            : {}),
        };
        const history: readonly HistoryEntry[] = [
          ...state.history,
          entry,
        ].slice(-HISTORY_LIMIT);

        return {
          ...state,
          sessions: {
            ...state.sessions,
            [structure]: nextSession,
          },
          history,
        };
      }

      return {
        ...state,
        sessions: {
          ...state.sessions,
          [structure]: {
            ...session,
            feedback: result.message,
          },
        },
      };
    }

    case "STEP_FORWARD": {
      return updateActiveRun(state, (run) => {
        if (run.steps.length === 0) {
          return run;
        }

        const lastIndex = run.steps.length - 1;
        const nextIndex = Math.min(run.stepIndex + 1, lastIndex);
        const playback: PlaybackStatus =
          nextIndex === lastIndex ? "completed" : "paused";

        if (nextIndex === run.stepIndex && playback === run.playback) {
          return run;
        }

        return {
          ...run,
          stepIndex: nextIndex,
          playback,
        };
      });
    }

    case "STEP_BACKWARD": {
      return updateActiveRun(state, (run) => {
        if (run.steps.length === 0) {
          return run;
        }

        const lastIndex = run.steps.length - 1;
        const nextIndex = Math.max(run.stepIndex - 1, 0);
        const playback: PlaybackStatus =
          nextIndex === lastIndex ? "completed" : "paused";

        if (nextIndex === run.stepIndex && playback === run.playback) {
          return run;
        }

        return {
          ...run,
          stepIndex: nextIndex,
          playback,
        };
      });
    }

    case "PLAY": {
      return updateActiveRun(state, (run) => {
        if (run.steps.length === 0) {
          return run;
        }

        const lastIndex = run.steps.length - 1;

        if (run.stepIndex >= lastIndex) {
          return run.playback === "completed"
            ? run
            : { ...run, playback: "completed" };
        }

        if (run.playback === "playing") {
          return run;
        }

        return { ...run, playback: "playing" };
      });
    }

    case "PAUSE": {
      return updateActiveRun(state, (run) => {
        if (run.playback !== "playing") {
          return run;
        }

        return { ...run, playback: "paused" };
      });
    }

    case "TICK": {
      return updateActiveRun(state, (run) => {
        if (run.playback !== "playing" || run.steps.length === 0) {
          return run;
        }

        const lastIndex = run.steps.length - 1;

        if (run.stepIndex >= lastIndex) {
          return { ...run, playback: "completed" };
        }

        const nextIndex = run.stepIndex + 1;
        const playback: PlaybackStatus =
          nextIndex === lastIndex ? "completed" : "playing";

        return {
          ...run,
          stepIndex: nextIndex,
          playback,
        };
      });
    }

    case "REPLAY_STEPS": {
      return updateActiveRun(state, (run) => {
        if (run.steps.length === 0) {
          return run;
        }

        if (run.stepIndex === 0 && run.playback === "paused") {
          return run;
        }

        return {
          ...run,
          stepIndex: 0,
          playback: "paused",
        };
      });
    }

    case "CLEAR_STRUCTURE": {
      const cleared = updateActiveSession(state, (session) => {
        if (
          session.committedNodes.length === 0 &&
          session.nextIdCounter === 1 &&
          session.run === null &&
          session.feedback === null
        ) {
          return session;
        }

        return createEmptySession();
      });

      return cleared.history.length === 0
        ? cleared
        : { ...cleared, history: [] };
    }

    case "LOAD_PRESET": {
      if (action.structure !== state.activeStructure) {
        return state;
      }

      const loaded = updateActiveSession(state, () => ({
        committedNodes: action.nodes,
        nextIdCounter: action.nextIdCounter,
        run: null,
        feedback: null,
      }));

      return loaded.history.length === 0 ? loaded : { ...loaded, history: [] };
    }

    case "SET_SPEED": {
      if (!Number.isFinite(action.speedMs) || action.speedMs <= 0) {
        return state;
      }

      if (state.playbackSpeedMs === action.speedMs) {
        return state;
      }

      return {
        ...state,
        playbackSpeedMs: action.speedMs,
      };
    }

    case "CLEAR_FEEDBACK": {
      return updateActiveSession(state, (session) =>
        session.feedback === null
          ? session
          : { ...session, feedback: null },
      );
    }

    case "GO_TO_STEP": {
      return updateActiveRun(state, (run) => goToStepRun(run, action.stepIndex));
    }

    default: {
      return state;
    }
  }
}

/** Action creator untuk melompat ke langkah tertentu pada run aktif. */
export function goToStep(stepIndex: number): SimulationAction {
  return { type: "GO_TO_STEP", stepIndex };
}

function goToStepRun(
  run: SimulationRun,
  stepIndex: number,
): SimulationRun {
  const lastIndex = run.steps.length - 1;

  if (!Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex > lastIndex) {
    return run;
  }

  const playback: PlaybackStatus =
    stepIndex === lastIndex ? "completed" : "paused";

  if (stepIndex === run.stepIndex && playback === run.playback) {
    return run;
  }

  return { ...run, stepIndex, playback };
}

export function selectVisualizationState(
  state: SimulationState,
): VisualizationState {
  const session = state.sessions[state.activeStructure];
  const run = session.run;

  if (run === null) {
    return {
      structure: state.activeStructure,
      nodes: session.committedNodes,
      stepIndex: 0,
      stepCount: 0,
      playback: "idle",
      description: "",
      output: { kind: "none" },
      complexity: IDLE_COMPLEXITY,
    };
  }

  const step = run.steps[run.stepIndex];
  const output: OperationOutput =
    step?.outputSoFar !== undefined
      ? { kind: "values", values: step.outputSoFar }
      : run.output;

  return {
    structure: state.activeStructure,
    nodes: step?.nodes ?? run.finalNodes,
    stepIndex: run.stepIndex,
    stepCount: run.steps.length,
    playback: run.playback,
    description: step?.description ?? run.message,
    output,
    complexity: run.complexity,
  };
}
