import { PROFILE } from "@/lib";
import type { ClientAvatar } from "@/types";

const CLIENT_AVATARS: ClientAvatar[] = [
  { src: "/assets/images/thumbs/team-img1.png", zClass: "z-1", msClass: "" },
  {
    src: "/assets/images/thumbs/team-img2.png",
    zClass: "z-2",
    msClass: "tw--ms-16-px",
  },
  {
    src: "/assets/images/thumbs/team-img3.png",
    zClass: "z-3",
    msClass: "tw--ms-16-px",
  },
  {
    src: "/assets/images/thumbs/team-img4.png",
    zClass: "z-3",
    msClass: "tw--ms-16-px",
  },
];

export function HeroStats() {
  return (
    <div
      className="banner-three-right tw-rounded-lg"
      data-aos="fade-up"
      data-aos-duration="1000"
      data-aos-delay="300"
    >
      <div className="banner-three-counter-item tw-rounded-md tw-mb-4 position-relative">
        <h4 className="banner-three-counter-title tw-text-101 fw-semibold font-heading text-heading tw-mb-2 lh-1">
          <span
            className="purecounter font-heading"
            data-purecounter-duration="2"
            data-purecounter-end={PROFILE.skills.focusAreas.length}
          ></span>
          +
        </h4>
        <p className="banner-three-counter-paragraph tw-text-lg fw-medium text-heading">
          Projects Engineered
        </p>
      </div>
      <div className="banner-three-counter-item tw-rounded-md tw-mb-4 ms-auto bg-black">
        <h4 className="banner-three-counter-title tw-text-101 fw-semibold font-heading text-white tw-mb-2 lh-1">
          <span className="font-heading">∞</span>
        </h4>
        <p className="banner-three-counter-paragraph tw-text-lg fw-medium text-white">
          Ideas to Build
        </p>
      </div>
      <div className="banner-three-counter-item tw-rounded-md tw-mb-4">
        <div className="d-flex align-items-center tw-mb-2">
          {CLIENT_AVATARS.map((avatar) => (
            <div
              key={avatar.src}
              className={`tw-w-9 tw-h-9 rounded-circle overflow-hidden tw-duration-300 hover-scale-2 tw-hover-z-9 position-relative ${avatar.zClass} ${avatar.msClass} border border-2 border-white`}
            >
              <img
                src={avatar.src}
                alt=""
                aria-hidden="true"
                width={36}
                height={36}
                className="w-100 h-100 object-fit-cover"
              />
            </div>
          ))}
        </div>
        <h4 className="banner-three-counter-title tw-text-101 fw-semibold font-heading text-heading tw-mb-2 lh-1">
          <span
            className="purecounter font-heading"
            data-purecounter-duration="3"
            data-purecounter-end="1"
          ></span>
          yr
        </h4>
        <p className="banner-three-counter-paragraph tw-text-lg fw-medium text-heading">
          At Adxventure India
        </p>
      </div>
    </div>
  );
}
