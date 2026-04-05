'use client';

import ViewerToolbar from '@/components/viewer/ViewerToolbar';
import ViewportStage from '@/components/viewer/ViewportStage';
import { useCornerstoneViewer } from '@/components/viewer/useCornerstoneViewer';

export default function CornerstoneViewer() {
  const {
    viewportRef,
    activeTool,
    setActiveTool,
    status,
    errorMessage,
    resetView,
    retry,
  } = useCornerstoneViewer();

  return (
    <section className="viewer-frame reveal reveal--delay-3">
      <header className="viewer-frame__header">
        <div>
          <p className="viewer-frame__eyebrow">Public DICOMweb Series</p>
          <h2>Trauma CT Review Stack</h2>
        </div>
        <p className="viewer-frame__meta">
          Single viewport · ROI annotation tools · Client-only Cornerstone runtime
        </p>
      </header>

      <ViewerToolbar
        activeTool={activeTool}
        onSelectTool={setActiveTool}
        onReset={resetView}
        status={status}
      />

      <ViewportStage
        viewportRef={viewportRef}
        status={status}
        errorMessage={errorMessage}
        onRetry={retry}
      />
    </section>
  );
}
