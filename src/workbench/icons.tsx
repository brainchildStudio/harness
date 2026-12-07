import type { LaneId } from "./routes";

const base = { width: 18, height: 18, viewBox: "0 0 18 18", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export function LaneIcon({ id }: { id: LaneId }) {
  switch (id) {
    case "check":
      return (
        <svg {...base}>
          <path d="M9 2.2 14.6 4v4.6c0 3.2-2.3 5.7-5.6 7.2-3.3-1.5-5.6-4-5.6-7.2V4L9 2.2Z" />
          <path d="m6.4 8.8 1.9 1.9 3.4-3.6" />
        </svg>
      );
    case "style":
      return (
        <svg {...base}>
          <circle cx="9" cy="9" r="6.6" />
          <path d="M9 2.4v13.2" />
          <path d="M9 5.6h1M9 9h1.6M9 12.4h1" />
        </svg>
      );
    case "library":
      return (
        <svg {...base}>
          <rect x="2.6" y="2.6" width="5.2" height="5.2" rx="1.4" />
          <rect x="10.2" y="2.6" width="5.2" height="5.2" rx="1.4" />
          <rect x="2.6" y="10.2" width="5.2" height="5.2" rx="1.4" />
          <rect x="10.2" y="10.2" width="5.2" height="5.2" rx="1.4" />
        </svg>
      );
    case "install":
      return (
        <svg {...base}>
          <path d="M9 2.8v8.4M5.6 8l3.4 3.4L12.4 8" />
          <path d="M3 13.4v.8c0 .8.6 1.4 1.4 1.4h9.2c.8 0 1.4-.6 1.4-1.4v-.8" />
        </svg>
      );
  }
}

export function ChevronLeft() {
  return (
    <svg {...base} width={14} height={14} viewBox="0 0 14 14" strokeWidth={1.6}>
      <path d="m8.6 3-4 4 4 4" />
    </svg>
  );
}

export function EmptyMark() {
  return (
    <svg {...base} width={20} height={20} viewBox="0 0 20 20">
      <rect x="3" y="4" width="14" height="12" rx="3" strokeDasharray="2.4 2.4" />
    </svg>
  );
}
