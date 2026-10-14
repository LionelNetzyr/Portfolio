interface ProjectHeroProps {
  kicker?: string;
  title?: string;
  description?: string;
  subtitle?: string;
  scrollHint?: string;
}

export default function ProjectHero({ kicker, description, subtitle }: ProjectHeroProps) {
  const desc = description || subtitle;

  return (
    <section className="ph rfade in">
      <div className="hero-col">
        <div className="hero-line-text">
          <div className="hero-divider-abs" aria-hidden="true" />
          <div className="hero-body">
            {kicker && <h6 className="hero-meta">{kicker}</h6>}
            {desc && <h1 className="hero-desc">{desc}</h1>}
          </div>
        </div>
      </div>
    </section>
  );
}
