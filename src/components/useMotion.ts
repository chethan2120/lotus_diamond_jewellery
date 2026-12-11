import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export function useMotion() {
  const location = useLocation();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.toggle("reduce-motion", reduce);
    document.documentElement.classList.toggle("motion", !reduce);
    document.querySelectorAll<HTMLElement>(".tri li, .four li, .grid > li, .ft-cols > *, .catalog > li").forEach((node, index) => {
      if (node.hasAttribute("data-reveal")) return;
      node.setAttribute("data-reveal", "up");
      node.style.setProperty("--d", String(index % 4));
    });
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal], [data-wipe]"));
    if (reduce) {
      nodes.forEach((node) => node.classList.add("in"));
      return;
    }
    const reveal = (node: Element) => node.classList.add("in");
    const seen = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          seen.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px 12% 0px" },
    );
    nodes.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight * 0.92) reveal(node);
      else seen.observe(node);
    });
    const safety = window.setTimeout(() => {
      nodes.forEach((node) => {
        if (node.getBoundingClientRect().top < window.innerHeight * 1.1) reveal(node);
      });
    }, 700);
    const parallax = document.querySelectorAll<HTMLElement>("[data-parallax]");
    if (!parallax.length) {
      return () => {
        seen.disconnect();
        window.clearTimeout(safety);
      };
    }
    const narrow = window.matchMedia("(max-width: 800px)").matches;
    let frame = 0;
    const onScroll = () => {
      if (narrow) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        parallax.forEach((node) => {
          const rect = node.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > window.innerHeight) return;
          const speed = Number(node.dataset.parallax || "0.08");
          const shift = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
          node.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
        });
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      seen.disconnect();
      window.clearTimeout(safety);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [location.pathname]);
}
