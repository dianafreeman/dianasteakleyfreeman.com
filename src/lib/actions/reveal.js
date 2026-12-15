/**
 * Svelte action: reveals an element (fade + rise + un-blur) the first time it
 * scrolls into view. The hidden state is only applied once JS runs, so
 * prerendered / no-JS pages stay fully visible.
 *
 * Usage: <div use:reveal={{ delay: 150 }}>…</div>
 *
 * @param {HTMLElement} node
 * @param {{ delay?: number, threshold?: number, y?: number }} [options]
 */
export function reveal(node, options = {}) {
  const { delay = 0, threshold = 0.2, y } = options;

  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || typeof IntersectionObserver === "undefined") {
    return {};
  }

  node.style.setProperty("--reveal-delay", `${delay}ms`);
  if (y !== undefined) node.style.setProperty("--reveal-y", `${y}px`);
  node.classList.add("reveal");

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          node.classList.add("is-revealed");
          observer.unobserve(node);
        }
      }
    },
    { threshold, rootMargin: "0px 0px -5% 0px" }
  );

  observer.observe(node);

  return {
    destroy() {
      observer.disconnect();
    }
  };
}
