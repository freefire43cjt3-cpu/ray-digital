import { useEffect, useState } from "react";

/* Only sets data-offscreen on the section (no React state, so the section
   never re-renders when it scrolls in or out). Use this in a section that has
   no 3D scene, or in the parent of a section whose scene lives in a child. */
export function useOffscreenFlag(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      el.dataset.offscreen = entry.isIntersecting ? "false" : "true";
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}

/* Controls the life of a section's 3D scene.

   mount   true while the section is within `mountMargin` px of the screen.
           When the visitor scrolls further than `unmountMargin` px away it
           becomes false, so the WebGL canvas is destroyed and its GPU memory
           is given back. (Browsers allow only a few WebGL canvases at once,
           and iPhones run out of memory quickly.)
   active  true only while the section is really on screen. Use it to pause
           rendering the rest of the time.

   Pass { scene: false } for sections that have no 3D scene: they only get
   the animation pause below.

   It also sets data-offscreen="true" on the section, which lets
   performance.css pause that section's CSS animations while it is off screen. */
export default function useSceneLifecycle(
  ref,
  { mountMargin = 400, unmountMargin = 850, scene = true } = {}
) {
  const [mount, setMount] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setMount(true);
      setActive(true);
      return undefined;
    }

    const watch = (margin, onChange) => {
      const io = new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), {
        rootMargin: `${margin}px 0px`,
      });
      io.observe(el);
      return io;
    };

    const onScreen = watch(0, (on) => {
      setActive(on);
      el.dataset.offscreen = on ? "false" : "true";
    });
    /* sections without a 3D scene only need the on-screen flag */
    if (!scene) return () => onScreen.disconnect();

    const near = watch(mountMargin, (on) => {
      if (on) setMount(true);
    });
    const far = watch(unmountMargin, (on) => {
      if (!on) setMount(false);
    });

    return () => {
      onScreen.disconnect();
      near.disconnect();
      far.disconnect();
    };
  }, [ref, mountMargin, unmountMargin, scene]);

  return { mount, active };
}