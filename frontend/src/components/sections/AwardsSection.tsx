"use client";

import { useEffect, useState } from "react";
import { crmService } from "@/api/services/crm/crm.service";
import type { ExperienceItem } from "@/types/cms";
import { AwardRow } from "./AwardRow";

export function AwardsSection() {
  const [items, setItems] = useState<ExperienceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    crmService
      .getPublicExperiences()
      .then((rows) => {
        if (!active) return;
        setItems(rows);
      })
      .catch(() => {
        if (!active) return;
        setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div id="experience" className="feature-three-area py-120 position-relative z-1">
      <div className="container tw-container-1800-px">
        <div className="row">
          <div className="col-xl-12">
            <div className="feature-three-wrapper hover__widget">
              {loading ? (
                <div className="text-center py-5 text-white">
                  Loading experience...
                </div>
              ) : items.length === 0 ? (
                <div className="text-center py-5 text-white">
                  No experience entries yet.
                </div>
              ) : (
                items.map((item) => (
                  <AwardRow
                    key={item.id}
                    number={item.number}
                    organization={item.organization}
                    title={item.title}
                    year={item.year}
                    backgroundImage={item.backgroundImage}
                    current={item.isCurrent}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
