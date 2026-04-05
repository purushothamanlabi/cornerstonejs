import { init as coreInit } from '@cornerstonejs/core';
import { init as dicomImageLoaderInit } from '@cornerstonejs/dicom-image-loader';
import {
  addTool,
  EllipticalROITool,
  init as cornerstoneToolsInit,
  LengthTool,
  PanTool,
  PlanarFreehandROITool,
  RectangleROITool,
  StackScrollTool,
  WindowLevelTool,
  ZoomTool,
} from '@cornerstonejs/tools';

let cornerstoneInitPromise: Promise<void> | null = null;
let toolsRegistered = false;

export function initCornerstone() {
  if (!cornerstoneInitPromise) {
    cornerstoneInitPromise = initialize().catch((error) => {
      cornerstoneInitPromise = null;
      throw error;
    });
  }

  return cornerstoneInitPromise;
}

async function initialize() {
  await coreInit();
  await dicomImageLoaderInit({
    maxWebWorkers: globalThis.navigator.hardwareConcurrency,
  });
  await cornerstoneToolsInit();

  if (!toolsRegistered) {
    addTool(WindowLevelTool);
    addTool(LengthTool);
    addTool(RectangleROITool);
    addTool(EllipticalROITool);
    addTool(PlanarFreehandROITool);
    addTool(PanTool);
    addTool(ZoomTool);
    addTool(StackScrollTool);
    toolsRegistered = true;
  }
}
