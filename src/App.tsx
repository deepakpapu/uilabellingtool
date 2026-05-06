import { useState } from 'react';
import type { Tool } from './types';
import { useLabellingStore } from './hooks/useLabellingStore';
import LabelManager from './components/LabelManager';
import ImageList from './components/ImageList';
import AnnotationCanvas from './components/AnnotationCanvas';
import AnnotationPanel from './components/AnnotationPanel';
import Toolbar from './components/Toolbar';
import './App.css';

export default function App() {
  const [activeTool, setActiveTool] = useState<Tool>('select');
  const [activeLabelId, setActiveLabelId] = useState<string | null>(null);

  const store = useLabellingStore();

  const activeIndex = store.images.findIndex(img => img.id === store.activeImageId);

  function handlePrev() {
    if (activeIndex > 0) store.setActiveImageId(store.images[activeIndex - 1].id);
  }
  function handleNext() {
    if (activeIndex < store.images.length - 1) store.setActiveImageId(store.images[activeIndex + 1].id);
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="app-logo">
          <span className="logo-icon">🏷️</span>
          <span className="logo-text">UI Labelling Tool</span>
        </div>
        <p className="app-subtitle">Annotate images with labels and bounding boxes</p>
      </header>

      {/* Toolbar */}
      <Toolbar
        activeTool={activeTool}
        activeLabelId={activeLabelId}
        labels={store.labels}
        onToolChange={setActiveTool}
        onLabelChange={setActiveLabelId}
        onExport={store.exportAnnotations}
        imageCount={store.images.length}
        activeIndex={activeIndex}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      {/* Main layout */}
      <div className="app-body">
        {/* Left sidebar */}
        <aside className="sidebar sidebar-left">
          <div className="sidebar-section">
            <LabelManager
              labels={store.labels}
              onAdd={store.addLabel}
              onDelete={store.deleteLabel}
              onUpdate={store.updateLabel}
            />
          </div>
          <div className="sidebar-section sidebar-section-grow">
            <ImageList
              images={store.images}
              activeImageId={store.activeImageId}
              onSelect={store.setActiveImageId}
              onRemove={store.removeImage}
              onUpload={store.addImages}
            />
          </div>
        </aside>

        {/* Center: canvas */}
        <main className="canvas-area">
          {store.activeImage ? (
            <AnnotationCanvas
              key={store.activeImage.id}
              image={store.activeImage}
              labels={store.labels}
              activeTool={activeTool}
              activeLabelId={activeLabelId}
              onAddBox={box => store.addBoundingBox(store.activeImageId!, box)}
              onDeleteBox={boxId => store.deleteBoundingBox(store.activeImageId!, boxId)}
              onUpdateBoxLabel={(boxId, labelId) =>
                store.updateBoundingBoxLabel(store.activeImageId!, boxId, labelId)
              }
              onToggleClassification={labelId =>
                store.toggleClassificationLabel(store.activeImageId!, labelId)
              }
            />
          ) : (
            <div className="canvas-empty">
              <div className="canvas-empty-inner">
                <span className="canvas-empty-icon">🖼️</span>
                <h2>No image selected</h2>
                <p>Upload images using the panel on the left to get started.</p>
              </div>
            </div>
          )}
        </main>

        {/* Right sidebar */}
        <aside className="sidebar sidebar-right">
          <div className="sidebar-section">
            <AnnotationPanel
              image={store.activeImage}
              labels={store.labels}
              onDeleteBox={boxId => store.deleteBoundingBox(store.activeImageId!, boxId)}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
