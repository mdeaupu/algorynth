import { useCallback, useEffect, useState } from "react";
import type {
  OperationName,
  OperationRequest,
  StructureType,
} from "./models/types";
import { OPERATIONS_BY_STRUCTURE } from "./core/constants";
import { useSimulation } from "./controller/useSimulation";
import { executeOperation } from "./core/engines";
import { loadSamplePreset, type Preset } from "./core/samples";
import { StructureSelector } from "./components/controls/StructureSelector";
import { OperationForm } from "./components/controls/OperationForm";
import { PlaybackControls } from "./components/controls/PlaybackControls";
import { ExplanationPanel } from "./components/explanation/ExplanationPanel";
import { ComplexityPanel } from "./components/explanation/ComplexityPanel";
import { PseudocodePanel } from "./components/explanation/PseudocodePanel";
import { Visualizer } from "./components/visualizer/Visualizer";
import { HistoryPanel } from "./components/visualizer/HistoryPanel";
import { IconSun, IconMoon } from "./components/icons";

const THEME_STORAGE_KEY = "algorynth:theme";

function loadTheme(): "light" | "dark" {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      return stored;
    }
  } catch {
    // Biarkan default terang jika penyimpanan tidak tersedia.
  }
  return "light";
}

// Operasi penambahan tunggal yang menambahkan nilai dari input `Nilai`.
const SINGLE_ADD_OPERATIONS: readonly OperationName[] = [
  "push",
  "enqueue",
  "insertHead",
  "insertTail",
  "insert",
];

