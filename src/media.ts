// The last two product pages are taller than their laptop/thumbnail windows.
// Only the cropped previews have an alternative source. A viewer always uses the original.
export function screenURL(id: string, preview = false) {
  const small = preview && (id === "goods-home" || id === "goods-card");
  return "./screens/" + id + (small ? "-720" : "") + ".webp";
}

export function previewFits(width: number, height: number, scale: number) {
  // Conservative upper bound on the width of one projected display, including rotation.
  const narrow = width <= 780 || width / height <= 9 / 11;
  const sceneWidth = narrow ? width : width * 0.6;
  const sceneHeight = narrow
    ? Math.max(215, Math.min(height * 0.39, 485))
    : Math.max(440, height);
  return Math.min(sceneWidth, (sceneHeight * 920) / 815) * 0.6 * scale <= 720;
}

export function stageImages(
  index: number,
  projects: { screens: [string, string][] }[],
  covers: string[],
  compact: boolean,
) {
  if (index < 0) return [];
  if (index >= projects.length) {
    const cover = covers[index - projects.length];
    return cover ? [cover] : [];
  }
  const screens = projects[index].screens;
  return (index === 0 ? screens.slice(1, 3) : screens.slice(0, 2)).map(([id]) =>
    screenURL(id, compact),
  );
}

export function canAnticipate() {
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  return (
    !document.hidden &&
    !connection?.saveData &&
    !["2g", "slow-2g"].includes(connection?.effectiveType ?? "")
  );
}

// Limit retained, decoded images. The browser manages its normal HTTP cache.
const recent = new Map<string, HTMLImageElement>();
export function warmImages(urls: string[]) {
  if (!canAnticipate()) return;
  for (const url of urls) {
    if (recent.has(url)) continue;
    const image = new Image();
    image.fetchPriority = "low";
    image.decoding = "async";
    recent.set(url, image);
    if (recent.size > 6) recent.delete(recent.keys().next().value!);
    image.onerror = () => {
      if (recent.get(url) === image) recent.delete(url);
    };
    image.src = url;
    image.decode?.().catch(() => {});
  }
}
