import type { Corner, Point } from '../types';

export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

/** Top-left pixel coordinates of the launcher for a given corner. */
export function cornerToPoint(
  corner: Corner,
  size: number,
  offset: number,
  viewport: { width: number; height: number }
): Point {
  const left = corner.endsWith('left');
  const top = corner.startsWith('top');
  return {
    x: left ? offset : viewport.width - size - offset,
    y: top ? offset : viewport.height - size - offset,
  };
}

/** Keep the launcher fully on screen. */
export function clampPoint(
  p: Point,
  size: number,
  viewport: { width: number; height: number }
): Point {
  return {
    x: clamp(p.x, 0, viewport.width - size),
    y: clamp(p.y, 0, viewport.height - size),
  };
}

/**
 * Work out where the chat window goes so it always stays on screen.
 * It opens on the side of the launcher that has more room.
 */
export function computeWindowPlacement(
  button: Point,
  buttonSize: number,
  win: { width: number; height: number },
  viewport: { width: number; height: number },
  gap = 12,
  margin = 8
): { left: number; top: number; width: number; height: number } {
  const width = Math.min(win.width, viewport.width - margin * 2);
  const maxViewportHeight = viewport.height - margin * 2;

  const centerX = button.x + buttonSize / 2;
  const centerY = button.y + buttonSize / 2;

  const opensAbove = centerY > viewport.height / 2;
  const opensLeft = centerX > viewport.width / 2;

  const availableSideHeight = opensAbove
    ? button.y - gap - margin
    : viewport.height - (button.y + buttonSize + gap) - margin;

  // Avoid overlapping the launcher on mobile/short viewports when the chosen side fits comfortably.
  const height = Math.min(
    win.height,
    availableSideHeight >= 280 ? availableSideHeight : maxViewportHeight
  );

  // Vertical: above or below the launcher.
  let top = opensAbove ? button.y - gap - height : button.y + buttonSize + gap;
  // Horizontal: align window edge with the launcher edge.
  let left = opensLeft ? button.x + buttonSize - width : button.x;

  top = clamp(top, margin, viewport.height - height - margin);
  left = clamp(left, margin, viewport.width - width - margin);

  return { left, top, width, height };
}
