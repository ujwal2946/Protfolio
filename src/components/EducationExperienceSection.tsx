import { ArrowUpRight, BriefcaseBusiness, GraduationCap } from "lucide-react";
import { EDUCATION, EXPERIENCES } from "@/data/portfolio";

export function EducationExperienceSection() {
  return (
    <section id="experience" aria-labelledby="experience-heading" className="section-shell bg-surface/35">
      <div className="site-container">
        <p className="section-kicker">Journey</p>
        <h2 id="experience-heading" className="section-heading mt-5">Education & experience.</h2>
        <p className="section-copy mt-4">My academic foundation and industry-designed virtual job simulations.</p>

        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h3 className="flex items-center gap-3 border-b border-line pb-5 text-lg font-semibold text-ink">
              <GraduationCap className="h-5 w-5 text-accent" aria-hidden="true" />
              Education
            </h3>
            <ol className="mt-8 ml-2 border-l border-line">
              {EDUCATION.map((education, index) => (
                <li key={`${education.degree}-${education.period}`} className="relative pb-9 pl-7 last:pb-0">
                  <span aria-hidden="true" className={`absolute -left-[5px] top-1 h-[9px] w-[9px] rounded-full border ${index === 0 ? "border-accent bg-accent" : "border-muted bg-canvas"}`} />
                  <article>
                    <p className="font-mono text-xs text-accent">{education.period}</p>
                    <h4 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-ink">{education.degree}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{education.institution}</p>
                    <p className="mt-4 inline-block rounded-md border border-line bg-surface px-3 py-2 text-xs leading-relaxed text-muted">{education.score}</p>
                    {education.details && <p className="mt-3 text-sm leading-relaxed text-muted">{education.details}</p>}
                  </article>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h3 className="flex items-center gap-3 border-b border-line pb-5 text-lg font-semibold text-ink">
              <BriefcaseBusiness className="h-5 w-5 text-accent" aria-hidden="true" />
              Virtual simulations
            </h3>
            <div className="mt-8 ml-2 space-y-7 border-l border-line pl-7">
              {EXPERIENCES.map((experience) => (
                <article key={`${experience.organization}-${experience.title}`} className="relative">
                  <span aria-hidden="true" className="absolute -left-[33px] top-2 h-[9px] w-[9px] rounded-full border border-accent bg-canvas" />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-md bg-accent/10 px-2.5 py-1.5 text-[11px] font-medium text-accent">{experience.kind}</span>
                    <span className="font-mono text-xs text-muted">{experience.period}</span>
                  </div>
                  <h4 className="mt-5 text-lg font-semibold leading-snug tracking-tight text-ink">{experience.title}</h4>
                  <p className="mt-2 text-sm text-accent">{experience.organization}</p>
                  <ul className="mt-5 space-y-3">
                    {experience.highlights.map((highlight) => (
                      <li key={highlight} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted">
                        <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
