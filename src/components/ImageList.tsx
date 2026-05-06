import React, { useRef } from 'react';
import type { ImageItem } from '../types';
import './ImageList.css';

interface Props {
  images: ImageItem[];
  activeImageId: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onUpload: (files: File[]) => void;
}

export default function ImageList({ images, activeImageId, onSelect, onRemove, onUpload }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) {
      onUpload(files.filter(f => f.type.startsWith('image/')));
    }
    e.target.value = '';
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    if (files.length > 0) onUpload(files);
  }

  return (
    <div className="image-list-panel">
      <h3 className="panel-title">Images ({images.length})</h3>
      <div
        className="drop-zone"
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={e => e.preventDefault()}
      >
        <span>📂 Drop images or click to upload</span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: 'none' }}
          onChange={handleFiles}
        />
      </div>
      <ul className="image-thumbs">
        {images.length === 0 && (
          <li className="empty-hint">No images loaded.</li>
        )}
        {images.map(img => (
          <li
            key={img.id}
            className={`thumb-item${img.id === activeImageId ? ' active' : ''}`}
            onClick={() => onSelect(img.id)}
          >
            <img src={img.url} alt={img.name} className="thumb-img" />
            <div className="thumb-info">
              <span className="thumb-name" title={img.name}>{img.name}</span>
              {img.classificationLabels.length > 0 && (
                <span className="thumb-badge">{img.classificationLabels.length} cls</span>
              )}
              {img.boundingBoxes.length > 0 && (
                <span className="thumb-badge">{img.boundingBoxes.length} box</span>
              )}
            </div>
            <button
              className="thumb-remove"
              title="Remove image"
              onClick={e => { e.stopPropagation(); onRemove(img.id); }}
            >×</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
