const targets =
  ".section-heading, .project-row, .service-grid > article, .about-copy, .experience, .repo-row, .contact-section > div, .case-page > h2, .case-page > p, .case-page > .artwork, .case-page > .sample-cover, .case-page > .real-dashboard, .case-page > .inventory, .case-page > .tokenizer, .case-page > .artisan-demo";

/** Distinct one-shot entrances, without intercepting native scroll or hiding controls. */
export function installScrollReveals(
  root: HTMLElement,
  reducedMotion: boolean,
) {
  if (reducedMotion || typeof IntersectionObserver === "undefined")
    return () => {};
  const elements = Array.from(
    root.querySelectorAll<HTMLElement>(targets),
  ).filter(
    (element) =>
      !element.closest(".scroll-flow") &&
      !element.querySelector(".scroll-flow"),
  );
  const animations = new Set<Animation>();
  const play = (
    element: HTMLElement,
    frames: Keyframe[],
    duration: number,
    delay: number,
  ) => {
    if (typeof element.animate !== "function") return;
    const animation = element.animate(frames, {
      duration,
      delay,
      easing: "cubic-bezier(.16,1,.3,1)",
      fill: "backwards",
    });
    animations.add(animation);
    animation.finished.then(() => animations.delete(animation)).catch(() => {});
  };
  const reveal = (element: HTMLElement, immediate = false, delay = 0) => {
    if (element.dataset.scrollState !== "pending") return;
    element.dataset.scrollState = "revealed";
    observer.unobserve(element);
    if (immediate) return;
    const index = Array.from(element.parentElement?.children || []).indexOf(
      element,
    );
    if (element.matches(".service-grid > article")) {
      play(
        element,
        [
          { opacity: 0.92, translate: "-16px 0" },
          { opacity: 1, translate: "0 0" },
        ],
        300,
        Math.min(index * 60, 120),
      );
    } else {
      const heading = element.matches(".section-heading");
      play(
        element,
        [
          { opacity: 0.92, translate: `0 ${heading ? 16 : 12}px` },
          { opacity: 1, translate: "0 0" },
        ],
        heading ? 480 : 440,
        delay,
      );
    }
  };
  const observer = new IntersectionObserver(
    (entries) => {
      let order = 0;
      entries.forEach((entry) => {
        if (entry.isIntersecting)
          reveal(
            entry.target as HTMLElement,
            false,
            Math.min(order++ * 40, 80),
          );
      });
    },
    { threshold: 0, rootMargin: "0px 0px 4% 0px" },
  );
  elements.forEach((element) => {
    if (element.getBoundingClientRect().top < window.innerHeight * 1.04) return;
    element.dataset.scrollState = "pending";
    observer.observe(element);
  });
  const focus = (event: FocusEvent) => {
    const element = (event.target as HTMLElement)?.closest<HTMLElement>(
      '[data-scroll-state="pending"]',
    );
    if (element) reveal(element, true);
  };
  root.addEventListener("focusin", focus);
  return () => {
    observer.disconnect();
    root.removeEventListener("focusin", focus);
    animations.forEach((animation) => animation.cancel());
    elements.forEach((element) => delete element.dataset.scrollState);
  };
}
