import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function baseProps(props: IconProps): IconProps {
  return {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    focusable: false,
    ...props,
  };
}

export function IconPlay(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M7 4.5v15l12-7.5-12-7.5Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconPause(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none" />
      <rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconStepBackward(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M6 5v14" />
      <path d="M19 5.5 9 12l10 6.5v-13Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconStepForward(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M18 5v14" />
      <path d="M5 5.5 15 12 5 18.5v-13Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconReplay(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4 12a8 8 0 1 0 2.6-5.9" />
      <path d="M4 4v4h4" />
    </svg>
  );
}

export function IconSample(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M8 9h8M8 12h8M8 15h5" />
    </svg>
  );
}

export function IconClear(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4 7h16" />
      <path d="M9 7V4.5h6V7" />
      <path d="M6.5 7 7.5 19.5h9L17.5 7" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  );
}

export function IconWarning(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 3.5 22 20H2L12 3.5Z" />
      <path d="M12 10v4.5" />
      <circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconError(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </svg>
  );
}

export function IconSuccess(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 2.5 2.5L16 9.5" />
    </svg>
  );
}

export function IconInfo(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <circle cx="12" cy="8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconArrowRight(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export function IconEmpty(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="3.5" y="5" width="17" height="14" rx="3" strokeDasharray="4 3" />
      <path d="M9 12h6" />
    </svg>
  );
}

/* Ilustrasi kosong bergaris tinta (ink line art) per struktur data.
   Semua warna diturunkan dari currentColor / variabel tema. */
function inkLine(props: IconProps) {
  return baseProps({
    ...props,
    viewBox: "0 0 64 64",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  });
}

export function IconStackEmpty(props: IconProps) {
  return (
    <svg {...inkLine(props)}>
      <line x1="32" y1="56" x2="32" y2="12" />
      <rect x="12" y="52" width="40" height="8" rx="1" />
      <rect x="18" y="38" width="28" height="8" rx="1" />
      <rect x="26" y="24" width="12" height="8" rx="1" />
    </svg>
  );
}

export function IconQueueEmpty(props: IconProps) {
  return (
    <svg {...inkLine(props)}>
      <rect x="10" y="28" width="14" height="12" rx="1" />
      <rect x="26" y="28" width="14" height="12" rx="1" />
      <rect x="42" y="28" width="14" height="12" rx="1" />
      <path d="M58 34h6" />
      <path d="M56 32 L62 34 L56 36 Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconLinkedListEmpty(props: IconProps) {
  return (
    <svg {...inkLine(props)}>
      <circle cx="18" cy="32" r="6" />
      <circle cx="34" cy="32" r="6" />
      <circle cx="50" cy="32" r="6" />
      <line x1="24" y1="32" x2="28" y2="32" marker-end="url(#ll-arrow)" />
      <line x1="40" y1="32" x2="44" y2="32" marker-end="url(#ll-arrow)" />
      <defs>
        <marker id="ll-arrow" markerWidth="7" markerHeight="7" refX="4" refY="4" orient="auto-start-reverse">
          <path d="M0 0 L7 4 L0 7 Z" fill="currentColor" />
        </marker>
      </defs>
      <text x="56" y="36" fontSize="10" fontFamily="monospace" fill="currentColor">
        NULL
      </text>
    </svg>
  );
}

export function IconBstEmpty(props: IconProps) {
  return (
    <svg {...inkLine(props)}>
      <line x1="32" y1="20" x2="20" y2="44" />
      <line x1="32" y1="20" x2="44" y2="44" />
      <circle cx="32" cy="20" r="5" />
      <circle cx="20" cy="44" r="5" />
      <circle cx="44" cy="44" r="5" />
    </svg>
  );
}

export function IconSun(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="12" r="5" fill="currentColor" stroke="none" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

export function IconMoon(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79" />
    </svg>
  );
}
