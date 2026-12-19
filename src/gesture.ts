// A wheel burst, including its momentum, advances at most one project.
// Measure silence between events, not time since the last slide change.
const quietGap = 125;
const threshold = 40;
export function wheelGesture() {
  let last = -Infinity,
    previous = 0,
    movedAt = -Infinity,
    distance = 0,
    consumed = false,
    direction = 0;
  return (
    delta: number,
    now: number,
    canScroll = false,
    lineOrPage = false,
  ) => {
    if (!delta) return 0;
    const magnitude = Math.abs(delta);
    const sign = Math.sign(delta);
    const quiet = now - last >= quietGap;
    // A deliberate push can start while the previous flick is still coasting.
    const renewed =
      consumed && now - movedAt > 150 && previous <= 8 && magnitude >= 30;
    const reversed = sign !== direction && magnitude >= 10;
    last = now;
    previous = magnitude;
    if (quiet || renewed || reversed) {
      distance = 0;
      consumed = false;
      direction = sign;
    }
    if (canScroll) consumed = true;
    if (consumed) return 0;
    distance += delta;
    if (!lineOrPage && Math.abs(distance) < threshold) return 0;
    consumed = true;
    movedAt = now;
    direction = Math.sign(distance);
    return direction;
  };
}
