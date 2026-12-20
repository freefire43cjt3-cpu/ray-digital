import { useCallback, useEffect, useRef } from "react";

/* Pointer tilt for cards, throttled to one update per screen frame.

   A mouse can fire 500+ move events a second. Updating styles on each one
   wastes the main thread, so only the newest position is used, once per frame.

   Usage:
     const tilt = useTilt(ref, { enabled, maxX: 14, maxY: 16 });
     <div ref={ref} onPointerMove={tilt.onPointerMove} onPointerLeave={tilt.onPointerLeave}> */
export default function useTilt(
  ref,
  { enabled = true, maxX = 12, maxY = 14, xVar = "--rx", yVar = "--ry" } = {}
) {
  const frame = useRef(0);
  const point = useRef(null);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const apply = useCallback(() => {
    frame.current = 0;
    const el = ref.current;
    const p = point.current;
    if (!el || !p) return;
    const r = el.getBoundingClientRect();
    const px = (p.x - r.left) / r.width;
    const py = (p.y - r.top) / r.height;
    el.style.setProperty(xVar, `${((0.5 - py) * maxX).toFixed(2)}deg`);
    el.style.setProperty(yVar, `${((px - 0.5) * maxY).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
  }, [ref, maxX, maxY, xVar, yVar]);

  const onPointerMove = useCallback(
    (e) => {
      if (!enabled) return;
      point.current = { x: e.clientX, y: e.clientY };
      if (!frame.current) frame.current = requestAnimationFrame(apply);
    },
    [enabled, apply]
  );

  const onPointerLeave = useCallback(() => {
    point.current = null;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    const el = ref.current;
    if (!el) return;
    el.style.setProperty(xVar, "0deg");
    el.style.setProperty(yVar, "0deg");
  }, [ref, xVar, yVar]);

  return { onPointerMove, onPointerLeave };
}