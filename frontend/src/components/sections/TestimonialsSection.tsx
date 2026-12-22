import { PROFILE } from "@/lib";
import { TestimonialSlide } from "./TestimonialSlide";
import type { TestimonialSlideProps } from "@/types";

const exp = PROFILE.experience[0];

const EXPERIENCE_HIGHLIGHTS: TestimonialSlideProps[] = [
  {
    thumb: "/assets/images/thumbs/testimonial-three-thumb1.jpg",
    videoUrl: PROFILE.contact.portfolioUrl,
    quote: exp.responsibilities.slice(0, 4).join(" "),
    author: `${exp.company} — ${exp.role}`,
    role: `${exp.duration} • ${exp.location}`,
    aosDelay: "200",
  },
  {
    thumb: "/assets/images/thumbs/testimonial-three-thumb2.jpg",
    videoUrl: PROFILE.contact.linkedinUrl,
    quote: exp.responsibilities.slice(4, 7).join(" "),
    author: `${exp.company} — APIs, Auth & SEO`,
    role: `${exp.duration} • ${exp.location}`,
    aosDelay: "300",
  },
  {
    thumb: "/assets/images/thumbs/testimonial-three-thumb1.jpg",
    videoUrl: PROFILE.contact.portfolioUrl,
    quote: exp.responsibilities.slice(7).join(" "),
    author: `${exp.company} — WordPress & Agile`,
    role: `${exp.duration} • ${exp.location}`,
    aosDelay: "400",
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="testimonial-three-area pt-120 tw-pb-22">
      <div className="container tw-container-1800-px">
        <div className="row justify-content-center tw-mb-21">
          <div className="col-xl-10">
            <div className="text-center">
              <h2 className="testimonial-three-title text-heading tw-text-15 tw-itm-title tw-itm-anim">
                Key engineering responsibilities and production impact at{" "}
                {exp.company} as a {exp.role}
              </h2>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-xl-12">
            <div className="testimonial-three-slider position-relative z-1">
              <div className="testimonial-three-active swiper-container">
                <div className="swiper-wrapper">
                  {EXPERIENCE_HIGHLIGHTS.map((item) => (
                    <TestimonialSlide key={item.author} {...item} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
