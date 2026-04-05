import * as dicomImageLoader from '@cornerstonejs/dicom-image-loader';
import type { Types } from '@cornerstonejs/dicom-image-loader';
import type { StudyConfig } from '@/lib/cornerstone/viewerConfig';

type RawDicomJsonPrimitive = string | number | null;
type RawDicomJsonValue =
  | RawDicomJsonPrimitive
  | RawDicomJsonInstance
  | RawDicomJsonInstance[];
type RawDicomJsonElement = {
  Value?: RawDicomJsonValue | RawDicomJsonValue[];
  BulkDataURI?: string;
  InlineBinary?: string;
};
type RawDicomJsonInstance = Record<string, RawDicomJsonElement>;

const DICOM_TAGS = {
  sopInstanceUID: '00080018',
  instanceNumber: '00200013',
  numberOfFrames: '00280008',
} as const;
const { wadors } = dicomImageLoader;

export async function createImageIdsAndCacheMetadata({
  wadoRsRoot,
  studyInstanceUID,
  seriesInstanceUID,
}: StudyConfig) {
  const metadata = await fetchSeriesMetadata({
    wadoRsRoot,
    studyInstanceUID,
    seriesInstanceUID,
  });

  const imageIds = metadata
    .sort((left, right) => {
      const leftOrder = getNumberValue(left, DICOM_TAGS.instanceNumber);
      const rightOrder = getNumberValue(right, DICOM_TAGS.instanceNumber);

      return leftOrder - rightOrder;
    })
    .flatMap((instance) => {
      const sopInstanceUID = getStringValue(instance, DICOM_TAGS.sopInstanceUID);

      if (!sopInstanceUID) {
        return [];
      }

      const frameCount = Math.max(
        1,
        Math.floor(getNumberValue(instance, DICOM_TAGS.numberOfFrames, 1))
      );

      return Array.from({ length: frameCount }, (_, frameIndex) => {
        const imageId =
          `wadors:${wadoRsRoot}/studies/${studyInstanceUID}` +
          `/series/${seriesInstanceUID}/instances/${sopInstanceUID}/frames/${frameIndex + 1}`;

        wadors.metaDataManager.add(imageId, asWadorsMetadata(instance));

        return imageId;
      });
    });

  return imageIds;
}

async function fetchSeriesMetadata({
  wadoRsRoot,
  studyInstanceUID,
  seriesInstanceUID,
}: StudyConfig) {
  const metadataUrl =
    `${wadoRsRoot}/studies/${studyInstanceUID}` +
    `/series/${seriesInstanceUID}/metadata`;

  const response = await fetch(metadataUrl, {
    headers: {
      Accept: 'application/dicom+json',
    },
    cache: 'force-cache',
  });

  if (!response.ok) {
    throw new Error(
      `DICOM metadata request failed with status ${response.status}.`
    );
  }

  const json = (await response.json()) as unknown;

  if (!Array.isArray(json)) {
    throw new Error('Unexpected DICOM metadata response format.');
  }

  return json as RawDicomJsonInstance[];
}

function getStringValue(instance: RawDicomJsonInstance, tag: string) {
  const value = getElementValues(instance[tag])[0];

  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'number') {
    return String(value);
  }

  return '';
}

function getNumberValue(
  instance: RawDicomJsonInstance,
  tag: string,
  fallback = 0
) {
  const rawValue = getElementValues(instance[tag])[0];

  if (typeof rawValue === 'number') {
    return rawValue;
  }

  if (typeof rawValue === 'string') {
    const parsed = Number(rawValue);

    return Number.isFinite(parsed) ? parsed : fallback;
  }

  return fallback;
}

function getElementValues(
  element?: RawDicomJsonElement
): RawDicomJsonValue[] {
  if (element?.Value === undefined) {
    return [];
  }

  return Array.isArray(element.Value) ? element.Value : [element.Value];
}

function asWadorsMetadata(
  instance: RawDicomJsonInstance
): Types.WADORSMetaData {
  // Cornerstone's runtime accepts sparse WADO-RS metadata, but its .d.ts
  // requires every element to have a non-optional Value field.
  return instance as unknown as Types.WADORSMetaData;
}
