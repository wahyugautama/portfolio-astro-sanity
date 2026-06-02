import barba from "@barba/core";
import { gsap } from "gsap";
import { initAnimateOnView } from "../lib/animations/animateOnView";
import { initScrollProgress } from "../lib/scrollProgress";

const ACTIVE_CLASS = "is-transitioning";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const TRANSITION_EASE = "power4.inOut";
const TRANSITION_DURATION = 0.95;

let initialized = false;

function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function isModifiedClick(link) {
  return Boolean(
    link.target === "_blank" ||
      link.hasAttribute("download") ||
      link.closest("[data-no-barba]"),
  );
}

function shouldPreventBarba({ el, href }) {
  if (!(el instanceof HTMLAnchorElement)) return true;
  if (isModifiedClick(el)) return true;

  const rawHref = el.getAttribute("href");
  if (!rawHref) return true;
  if (rawHref.startsWith("#")) return true;
  if (/^(mailto|tel):/i.test(rawHref)) return true;

  const url = new URL(href || rawHref, window.location.href);
  if (url.origin !== window.location.origin) return true;
  if (url.hash) return true;

  return false;
}

function syncHead(html) {
  const nextDocument = new DOMParser().parseFromString(html, "text/html");
  const nextTitle = nextDocument.querySelector("title");
  const nextDescription = nextDocument.querySelector('meta[name="description"]');
  const currentDescription = document.querySelector('meta[name="description"]');

  if (nextTitle) document.title = nextTitle.textContent || document.title;

  if (nextDescription && currentDescription) {
    currentDescription.setAttribute(
      "content",
      nextDescription.getAttribute("content") || "",
    );
  }
}

function updateActiveNav() {
  const currentPath = window.location.pathname;

  document.querySelectorAll("[data-nav-link]").forEach((link) => {
    if (!(link instanceof HTMLAnchorElement)) return;

    const href = link.getAttribute("href");
    const isActive =
      href === "/"
        ? currentPath === "/"
        : Boolean(href && (currentPath === href || currentPath.startsWith(`${href}/`)));

    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function getContentWrapper(container) {
  return container.querySelector(".content__wrapper");
}

function resetPageBehaviors() {
  initAnimateOnView();
  initScrollProgress();
  updateActiveNav();
}

function clearTransitionStyles(...elements) {
  gsap.set(
    elements.filter(Boolean),
    {
      clearProps:
        "position,inset,zIndex,width,minHeight,overflow,clipPath,scale,opacity,transform",
    },
  );
}

export function initPageTransitions() {
  if (initialized || prefersReducedMotion()) {
    resetPageBehaviors();
    return;
  }

  initialized = true;

  barba.init({
    preventRunning: true,
    prevent: shouldPreventBarba,
    transitions: [
      {
        name: "default-transition",
        before(data) {
          document.body.classList.add(ACTIVE_CLASS);

          gsap.set(data.current.container, {
            position: "relative",
            zIndex: 2,
          });

          gsap.set(data.next.container, {
            position: "fixed",
            inset: 0,
            zIndex: 3,
            width: "100%",
            minHeight: "100vh",
            overflow: "auto",
            scale: 0.6,
            clipPath: "inset(100% 0 0 0)",
            transformOrigin: "center center",
          });
        },
        enter(data) {
          const currentContent = getContentWrapper(data.current.container);
          const timeline = gsap.timeline({
            defaults: {
              duration: TRANSITION_DURATION,
              ease: TRANSITION_EASE,
            },
          });

          timeline.to(
            data.current.container,
            {
              scale: 0.6,
              opacity: 0.45,
              transformOrigin: "center center",
            },
            0,
          );

          if (currentContent) {
            timeline.to(currentContent, { yPercent: -10 }, 0);
          }

          timeline.to(
            data.next.container,
            {
              clipPath: "inset(0% 0 0 0)",
              scale: 1,
            },
            0.08,
          );

          return timeline.then();
        },
        after(data) {
          document.body.classList.remove(ACTIVE_CLASS);
          clearTransitionStyles(
            data.current.container,
            data.next.container,
            getContentWrapper(data.current.container),
          );
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
          resetPageBehaviors();
        },
      },
    ],
  });

  barba.hooks.beforeEnter((data) => {
    if (data.next.html) syncHead(data.next.html);
  });

  resetPageBehaviors();
}
