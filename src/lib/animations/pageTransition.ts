import { gsap } from "gsap";

const TRANSITION_CONFIG = {
  color: "#000",
  duration: 0.75,
  ease: "expo.inOut",
};

let activeController: AbortController | undefined;
let isSwapping = false;

type PageTransitionOptions = {
  onReveal?: () => void;
};

function getOverlay() {
  return document.querySelector<HTMLElement>("[data-page-transition]");
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function setHidden(overlay = getOverlay()) {
  if (!overlay) return;

  gsap.set(overlay, {
    backgroundColor: TRANSITION_CONFIG.color,
    scaleX: 0,
    transformOrigin: "left center",
  });
}

function setCovered(overlay = getOverlay()) {
  if (!overlay) return;

  gsap.set(overlay, {
    backgroundColor: TRANSITION_CONFIG.color,
    scaleX: 1,
    transformOrigin: "left center",
  });
}

function wipeIn() {
  const overlay = getOverlay();
  if (!overlay) return Promise.resolve();

  return gsap
    .fromTo(
      overlay,
      { scaleX: 0, transformOrigin: "left center" },
      {
        scaleX: 1,
        duration: TRANSITION_CONFIG.duration,
        ease: TRANSITION_CONFIG.ease,
      },
    )
    .then();
}

function wipeOut() {
  const overlay = getOverlay();
  if (!overlay) return Promise.resolve();

  return gsap
    .fromTo(
      overlay,
      { scaleX: 1, transformOrigin: "right center" },
      {
        scaleX: 0,
        duration: TRANSITION_CONFIG.duration,
        ease: TRANSITION_CONFIG.ease,
      },
    )
    .then(() => {
      isSwapping = false;
    });
}

function afterPaint(callback: () => void) {
  requestAnimationFrame(() => {
    requestAnimationFrame(callback);
  });
}

export function initPageTransition(options: PageTransitionOptions = {}) {
  activeController?.abort();
  activeController = new AbortController();

  const { signal } = activeController;

  if (isSwapping) {
    setCovered();
  } else {
    setHidden();
  }

  if (prefersReducedMotion()) {
    afterPaint(() => options.onReveal?.());
    return;
  }

  if (!isSwapping) {
    afterPaint(() => options.onReveal?.());
  }

  const handleBeforePreparation = (
    event: DocumentEventMap["astro:before-preparation"],
  ) => {
    const originalLoader = event.loader;

    event.loader = async () => {
      await wipeIn();
      await originalLoader();
    };
  };

  const handleAfterSwap = () => {
    isSwapping = true;
    setCovered();
  };

  const handlePageLoad = () => {
    wipeOut().then(() => {
      afterPaint(() => options.onReveal?.());
    });
  };

  document.addEventListener(
    "astro:before-preparation",
    handleBeforePreparation,
    {
      signal,
    },
  );
  document.addEventListener("astro:after-swap", handleAfterSwap, { signal });
  document.addEventListener("astro:page-load", handlePageLoad, { signal });
}
