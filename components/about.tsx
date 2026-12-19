export function About() {
  return (
    <section id="about" className="about-section" aria-labelledby="about-heading">
      <div className="container section">
        <div className="section-label eyebrow">The thinking behind the making</div>
        <div className="about-grid">
          <h2 className="section-heading" id="about-heading">
            Good software
            <br />
            feels obvious.
            <br />
            <span className="muted">
              Getting there
              <br />
              takes care.
            </span>
          </h2>
          <div className="about-copy">
            <p className="about-lead" data-scrub-words>
              I’m Tharindu, a developer based in Homagama, Sri Lanka. I enjoy building websites
              and mobile apps that make everyday tasks a little easier.
            </p>
            <p data-reveal>
              I start by asking what someone needs to do and what gets in their way. Studying
              Management Information Systems at NSBM helps me see how the software fits into their
              work.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
