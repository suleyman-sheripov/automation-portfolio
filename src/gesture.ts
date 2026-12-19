// Momentum events extend the current gesture even after the transition finishes.
export function wheelGesture() {
  let last = -Infinity,
    until = -Infinity,
    total = 0,
    consumed = false;
  return (delta: number, now: number, canScroll = false) => {
    if (now - last > 220) {
      total = 0;
      consumed = now < until;
    }
    last = now;
    if (canScroll) consumed = true;
    if (consumed) return 0;
    if (total * delta < 0) total = 0;
    total += delta;
    if (Math.abs(total) < 38) return 0;
    consumed = true;
    until = now + 650;
    return Math.sign(total);
  };
}
