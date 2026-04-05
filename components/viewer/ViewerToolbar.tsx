import { TOOL_LABELS, type ViewerTool } from '@/lib/cornerstone/viewerConfig';
import type { ViewerStatus } from '@/components/viewer/useCornerstoneViewer';

type ViewerToolbarProps = {
  activeTool: ViewerTool;
  onSelectTool: (tool: ViewerTool) => void;
  onReset: () => void;
  status: ViewerStatus;
};

const STATUS_LABELS: Record<ViewerStatus, string> = {
  idle: 'Preparing viewer',
  loading: 'Loading study',
  ready: 'Viewer ready',
  error: 'Viewer failed',
};

export default function ViewerToolbar({
  activeTool,
  onSelectTool,
  onReset,
  status,
}: ViewerToolbarProps) {
  return (
    <div className="viewer-toolbar" role="toolbar" aria-label="Viewer tools">
      <div className="tool-cluster">
        {Object.entries(TOOL_LABELS).map(([toolKey, label]) => (
          <button
            key={toolKey}
            type="button"
            className="tool-button"
            aria-pressed={activeTool === toolKey}
            onClick={() => onSelectTool(toolKey as ViewerTool)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="viewer-actions">
        <button type="button" className="reset-button" onClick={onReset}>
          Reset View
        </button>

        <span
          className={
            status === 'error' ? 'status-pill status-pill--error' : 'status-pill'
          }
          aria-live="polite"
        >
          {STATUS_LABELS[status]}
        </span>
      </div>
    </div>
  );
}
