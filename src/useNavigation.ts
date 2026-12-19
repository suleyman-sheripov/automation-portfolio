import { useEffect, useEffectEvent, useRef } from "react";
export function useNavigation(
  blocked: boolean,
  move: (step: number) => void,
  stop: () => void,
) {
  const swipe = useRef(0);
  const change = useEffectEvent(move),
    skip = useEffectEvent(stop);
  useEffect(() => {
    if (blocked) return;
    let lock = 0,
      down: Touch | undefined,
      start = 0,
      atTop = false,
      atBottom = false;
    function keys(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "Escape") skip();
      const step = ["ArrowRight", "ArrowDown", "PageDown"].includes(e.key)
        ? 1
        : ["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)
          ? -1
          : 0;
      if (step) {
        e.preventDefault();
        change(step);
      }
    }
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || Math.abs(e.deltaY) < 8 || Date.now() < lock) return;
      const height = document.documentElement.scrollHeight;
      if (
        height > innerHeight + 4 &&
        (e.deltaY > 0 ? scrollY + innerHeight < height - 2 : scrollY > 1)
      )
        return;
      lock = Date.now() + 930;
      change(Math.sign(e.deltaY));
    }
    function begin(e: TouchEvent) {
      down = e.touches.length === 1 ? e.touches[0] : undefined;
      start = Date.now();
      atTop = scrollY <= 1;
      atBottom =
        scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    }
    function end(e: TouchEvent) {
      if (!down) return;
      const x = down.clientX - e.changedTouches[0].clientX,
        y = down.clientY - e.changedTouches[0].clientY;
      down = undefined;
      const horizontal = Math.abs(x) > Math.abs(y);
      if (horizontal && e.target instanceof HTMLCanvasElement) return;
      if (
        Date.now() - start < 900 &&
        (horizontal
          ? Math.abs(x) > 55
          : Math.abs(y) > 65 && (y > 0 ? atBottom : atTop))
      ) {
        swipe.current = Date.now();
        change(Math.sign(horizontal ? x : y));
      }
    }
    window.addEventListener("keydown", keys);
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("touchstart", begin, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    return () => {
      window.removeEventListener("keydown", keys);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", begin);
      window.removeEventListener("touchend", end);
    };
  }, [blocked]);
  return swipe;
}
