import { site } from "@/lib/site";

type Props = {
  /** ink on light backgrounds, gold or ivory on dark ones */
  tone?: "ink" | "gold" | "ivory";
  /** Height of the DIRA letters, e.g. "24px" or "18vw" */
  size?: string;
  /** Hide the "— CREATIVE —" line (e.g. very small sizes) */
  compact?: boolean;
  className?: string;
};

/** The DIRA logo: a wide high-contrast serif wordmark over a ruled sub-line. */
export default function Logo({ tone = "ink", size = "26px", compact = false, className = "" }: Props) {
  return (
    <span
      className={`logo logo--${tone}${compact ? " logo--compact" : ""} ${className}`}
      style={{ fontSize: size }}
      role="img"
      aria-label={site.brand}
    >
      <span className="logo__word" aria-hidden="true">DIRA</span>
      {!compact && (
        <span className="logo__sub" aria-hidden="true">
          <i />
          <span>{site.logoSubline}</span>
          <i />
        </span>
      )}
    </span>
  );
}
