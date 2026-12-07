// @vitest-environment jsdom

import React from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { StartupLoader } from "@/components/StartupLoader";
import { PortfolioLoading } from "@/components/PortfolioLoading";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("reveals the page on the first frame after hydration without waiting for media", () => {
  let frame!: FrameRequestCallback;
  vi.stubGlobal("requestAnimationFrame", vi.fn(callback => { frame = callback; return 1; }));
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  render(<StartupLoader />);
  expect(screen.getByRole("status", { name: "Loading Ujwal Sree's portfolio" })).toBeTruthy();
  act(() => frame(0));
  expect(screen.queryByRole("status")).toBeNull();
});

it("cancels the reveal callback on unmount", () => {
  vi.stubGlobal("requestAnimationFrame", vi.fn(() => 7));
  const cancel = vi.fn();
  vi.stubGlobal("cancelAnimationFrame", cancel);
  const { unmount } = render(<StartupLoader />);
  unmount();
  expect(cancel).toHaveBeenCalledWith(7);
});

it("provides a loading visual without announcing decorative skeletons", () => {
  const { container } = render(<PortfolioLoading />);
  expect(screen.getByRole("status")).toBeTruthy();
  expect(container.querySelector(".loading-skeleton")?.getAttribute("aria-hidden")).toBe("true");
  expect(container.querySelector(".loading-orbit")?.getAttribute("aria-hidden")).toBe("true");
  expect(container.querySelectorAll(".cube-face")).toHaveLength(6);
});
