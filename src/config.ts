export const CONFIG = {
  cols: 10,
  rows: 7,
  tile: 0.32,
  gap: 0.08,
  ambient: 0.20,      // UV-based ambient offset
  dragEase: 0.14,     // lerp factor toward target
  velEase: 0.92,      // velocity decay per frame
  zoomIn: 0.75,       // camera z on drag
  zoomOut: 1.85,      // camera z idle
  distortion: {
    flat: 0.0,
    curved: 0.6
  }
};
