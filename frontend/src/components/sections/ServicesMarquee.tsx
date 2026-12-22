import "./services.css";

const MARQUEE_WORDS = [
  { label: "SERVICES", stroke: false },
  { label: "SERVICES", stroke: true },
  { label: "SERVICES", stroke: false },
  { label: "SERVICES", stroke: true },
  { label: "SERVICES", stroke: false },
];

export function ServicesMarquee() {
  return (
    <div id="services" className="srv-marquee-section">
      <div className="srv-marquee-band">
        <div className="srv-marquee-track">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="srv-marquee-group"
              aria-hidden={dup === 1 ? "true" : undefined}
            >
              {MARQUEE_WORDS.map((item, idx) => (
                <div
                  key={`${dup}-${idx}`}
                  className="d-inline-flex align-items-center"
                  style={{ gap: "clamp(1.75rem, 4vw, 3.5rem)" }}
                >
                  <span
                    className={`srv-marquee-word${
                      item.stroke ? " is-stroke" : ""
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="srv-marquee-sep">—</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
