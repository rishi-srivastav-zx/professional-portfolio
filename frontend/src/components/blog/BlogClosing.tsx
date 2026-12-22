import Link from "next/link";

export function BlogClosing() {
  return (
    <section
      className="blg-closing-section"
      aria-label="Explore portfolio or get in touch"
    >
      <div className="blg-container">
        <div className="blg-closing-box">
          <div>
            <span className="blg-eyebrow">
              <span className="blg-eyebrow-dot" aria-hidden="true" />
              Back to the Work
            </span>
            <h2 className="blg-closing-title">
              Curious what these notes turn into?
            </h2>
          </div>

          <div className="blg-closing-actions">
            <Link href="/" className="blg-read-btn">
              Back to Portfolio
              <i className="ph-bold ph-arrow-up-right" aria-hidden="true" />
            </Link>
            <Link href="/#contact" className="blg-outline-btn">
              Get in Touch
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
