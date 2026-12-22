import type { TestimonialSlideProps } from "@/types";

export type { TestimonialSlideProps };

export function TestimonialSlide({
  thumb,
  videoUrl,
  quote,
  author,
  role,
  aosDelay,
}: TestimonialSlideProps) {
  return (
    <div
      className="testimonial-three-wrapper d-flex align-items-center tw-gap-6 tw-rounded-lg tw-mb-705 swiper-slide"
      data-aos="fade-up"
      data-aos-duration="1000"
      data-aos-delay={aosDelay}
    >
      <div className="testimonial-three-thumb position-relative z-1">
        <img className="w-100 h-100 tw-rounded-lg" src={thumb} alt="thumb" />
        <div className="testimonial-three-button position-absolute start-50 top-50 translate-middle">
          <a
            className="open-popup testimonial-three-btn lh-1 d-inline-flex align-items-center justify-content-center bg-white text-main-two-600 tw-text-xl position-relative z-1 hover-text-main-two-600 rounded-circle"
            href={videoUrl}
            data-fancybox="gallery"
            data-caption=""
          >
            <i className="ph-bold ph-play"></i>
            <span className="ripple"></span>
          </a>
        </div>
      </div>
      <div className="testimonial-three-content w-100">
        <div className="d-flex align-items-center justify-content-between tw-mb-2">
          <div>
            <span>
              <img
                className="testimonial-three-quote-icon"
                src="/assets/images/icons/testimonial-three-icon.svg"
                alt="icon"
              />
            </span>
          </div>
          <div className="testimonial-three-review">
            {Array.from({ length: 5 }).map((_, idx) => (
              <span key={idx} className="text-heading tw-text-sm">
                <i className="ph-bold ph-star"></i>
              </span>
            ))}
          </div>
        </div>
        <div className="tw-mb-3">
          <p className="testimonial-three-paragraph text-heading tw-text-base fw-semibold">
            {quote}
          </p>
        </div>
        <div>
          <h2 className="tw-text-lg fw-semibold mb-0">{author}</h2>
          <p className="tw-text-sm mb-0">{role}</p>
        </div>
      </div>
    </div>
  );
}
