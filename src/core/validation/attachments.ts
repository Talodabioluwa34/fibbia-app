export type ScanAspectPreset = 'card' | 'passport' | 'free';

export interface VaultPhotoAttachment {
  id: string;
  label: string;
  uri: string;
  width: number;
  height: number;
  addedAt: number;
}

export interface NormalizedCropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PixelCropRect {
  originX: number;
  originY: number;
  width: number;
  height: number;
}

export const SCAN_ASPECT_RATIOS: Record<ScanAspectPreset, number | null> = {
  /** ISO/IEC 7810 ID-1 standard for debit/credit cards, NIN cards, Driver's Licenses */
  card: 1.586,
  /** Vertical passport data page / tall ID card */
  passport: 0.78,
  /** Freeform adjustable frame for paper slips */
  free: null,
};

export const SCAN_ASPECT_LABELS: Record<ScanAspectPreset, string> = {
  card: 'Card / ID',
  passport: 'Passport',
  free: 'Free',
};

const MIN_CROP_FRACTION = 0.16;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Computes a clean centered crop box in normalized [0..1] image coordinates
 * that respects the target physical aspect ratio inside an arbitrary image shape.
 */
export function getDefaultNormalizedCropRect(
  imageWidth: number,
  imageHeight: number,
  preset: ScanAspectPreset,
  fillFraction = 0.86,
): NormalizedCropRect {
  const safeW = Math.max(1, imageWidth);
  const safeH = Math.max(1, imageHeight);
  const ratio = SCAN_ASPECT_RATIOS[preset];
  const fill = clamp(fillFraction, 0.3, 0.96);

  if (!ratio) {
    return {
      x: (1 - fill) / 2,
      y: (1 - fill) / 2,
      w: fill,
      h: fill,
    };
  }

  const imageRatio = safeW / safeH;
  let w: number;
  let h: number;

  if (ratio >= imageRatio) {
    w = fill;
    h = (w * imageRatio) / ratio;
  } else {
    h = fill;
    w = (h * ratio) / imageRatio;
  }

  return {
    x: (1 - w) / 2,
    y: (1 - h) / 2,
    w,
    h,
  };
}

/**
 * Keeps a normalized crop box within [0..1] image boundaries and above minimum handle size.
 */
export function clampNormalizedCropRect(rect: NormalizedCropRect): NormalizedCropRect {
  const w = clamp(rect.w, MIN_CROP_FRACTION, 1);
  const h = clamp(rect.h, MIN_CROP_FRACTION, 1);
  const x = clamp(rect.x, 0, 1 - w);
  const y = clamp(rect.y, 0, 1 - h);
  return { x, y, w, h };
}

/**
 * Converts a normalized [0..1] crop rect into integer pixel bounds safe for ImageManipulator.
 */
export function denormalizeCropRect(
  rect: NormalizedCropRect,
  imageWidth: number,
  imageHeight: number,
): PixelCropRect {
  const safe = clampNormalizedCropRect(rect);
  const safeW = Math.max(1, Math.round(imageWidth));
  const safeH = Math.max(1, Math.round(imageHeight));

  const originX = clamp(Math.round(safe.x * safeW), 0, Math.max(0, safeW - 1));
  const originY = clamp(Math.round(safe.y * safeH), 0, Math.max(0, safeH - 1));
  const width = clamp(Math.round(safe.w * safeW), 1, safeW - originX);
  const height = clamp(Math.round(safe.h * safeH), 1, safeH - originY);

  return { originX, originY, width, height };
}

/**
 * Maps a camera preview guide rectangle (container cover-scaled) back onto
 * normalized [0..1] coordinates in the captured raw photo so snapping automatically
 * trims away outer background clutter while leaving slight breathing margin.
 */
export function mapViewfinderGuideToNormalizedCrop(params: {
  containerWidth: number;
  containerHeight: number;
  guideWidth: number;
  guideHeight: number;
  imageWidth: number;
  imageHeight: number;
  marginScale?: number;
}): NormalizedCropRect {
  const {
    containerWidth,
    containerHeight,
    guideWidth,
    guideHeight,
    imageWidth,
    imageHeight,
    marginScale = 1.08,
  } = params;

  if (
    containerWidth <= 0 ||
    containerHeight <= 0 ||
    imageWidth <= 0 ||
    imageHeight <= 0
  ) {
    return getDefaultNormalizedCropRect(imageWidth, imageHeight, 'card');
  }

  // CameraView fills container using aspect-fill ("cover") scaling
  const containerRatio = containerWidth / containerHeight;
  const imageRatio = imageWidth / imageHeight;

  let visibleNormW = 1;
  let visibleNormH = 1;

  if (imageRatio > containerRatio) {
    visibleNormW = containerRatio / imageRatio;
  } else {
    visibleNormH = imageRatio / containerRatio;
  }

  const guideFracX = clamp((guideWidth / containerWidth) * marginScale, MIN_CROP_FRACTION, 1);
  const guideFracY = clamp((guideHeight / containerHeight) * marginScale, MIN_CROP_FRACTION, 1);

  const w = clamp(guideFracX * visibleNormW, MIN_CROP_FRACTION, 0.96);
  const h = clamp(guideFracY * visibleNormH, MIN_CROP_FRACTION, 0.96);

  return clampNormalizedCropRect({
    x: (1 - w) / 2,
    y: (1 - h) / 2,
    w,
    h,
  });
}
