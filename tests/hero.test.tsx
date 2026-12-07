// @vitest-environment jsdom

import React, { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { HeroSection } from "@/components/HeroSection";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";

// Restore entire accessor descriptors: separately spying on both a getter and
// setter can otherwise leave a previous test's getter on the shared prototype.
const mediaProperties = ["paused", "ended", "currentTime", "muted", "volume", "play", "pause"] as const;
const originalMediaDescriptors = Object.fromEntries(mediaProperties.map((property) => [
  property, Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, property)!,
]));

function mockMotionPreference(reduced: boolean) {
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  vi.stubGlobal("matchMedia", vi.fn((query: string) => ({
    matches: query.includes("prefers-reduced-motion") && reduced,
    media: query,
    addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => listeners.delete(listener),
  })));
  return (matches: boolean) => act(() => {
    for (const listener of listeners) listener({ matches } as MediaQueryListEvent);
  });
}

function mockVideo() {
  const state = { paused: true, ended: false, currentTime: 0, muted: false, volume: 1 };
  vi.spyOn(HTMLMediaElement.prototype, "paused", "get").mockImplementation(() => state.paused);
  vi.spyOn(HTMLMediaElement.prototype, "ended", "get").mockImplementation(() => state.ended);
  vi.spyOn(HTMLMediaElement.prototype, "currentTime", "get").mockImplementation(() => state.currentTime);
  const seek = vi.spyOn(HTMLMediaElement.prototype, "currentTime", "set").mockImplementation((time) => {
    state.currentTime = time;
    state.ended = false;
  });
  vi.spyOn(HTMLMediaElement.prototype, "muted", "get").mockImplementation(() => state.muted);
  vi.spyOn(HTMLMediaElement.prototype, "muted", "set").mockImplementation((muted) => { state.muted = muted; });
  vi.spyOn(HTMLMediaElement.prototype, "volume", "get").mockImplementation(() => state.volume);
  vi.spyOn(HTMLMediaElement.prototype, "volume", "set").mockImplementation((volume) => { state.volume = volume; });
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
    state.paused = false;
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  });
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (this: HTMLMediaElement) {
    state.paused = true;
    this.dispatchEvent(new Event("pause"));
  });
  return { state, seek, play, pause };
}

beforeEach(() => { mockMotionPreference(false); });
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  for (const property of mediaProperties) {
    Object.defineProperty(HTMLMediaElement.prototype, property, originalMediaDescriptors[property]);
  }
  vi.unstubAllGlobals();
});

