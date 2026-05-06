import { useState, useCallback } from 'react';
import type { Label, ImageItem, BoundingBox } from '../types';

const LABEL_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899',
  '#f43f5e', '#06b6d4',
];

let colorIdx = 0;
function nextColor() {
  return LABEL_COLORS[colorIdx++ % LABEL_COLORS.length];
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function useLabellingStore() {
  const [labels, setLabels] = useState<Label[]>([]);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [activeImageId, setActiveImageId] = useState<string | null>(null);

  // ----- Labels -----
  const addLabel = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setLabels(prev => [...prev, { id: uid(), name: trimmed, color: nextColor() }]);
  }, []);

  const deleteLabel = useCallback((labelId: string) => {
    setLabels(prev => prev.filter(l => l.id !== labelId));
    // Remove this label from all images
    setImages(prev =>
      prev.map(img => ({
        ...img,
        classificationLabels: img.classificationLabels.filter(id => id !== labelId),
        boundingBoxes: img.boundingBoxes.filter(b => b.labelId !== labelId),
      }))
    );
  }, []);

  const updateLabel = useCallback((labelId: string, name: string) => {
    setLabels(prev =>
      prev.map(l => (l.id === labelId ? { ...l, name: name.trim() } : l))
    );
  }, []);

  // ----- Images -----
  const addImages = useCallback((files: File[]) => {
    const newItems: ImageItem[] = files.map(file => ({
      id: uid(),
      name: file.name,
      url: URL.createObjectURL(file),
      classificationLabels: [],
      boundingBoxes: [],
    }));
    setImages(prev => {
      const updated = [...prev, ...newItems];
      if (prev.length === 0 && newItems.length > 0) {
        setActiveImageId(newItems[0].id);
      }
      return updated;
    });
  }, []);

  const removeImage = useCallback((imageId: string) => {
    setImages(prev => {
      const filtered = prev.filter(img => img.id !== imageId);
      setActiveImageId(curr => {
        if (curr === imageId) {
          return filtered.length > 0 ? filtered[0].id : null;
        }
        return curr;
      });
      return filtered;
    });
  }, []);

  // ----- Classification -----
  const toggleClassificationLabel = useCallback((imageId: string, labelId: string) => {
    setImages(prev =>
      prev.map(img => {
        if (img.id !== imageId) return img;
        const has = img.classificationLabels.includes(labelId);
        return {
          ...img,
          classificationLabels: has
            ? img.classificationLabels.filter(id => id !== labelId)
            : [...img.classificationLabels, labelId],
        };
      })
    );
  }, []);

  // ----- Bounding Boxes -----
  const addBoundingBox = useCallback(
    (imageId: string, box: Omit<BoundingBox, 'id'>) => {
      setImages(prev =>
        prev.map(img =>
          img.id !== imageId
            ? img
            : { ...img, boundingBoxes: [...img.boundingBoxes, { ...box, id: uid() }] }
        )
      );
    },
    []
  );

  const deleteBoundingBox = useCallback((imageId: string, boxId: string) => {
    setImages(prev =>
      prev.map(img =>
        img.id !== imageId
          ? img
          : { ...img, boundingBoxes: img.boundingBoxes.filter(b => b.id !== boxId) }
      )
    );
  }, []);

  const updateBoundingBoxLabel = useCallback(
    (imageId: string, boxId: string, labelId: string) => {
      setImages(prev =>
        prev.map(img =>
          img.id !== imageId
            ? img
            : {
                ...img,
                boundingBoxes: img.boundingBoxes.map(b =>
                  b.id === boxId ? { ...b, labelId } : b
                ),
              }
        )
      );
    },
    []
  );

  // ----- Export -----
  const exportAnnotations = useCallback(() => {
    const labelMap = Object.fromEntries(labels.map(l => [l.id, l.name]));
    const data = images.map(img => ({
      image: img.name,
      classification: img.classificationLabels.map(id => labelMap[id] ?? id),
      boundingBoxes: img.boundingBoxes.map(b => ({
        label: labelMap[b.labelId] ?? b.labelId,
        x: Math.round(b.x),
        y: Math.round(b.y),
        width: Math.round(b.width),
        height: Math.round(b.height),
      })),
    }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'annotations.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }, [images, labels]);

  const activeImage = images.find(img => img.id === activeImageId) ?? null;

  return {
    labels,
    images,
    activeImage,
    activeImageId,
    setActiveImageId,
    addLabel,
    deleteLabel,
    updateLabel,
    addImages,
    removeImage,
    toggleClassificationLabel,
    addBoundingBox,
    deleteBoundingBox,
    updateBoundingBoxLabel,
    exportAnnotations,
  };
}
