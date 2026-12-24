import { useEffect, useState } from "react";

/**
 * Shared branding component mapping official CIKI Lab logo variants:
 * - primary: Primary horizontal lockup (1500x385 transparent PNG for ivory/light surfaces)
 * - reversed: Reversed horizontal logo paired with lab subtitle on dark charcoal surfaces
 * - monogram: Official 600x600 square C monogram paired with optional "CIKI Lab"
 * - monochrome: Official 1500x385 single-color (#1F2A2E Graphite) lockup
 * - auto: Switches cleanly between primary and reversed based on active theme or explicit surface
 */
export default function BrandLogo({
  variant = "auto",
  surface = null,
  height = 40,
  showLabel = false,
  compactOnMobile = false,
  showDarkSubtitle = false,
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
          src="/brand/ciki-monogram.png"
          alt="CIKI Lab emblem"
          width={height}
          height={height}
          className="ciki-brand-logo"
          style={{ width: height, height, borderRadius: "0.45rem", objectFit: "contain" }}
        />
        {showLabel && (
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.1rem", letterSpacing: "-0.02em" }}>
            CIKI Lab
          </span>
        )}
      </span>
    );
  }

  if (variant === "monochrome") {
    return (
      <span className={`brand-lockup ${className}`} style={{ display: "inline-flex", alignItems: "center" }}>
        <img
          src="/brand/ciki-lockup-monochrome.png"
          alt="CIKI Lab"
          className="ciki-brand-logo"
          style={{ height, width: "auto", objectFit: "contain" }}
        />
      </span>
    );
  }

  if (effectiveDark) {
    return (
      <span
        className={`brand-lockup ciki-dark-lockup ${className}`}
        style={{ display: "inline-flex", alignItems: "center", gap: "0.55rem" }}
      >
        <img
          src="/brand/ciki-wordmark-reversed.png"
          alt="CIKI Lab"
          className="ciki-brand-logo"
          style={{ height, width: "auto", objectFit: "contain" }}
        />
        {showDarkSubtitle && (
          <span className="ciki-dark-lockup__meta">
            Center for<br />
            Intelligence, Knowledge<br />
            and Innovation
          </span>
        )}
      </span>
    );
  }

  if (variant === "compact") {
    return (
      <span className={`brand-lockup ${className}`} style={{ display: "inline-flex", alignItems: "center" }}>
        <img
          src="/brand/ciki-wordmark-compact.png"
          alt="CIKI Lab"
          className="ciki-brand-logo"
          style={{ height, width: "auto", objectFit: "contain" }}
        />
      </span>
    );
  }

  return (
    <span
      className={`brand-lockup ciki-light-lockup ${className}`}
      style={{ display: "inline-flex", alignItems: "center", gap: "0.65rem" }}
    >
      <img
        src="/brand/ciki-wordmark-compact.png"
        alt="CIKI Lab — Center for Intelligence, Knowledge and Innovation"
        className="ciki-brand-logo"
        style={{ height, width: "auto", objectFit: "contain" }}
      />
      {showDarkSubtitle && (
        <span className="ciki-brand-meta">
          Center for<br />
          Intelligence, Knowledge<br />
          and Innovation
        </span>
      )}
    </span>
  );
}