describe("Hero introduction playback", () => {
  it("attempts autoplay only once even while playback is pending in React StrictMode", async () => {
    const media = mockVideo();
    let completePlayback!: () => void;
    media.play.mockImplementation(() => new Promise<void>((resolve) => { completePlayback = resolve; }));
    const { container, rerender } = render(<StrictMode><HeroSection /></StrictMode>);
    expect(media.play).toHaveBeenCalledTimes(1);
    const video = container.querySelector("video")!;
    expect(video.getAttribute("src")).toBe(PORTFOLIO_CONFIG.heroVideo.src);
    expect(video.loop).toBe(false);
    expect(video.playsInline).toBe(true);
    await act(async () => { completePlayback(); });
    fireEvent.scroll(window);
    fireEvent.resize(window);
    rerender(<StrictMode><HeroSection /></StrictMode>);
    expect(media.play).toHaveBeenCalledTimes(1);
    expect(media.seek).not.toHaveBeenCalled();
  });

  it("autoplays with audio and preserves position when the visitor mutes or unmutes", async () => {
    const media = mockVideo();
    render(<HeroSection />);
    const mute = await screen.findByRole("button", { name: /^mute introduction video$/i });
    expect(media.state.muted).toBe(false);
    expect(screen.queryByRole("button", { name: /enable sound/i })).toBeNull();
    media.state.currentTime = 3.5;
    fireEvent.click(mute);
    expect(media.state.muted).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /^unmute introduction video$/i }));
    expect(media.state.muted).toBe(false);
    expect(media.state.currentTime).toBe(3.5);
    expect(media.seek).not.toHaveBeenCalled();
    expect(media.play).toHaveBeenCalledTimes(1);
  });

  it("keeps audio enabled when autoplay is blocked and starts on the first page click", async () => {
    const media = mockVideo();
    media.play.mockRejectedValueOnce(new DOMException("Blocked", "NotAllowedError"));
    render(<HeroSection />);
    await screen.findByText("Click anywhere to start the introduction with sound.");
    expect(media.state.muted).toBe(false);
    expect(media.state.currentTime).toBe(0);
    expect(media.play).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: /unmute/i })).toBeNull();
    fireEvent.click(document.body);
    await screen.findByRole("button", { name: /pause introduction video/i });
    expect(media.state.muted).toBe(false);
    expect(media.play).toHaveBeenCalledTimes(2);
    expect(media.seek).not.toHaveBeenCalled();
  });

  it("respects an explicit mute choice after playback starts", async () => {
    const media = mockVideo();
    render(<HeroSection />);
    fireEvent.click(await screen.findByRole("button", { name: /^mute introduction video$/i }));
    fireEvent.click(document.body);
    expect(media.state.muted).toBe(true);
    expect(media.play).toHaveBeenCalledTimes(1);
  });

  it("keeps the poster and reports a failed video load", async () => {
    mockVideo();
    const { container } = render(<HeroSection />);
    fireEvent.error(container.querySelector("video")!);
    expect(await screen.findByText("Video unavailable")).toBeTruthy();
    expect(container.querySelector(".hero-media img")?.getAttribute("src")).toBe(PORTFOLIO_CONFIG.heroVideo.poster);
  });

  it("pauses and resumes at the current time without seeking", async () => {
    const media = mockVideo();
    render(<HeroSection />);
    const pauseButton = await screen.findByRole("button", { name: /pause introduction video/i });
    media.state.currentTime = 4.25;
    fireEvent.click(pauseButton);
    expect(media.pause).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: /resume introduction video/i }));
    await waitFor(() => expect(media.play).toHaveBeenCalledTimes(2));
    expect(media.state.currentTime).toBe(4.25);
    expect(media.seek).not.toHaveBeenCalled();
  });

  it("retains the final frame through scroll, resize and rerender until explicit replay", async () => {
    const media = mockVideo();
    const { container, rerender } = render(<HeroSection />);
    await screen.findByRole("button", { name: /pause introduction video/i });
    const video = container.querySelector("video")!;
    media.state.currentTime = 10;
    media.state.paused = true;
    media.state.ended = true;
    fireEvent.ended(video);
    await screen.findByRole("button", { name: /replay intro/i });
    fireEvent.scroll(window);
    fireEvent.resize(window);
    rerender(<HeroSection />);
    expect(container.querySelector("video")).toBe(video);
    expect(media.state.currentTime).toBe(10);
    expect(media.play).toHaveBeenCalledTimes(1);
    expect(media.seek).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /replay intro/i }));
    await waitFor(() => expect(media.play).toHaveBeenCalledTimes(2));
    expect(media.seek).toHaveBeenCalledExactlyOnceWith(0);
  });

  it("waits for manual playback when reduced motion is enabled", async () => {
    mockMotionPreference(true);
    const media = mockVideo();
    render(<HeroSection />);
    expect(media.play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /play intro/i }));
    await waitFor(() => expect(media.play).toHaveBeenCalledTimes(1));
    expect(media.seek).not.toHaveBeenCalled();
  });

  it("does not replace the ended state when an older play promise resolves", async () => {
    const media = mockVideo();
    let completePlayback!: () => void;
    media.play.mockImplementation(() => new Promise<void>((resolve) => { completePlayback = resolve; }));
    const { container } = render(<HeroSection />);
    const video = container.querySelector("video")!;
    media.state.ended = true;
    media.state.currentTime = 10;
    fireEvent.ended(video);
    await act(async () => { completePlayback(); });
    expect(screen.getByText("Intro complete")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /pause introduction video/i })).toBeNull();
    expect(media.play).toHaveBeenCalledTimes(1);
    expect(media.seek).not.toHaveBeenCalled();
    expect(container.querySelector("video")).toBe(video);
  });

  it("pauses on a new reduced-motion preference and does not automatically resume", async () => {
    const changeMotion = mockMotionPreference(false);
    const media = mockVideo();
    render(<HeroSection />);
    await screen.findByRole("button", { name: /pause introduction video/i });
    changeMotion(true);
    expect(media.pause).toHaveBeenCalledTimes(1);
    changeMotion(false);
    expect(media.play).toHaveBeenCalledTimes(1);
  });

  it("pauses when the tab is hidden without restarting when the tab returns", async () => {
    const media = mockVideo();
    render(<HeroSection />);
    await screen.findByRole("button", { name: /pause introduction video/i });
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    fireEvent(document, new Event("visibilitychange"));
    expect(media.pause).toHaveBeenCalledTimes(1);
    hidden.mockReturnValue(false);
    fireEvent(document, new Event("visibilitychange"));
    expect(media.play).toHaveBeenCalledTimes(1);
  });
});
