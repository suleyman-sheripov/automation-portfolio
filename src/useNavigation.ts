import { wheelGesture } from "./gesture";
import { useEffect, useEffectEvent, useRef } from "react";
export function useNavigation(blocked: boolean, move: (step: number) => void) {
  const swipe = useRef(0);
  const change = useEffectEvent(move);
  useEffect(() => {
    if (blocked) return;
    const gesture = wheelGesture();
    let down: Touch | undefined,
      start = 0,
      atTop = false,
      atBottom = false;
    function keys(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.repeat || e.defaultPrevented) return;
      const step = ["ArrowRight", "ArrowDown", "PageDown"].includes(e.key)
        ? 1
        : ["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)
          ? -1
          : 0;
      // Native keys can stop anywhere between the profile and first case.
      if (
        step &&
        /^(ArrowUp|ArrowDown|PageUp|PageDown)$/.test(e.key) &&
        canScrollPage(step)
      )
        return;
      if (step) {
        e.preventDefault();
        change(step);
      }
    }
    function canScrollPage(delta: number) {
      const height = document.documentElement.scrollHeight;
      return (
        height > innerHeight + 4 &&
        (delta > 0 ? scrollY + innerHeight < height - 2 : scrollY > 1)
      );
    }
    function wheel(e: WheelEvent) {
      if (
        e.ctrlKey ||
        e.defaultPrevented ||
        Math.abs(e.deltaY) <= Math.abs(e.deltaX)
      )
        return;
      const canScroll = canScrollPage(e.deltaY);
      const step = gesture(
        e.deltaY *
          (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? innerHeight : 1),
        e.timeStamp,
        canScroll,
        e.deltaMode !== 0,
      );
      if ((!canScroll || gesture.isPaging()) && e.cancelable)
        e.preventDefault();
      if (step) change(step);
    }
    function begin(e: TouchEvent) {
      down = e.touches.length === 1 ? e.touches[0] : undefined;
      start = Date.now();
      const folder =
        e.target instanceof Element && !!e.target.closest(".jacket");
      atTop = folder || scrollY <= 1;
      atBottom =
        folder ||
        scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    }
    function cancel() {
      down = undefined;
    }
    function end(e: TouchEvent) {
      if (!down || e.touches.length || !e.changedTouches.length) return;
      const x = down.clientX - e.changedTouches[0].clientX,
        y = down.clientY - e.changedTouches[0].clientY;
      down = undefined;
      const horizontal = Math.abs(x) > Math.abs(y);
      if (
        Date.now() - start < 900 &&
        (horizontal
          ? Math.abs(x) > 46
          : Math.abs(y) > 46 && (y > 0 ? atBottom : atTop))
      ) {
        swipe.current = Date.now();
        change(Math.sign(horizontal ? x : y));
      }
    }
    window.addEventListener("keydown", keys);
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", begin, { passive: true });
    window.addEventListener("touchcancel", cancel, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    return () => {
      window.removeEventListener("keydown", keys);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", begin);
      window.removeEventListener("touchcancel", cancel);
      window.removeEventListener("touchend", end);
    };
  }, [blocked]);
  return swipe;
}
