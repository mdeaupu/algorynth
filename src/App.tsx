import { useCallback, useState } from "react";
import type {
  OperationName,
  OperationRequest,
  StructureType,
} from "./models/types";
import { OPERATIONS_BY_STRUCTURE } from "./core/constants";
import { useSimulation } from "./controller/useSimulation";
import { executeOperation } from "./core/engines";
import type { Preset } from "./core/samples";
import { StructureSelector } from "./components/controls/StructureSelector";
import { OperationForm } from "./components/controls/OperationForm";
import { PlaybackControls } from "./components/controls/PlaybackControls";
import { ExplanationPanel } from "./components/explanation/ExplanationPanel";
import { ComplexityPanel } from "./components/explanation/ComplexityPanel";
import { Visualizer } from "./components/visualizer/Visualizer";
import { STRUCTURE_META } from "./components/labels";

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
  } = useSimulation();

  const [selectedByStructure, setSelectedByStructure] = useState<
    Partial<Record<StructureType, OperationName>>
  >({});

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
      runOperation(request);
    },
    [runOperation],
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

  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <header className="mb-5">
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink sm:text-[30px]">
            Algorynth — Data Structure Visualizer
          </h1>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-muted">
            Visualisasi interaktif langkah demi langkah untuk Stack, Queue,
            Singly Linked List, dan Binary Search Tree. Pilih struktur, jalankan
            operasi, lalu telusuri setiap langkahnya.
          </p>
        </header>

        <StructureSelector value={structure} onChange={handleSelectStructure} />

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start">
          <div className="order-1 min-w-0 lg:col-start-1 lg:row-start-1">
            <Visualizer
              structure={structure}
              nodes={visualization.nodes}
              stepCount={stepCount}
              playback={playback}
              isWarning={isWarning}
            />
          </div>

          <section
            aria-labelledby="operations-heading"
            className="order-2 flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm lg:col-start-2 lg:row-start-1"
          >
            <div>
              <h2 id="operations-heading" className="text-base font-semibold text-ink">
                Operasi &amp; Kontrol
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                Struktur aktif:{" "}
                <strong className="text-ink">
                  {STRUCTURE_META[structure].label}
                </strong>
                . Hanya operasi yang didukung struktur ini yang ditampilkan.
              </p>
            </div>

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
              feedback={session.feedback}
              warning={isWarning ? (run?.message ?? null) : null}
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
          </section>

          <div className="order-3 min-w-0 lg:col-start-1 lg:row-start-2">
            <ExplanationPanel
              structure={structure}
              operation={run !== null ? visualization.complexity.operation : activeOperation}
              pseudocodeLine={run?.steps[run.stepIndex]?.pseudocodeLine ?? null}
              description={visualization.description}
              output={visualization.output}
              message={run?.message ?? null}
              isWarning={run !== null && run.isWarning}
              hasRun={hasRun}
            />
          </div>

          <div className="order-4 min-w-0 lg:col-start-2 lg:row-start-2">
            <ComplexityPanel
              complexity={visualization.complexity}
              hasRun={hasRun}
            />
          </div>
        </div>

        <footer className="mt-8 border-t border-border pt-4 text-[11px] leading-relaxed text-ink-muted">
          Algorynth berjalan sepenuhnya di browser Anda. Tidak ada backend,
          database, login, atau telemetry; state simulasi hanya tersimpan di
          memori browser selama sesi ini.
        </footer>
      </div>
    </div>
  );
}
