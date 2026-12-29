import { useCallback, useEffect, useReducer } from "react";
import type {
  NodeModel,
  OperationRequest,
  StructureType,
  VisualizationState,
} from "../models/types";
import {
  initialSimulationState,
  selectVisualizationState,
  simulationReducer,
  type HistoryEntry,
  type SimulationAction,
  type SimulationState,
} from "./simulation";

export interface RunOperationOptions {
  readonly autoPlay?: boolean;
}

export interface UseSimulationResult {
  readonly state: SimulationState;
  readonly visualization: VisualizationState;
  readonly loadPreset: (
    structure: StructureType,
    nodes: readonly NodeModel[],
    nextIdCounter: number,
  ) => void;
  readonly selectStructure: (structure: StructureType) => void;
  readonly runOperation: (
    request: OperationRequest,
    options?: RunOperationOptions,
  ) => void;
  readonly stepForward: () => void;
  readonly stepBackward: () => void;
  readonly play: () => void;
  readonly pause: () => void;
  readonly replaySteps: () => void;
  readonly clearStructure: () => void;
  readonly setSpeed: (speedMs: number) => void;
  readonly clearFeedback: () => void;
  readonly goToStep: (stepIndex: number) => void;
  readonly history: readonly HistoryEntry[];
}

export function useSimulation(): UseSimulationResult {
  const [state, dispatch] = useReducer(
    simulationReducer,
    initialSimulationState,
  );
  const activeSession = state.sessions[state.activeStructure];
  const activeRun = activeSession.run;
  const isPlaying = activeRun?.playback === "playing";
  const activeStepIndex = activeRun?.stepIndex ?? 0;
  const playbackSpeedMs = state.playbackSpeedMs;

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const timerId = window.setTimeout(() => {
      dispatch({ type: "TICK" });
    }, playbackSpeedMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [isPlaying, activeStepIndex, playbackSpeedMs]);

  const loadPreset = useCallback(
    (structure: StructureType, nodes: readonly NodeModel[], nextIdCounter: number) => {
      dispatch({ type: "LOAD_PRESET", structure, nodes, nextIdCounter });
    },
    [],
  );

  const selectStructure = useCallback((structure: StructureType) => {
    dispatch({ type: "SELECT_STRUCTURE", structure });
  }, []);

  const runOperation = useCallback(
    (request: OperationRequest, options?: RunOperationOptions) => {
      const action: SimulationAction = {
        type: "RUN_OPERATION",
        request,
        ...(options?.autoPlay !== undefined
          ? { autoPlay: options.autoPlay }
          : {}),
      };
      dispatch(action);
    },
    [],
  );

  const stepForward = useCallback(() => {
    dispatch({ type: "STEP_FORWARD" });
  }, []);

  const stepBackward = useCallback(() => {
    dispatch({ type: "STEP_BACKWARD" });
  }, []);

  const play = useCallback(() => {
    dispatch({ type: "PLAY" });
  }, []);

  const pause = useCallback(() => {
    dispatch({ type: "PAUSE" });
  }, []);

  const replaySteps = useCallback(() => {
    dispatch({ type: "REPLAY_STEPS" });
  }, []);

  const clearStructure = useCallback(() => {
    dispatch({ type: "CLEAR_STRUCTURE" });
  }, []);

  const setSpeed = useCallback((speedMs: number) => {
    dispatch({ type: "SET_SPEED", speedMs });
  }, []);

  const clearFeedback = useCallback(() => {
    dispatch({ type: "CLEAR_FEEDBACK" });
  }, []);

  const goToStep = useCallback((stepIndex: number) => {
    dispatch({ type: "GO_TO_STEP", stepIndex });
  }, []);

  return {
    state,
    visualization: selectVisualizationState(state),
    selectStructure,
    runOperation,
    stepForward,
    stepBackward,
    play,
    pause,
    replaySteps,
    clearStructure,
    loadPreset,
    setSpeed,
    clearFeedback,
    goToStep,
    history: state.history,
  };
}
