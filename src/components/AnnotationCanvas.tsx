import React, { useRef, useState, useEffect, useCallback } from 'react';
import type { ImageItem, Label, BoundingBox, Tool } from '../types';
import './AnnotationCanvas.css';

interface DrawState {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

interface Props {
  image: ImageItem;
  labels: Label[];
  activeTool: Tool;
  activeLabelId: string | null;
  onAddBox: (box: Omit<BoundingBox, 'id'>) => void;
  onDeleteBox: (boxId: string) => void;
  onUpdateBoxLabel: (boxId: string, labelId: string) => void;
  onToggleClassification: (labelId: string) => void;
}

const MIN_BOX_SIZE = 8;

export default function AnnotationCanvas({
  image,
  labels,
  activeTool,
  activeLabelId,
  onAddBox,
  onDeleteBox,
  onUpdateBoxLabel,
  onToggleClassification,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [drawing, setDrawing] = useState<DrawState | null>(null);
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [imgOffset, setImgOffset] = useState({ x: 0, y: 0 });
  const [naturalSize, setNaturalSize] = useState({ w: 1, h: 1 });

  // Store layout values in refs for use inside stable callbacks
  const layoutRef = useRef({ scale, imgOffset, naturalSize });
  useEffect(() => {
    layoutRef.current = { scale, imgOffset, naturalSize };
  }, [scale, imgOffset, naturalSize]);

  const labelMap = Object.fromEntries(labels.map(l => [l.id, l]));

  // Compute scale/offset when image loads or container resizes
  const computeLayout = useCallback(() => {
    const container = containerRef.current;
    const img = imgRef.current;
    if (!container || !img || !img.naturalWidth) return;
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    setNaturalSize({ w: nw, h: nh });
    const s = Math.min(cw / nw, ch / nh, 1);
    setScale(s);
    setImgOffset({
      x: (cw - nw * s) / 2,
      y: (ch - nh * s) / 2,
    });
  }, []);

  useEffect(() => {
    const observer = new ResizeObserver(computeLayout);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [computeLayout]);

  // Convert mouse event coords (relative to container) → image natural coords
  const toImageCoords = useCallback((clientX: number, clientY: number) => {
    const { scale: s, imgOffset: offset } = layoutRef.current;
    const rect = containerRef.current!.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    return {
      x: (cx - offset.x) / s,
      y: (cy - offset.y) / s,
    };
  }, []);

  const clampToImage = useCallback((x: number, y: number) => {
    const { naturalSize: ns } = layoutRef.current;
    return {
      x: Math.max(0, Math.min(x, ns.w)),
      y: Math.max(0, Math.min(y, ns.h)),
    };
  }, []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (activeTool !== 'bbox') return;
      if (!activeLabelId) return;
      e.preventDefault();
      const raw = toImageCoords(e.clientX, e.clientY);
      const { x, y } = clampToImage(raw.x, raw.y);
      setDrawing({ startX: x, startY: y, currentX: x, currentY: y });
      setSelectedBoxId(null);
    },
    [activeTool, activeLabelId, toImageCoords, clampToImage]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!drawing) return;
      const raw = toImageCoords(e.clientX, e.clientY);
      const { x, y } = clampToImage(raw.x, raw.y);
      setDrawing(d => d ? { ...d, currentX: x, currentY: y } : null);
    },
    [drawing, toImageCoords, clampToImage]
  );

  const handleMouseUp = useCallback(() => {
    if (!drawing || !activeLabelId) {
      setDrawing(null);
      return;
    }
    const x = Math.min(drawing.startX, drawing.currentX);
    const y = Math.min(drawing.startY, drawing.currentY);
    const w = Math.abs(drawing.currentX - drawing.startX);
    const h = Math.abs(drawing.currentY - drawing.startY);
    if (w >= MIN_BOX_SIZE && h >= MIN_BOX_SIZE) {
      onAddBox({ x, y, width: w, height: h, labelId: activeLabelId });
    }
    setDrawing(null);
  }, [drawing, activeLabelId, onAddBox]);

