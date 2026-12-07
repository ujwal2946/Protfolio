import { ArrowUp, Download, Github, Linkedin } from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-canvas py-9">
      <div className="site-container flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div>
          <a href="#top" className="inline-flex min-h-11 items-center text-lg font-semibold tracking-tight text-ink transition-colors hover:text-accent">
            {PORTFOLIO_CONFIG.displayName}<span className="text-accent">.</span>
          </a>
          <p className="mt-1 text-xs leading-6 text-muted">
            &copy; {currentYear} {PORTFOLIO_CONFIG.displayName}. All rights reserved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href={PORTFOLIO_CONFIG.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile (opens in a new tab)" className="text-link gap-2 text-sm">
            <Github className="h-4 w-4" aria-hidden="true" />GitHub
          </a>
          <a href={PORTFOLIO_CONFIG.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile (opens in a new tab)" className="text-link gap-2 text-sm">
            <Linkedin className="h-4 w-4" aria-hidden="true" />LinkedIn
          </a>
          <a href={PORTFOLIO_CONFIG.resume.downloadPath} download={PORTFOLIO_CONFIG.resume.downloadFilename} className="text-link gap-2 text-sm">
            <Download className="h-4 w-4" aria-hidden="true" />Resume PDF
          </a>
          <a href="#top" aria-label="Back to top" className="button button-secondary gap-2 text-sm">
            Back to top<ArrowUp className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
