import { useCallback, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { Point } from '../types';

interface Options {
  enabled: boolean;
  position: Point;
  onMove: (p: Point) => void;
  /** Movement (px) below which a press counts as a click, not a drag. */
  threshold?: number;
}

/**
 * Pointer-based dragging (works for mouse, touch and pen).
 * `wasDragged()` lets the button ignore the click that follows a drag.
 */
export function useDrag({ enabled, position, onMove, threshold = 5 }: Options) {
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);
  const moved = useRef(false);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (!enabled || e.button !== 0) return;
      start.current = { px: e.clientX, py: e.clientY, ox: position.x, oy: position.y };
      moved.current = false;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    [enabled, position.x, position.y]
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const s = start.current;
      if (!s) return;
      const dx = e.clientX - s.px;
      const dy = e.clientY - s.py;
      if (!moved.current && Math.hypot(dx, dy) < threshold) return;
      moved.current = true;
      setDragging(true);
      onMove({ x: s.ox + dx, y: s.oy + dy });
    },
    [onMove, threshold]
  );

  const end = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if (!start.current) return;
    start.current = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
  }, []);

  return {
    dragging,
    wasDragged: () => moved.current,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: end,
      onPointerCancel: end,
    },
  };
}
