import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

/* Caps how many frames a scene renders per second.
   Use it inside <Canvas frameloop="demand">.

   Without a cap, a 120 Hz screen (iPhone Pro, many monitors) renders the 3D
   scene 120 times a second, double the work for no visible gain. */
export default function FpsLimit({ fps = 60 }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const gap = 1000 / fps - 2;
    const loop = (time) => {
      raf = requestAnimationFrame(loop);
      if (time - last >= gap) {
        last = time;
        invalidate();
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [fps, invalidate]);

  return null;
}