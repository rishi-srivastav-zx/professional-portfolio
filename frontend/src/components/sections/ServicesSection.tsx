"use client";

import { useEffect, useState } from "react";
import { crmService } from "@/api/services/crm/crm.service";
import type { ServiceItem as CmsServiceItem } from "@/types/cms";
import { ServiceItem } from "./ServiceItem";
import "./services.css";

export function ServicesSection() {
  const [services, setServices] = useState<CmsServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    crmService
      .getPublicServices()
      .then((items) => {
        if (!active) return;
        setServices(items);
      })
      .catch(() => {
        if (!active) return;
        setServices([]);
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
      id="services"
      className="srv-section"
      aria-label="Development services offered"
    >
      <div className="container tw-container-1800-px">
        <div className="srv-list">
          {loading ? (
            <div className="text-center py-5 text-white">
              Loading services...
            </div>
          ) : services.length === 0 ? (
            <div className="text-center py-5 text-white">
              No services available yet.
            </div>
          ) : (
            services.map((service) => (
              <ServiceItem
                key={service.id}
                number={service.number}
                title={service.title}
                description={service.description}
                tags={service.features}
                thumb={service.thumbnail}
                thumbAlt={service.thumbAlt || service.title}
                alignRight={service.alignRight}
              />
            ))
          )}
        </div>
      </div>
    </section>
  );
}
