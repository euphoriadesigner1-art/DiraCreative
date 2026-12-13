type P = { size?: number };
const s = (size = 16) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.25, "aria-hidden": true });

export const Play = ({ size }: P) => (
  <svg {...s(size)}><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" /></svg>
);
export const Close = ({ size }: P) => (
  <svg {...s(size)}><path d="M5 5l14 14M19 5L5 19" /></svg>
);
export const ArrowRight = ({ size }: P) => (
  <svg {...s(size)} className="arrow"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
);
export const ArrowLeft = ({ size }: P) => (
  <svg {...s(size)}><path d="M20 12H5M11 6l-6 6 6 6" /></svg>
);
export const ArrowUpRight = ({ size }: P) => (
  <svg {...s(size)} className="arrow"><path d="M7 17L17 7M8 7h9v9" /></svg>
);
