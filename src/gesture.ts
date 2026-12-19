// Discrete wheel notches should never wait for the previous slide to finish.
// With a trackpad, use travel distance, ignoring the fading tail of a flick.
export function wheelGesture() {
  let last = -Infinity,
    previous = 0,
    distance = 0,
    moved = false,
    fading = false,
    native = false;
  return (delta: number, now: number, canScroll = false, discrete = false) => {
    if (!delta) return 0;
    const gap = now - last,
      magnitude = Math.abs(delta),
      prior = Math.abs(previous);
    const fresh =
      gap > 82 ||
      previous * delta < 0 ||
      (gap >= 32 && magnitude >= 34 && magnitude === prior);
    if (fresh || discrete) {
      distance = 0;
      moved = fading = native = false;
    }
    last = now;
    previous = delta;
    if (canScroll) native = true;
    if (native) return 0;
    const direction = Math.sign(delta);
    if (discrete) return direction;
    if (moved) {
      if (magnitude < prior * 0.91) fading = true;
      if (magnitude >= 12 && magnitude > prior * 1.45) {
        fading = false;
        if (prior < 16) {
          distance = 0;
          moved = false;
        }
      }
      if (fading && prior === magnitude && magnitude >= 14) fading = false;
      if (fading || magnitude < 5) return 0;
    }
    distance += magnitude;
    if (distance < (moved ? 280 : 34)) return 0;
    distance = 0;
    moved = true;
    return direction;
  };
}
