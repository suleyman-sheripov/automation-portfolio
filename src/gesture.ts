// Wheel events have no gesture ID. Treat a burst as one movement until
// silence, a deliberate reversal, or acceleration after a fading tail.
const quickGap = 80;
const tailGap = 125;
const threshold = 40;
export function wheelGesture() {
  let last = -Infinity,
    previous = 0,
    direction = 0,
    distance = 0;
  let peak = 0,
    fading = 0,
    rising = 0;
  let owner: "page" | "slides" | undefined;

  function next(
    delta: number,
    now: number,
    canScroll = false,
    lineOrPage = false,
  ) {
    if (!delta) return 0;
    const sign = Math.sign(delta);
    const magnitude = Math.abs(delta);
    const gap = now - last;
    last = now;
    // Equal wheel ticks after a brief release are separate gestures.
    // Keep a decaying trackpad tail attached for a little longer.
    const newTick =
      gap >= quickGap && (lineOrPage || magnitude >= previous * 0.85);
    const newPush =
      gap >= 45 && magnitude >= threshold && magnitude >= previous * 1.8;
    if (gap >= tailGap || newTick || newPush) {
      owner = undefined;
      direction = 0;
      distance = previous = peak = fading = rising = 0;
    }

    if (owner && sign === direction) {
      // A single small event within a fast flick is not a new gesture.
      // Keep the entire upswing, e.g. 4 → 11 → 35, even after passing 8.
      if (magnitude <= previous) {
        fading += 1;
        rising = 0;
      } else if (
        rising ||
        (fading >= 2 && previous <= Math.max(8, Math.min(32, peak * 0.35)))
      ) {
        rising += magnitude;
      } else {
        fading = 0;
      }
      peak = Math.max(peak, magnitude);
      previous = magnitude;
      distance = 0;
      if (rising < threshold || magnitude < 20) return 0;
      owner = undefined;
      distance = sign * (rising - magnitude);
      fading = rising = 0;
    } else if (sign !== direction) {
      // Short opposite deltas are common when lifting a finger.
      if (owner && !lineOrPage) {
        if (Math.abs(distance + delta) < threshold) {
          distance += delta;
          return 0;
        }
      } else distance = 0;
      fading = rising = 0;
      owner = undefined;
      direction = sign;
    }
    peak = previous = magnitude;
    if (canScroll) {
      owner = "page";
      distance = 0;
      return 0;
    }
    distance += delta;
    if (!lineOrPage && Math.abs(distance) < threshold) return 0;
    owner = "slides";
    distance = 0;
    return direction;
  }
  // Momentum belongs to the original surface even if the new slide is taller.
  next.isPaging = () => owner === "slides";
  return next;
}
