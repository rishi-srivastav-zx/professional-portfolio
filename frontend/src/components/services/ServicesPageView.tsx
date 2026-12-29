"use client";

import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import {
  APPROACH_STEPS,
  SERVICES,
  TECH_GROUPS,
} from "@/components/rishi-srivastav-—-services/src/data/services";
import {
  HERO_VISUAL_ALT,
} from "@/components/rishi-srivastav-—-services/src/data/projects";
import { ServiceVisual } from "@/components/rishi-srivastav-—-services/src/components/ServiceVisual";
import { PROFILE } from "@/lib";
import "./services-page.css";

const HERO_IMAGE = "/assets/images/services/hero_dev_composition_1798028017571.webp";

export function ServicesPageView() {
  const [activeServiceId, setActiveServiceId] = useState<string>(SERVICES[0].id);

  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
    const elements = SERVICES.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveServiceId(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: 0.05 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToService = (id: string) => {
    setActiveServiceId(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="svcp-page">
      {/* A. HERO SECTION */}
      <section className="svcp-hero">
        <div className="svcp-container">
          <div className="svcp-hero-grid">
            <div className="svcp-hero-copy">
              <p className="svcp-eyebrow">WHAT I DO</p>
              <h1 className="svcp-h1">Turning Ideas Into Digital Experiences.</h1>
              <p className="svcp-lead">
                I build modern websites, powerful web applications and thoughtful digital experiences that help businesses and ideas move forward.
              </p>
              <div className="svcp-hero-actions">
                <a href="/#contact" className="svcp-btn svcp-btn-primary">
                  <span>Discuss Your Project</span>
                  <ArrowRight size={16} />
                </a>
                <a href="/#portfolio" className="svcp-btn svcp-btn-secondary">
                  <span>Explore My Work</span>
                </a>
              </div>
            </div>

            <div className="svcp-hero-media">
              <div className="svcp-hero-frame">
                <img src={HERO_IMAGE} alt={HERO_VISUAL_ALT} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* B. STICKY QUICK INDEX */}
      <nav className="svcp-index-bar" aria-label="Services index">
        <div className="svcp-container">
          <div className="svcp-index-row">
            {SERVICES.map((service) => (
              <button
                key={service.id}
                type="button"
                className={`svcp-index-pill ${activeServiceId === service.id ? "is-active" : ""}`}
                onClick={() => scrollToService(service.id)}
              >
                <span className="svcp-index-num">{service.number}</span>
                <span>{service.shortTitle}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* C. ALL 8 SERVICES */}
      <section className="svcp-section" id="services-list">
        <div className="svcp-container">
          <div className="svcp-section-head">
            <div>
              <p className="svcp-eyebrow">CAPABILITIES</p>
              <h2 className="svcp-h2">Web Development Services</h2>
            </div>
            <p style={{ margin: 0, maxWidth: "40ch", fontSize: 14.5, color: "var(--svcp-muted)" }}>
              Structured engineering covering interfaces, APIs, databases, dashboards, performance, and ongoing care.
            </p>
          </div>

          <div>
            {SERVICES.map((service) => (
              <article key={service.id} id={service.id} className="svcp-service-item">
                <div className="svcp-service-meta">
                  <span className="svcp-service-num">SERVICE {service.number}</span>
                  <h3 className="svcp-h3">{service.title}</h3>
                  <p className="svcp-service-summary">{service.summary}</p>
                  <div className="svcp-visual-box">
                    <ServiceVisual type={service.visualType} />
                  </div>
                </div>

                <div className="svcp-service-body">
                  <p className="svcp-service-desc">{service.description}</p>

                  <ul className="svcp-cap-grid">
                    {service.capabilities.map((cap) => (
                      <li key={cap} className="svcp-cap-item">
                        <span className="svcp-cap-dot" aria-hidden="true" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="svcp-tool-row">
                    <div className="svcp-chip-list">
                      {service.tools.map((tool) => (
                        <span key={tool} className="svcp-chip">
                          {tool}
                        </span>
                      ))}
                    </div>
                    <a href="/#contact" className="svcp-inline-link">
                      <span>Request this service</span>
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* D. APPROACH / PROCESS */}
      <section className="svcp-section svcp-section-alt">
        <div className="svcp-container">
          <div className="svcp-section-head">
            <div>
              <p className="svcp-eyebrow">PROCESS</p>
              <h2 className="svcp-h2">How I Approach Every Project</h2>
            </div>
            <p style={{ margin: 0, maxWidth: "40ch", fontSize: 14.5, color: "var(--svcp-muted)" }}>
              A clear five-step workflow designed to eliminate surprises and deliver maintainable software.
            </p>
          </div>

          <div className="svcp-steps-grid">
            {APPROACH_STEPS.map((step) => (
              <div key={step.number} className="svcp-step-card">
                <span className="svcp-service-num">{step.number}</span>
                <h3 className="svcp-step-title">{step.title}</h3>
                <p className="svcp-step-desc">{step.description}</p>
                <p className="svcp-step-detail">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. TECH STACK */}
      <section className="svcp-section">
        <div className="svcp-container">
          <div className="svcp-section-head">
            <div>
              <p className="svcp-eyebrow">STACK</p>
              <h2 className="svcp-h2">Tools &amp; Technologies</h2>
            </div>
          </div>

          <div className="svcp-tech-grid">
            {TECH_GROUPS.map((group) => (
              <div key={group.category} className="svcp-tech-card">
                <h3 className="svcp-tech-title">{group.category}</h3>
                <p className="svcp-tech-desc">{group.description}</p>
                <div className="svcp-tech-list">
                  {group.items.map((item) => (
                    <span key={item.id} className="svcp-chip">
                      {item.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. CLOSING CTA */}
      <section className="svcp-cta-band">
        <div className="svcp-container">
          <div className="svcp-cta-inner">
            <div>
              <p className="svcp-eyebrow" style={{ color: "#fb923c" }}>
                START A PROJECT
              </p>
              <h2 className="svcp-cta-title">
                Have an idea worth building properly?
              </h2>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <a href="/#contact" className="svcp-cta-btn">
                <span>Discuss Your Project</span>
                <ArrowRight size={16} />
              </a>
              <a
                href={`mailto:${PROFILE.contact.email}`}
                className="svcp-btn"
                style={{
                  borderColor: "rgba(250,249,247,0.28)",
                  color: "#faf9f7",
                  background: "transparent",
                }}
              >
                <Mail size={16} />
                <span>{PROFILE.contact.email}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
