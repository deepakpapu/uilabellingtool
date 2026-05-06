import type { Label, Tool } from '../types';
import './Toolbar.css';

interface Props {
  activeTool: Tool;
  activeLabelId: string | null;
  labels: Label[];
  onToolChange: (t: Tool) => void;
  onLabelChange: (id: string) => void;
  onExport: () => void;
  imageCount: number;
  activeIndex: number;
  onPrev: () => void;
  onNext: () => void;
}

export default function Toolbar({
  activeTool,
  activeLabelId,
  labels,
  onToolChange,
  onLabelChange,
  onExport,
  imageCount,
  activeIndex,
  onPrev,
  onNext,
}: Props) {
  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <button
          className={`tool-btn${activeTool === 'select' ? ' active' : ''}`}
          title="Select / pan"
          onClick={() => onToolChange('select')}
        >
          ↖ Select
        </button>
        <button
          className={`tool-btn${activeTool === 'classify' ? ' active' : ''}`}
          title="Classify image"
          onClick={() => onToolChange('classify')}
        >
          🏷 Classify
        </button>
        <button
          className={`tool-btn${activeTool === 'bbox' ? ' active' : ''}`}
          title="Draw bounding box"
          onClick={() => onToolChange('bbox')}
        >
          ▭ BBox
        </button>
      </div>

      {activeTool === 'bbox' && (
        <div className="toolbar-group">
          <span className="toolbar-label-text">Label:</span>
          <select
            className="toolbar-select"
            value={activeLabelId ?? ''}
            onChange={e => onLabelChange(e.target.value)}
          >
            <option value="" disabled>— pick label —</option>
            {labels.map(l => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </div>
      )}

      <div className="toolbar-spacer" />

      <div className="toolbar-group">
        <button
          className="tool-btn nav-btn"
          onClick={onPrev}
          disabled={imageCount === 0 || activeIndex <= 0}
          title="Previous image"
        >
          ‹ Prev
        </button>
        <span className="nav-counter">
          {imageCount === 0 ? '–' : `${activeIndex + 1} / ${imageCount}`}
        </span>
        <button
          className="tool-btn nav-btn"
          onClick={onNext}
          disabled={imageCount === 0 || activeIndex >= imageCount - 1}
          title="Next image"
        >
          Next ›
        </button>
      </div>

      <div className="toolbar-group">
        <button
          className="tool-btn export-btn"
          onClick={onExport}
          disabled={imageCount === 0}
          title="Export annotations as JSON"
        >
          ⬇ Export JSON
        </button>
      </div>
    </div>
  );
}
