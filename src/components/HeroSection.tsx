"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Download, Github, Linkedin, MapPin, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";

type PlaybackPhase = "idle" | "playing" | "paused" | "ended" | "error";

export function HeroSection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasCompletedRef = useRef(false);
  const hasAttemptedAutoplayRef = useRef(false);
  const autoplayBlockedRef = useRef(false);
  const requestRef = useRef(0);
  const [phase, setPhase] = useState<PlaybackPhase>("idle");
  const [isMuted, setIsMuted] = useState(false);

  const [statusMessage, setStatusMessage] = useState("");

  // Only explicit replay seeks. A request token prevents late play promises from
  // changing the UI after the user pauses, playback ends, or motion is disabled.
  const startPlayback = useCallback(async (fromBeginning = false, isAutoplayAttempt = false) => {
    const video = videoRef.current;
    if (!video || (hasCompletedRef.current && !fromBeginning)) return;
    if (!isAutoplayAttempt) {
      autoplayBlockedRef.current = false;
    }
    const request = ++requestRef.current;
    if (fromBeginning) {
      hasCompletedRef.current = false;
      video.currentTime = 0;
    }
    const isCurrent = () => request === requestRef.current && !hasCompletedRef.current && !video.ended;
    try {
      await video.play();
      if (isCurrent()) {
        setPhase("playing");
        setStatusMessage(video.muted ? "Playing introduction muted." : "Playing introduction with sound.");
      }
    } catch {
      // Keep sound enabled. If the browser blocks it, a real page click retries
      // playback with audio instead of silently starting a muted introduction.
      if (isCurrent()) {
        autoplayBlockedRef.current = isAutoplayAttempt;
        setPhase(video.currentTime > 0 ? "paused" : "idle");
        setStatusMessage(isAutoplayAttempt
          ? "Click anywhere to start the introduction with sound."
          : "Select the play control to start the introduction.");
      }
    }
  }, []);

  useEffect(() => {
    const mediaQuery = typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const pauseForPreference = () => {
      ++requestRef.current;
      autoplayBlockedRef.current = false;
      const video = videoRef.current;
      if (video && !video.ended) {
        video.pause();
        setPhase("paused");
      }
    };
    const onMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        pauseForPreference();
        setStatusMessage("Reduced motion is enabled. Play the introduction manually when ready.");
      }
    };
    const onVisibilityChange = () => {
      if (document.hidden) pauseForPreference();
    };
    const onFirstInteraction = () => {
      if (autoplayBlockedRef.current) void startPlayback();
    };
    mediaQuery?.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    document.addEventListener("click", onFirstInteraction);
    if (!hasAttemptedAutoplayRef.current) {
      hasAttemptedAutoplayRef.current = true;
      if (!mediaQuery?.matches && !document.hidden) void startPlayback(false, true);
      else setStatusMessage("Select Play intro to watch the introduction.");
    }
    return () => {
      mediaQuery?.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("click", onFirstInteraction);
    };
  }, [startPlayback]);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);

    setStatusMessage(video.muted ? "Introduction muted." : "Audio enabled.");
  };

  const togglePlayback = async () => {
    const video = videoRef.current;
    if (!video || hasCompletedRef.current || phase === "error") return;
    if (!video.paused) {
      ++requestRef.current;
      video.pause();
      setPhase("paused");
      setStatusMessage("Introduction paused.");
      return;
    }
    await startPlayback();
  };

  return (
    <section id="top" aria-labelledby="hero-heading" className="hero-section">
      <div className="hero-media pointer-events-none">
        {phase === "error" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={PORTFOLIO_CONFIG.heroVideo.poster} alt="Ujwal Sree introducing his portfolio" />
        ) : (
          <video
            ref={videoRef}
            src={PORTFOLIO_CONFIG.heroVideo.src}
            poster={PORTFOLIO_CONFIG.heroVideo.poster}
            muted={isMuted}
            playsInline
            preload="auto"
            aria-label={PORTFOLIO_CONFIG.heroVideo.captionSummary}
            onPlay={() => { if (!hasCompletedRef.current) setPhase("playing"); }}
            onPause={() => { if (!videoRef.current?.ended && !hasCompletedRef.current) setPhase("paused"); }}
            onVolumeChange={() => { if (videoRef.current) setIsMuted(videoRef.current.muted); }}
            onEnded={() => {
              ++requestRef.current;
              hasCompletedRef.current = true;
              autoplayBlockedRef.current = false;
              setPhase("ended");

              setStatusMessage("Introduction video finished. Final frame remains visible.");
            }}
            onError={() => {
              ++requestRef.current;
              setPhase("error");
              setStatusMessage("Introduction video could not be loaded.");
            }}
          />
        )}
      </div>
      <div className="hero-overlay" aria-hidden="true" />
      <p className="sr-only" role="status" aria-live="polite">{statusMessage}</p>
      <div className="hero-inner">
        <div className="hero-main">
          <div className="hero-content">
            <p className="hero-kicker"><span aria-hidden="true"/>Developer portfolio</p>
            <h1 id="hero-heading" className="hero-title">Ujwal <em>Sree</em><span>.</span></h1>
            <p className="hero-headline">Computer science undergraduate building with <strong>AI, data &amp; software.</strong></p>
            <div className="hero-actions">
              <a href="#projects" className="button button-primary">View Work<ArrowDownRight size={17} aria-hidden="true" /></a>
              <a href={PORTFOLIO_CONFIG.resume.downloadPath} download={PORTFOLIO_CONFIG.resume.downloadFilename} className="button button-secondary"><Download size={16} aria-hidden="true" />Download Resume</a>
              <a href="#contact" className="text-link">Contact Me<ArrowUpRight size={14} aria-hidden="true" /></a>
            </div>
          </div>
        </div>
        <div className="hero-bottom">
          <div className="hero-socials">
            <a href={PORTFOLIO_CONFIG.githubUrl} target="_blank" rel="noopener noreferrer" className="text-link"><Github size={16} aria-hidden="true" />GitHub<ArrowUpRight size={12} aria-hidden="true" /></a>
            <a href={PORTFOLIO_CONFIG.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-link"><Linkedin size={16} aria-hidden="true" />LinkedIn<ArrowUpRight size={12} aria-hidden="true" /></a>
          </div>
          <p className="hero-place"><MapPin size={13} aria-hidden="true"/>{PORTFOLIO_CONFIG.location}</p>
          <div role="region" aria-label="Introduction video controls" className="video-controls">
            <span className="px-2 font-mono text-[10px] uppercase tracking-widest text-muted">{phase === "ended" ? "Intro complete" : phase === "error" ? "Video unavailable" : "Intro film"}</span>
            {phase === "idle" && <button type="button" onClick={() => void startPlayback()} className="video-button"><Play size={14} aria-hidden="true" />Play intro</button>}
            {(phase === "playing" || phase === "paused") && <button type="button" onClick={() => void togglePlayback()} aria-label={phase === "playing" ? "Pause introduction video" : "Resume introduction video"} className="video-button">{phase === "playing" ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}<span>{phase === "playing" ? "Pause" : "Resume"}</span></button>}
            {(phase === "playing" || phase === "paused") && <button type="button" onClick={toggleSound} aria-label={isMuted ? "Unmute introduction video" : "Mute introduction video"} className="video-button">{isMuted ? <VolumeX size={15} aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}<span>{isMuted ? "Unmute" : "Mute"}</span></button>}
            {phase !== "idle" && phase !== "error" && <button type="button" onClick={() => void startPlayback(true)} aria-label="Replay intro" className="video-button"><RotateCcw size={14} aria-hidden="true" /><span className={phase === "ended" ? "" : "sr-only"}>Replay intro</span></button>}
          </div>
        </div>
      </div>
    </section>
  );
}
