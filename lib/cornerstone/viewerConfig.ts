export type StudyConfig = {
  wadoRsRoot: string;
  studyInstanceUID: string;
  seriesInstanceUID: string;
};

export type ViewerTool =
  | 'windowLevel'
  | 'length'
  | 'rectangleROI'
  | 'ellipticalROI'
  | 'freehandROI';

export const DEFAULT_STUDY: StudyConfig = {
  wadoRsRoot: 'https://d14fa38qiwhyfd.cloudfront.net/dicomweb',
  studyInstanceUID:
    '1.3.6.1.4.1.14519.5.2.1.7009.2403.334240657131972136850343327463',
  seriesInstanceUID:
    '1.3.6.1.4.1.14519.5.2.1.7009.2403.226151125820845824875394858561',
};

export const TOOL_LABELS: Record<ViewerTool, string> = {
  windowLevel: 'WL',
  length: 'Length',
  rectangleROI: 'Rect',
  ellipticalROI: 'Ellipse',
  freehandROI: 'Freehand',
};