  const toDisplayRect = (b: BoundingBox) => ({
    left: imgOffset.x + b.x * scale,
    top: imgOffset.y + b.y * scale,
    width: b.width * scale,
    height: b.height * scale,
  });

  const getDrawingRect = () => {
    if (!drawing) return null;
    const x = Math.min(drawing.startX, drawing.currentX);
    const y = Math.min(drawing.startY, drawing.currentY);
    const w = Math.abs(drawing.currentX - drawing.startX);
    const h = Math.abs(drawing.currentY - drawing.startY);
    return {
      left: imgOffset.x + x * scale,
      top: imgOffset.y + y * scale,
      width: w * scale,
      height: h * scale,
    };
  };

  const draggingRect = getDrawingRect();

  return (
    <div className="annotation-canvas-wrap">
      {/* Classification bar */}
      {activeTool === 'classify' && (
        <div className="classify-bar">
          <span className="classify-hint">Click labels to classify this image:</span>
          <div className="classify-chips">
            {labels.length === 0 && <span className="empty-hint">Add labels first.</span>}
            {labels.map(label => {
              const active = image.classificationLabels.includes(label.id);
              return (
                <button
                  key={label.id}
                  className={`chip${active ? ' chip-active' : ''}`}
                  style={{ '--chip-color': label.color } as React.CSSProperties}
                  onClick={() => onToggleClassification(label.id)}
                >
                  {label.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div
        ref={containerRef}
        className={`canvas-container${activeTool === 'bbox' ? (activeLabelId ? ' cursor-crosshair' : ' cursor-not-allowed') : ''}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <img
          ref={imgRef}
          src={image.url}
          alt={image.name}
          className="canvas-img"
          onLoad={computeLayout}
          draggable={false}
          style={{
            width: naturalSize.w * scale,
            height: naturalSize.h * scale,
            left: imgOffset.x,
            top: imgOffset.y,
          }}
        />

        {/* Existing bounding boxes */}
        {image.boundingBoxes.map(box => {
          const rect = toDisplayRect(box);
          const label = labelMap[box.labelId];
          const isSelected = box.id === selectedBoxId;
          return (
            <div
              key={box.id}
              className={`bbox${isSelected ? ' bbox-selected' : ''}`}
              style={{
                left: rect.left,
                top: rect.top,
                width: rect.width,
                height: rect.height,
                borderColor: label?.color ?? '#fff',
                '--bbox-color': label?.color ?? '#fff',
              } as React.CSSProperties}
              onClick={e => { e.stopPropagation(); setSelectedBoxId(box.id); }}
            >
              <span
                className="bbox-label"
                style={{ background: label?.color ?? '#888' }}
              >
                {label?.name ?? '?'}
              </span>
              {isSelected && (
                <div className="bbox-controls">
                  <select
                    className="bbox-label-select"
                    value={box.labelId}
                    onChange={e => onUpdateBoxLabel(box.id, e.target.value)}
                    onClick={e => e.stopPropagation()}
                  >
                    {labels.map(l => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                  <button
                    className="bbox-delete"
                    onClick={e => { e.stopPropagation(); onDeleteBox(box.id); setSelectedBoxId(null); }}
                  >🗑️</button>
                </div>
              )}
            </div>
          );
        })}

        {/* Ghost box while drawing */}
        {draggingRect && activeLabelId && (
          <div
            className="bbox bbox-ghost"
            style={{
              left: draggingRect.left,
              top: draggingRect.top,
              width: draggingRect.width,
              height: draggingRect.height,
              borderColor: labelMap[activeLabelId]?.color ?? '#fff',
              '--bbox-color': labelMap[activeLabelId]?.color ?? '#fff',
            } as React.CSSProperties}
          />
        )}
      </div>
    </div>
  );
}
