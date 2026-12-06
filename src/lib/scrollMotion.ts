const targets =
  ".section-heading, .project-row, .service-grid > article, .about-copy, .experience, .repo-row, .contact-section, .case-page > h2, .case-page > p, .case-page > .artwork, .case-page > .sample-cover, .case-page > .real-dashboard, .case-page > .inventory, .case-page > .tokenizer, .case-page > .artisan-demo";

/** Distinct one-shot entrances, without intercepting native scroll or hiding controls. */
export function installScrollReveals(
  root: HTMLElement,
  reducedMotion: boolean,
) {
  if (reducedMotion || typeof IntersectionObserver === "undefined")
    return () => {};
  const elements = Array.from(root.querySelectorAll<HTMLElement>(targets));
  const animations = new Set<Animation>();
  const mobile = window.matchMedia("(max-width:760px)").matches;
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
    if (element.matches(".sequence-projects .project-row, .scroll-contact")) {
      return;
    } else if (element.matches(".project-row")) {
      const horizontal = mobile ? 0 : index % 2 ? 32 : -32;
      play(
        element,
        [
          { opacity: 0.3, translate: `${horizontal}px 44px`, scale: 0.97 },
          { opacity: 1, translate: "0 0", scale: 1 },
        ],
        900,
        delay,
      );
    } else if (element.matches(".section-heading")) {
      play(
        element,
        [
          { opacity: 0.55, translate: "0 30px" },
          { opacity: 1, translate: "0 0" },
        ],
        800,
        delay,
      );
      element
        .querySelectorAll<HTMLElement>("h2, .eyebrow, p")
        .forEach((child, i) =>
          play(
            child,
            [
              { opacity: 0.6, translate: "0 18px" },
              { opacity: 1, translate: "0 0" },
            ],
            700,
            delay + Math.min(i * 65, 130),
          ),
        );
    } else if (element.matches(".repo-row")) {
      play(
        element,
        [
          { opacity: 0.4, translate: "-20px 16px" },
          { opacity: 1, translate: "0 0" },
        ],
        700,
        delay,
      );
    } else if (element.matches(".service-grid > article")) {
      play(
        element,
        [
          { opacity: 0.5, translate: "-24px 0" },
          { opacity: 1, translate: "0 0" },
        ],
        300,
        Math.min(index * 60, 120),
      );
    } else if (
      element.matches(
        ".contact-section, .artwork, .sample-cover, .real-dashboard",
      )
    ) {
      play(
        element,
        [
          { opacity: 0.45, translate: "0 36px", scale: 0.97 },
          { opacity: 1, translate: "0 0", scale: 1 },
        ],
        900,
        delay,
      );
    } else {
      play(
        element,
        [
          { opacity: 0.55, translate: "0 30px" },
          { opacity: 1, translate: "0 0" },
        ],
        750,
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
            Math.min(order++ * 85, 170),
          );
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -7% 0px" },
  );
  elements.forEach((element) => {
    if (element.getBoundingClientRect().top < window.innerHeight * 0.95) return;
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
