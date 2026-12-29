import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  OperationName,
  OperationRequest,
  StructureType,
} from "../../models/types";
import { DEFAULT_PLAYBACK_SPEED_MS } from "../simulation";
import { useSimulation } from "../useSimulation";

function request(
  structure: StructureType,
  operation: OperationName,
  value?: number,
): OperationRequest {
  return value === undefined
    ? { structure, operation }
    : { structure, operation, value };
}

describe("useSimulation — timer playback", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("auto-play memajukan step lewat TICK sampai completed lalu berhenti", () => {
    const { result } = renderHook(() => useSimulation());

    act(() => {
      result.current.runOperation(request("stack", "push", 10));
    });
    act(() => {
      result.current.runOperation(request("stack", "push", 20));
    });
    act(() => {
      result.current.runOperation(request("stack", "pop"), {
        autoPlay: true,
      });
    });

    expect(result.current.visualization.playback).toBe("playing");
    expect(result.current.visualization.stepIndex).toBe(0);
    expect(result.current.visualization.stepCount).toBe(3);

    act(() => {
      vi.advanceTimersByTime(DEFAULT_PLAYBACK_SPEED_MS);
    });
    expect(result.current.visualization.stepIndex).toBe(1);
    expect(result.current.visualization.playback).toBe("playing");

    act(() => {
      vi.advanceTimersByTime(DEFAULT_PLAYBACK_SPEED_MS);
    });
    expect(result.current.visualization.stepIndex).toBe(2);
    expect(result.current.visualization.playback).toBe("completed");
    expect(vi.getTimerCount()).toBe(0);

    act(() => {
      vi.advanceTimersByTime(DEFAULT_PLAYBACK_SPEED_MS * 5);
    });
    expect(result.current.visualization.stepIndex).toBe(2);
    expect(result.current.visualization.playback).toBe("completed");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("pause menghentikan timer tanpa mengubah stepIndex dan play berikutnya memakai state terbaru", () => {
    const { result } = renderHook(() => useSimulation());

    act(() => {
      result.current.runOperation(request("stack", "push", 10));
    });
    act(() => {
      result.current.runOperation(request("stack", "push", 20));
    });
    act(() => {
      result.current.runOperation(request("stack", "pop"), {
        autoPlay: true,
      });
    });

    act(() => {
      vi.advanceTimersByTime(DEFAULT_PLAYBACK_SPEED_MS);
    });
    expect(result.current.visualization.stepIndex).toBe(1);
    expect(result.current.visualization.playback).toBe("playing");

    act(() => {
      result.current.pause();
    });
    expect(result.current.visualization.playback).toBe("paused");
    expect(result.current.visualization.stepIndex).toBe(1);
    expect(vi.getTimerCount()).toBe(0);

    act(() => {
      vi.advanceTimersByTime(DEFAULT_PLAYBACK_SPEED_MS * 4);
    });
    expect(result.current.visualization.stepIndex).toBe(1);
    expect(result.current.visualization.playback).toBe("paused");

    act(() => {
      result.current.play();
    });
    expect(result.current.visualization.playback).toBe("playing");

    act(() => {
      vi.advanceTimersByTime(DEFAULT_PLAYBACK_SPEED_MS);
    });
    expect(result.current.visualization.stepIndex).toBe(2);
    expect(result.current.visualization.playback).toBe("completed");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("selectStructure menghentikan timer struktur sebelumnya dan unmount membersihkan timer", () => {
    const { result, unmount } = renderHook(() => useSimulation());

    act(() => {
      result.current.runOperation(request("stack", "push", 10));
    });
    act(() => {
      result.current.runOperation(request("stack", "push", 20));
    });
    act(() => {
      result.current.runOperation(request("stack", "peek"), {
        autoPlay: true,
      });
    });
    expect(result.current.visualization.playback).toBe("playing");
    expect(vi.getTimerCount()).toBe(1);

    act(() => {
      result.current.selectStructure("queue");
    });
    expect(result.current.state.activeStructure).toBe("queue");
    expect(result.current.state.sessions.stack.run?.playback).toBe("paused");
    expect(result.current.state.sessions.stack.run?.stepIndex).toBe(0);
    expect(result.current.visualization.playback).toBe("idle");
    expect(vi.getTimerCount()).toBe(0);

    act(() => {
      vi.advanceTimersByTime(DEFAULT_PLAYBACK_SPEED_MS * 3);
    });
    expect(result.current.state.sessions.stack.run?.stepIndex).toBe(0);
    expect(result.current.state.sessions.stack.run?.playback).toBe("paused");

    act(() => {
      result.current.runOperation(request("queue", "enqueue", 5));
    });
    act(() => {
      result.current.runOperation(request("queue", "enqueue", 6));
    });
    act(() => {
      result.current.runOperation(request("queue", "dequeue"), {
        autoPlay: true,
      });
    });
    expect(result.current.visualization.playback).toBe("playing");

    act(() => {
      vi.advanceTimersByTime(DEFAULT_PLAYBACK_SPEED_MS);
    });
    expect(result.current.visualization.stepIndex).toBe(1);
    expect(result.current.visualization.playback).toBe("playing");
    expect(result.current.state.sessions.stack.run?.stepIndex).toBe(0);

    act(() => {
      result.current.selectStructure("stack");
    });
    expect(result.current.state.sessions.queue.run?.playback).toBe("paused");
    expect(result.current.state.sessions.queue.run?.stepIndex).toBe(1);
    expect(vi.getTimerCount()).toBe(0);

    act(() => {
      result.current.play();
    });
    expect(result.current.visualization.playback).toBe("playing");
    expect(vi.getTimerCount()).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
