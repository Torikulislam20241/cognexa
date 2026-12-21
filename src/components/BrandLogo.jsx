import { useEffect, useState } from "react";

/**
 * Shared branding component mapping official CIKI Lab logo variants:
 * - primary: Primary horizontal logo (ivory/light surfaces)
 * - reversed: Reversed horizontal logo (dark charcoal surfaces)
 * - monogram: Square app-icon / monogram artwork paired with visible "CIKI Lab"
 * - monochrome: Single-color print / grayscale treatment
 * - auto: Switches cleanly between primary and reversed based on active theme or explicit surface
 */
export default function BrandLogo({
  variant = "auto",
  surface = null,
  height = 38,
  showLabel = false,
  className = "",
}) {
  const [docTheme, setDocTheme] = useState(() =>
    typeof document !== "undefined"
      ? document.documentElement.getAttribute("data-theme") || "light"
      : "light"
  );

  useEffect(() => {
    if (typeof document === "undefined" || variant !== "auto" || surface) return;
    const obs = new MutationObserver(() => {
      setDocTheme(document.documentElement.getAttribute("data-theme") || "light");
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, [variant, surface]);

  const effectiveDark =
    variant === "reversed" ||
    surface === "dark" ||
    (variant === "auto" && !surface && docTheme === "dark");

  if (variant === "monogram") {
    return (
      <span
        className={`brand-lockup ${className}`}
        style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem" }}
      >
        <img
          src="/brand/ciki-icon.png"
          alt="CIKI Lab emblem"
          width={height}
          height={height}
          style={{ width: height, height, borderRadius: "0.55rem", objectFit: "contain" }}
        />
        {showLabel && (
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.1rem", letterSpacing: "-0.02em" }}>
            CIKI Lab
          </span>
        )}
      </span>
    );
  }

  const src =
    variant === "monochrome"
      ? "/brand/ciki-wordmark.png"
      : effectiveDark
      ? "/brand/ciki-wordmark-reversed.png"
      : "/brand/ciki-wordmark.png";

  const width = Math.round(height * 2.775);

  return (
    <span
      className={`brand-lockup ${className}`}
      style={{ display: "inline-flex", alignItems: "center", gap: "0.75rem" }}
    >
      <img
        src={src}
        alt="CIKI Lab"
        width={width}
        height={height}
        className="ciki-brand-logo"
        style={{
          height,
          width: "auto",
          objectFit: "contain",
          filter: variant === "monochrome" ? "grayscale(1) contrast(1.2)" : undefined,
        }}
      />
      {showLabel && (
        <span className="brand-lockup__meta">
          <span className="brand-lockup__sub">
            Center for Intelligence,<br />Knowledge and Innovation
          </span>
        </span>
      )}
    </span>
  );
}
