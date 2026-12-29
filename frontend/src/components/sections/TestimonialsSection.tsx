"use client";

import { useEffect, useState } from "react";
import { crmService } from "@/api/services/crm/crm.service";
import type { TestimonialItem } from "@/types/cms";
import { TestimonialSlide } from "./TestimonialSlide";

export function TestimonialsSection({
  initialTestimonials = [],
  skipInitialFetch = false,
}: {
  initialTestimonials?: TestimonialItem[];
  skipInitialFetch?: boolean;
}) {
  const [items, setItems] = useState<TestimonialItem[]>(initialTestimonials);
  const [loading, setLoading] = useState(
    !skipInitialFetch && initialTestimonials.length === 0,
  );
  const [error, setError] = useState<string | null>(null);

  const loadTestimonials = (showLoader = false) => {
    if (showLoader) setLoading(true);
    setError(null);
    return crmService
      .getPublicTestimonials()
      .then((rows) => {
        setItems(rows);
      })
      .catch(() => {
        if (initialTestimonials.length === 0) {
          setError("Unable to load testimonials right now.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    if (skipInitialFetch) return;
    void loadTestimonials(initialTestimonials.length === 0);
  }, []);

  return (
    <section id="testimonials" className="testimonial-three-area pt-120 tw-pb-22">
      <div className="container tw-container-1800-px">
        <div className="row justify-content-center tw-mb-21">
          <div className="col-xl-10">
            <div className="text-center">
              <h2 className="testimonial-three-title text-heading tw-text-15 tw-itm-title tw-itm-anim">
                What clients and teams say about working together
              </h2>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-xl-12">
            <div className="testimonial-three-slider position-relative z-1">
              <div className="testimonial-three-active swiper-container">
                <div className="swiper-wrapper">
                  {loading ? (
                    <div className="w-100 text-center py-5 text-heading">
                      Loading testimonials...
                    </div>
                  ) : error ? (
                    <div className="w-100 text-center py-5 text-heading">
                      <p className="mb-2">{error}</p>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-dark"
                        onClick={() => void loadTestimonials()}
                      >
                        Retry
                      </button>
                    </div>
                  ) : items.length === 0 ? (
                    <div className="w-100 text-center py-5 text-heading">
                      No testimonials available yet.
                    </div>
                  ) : (
                    items.map((item, idx) => (
                      <TestimonialSlide
                        key={item.id}
                        thumb={item.avatar}
                        videoUrl={item.videoUrl || ""}
                        quote={item.quote}
                        author={item.clientName}
                        role={item.role || item.company}
                        aosDelay={String(200 + idx * 100)}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
