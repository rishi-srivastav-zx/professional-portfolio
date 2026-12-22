import { PROFILE } from "@/lib";

export function AboutCounters() {
  const totalSkills =
    PROFILE.skills.frontend.length +
    PROFILE.skills.backendAndDatabase.length +
    PROFILE.skills.toolsAndPlatforms.length;

  return (
    <div className="about-three-wrap-shape d-flex justify-content-between">
      <div
        className="banner-three-counter-item tw-rounded-md position-relative"
        data-aos="fade-up"
        data-aos-duration="1000"
        data-aos-delay="200"
      >
        <h2 className="banner-three-counter-title tw-text-101 fw-semibold font-heading text-heading tw-mb-2 lh-1">
          <span
            className="purecounter font-heading"
            data-purecounter-duration="4"
            data-purecounter-end={totalSkills}
          ></span>
          +
        </h2>
        <p className="banner-three-counter-paragraph tw-text-lg fw-medium text-heading">
          Technologies &amp; Tools
        </p>
      </div>
      <div
        className="banner-three-counter-item tw-rounded-md position-relative"
        data-aos="fade-up"
        data-aos-duration="1000"
        data-aos-delay="300"
      >
        <h2 className="banner-three-counter-title tw-text-101 fw-semibold font-heading text-heading tw-mb-2 lh-1">
          <span
            className="purecounter font-heading"
            data-purecounter-duration="2"
            data-purecounter-end={PROFILE.experience[0].responsibilities.length}
          ></span>
          +
        </h2>
        <p className="banner-three-counter-paragraph tw-text-lg fw-medium text-heading">
          Production Responsibilities
        </p>
      </div>
    </div>
  );
}
