import type { NavIcon } from "../data/nav";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" {...stroke} />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" {...stroke} />
    </svg>
  );
}

export function CollapseSidebarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" {...stroke} />
      <path d="M9.5 4.5v15" {...stroke} />
      <path d="M15.2 9.4 12.6 12l2.6 2.6" {...stroke} />
    </svg>
  );
}

export function ExpandSidebarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" {...stroke} />
      <path d="M9.5 4.5v15" {...stroke} />
      <path d="M12.8 9.4 15.4 12l-2.6 2.6" {...stroke} />
    </svg>
  );
}

export function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <circle cx="12" cy="12" r="4" {...stroke} />
      <path d="M12 3v1.6M12 19.4V21M4.9 4.9l1.1 1.1M18 18l1.1 1.1M3 12h1.6M19.4 12H21M4.9 19.1L6 18M18 6l1.1-1.1" {...stroke} />
    </svg>
  );
}

export function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path d="M16.5 13.2A6.4 6.4 0 0 1 10.8 7a6.5 6.5 0 1 0 5.7 6.2Z" {...stroke} />
    </svg>
  );
}

export function NavGlyph({ name }: { name: NavIcon }) {
  switch (name) {
    case "fusion":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="8" cy="12" r="3.2" {...stroke} />
          <circle cx="16" cy="12" r="3.2" {...stroke} />
          <path d="M11.2 12h1.6" {...stroke} />
        </svg>
      );
    case "planner":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <rect x="4" y="5" width="16" height="14" rx="2" {...stroke} />
          <path d="M8 9h8M8 12.5h5M8 16h6" {...stroke} />
        </svg>
      );
    case "optimizer":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M5 7h9M5 12h14M5 17h7" {...stroke} />
          <path d="M16.5 6.2 18 8.5 21 5" {...stroke} />
        </svg>
      );
    case "tracker":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <rect x="4" y="4" width="7" height="7" rx="1.5" {...stroke} />
          <rect x="13" y="4" width="7" height="7" rx="1.5" {...stroke} />
          <rect x="4" y="13" width="7" height="7" rx="1.5" {...stroke} />
          <rect x="13" y="13" width="7" height="7" rx="1.5" {...stroke} />
        </svg>
      );
    case "credits":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="12" cy="12" r="8" {...stroke} />
          <path d="M12 7.5v9M9.4 9.4c.6-.8 1.5-1.2 2.6-1.2 1.6 0 2.6.8 2.6 2 0 2.6-5.2 1.4-5.2 4 0 1.2 1.1 2 2.7 2 1.1 0 2-.4 2.6-1.2" {...stroke} />
        </svg>
      );
    case "chips":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <rect x="5" y="5" width="14" height="14" rx="2" {...stroke} />
          <path d="M9 5v14M15 5v14M5 9h14M5 15h14" {...stroke} />
        </svg>
      );
    case "nova":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M12 3.5 14.2 9l5.8.4-4.5 3.6 1.5 5.6L12 15.8 6.9 18.6 8.4 13 3.9 9.4 9.8 9 12 3.5Z" {...stroke} />
        </svg>
      );
    case "scourge":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M12 3.8 19 7v5.2c0 4.2-2.8 7.2-7 8.5-4.2-1.3-7-4.3-7-8.5V7l7-3.2Z" {...stroke} />
        </svg>
      );
    case "traits":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="9" cy="9" r="3" {...stroke} />
          <circle cx="16" cy="15" r="3" {...stroke} />
          <path d="M11.4 11.2 13.6 13" {...stroke} />
        </svg>
      );
    case "rebirth":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M19 12a7 7 0 1 1-2.1-5" {...stroke} />
          <path d="M19 5.5V9h-3.5" {...stroke} />
        </svg>
      );
    case "reputation":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M8 20V10.5M12 20V6M16 20v-7" {...stroke} />
          <path d="M5 20h14" {...stroke} />
        </svg>
      );
    case "patches":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M7 4.5h7.2L18.5 9v10.5H7A1.5 1.5 0 0 1 5.5 18V6A1.5 1.5 0 0 1 7 4.5Z" {...stroke} />
          <path d="M14 4.8V9h4.2M8.5 12.5h7M8.5 15.5h5" {...stroke} />
        </svg>
      );
  }
}
