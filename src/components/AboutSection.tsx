import { PORTFOLIO_CONFIG } from "@/data/portfolio";

export function AboutSection() {
  return <section id="about" className="section-shell" aria-labelledby="about-heading">
    <div className="site-container about-grid">
      <div><p className="section-kicker">About me</p>
        <h2 id="about-heading" className="section-heading">From models to<br/><em>applications.</em></h2>
      </div>
      <div>
        {PORTFOLIO_CONFIG.aboutParagraphs.map(p => <p key={p} className="section-copy">{p}</p>)}
        <div className="about-byline"><span aria-hidden="true">US</span><div><strong>{PORTFOLIO_CONFIG.displayName}</strong><small>B.Tech · Data Science · 2023–2027</small></div></div>
      </div>
    </div>
  </section>;
}
