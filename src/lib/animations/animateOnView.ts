import { gsap } from "gsap";

type AnimateElement = HTMLElement & {
  dataset: DOMStringMap & {
    animate?: string;
    animateDelay?: string;
    animateDuration?: string;
    animateY?: string;
    animateOnce?: string;
  };
};

const observedElements = new WeakSet<Element>();

function getNumber(value: string | undefined, fallback: number) {
  if (!value) return fallback;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function getInitialVars(element: AnimateElement) {
  const type = element.dataset.animate || "fade-up";
  const y = getNumber(element.dataset.animateY, 24);

  if (type === "fade") {
    return { opacity: 0 };
  }

  if (type === "fade-down") {
    return { opacity: 0, y: -y };
  }

  if (type === "fade-left") {
    return { opacity: 0, x: y };
  }

  if (type === "fade-right") {
    return { opacity: 0, x: -y };
  }

  return { opacity: 0, y };
}

function animateElement(element: AnimateElement) {
  const duration = getNumber(element.dataset.animateDuration, 0.8);
  const delay = getNumber(element.dataset.animateDelay, 0);

  gsap.to(element, {
    opacity: 1,
    x: 0,
    y: 0,
    duration,
    delay,
    ease: "power3.out",
    clearProps: "transform",
  });
}

export function initAnimateOnView() {
  const elements = Array.from(
    document.querySelectorAll<AnimateElement>("[data-animate]"),
  ).filter((element) => !observedElements.has(element));

  if (!elements.length) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    elements.forEach((element) => {
      observedElements.add(element);
      gsap.set(element, { opacity: 1, clearProps: "transform" });
    });
    return;
  }

  elements.forEach((element) => {
    observedElements.add(element);
    gsap.set(element, getInitialVars(element));
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const element = entry.target as AnimateElement;
        animateElement(element);

        if (element.dataset.animateOnce !== "false") {
          observer.unobserve(element);
        }
      });
    },
    {
      rootMargin: "0px 0px -12% 0px",
      threshold: 0.12,
    },
  );

  elements.forEach((element) => observer.observe(element));
}
