import { ArrowUpRight, Download, FileText } from "lucide-react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";

export function ResumeSection() {
  const { downloadPath, downloadFilename, viewPath } = PORTFOLIO_CONFIG.resume;
  return <section id="resume" className="resume-band" aria-labelledby="resume-heading">
    <div className="site-container resume-inner">
      <div><p className="section-kicker"><FileText size={15} />Resume</p>
        <h2 id="resume-heading" className="section-heading">The details, in one place.</h2>
        <p className="section-copy">Download my PDF for the full project, education, and skills overview.</p>
      </div>
      <div className="flex flex-wrap items-center gap-5">
        <a className="button button-primary" href={downloadPath} download={downloadFilename}><Download size={16}/>Download Resume</a>
        <a className="text-link" href={viewPath} target="_blank" rel="noopener noreferrer">View Resume<ArrowUpRight size={15}/></a>
      </div>
    </div>
  </section>;
}
