import type { ImageItem, Label } from '../types';
import './AnnotationPanel.css';

interface Props {
  image: ImageItem | null;
  labels: Label[];
  onDeleteBox: (boxId: string) => void;
}

export default function AnnotationPanel({ image, labels, onDeleteBox }: Props) {
  if (!image) {
    return (
      <div className="annotation-panel">
        <h3 className="panel-title">Annotations</h3>
        <p className="empty-hint">No image selected.</p>
      </div>
    );
  }

  const labelMap = Object.fromEntries(labels.map(l => [l.id, l]));
  const classLabels = image.classificationLabels.map(id => labelMap[id]).filter(Boolean);

  return (
    <div className="annotation-panel">
      <h3 className="panel-title">Annotations</h3>

      {classLabels.length > 0 && (
        <div className="annot-section">
          <div className="annot-section-title">Classification</div>
          <div className="annot-chips">
            {classLabels.map(label => (
              <span
                key={label.id}
                className="annot-chip"
                style={{ background: label.color }}
              >
                {label.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {image.boundingBoxes.length > 0 && (
        <div className="annot-section">
          <div className="annot-section-title">Bounding Boxes ({image.boundingBoxes.length})</div>
          <ul className="annot-box-list">
            {image.boundingBoxes.map((box) => {
              const label = labelMap[box.labelId];
              return (
                <li key={box.id} className="annot-box-item">
                  <span
                    className="annot-box-dot"
                    style={{ background: label?.color ?? '#888' }}
                  />
                  <span className="annot-box-name">{label?.name ?? '?'}</span>
                  <span className="annot-box-coords">
                    ({Math.round(box.x)},{Math.round(box.y)}) {Math.round(box.width)}×{Math.round(box.height)}
                  </span>
                  <button
                    className="btn-icon btn-danger"
                    title="Delete box"
                    onClick={() => onDeleteBox(box.id)}
                  >🗑️</button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {classLabels.length === 0 && image.boundingBoxes.length === 0 && (
        <p className="empty-hint">No annotations yet.</p>
      )}
    </div>
  );
}
