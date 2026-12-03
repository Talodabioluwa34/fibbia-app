import { describe, expect, it } from '@jest/globals';
import {
  clampNormalizedCropRect,
  denormalizeCropRect,
  getDefaultNormalizedCropRect,
  mapViewfinderGuideToNormalizedCrop,
} from '../attachments';

describe('Fibbia photo scan crop helpers', () => {
  it('computes locked card and passport aspect rectangles within bounds', () => {
    const cardRect = getDefaultNormalizedCropRect(4000, 3000, 'card', 0.8);
    expect(cardRect.w).toBeCloseTo(0.8, 3);
    const cardPixel = denormalizeCropRect(cardRect, 4000, 3000);
    expect(cardPixel.width / cardPixel.height).toBeCloseTo(1.586, 1);

    const passportRect = getDefaultNormalizedCropRect(3000, 4000, 'passport', 0.8);
    const passportPixel = denormalizeCropRect(passportRect, 3000, 4000);
    expect(passportPixel.height).toBeGreaterThan(passportPixel.width);

    const freeRect = getDefaultNormalizedCropRect(1000, 1000, 'free', 0.8);
    expect(freeRect.x).toBeCloseTo(0.1, 5);
    expect(freeRect.y).toBeCloseTo(0.1, 5);
    expect(freeRect.w).toBeCloseTo(0.8, 5);
    expect(freeRect.h).toBeCloseTo(0.8, 5);
  });

  it('clamps out-of-range crop boxes and pixel conversions safely', () => {
    const clamped = clampNormalizedCropRect({ x: 0.9, y: -0.2, w: 0.5, h: 0.02 });
    expect(clamped.y).toBe(0);
    expect(clamped.h).toBeGreaterThanOrEqual(0.16);
    expect(clamped.x + clamped.w).toBeLessThanOrEqual(1);

    const px = denormalizeCropRect({ x: 0.5, y: 0.5, w: 0.6, h: 0.6 }, 1200, 900);
    expect(px.originX + px.width).toBeLessThanOrEqual(1200);
    expect(px.originY + px.height).toBeLessThanOrEqual(900);
  });

  it('maps camera viewfinder guide rect proportionally onto raw capture bounds', () => {
    const crop = mapViewfinderGuideToNormalizedCrop({
      containerWidth: 390,
      containerHeight: 700,
      guideWidth: 330,
      guideHeight: 208,
      imageWidth: 3000,
      imageHeight: 4000,
    });
    expect(crop.w).toBeGreaterThan(0.5);
    expect(crop.h).toBeLessThan(0.45);
    expect(crop.x).toBeGreaterThanOrEqual(0);
    expect(crop.y).toBeGreaterThanOrEqual(0);
  });
});
