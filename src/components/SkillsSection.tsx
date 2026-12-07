import { SKILL_CATEGORIES } from "@/data/portfolio";

export function SkillsSection() {
  return <section id="skills" aria-labelledby="skills-heading" className="section-shell toolkit">
    <div className="site-container">
      <p className="section-kicker">Skills</p>
      <h2 id="skills-heading" className="section-heading">My toolkit<span>.</span></h2>
      <div className="skill-groups">
        {SKILL_CATEGORIES.map(group => <div key={group.id}>
          <h3>{group.label}</h3>
          <ul aria-label={group.label}>{group.items.map(item => <li key={item}>{item}</li>)}</ul>
        </div>)}
      </div>
    </div>
  </section>;
}
