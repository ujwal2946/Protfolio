"use client";

import { useEffect, useState } from "react";
import { PortfolioLoading } from "@/components/PortfolioLoading";

export function StartupLoader() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Reveal the server-rendered page as soon as React is interactive.
    // There is no artificial minimum delay and no wait for the entire video.
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return ready ? null : <PortfolioLoading startup />;
}
