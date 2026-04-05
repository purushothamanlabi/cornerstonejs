import type { MutableRefObject } from 'react';
import type { ViewerStatus } from '@/components/viewer/useCornerstoneViewer';

type ViewportStageProps = {
  viewportRef: MutableRefObject<HTMLDivElement | null>;
  status: ViewerStatus;
  errorMessage: string;
  onRetry: () => void;
};

export default function ViewportStage({
  viewportRef,
  status,
  errorMessage,
  onRetry,
}: ViewportStageProps) {
  if (status === 'error') {
    return (
      <div className="viewer-stage viewer-stage--error">
        <div className="error-panel">
          <p className="error-kicker">Viewer interruption</p>
          <h3 className="error-title">The study did not finish loading.</h3>
          <p className="error-text">
            {errorMessage ||
              'Check network access to the demo DICOMweb endpoint and try again.'}
          </p>
          <button type="button" className="retry-button" onClick={onRetry}>
            Retry Study Load
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="viewer-stage">
      <div ref={viewportRef} className="viewport-element" />

      <div className="viewport-overlay viewport-overlay--top">
        <div className="overlay-card">
          <span className="overlay-label">Diagnostic Mode</span>
          <strong>Single-stack CT review</strong>
        </div>
      </div>

      <div className="viewport-overlay viewport-overlay--bottom">
        <div className="overlay-card overlay-card--compact">
          <span>Wheel to scroll slices</span>
          <span>Left drag for active tool</span>
          <span>Middle pan · Right zoom</span>
        </div>
      </div>

      {status !== 'ready' ? (
        <div className="stage-curtain">
          <p className="status-text">
            Fetching DICOM metadata and initializing the Cornerstone runtime.
          </p>
        </div>
      ) : null}
    </div>
  );
}
