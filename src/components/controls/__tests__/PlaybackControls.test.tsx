import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PlaybackControls } from "../PlaybackControls";

function setup(overrides: Partial<Parameters<typeof PlaybackControls>[0]> = {}) {
  const handlers = {
    onStepBackward: vi.fn(),
    onStepForward: vi.fn(),
    onPlay: vi.fn(),
    onPause: vi.fn(),
    onReplay: vi.fn(),
    onGoToStep: vi.fn(),
    onSpeedChange: vi.fn(),
  };
  render(
    <PlaybackControls
      playback="paused"
      stepIndex={1}
      stepCount={4}
      speedMs={700}
      {...handlers}
      {...overrides}
    />,
  );
  return handlers;
}

describe("PlaybackControls", () => {
  it("Space pada tombol Berikutnya mengaktifkan tombol, bukan toggle play global", async () => {
    const user = userEvent.setup();
    const handlers = setup();

    const next = screen.getByRole("button", { name: "Berikutnya" });
    next.focus();
    await user.keyboard(" ");

    expect(handlers.onStepForward).toHaveBeenCalledTimes(1);
    expect(handlers.onPlay).not.toHaveBeenCalled();
  });

  it("Space di luar kontrol tetap men-toggle play/pause", async () => {
    const user = userEvent.setup();
    const handlers = setup();

    await user.keyboard(" ");

    expect(handlers.onPlay).toHaveBeenCalledTimes(1);
  });

  it("label playback berbahasa Indonesia", () => {
    setup();

    expect(screen.getByRole("button", { name: "Sebelumnya" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Putar atau jeda" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Berikutnya" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ulangi langkah" })).toBeInTheDocument();
  });
});
