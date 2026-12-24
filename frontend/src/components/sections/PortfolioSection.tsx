"use client";

import { useEffect, useState } from "react";
import { crmService } from "@/api/services/crm/crm.service";
import { PROFILE } from "@/lib";
import type { ProjectItem } from "@/types/cms";
import { PortfolioCard } from "./PortfolioCard";

export function PortfolioSection() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    crmService
      .getPublicProjects()
      .then((items) => {
        if (!active) return;
        setProjects(items);
      })
      .catch(() => {
        if (!active) return;
        setProjects([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="portfolio"
      className="portfolio-three-area py-120 position-relative z-1"
    >
      <div className="portfolio-three-shape position-absolute top-0 z-n1">
        <h3 className="portfolio-three-shape-title">works</h3>
      </div>
      <div className="container tw-container-1800-px">
        <div className="row">
          <div className="col-xl-12">
            <div className="portfolio-three-wrapper d-flex justify-content-between flex-wrap align-items-start position-relative z-1">
              {loading ? (
                <div className="w-100 text-center py-5 text-heading">
                  Loading projects...
                </div>
              ) : projects.length === 0 ? (
                <div className="w-100 text-center py-5 text-heading">
                  No published projects available yet.
                </div>
              ) : (
                projects.map((project) => (
                  <PortfolioCard
                    key={project.id}
                    title={project.title}
                    tags={project.technologies}
                    thumb={project.thumbnail}
                    liveUrl={project.liveUrl}
                    githubUrl={project.githubUrl}
                  />
                ))
              )}
              <div className="about-three-counter portfolio-three-counter d-inline-block position-absolute bottom-0 start-0">
                <div className="tw-hover-btn-wrapper d-inline-block">
                  <a
                    className="tw-btn-circle tw-hover-btn-item tw-hover-btn tw-w-160-px tw-h-160-px lh-1 d-inline-flex justify-content-center align-items-center rounded-circle position-relative overflow-hidden"
                    href={PROFILE.contact.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="d-flex flex-column justify-content-center">
                      <span className="text-heading fw-bold tw-transition-3 tw-text-2xl fw-semibold">
                        View Full <br />
                        Portfolio <i className="ph ph-arrow-up-right"></i>
                      </span>
                    </span>
                    <i className="tw-btn-circle-dot bg-main-two-600"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
