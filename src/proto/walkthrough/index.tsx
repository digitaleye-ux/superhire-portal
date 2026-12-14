import type React from "react";
import { useEffect, useState } from "react";
import { Toaster } from "@/components/shared/Toast";
import { ClaimToSubmit } from "./ClaimToSubmit";

/**
 * Host for the recruiter walkthrough. Inter loads from Google Fonts with
 * `display=swap`, so painting before it arrives causes a one-frame reflow as
 * the webfont swaps in. Hold the render until the weights we use are loaded,
 * so every measurement and beat happens on the final metrics.
 */
export default function WalkthroughHost() {
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined" || !("fonts" in document)) {
      setFontsReady(true);
      return;
    }
    let cancelled = false;
    const weights = ["400", "500", "600", "700"];
    Promise.all(weights.map((w) => document.fonts.load(`${w} 16px Inter`)))
      .then(() => document.fonts.ready)
      .then(() => {
        if (!cancelled) setFontsReady(true);
      })
      .catch(() => {
        if (!cancelled) setFontsReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!fontsReady) return null;

  return (
    <>
      <ClaimToSubmit />
      {/* The real top-right app toast, sized to sit whole inside the crop. */}
      <Toaster position="top-right" style={{ "--width": "340px" } as React.CSSProperties} />
    </>
  );
}
