let activeController: AbortController | undefined;

export function initScrollProgress() {
  activeController?.abort();
  activeController = new AbortController();

  const progress = document.querySelector<HTMLElement>(
    "[data-scroll-progress]",
  );

  if (!progress) return;

  function updateScrollProgress() {
    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progressValue =
      scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;

    progress.style.transform = `scaleX(${Math.min(
      Math.max(progressValue, 0),
      1,
    )})`;
  }

  updateScrollProgress();
  window.addEventListener("scroll", updateScrollProgress, {
    passive: true,
    signal: activeController.signal,
  });
  window.addEventListener("resize", updateScrollProgress, {
    signal: activeController.signal,
  });
}
