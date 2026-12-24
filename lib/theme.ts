type Theme = "light" | "dark";

const KEY = "theme";
const PAPER: Record<Theme, string> = { light: "#fcfcfd", dark: "#101214" };

/** Runs in <head> before the first paint, so a saved theme never flashes. */
export const themeScript = `(function(){var t;try{t=localStorage.getItem("${KEY}")}catch(e){}
document.documentElement.dataset.theme=t==="light"||t==="dark"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"})()`;

export const TOGGLE_ID = "theme-toggle";

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => (m.content = PAPER[theme]));
}

function saved() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // Storage blocked: the choice lasts for this visit only.
  }
}

/** Keeps the browser chrome in step and follows the system until the visitor picks a theme. */
export function watchSystemTheme() {
  apply(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  const system = matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => !saved() && apply(system.matches ? "dark" : "light");
  system.addEventListener("change", onChange);
  return () => system.removeEventListener("change", onChange);
}

/** The circle grows from the toggle, or from the middle of the screen when the toggle is scrolled away. */
function origin() {
  const box = document.getElementById(TOGGLE_ID)?.getBoundingClientRect();
  if (box && box.bottom > 0 && box.top < innerHeight) return [box.x + box.width / 2, box.y + box.height / 2];
  return [innerWidth / 2, innerHeight / 2];
}

export function toggleTheme() {
  const root = document.documentElement;
  const next: Theme = root.dataset.theme === "dark" ? "light" : "dark";
  const commit = () => {
    apply(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {}
  };

  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    commit();
    return;
  }

  const [x, y] = origin();
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  // Colours must land at once: a fading colour inside the circle would blur its edge.
  root.dataset.switching = "";
  const transition = document.startViewTransition(commit);
  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        {
          duration: 650,
          easing: "cubic-bezier(0.65, 0, 0.25, 1)",
          fill: "both",
          pseudoElement: "::view-transition-new(root)",
        },
      ),
    )
    .catch(() => {
      // Skipped by a second click or a hidden tab. The theme itself has still changed.
    })
    .finally(() => delete root.dataset.switching);
}
