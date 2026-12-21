// Wheel events have no gesture ID. Treat a burst as one movement until
// silence, a deliberate reversal, or acceleration after a fading tail.
const quietGap = 125;
const threshold = 40;
export function wheelGesture() {
  let last = -Infinity,
    previous = 0,
    direction = 0,
    distance = 0;
  let fading = 0,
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
    if (gap >= quietGap) {
      owner = undefined;
      direction = 0;
      distance = previous = fading = rising = 0;
    }

    if (owner && sign === direction) {
      // A single small event within a fast flick is not a new gesture.
      // Keep the entire upswing, e.g. 4 → 11 → 35, even after passing 8.
      if (magnitude <= previous) {
        fading = magnitude <= 20 ? fading + 1 : 0;
        rising = 0;
      } else if (rising || (fading >= 2 && previous <= 8)) {
        rising += magnitude;
      } else {
        fading = 0;
      }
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
    previous = magnitude;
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
