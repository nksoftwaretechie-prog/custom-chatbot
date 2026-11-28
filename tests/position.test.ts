import { describe, expect, it } from 'vitest';
import { clampPoint, computeWindowPlacement, cornerToPoint } from '../src/utils/position';

describe('position utilities', () => {
  const viewport = { width: 1200, height: 800 };

  it('computes corner points with offset', () => {
    expect(cornerToPoint('top-left', 60, 24, viewport)).toEqual({ x: 24, y: 24 });
    expect(cornerToPoint('bottom-right', 60, 24, viewport)).toEqual({
      x: 1116,
      y: 716,
    });
  });

  it('clamps points inside viewport bounds', () => {
    expect(clampPoint({ x: -50, y: 900 }, 60, viewport)).toEqual({ x: 0, y: 740 });
  });

  it('places window above and aligned left for bottom-right launcher and shrinks on small screens', () => {
    const normal = computeWindowPlacement(
      { x: 1116, y: 716 },
      60,
      { width: 380, height: 560 },
      viewport
    );
    expect(normal.width).toBe(380);
    expect(normal.height).toBe(560);
    expect(normal.top).toBeLessThan(716);
    expect(normal.left + normal.width).toBe(1116 + 60);

    const mobile = computeWindowPlacement(
      { x: 240, y: 400 },
      60,
      { width: 380, height: 560 },
      { width: 320, height: 500 }
    );
    expect(mobile.width).toBe(304);
    expect(mobile.height).toBe(380);
    expect(mobile.left).toBeGreaterThanOrEqual(8);
    expect(mobile.top).toBeGreaterThanOrEqual(8);
    expect(mobile.top + mobile.height).toBeLessThanOrEqual(400 - 12);
  });
});
