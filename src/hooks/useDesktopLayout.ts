import { useEffect, useState } from "react";

const DESKTOP_QUERY = "(min-width: 901px)";

function matchesDesktop(): boolean {
  return typeof window !== "undefined" && window.matchMedia(DESKTOP_QUERY).matches;
}

export function useDesktopLayout(): boolean {
  const [desktop, setDesktop] = useState(matchesDesktop);

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => setDesktop(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return desktop;
}