export default function App() {
  const {
    state,
    visualization,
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
    goToStep,
    history,
  } = useSimulation();

  const [selectedByStructure, setSelectedByStructure] = useState<
    Partial<Record<StructureType, OperationName>>
  >({});
  const [valueByStructure, setValueByStructure] = useState<
    Partial<Record<StructureType, string>>
  >({});
  const [theme, setTheme] = useState<"light" | "dark">(loadTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Abaikan jika penyimpanan tidak tersedia.
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((previous) => (previous === "light" ? "dark" : "light"));
  }, []);

  const handleValueChange = useCallback(
    (structure: StructureType, value: string) => {
      setValueByStructure((previous) => ({ ...previous, [structure]: value }));
    },
    [],
  );

  const handlePickNodeValue = useCallback(
    (structure: StructureType, value: number) => {
      setValueByStructure((previous) => ({
        ...previous,
        [structure]: String(value),
      }));
    },
    [],
  );

  const structure = visualization.structure;
  const session = state.sessions[structure];
  const run = session.run;

  const supportedOperations: readonly OperationName[] =
    OPERATIONS_BY_STRUCTURE[structure];
  const storedOperation = selectedByStructure[structure];
  const activeOperation: OperationName =
    storedOperation !== undefined &&
    supportedOperations.includes(storedOperation)
      ? storedOperation
      : (supportedOperations[0] as OperationName);

  const handleSelectStructure = useCallback(
    (next: StructureType) => {
      selectStructure(next);
    },
    [selectStructure],
  );

  const handleRunOperation = useCallback(
    (request: OperationRequest) => {
      const outcome = executeOperation(
        structure,
        session.committedNodes,
        request,
        session.nextIdCounter,
      );
      runOperation(request);
      // Kosongkan input Nilai hanya bila operasi tunggal berhasil.
      if (
        SINGLE_ADD_OPERATIONS.includes(request.operation) &&
        outcome.result.success
      ) {
        setValueByStructure((previous) => ({ ...previous, [structure]: "" }));
      }
    },
    [runOperation, structure, session],
  );

  const handleLoadPreset = useCallback(
    (preset: Preset) => {
      loadPreset(structure, preset.nodes, preset.nextIdCounter);
    },
    [structure, loadPreset],
  );

  const handleBatchAdd = useCallback(
    (values: readonly number[]) => {
      // Setiap angka tetap divalidasi di core; dispatch valid prefix lalu
      // angka pertama yang gagal agar pesan error core tampil.
      let nodes = session.committedNodes;
      let nextIdCounter = session.nextIdCounter;
      for (const value of values) {
        const request: OperationRequest = {
          structure,
          operation: activeOperation,
          value,
        };
        const outcome = executeOperation(structure, nodes, request, nextIdCounter);
        runOperation(request);
        if (!outcome.result.success) {
          break;
        }
        // Lanjut ke angka berikutnya dengan state yang dihasilkan core.
        nodes = outcome.result.finalNodes;
        nextIdCounter = outcome.nextIdCounter;
      }
    },
    [structure, activeOperation, session, runOperation],
  );

  const handleClearStructure = useCallback(() => {
    clearStructure();
  }, [clearStructure]);

  const stepCount = visualization.stepCount;
  const playback = visualization.playback;
  const hasRun = stepCount > 0;
  const isWarning =
    run !== null && run.isWarning && session.feedback === null;
  const canClear =
    session.committedNodes.length > 0 || run !== null || session.feedback !== null;
  const activePseudocodeLine =
    run !== null ? run?.steps[run.stepIndex]?.pseudocodeLine ?? null : null;

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-2 lg:py-0">
          <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 lg:grid-cols-[1fr_auto_1fr] lg:h-14 lg:gap-y-0">
            {/* Kiri: judul + badge versi. */}
            <div className="flex shrink-0 items-center gap-2 lg:col-start-1">
              <h1 className="font-serif text-[20px] font-semibold leading-none tracking-tight text-ink">
                Algorynth
              </h1>
              <span className="inline-flex shrink-0 items-center rounded-sm border border-primary-soft bg-primary-soft px-1.5 py-0.5 text-[10px] font-semibold leading-none text-primary">
                v1.0
              </span>
            </div>

            {/* Tengah (desktop) / baris penuh (mobile): pemilih struktur. */}
            <div className="col-span-2 min-w-0 lg:col-span-1 lg:col-start-2 lg:flex lg:justify-center">
              <StructureSelector
                value={structure}
                onChange={handleSelectStructure}
                compact
              />
            </div>

            {/* Kanan: toggle tema. */}
            <div className="col-start-2 lg:col-start-3 lg:justify-self-end min-w-0">
              <button
                type="button"
                aria-pressed={theme === "dark"}
                aria-label={
                  theme === "light"
                    ? "Ganti ke tema gelap"
                    : "Ganti ke tema terang"
                }
                onClick={handleToggleTheme}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-xs font-medium leading-none text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {theme === "light" ? (
                  <IconMoon width="15" height="15" />
                ) : (
                  <IconSun width="15" height="15" />
                )}
                <span className="hidden sm:inline">
                  {theme === "light" ? "Gelap" : "Terang"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-4 lg:py-5">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Kolom kiri: kanvas utama, playback, dock penjelasan 2 kolom. */}
          <div className="min-w-0 border-b border-border pb-4 lg:border-b-0 lg:border-r lg:border-border lg:pb-0 lg:pr-4">
            <Visualizer
              structure={structure}
              nodes={visualization.nodes}
              stepCount={stepCount}
              playback={playback}
              isWarning={isWarning}
              onPickValue={(value) => handlePickNodeValue(structure, value)}
              onLoadDefaultPreset={() =>
                handleLoadPreset(loadSamplePreset(structure))
              }
            />
            <PlaybackControls
              playback={playback}
              stepIndex={visualization.stepIndex}
              stepCount={stepCount}
              speedMs={state.playbackSpeedMs}
              onStepBackward={stepBackward}
              onStepForward={stepForward}
              onPlay={play}
              onPause={pause}
              onReplay={replaySteps}
              onGoToStep={goToStep}
              onSpeedChange={setSpeed}
            />
            <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-2">
              <ExplanationPanel
                description={visualization.description}
                output={visualization.output}
                message={run?.message ?? null}
                isWarning={run !== null && run.isWarning}
                hasRun={hasRun}
              />
              <PseudocodePanel
                structure={structure}
                operation={activeOperation}
                activeLine={activePseudocodeLine}
              />
            </div>
          </div>

          {/* Kolom kanan: inspector sidebar 340px. */}
          <aside className="min-w-0 pt-4 lg:pt-0 lg:pl-4">
            <OperationForm
              key={structure}
              structure={structure}
              selectedOperation={activeOperation}
              onSelectOperation={(operation) => {
                setSelectedByStructure((previous) => ({
                  ...previous,
                  [structure]: operation,
                }));
              }}
              onRun={handleRunOperation}
              onLoadPreset={handleLoadPreset}
              onBatchAdd={handleBatchAdd}
              onClear={handleClearStructure}
              canClear={canClear}
              valueText={valueByStructure[structure] ?? ""}
              onValueChange={(value) => handleValueChange(structure, value)}
              feedback={session.feedback}
              warning={isWarning ? (run?.message ?? null) : null}
            />
            <ComplexityPanel
              complexity={visualization.complexity}
              hasRun={hasRun}
            />
            <HistoryPanel history={history} />
          </aside>
        </div>

        <footer className="mt-5 border-t border-border pt-3 text-[11px] leading-none text-ink-muted">
          Algorynth · Interactive Data Structure Visualizer · Client-side
        </footer>
      </main>
    </div>
  );
}
