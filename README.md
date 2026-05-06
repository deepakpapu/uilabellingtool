# UI Labelling Tool

A browser-based image annotation tool built with React + TypeScript + Vite. Annotate images with classification labels and bounding boxes, then export the annotations as JSON.

## Features

- **Image Upload** – Drag-and-drop or click to upload one or more images
- **Label Management** – Add, rename, and delete labels with distinct colours
- **Image Classification** – Switch to *Classify* mode and toggle labels on the active image
- **Bounding Box Annotation** – Switch to *BBox* mode, pick a label, and draw boxes directly on the image
- **Annotation Panel** – Right sidebar lists every classification label and bounding box for the active image
- **Navigation** – Prev / Next buttons (keyboard-friendly) cycle through all loaded images
- **Export** – Download all annotations as a structured `annotations.json` file

## Getting Started

```bash
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

### Quick workflow

1. Add labels in the **Labels** panel (left sidebar)
2. Upload images using the **Images** panel (left sidebar)
3. Use the **Classify** tool to assign image-level labels
4. Use the **BBox** tool to draw bounding boxes; select a label from the toolbar first
5. Click **Export JSON** to download the annotations

## Build

```bash
npm run build   # production build → dist/
npm run lint    # ESLint
```

## Export Format

```json
[
  {
    "image": "photo.jpg",
    "classification": ["cat", "indoor"],
    "boundingBoxes": [
      { "label": "cat", "x": 120, "y": 85, "width": 200, "height": 310 }
    ]
  }
]
```
