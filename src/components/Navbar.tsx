"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Download, Moon, Sun } from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";

const NAV_LINKS = [
  { href: "#projects", label: "Projects" },
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("#top");
  const [previewLink, setPreviewLink] = useState<string | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("portfolio-theme");
    const initialTheme = storedTheme === "light" ? "light" : "dark";
    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setMobileMenuOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = (event: MediaQueryListEvent) => { if (event.matches) setMobileMenuOpen(false); };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    desktop.addEventListener("change", onDesktop);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActiveSection(`#${entry.target.id}`);
      }
    }, { rootMargin: "-24% 0px -75% 0px", threshold: 0 });
    for (const id of ["top", ...NAV_LINKS.map((link) => link.href.slice(1)), "resume"]) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  const closeAndNavigate = (href: string) => {
    setMobileMenuOpen(false);
    setActiveSection(href);
    const section = document.getElementById(href.slice(1));
    if (section) {
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("portfolio-theme", nextTheme);
  };

  const indicatorIndex = NAV_LINKS.findIndex(link => link.href === (previewLink ?? activeSection));

  return (
    <header ref={headerRef} className="masthead" data-compact={activeSection !== "#top"}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMobileMenuOpen(false);
      }}>
      <a href="#main-content" className="nav-skip">Skip to main content</a>
      <div className="nav-inner">
        <a href="#top" className="nav-brand" onClick={() => closeAndNavigate("#top")}
          aria-label={`${PORTFOLIO_CONFIG.displayName} — Back to top`}>
          <span className="brand-mark" aria-hidden="true">{PORTFOLIO_CONFIG.initials}</span>
          <span>{PORTFOLIO_CONFIG.displayName}</span>
        </a>
        <nav aria-label="Primary navigation" className="desktop-nav"
          style={{ "--link-count": NAV_LINKS.length, "--link-index": Math.max(0, indicatorIndex) } as CSSProperties}
          data-indicator={indicatorIndex >= 0}
          onPointerLeave={() => setPreviewLink(null)}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setPreviewLink(null);
          }}>
          {NAV_LINKS.map(item => (
            <a key={item.href} href={item.href} className="nav-link"
              aria-current={activeSection === item.href ? "location" : undefined}
              onPointerEnter={event => { if (event.pointerType === "mouse") setPreviewLink(item.href); }}
              onFocus={() => setPreviewLink(item.href)}
              onClick={() => { setPreviewLink(null); closeAndNavigate(item.href); }}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <button type="button" className="theme-switch" onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} aria-pressed={theme === "light"}>
            <Sun size={17} aria-hidden="true" className="theme-sun" />
            <Moon size={17} aria-hidden="true" className="theme-moon" />
          </button>
          <a href={PORTFOLIO_CONFIG.resume.downloadPath} download={PORTFOLIO_CONFIG.resume.downloadFilename}
            className="nav-download desktop-download"><Download size={15} aria-hidden="true" />Download Resume</a>
          <button ref={menuButtonRef} type="button" className="menu-toggle" aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-menu" aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileMenuOpen(open => !open)}>
            <span aria-hidden="true" /><span aria-hidden="true" />
          </button>
        </div>
      </div>
      <nav id="mobile-navigation-menu" aria-label="Mobile navigation" className="mobile-nav"
        data-open={mobileMenuOpen} inert={!mobileMenuOpen} aria-hidden={!mobileMenuOpen}>
        <ul>{NAV_LINKS.map(item => (
          <li key={item.href}><a href={item.href} onClick={() => closeAndNavigate(item.href)}
            aria-current={activeSection === item.href ? "location" : undefined}>
            {item.label}<ArrowUpRight size={17} aria-hidden="true" />
          </a></li>
        ))}</ul>
        <a href={PORTFOLIO_CONFIG.resume.downloadPath} download={PORTFOLIO_CONFIG.resume.downloadFilename}
          onClick={() => { setMobileMenuOpen(false); menuButtonRef.current?.focus(); }} className="nav-download">
          <Download size={15} aria-hidden="true" />Download Resume
        </a>
      </nav>
    </header>
  );
}
