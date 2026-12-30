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

type NotesTab = "penjelasan" | "pseudocode" | "bigo" | "riwayat";

const NOTES_TABS: readonly { readonly id: NotesTab; readonly label: string }[] = [
  { id: "penjelasan", label: "Penjelasan" },
  { id: "pseudocode", label: "Pseudocode" },
  { id: "bigo", label: "Big-O" },
  { id: "riwayat", label: "Riwayat" },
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
  const [railOpen, setRailOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [notesTab, setNotesTab] = useState<NotesTab>("penjelasan");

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
  const displayStep = hasRun ? visualization.stepIndex + 1 : 0;
  const complexity = visualization.complexity;
  const hasComplexity = hasRun && complexity.timeAverage !== "-";

  return (
    <div className="flex min-h-dvh flex-col bg-canvas lg:h-dvh lg:overflow-hidden">
      {/* Lapisan 1 — baris atas tipis: judul, segmented selector, toggle tema. */}
      <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-surface px-3 py-2 lg:flex-nowrap lg:px-4">
        <div className="flex shrink-0 items-center gap-2">
          <h1 className="font-serif text-xl font-semibold leading-none tracking-tight text-ink">
            Algorynth
          </h1>
          <span className="inline-flex shrink-0 items-center rounded-sm border border-primary-soft bg-primary-soft px-1.5 py-0.5 text-meta font-semibold leading-none text-primary">
            v1.0
          </span>
        </div>

        <div className="order-3 flex min-w-0 basis-full justify-center lg:order-none lg:flex-1 lg:basis-auto">
          <StructureSelector
            value={structure}
            onChange={handleSelectStructure}
            compact
          />
        </div>

        <button
          type="button"
          aria-pressed={theme === "dark"}
          aria-label={theme === "light" ? "Ganti ke tema gelap" : "Ganti ke tema terang"}
          onClick={handleToggleTheme}
          className="ml-auto inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-xs font-medium leading-none text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {theme === "light" ? (
            <IconMoon width="15" height="15" />
          ) : (
            <IconSun width="15" height="15" />
          )}
          <span className="hidden sm:inline">{theme === "light" ? "Gelap" : "Terang"}</span>
        </button>
      </header>

      {/* Tombol rel operasi untuk mobile (< lg). */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-surface px-3 py-1.5 lg:hidden">
        <button
          type="button"
          aria-expanded={railOpen}
          aria-controls="operation-rail"
          onClick={() => setRailOpen((open) => !open)}
          className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span aria-hidden="true">{railOpen ? "▾" : "▸"}</span>
          Operasi
        </button>
        <span className="truncate font-mono text-meta text-ink-muted">
          Langkah {displayStep}/{stepCount}
        </span>
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row">
        {/* Lapisan 2 — rel operasi kiri. */}
        <aside
          id="operation-rail"
          aria-label="Operasi"
          className={`order-2 shrink-0 border-b border-border bg-canvas lg:order-none lg:flex lg:w-[296px] lg:flex-col lg:border-b-0 lg:border-r ${
            railOpen ? "block" : "hidden lg:flex"
          }`}
        >
          <div className="max-h-[60dvh] overflow-y-auto p-3 lg:max-h-none lg:flex-1">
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
          </div>
        </aside>

        {/* Panggung utama: kanvas, transport bawah, lembar catatan. */}
        <main className="relative order-1 flex min-h-0 min-w-0 flex-1 flex-col lg:order-none">
          <div className="flex min-h-0 flex-1 flex-col pb-2">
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
          </div>

          {/* Lapisan 4 — lembar catatan kanan bawah (collapsible). */}
          <div className="pointer-events-none relative z-10 flex justify-end px-2">
            <div className="pointer-events-auto w-full lg:max-w-[460px]">
              <button
                type="button"
                aria-expanded={notesOpen}
                aria-controls="notes-sheet"
                onClick={() => setNotesOpen((open) => !open)}
                className="flex w-full items-center justify-between gap-2 rounded-t-sm border border-b-0 border-border bg-surface px-3 py-1.5 text-left text-xs font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className="truncate font-mono tabular-nums">
                  Langkah {displayStep}/{stepCount} ·{" "}
                  <span className="font-sans text-ink-muted">
                    {notesOpen ? "tutup catatan" : "klik untuk catatan"}
                  </span>
                </span>
                <span aria-hidden="true" className="shrink-0 text-ink-muted">
                  {notesOpen ? "▾" : "▴"}
                </span>
              </button>

              <div
                id="notes-sheet"
                className={`grid overflow-hidden border border-b-0 border-border bg-surface transition-all duration-200 ease-[var(--ease-standard)] ${
                  notesOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "invisible grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="min-h-0">
                  <div
                    role="tablist"
                    aria-label="Catatan operasi"
                    className="flex flex-wrap items-center gap-0.5 border-b border-border px-2 py-1"
                  >
                    {NOTES_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={notesTab === tab.id}
                        onClick={() => setNotesTab(tab.id)}
                        className={[
                          "rounded-sm px-2 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                          notesTab === tab.id
                            ? "bg-primary-soft text-primary font-semibold"
                            : "text-ink-muted hover:bg-surface-muted hover:text-ink",
                        ].join(" ")}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="max-h-[38dvh] overflow-y-auto p-3">
                    {notesTab === "penjelasan" ? (
                      <ExplanationPanel
                        description={visualization.description}
                        output={visualization.output}
                        message={run?.message ?? null}
                        isWarning={run !== null && run.isWarning}
                        hasRun={hasRun}
                      />
                    ) : null}
                    {notesTab === "pseudocode" ? (
                      <PseudocodePanel
                        structure={structure}
                        operation={activeOperation}
                        activeLine={activePseudocodeLine}
                      />
                    ) : null}
                    {notesTab === "bigo" ? (
                      <ComplexityPanel
                        complexity={complexity}
                        hasRun={hasRun}
                      />
                    ) : null}
                    {notesTab === "riwayat" ? <HistoryPanel history={history} /> : null}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Lapisan 3 — transport bawah menempel di tepi bawah kanvas. */}
          <div className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1 border-t border-border bg-surface px-2 py-1 sm:px-3">
            {hasComplexity ? (
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="rounded-sm border border-primary-soft bg-primary-soft px-2 py-0.5 text-meta font-semibold text-primary">
                  Big-O
                </span>
                <span className="font-mono text-meta text-ink-muted">
                  Avg {complexity.timeAverage} · Space {complexity.space}
                </span>
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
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
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
