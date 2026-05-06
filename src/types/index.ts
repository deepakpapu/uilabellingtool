export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface BoundingBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  labelId: string;
}

export interface ImageItem {
  id: string;
  name: string;
  url: string;
  classificationLabels: string[];
  boundingBoxes: BoundingBox[];
}

export type Tool = 'select' | 'bbox' | 'classify';
