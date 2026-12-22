import { PROFILE } from "@/lib";
import { AwardRow } from "./AwardRow";
import type { AwardRowProps } from "@/types";

const TIMELINE_ROWS: AwardRowProps[] = [
  {
    number: "01",
    organization: "Experience",
    title: `${PROFILE.experience[0].company} — ${PROFILE.experience[0].role}`,
    year: "Jan 2026 - Present",
    backgroundImage: "/assets/images/thumbs/feature-three-thumb1.jpg",
    current: true,
  },
  {
    number: "02",
    organization: "Education",
    title: `${PROFILE.education[0].institution} — ${PROFILE.education[0].degree}`,
    year: "2023 - 2026",
    backgroundImage: "/assets/images/thumbs/portfolio-two-thumb1.jpg",
  },
  {
    number: "03",
    organization: "Certificate",
    title: `${PROFILE.certifications[0].provider} — ${PROFILE.certifications[0].title}`,
    year: "Verified",
    backgroundImage: "/assets/images/thumbs/portfolio-two-thumb3.jpg",
  },
  {
    number: "04",
    organization: "Full Stack",
    title: "Adxventure — 4-Month Internship in Full Stack Development",
    year: "Jan 2026 - May 2026",
    backgroundImage: "/assets/images/thumbs/adxventure-internship-cert.png",
  },
  {
    number: "05",
    organization: "Full Stack Course",
    title: "DSOM — 6-Month MERN Full Stack Course",
    year: "Apr 2025 - Sep 2025",
    backgroundImage: "/assets/images/thumbs/dsom-mern-cert.png",
  },
];

export function AwardsSection() {
  return (
    <div id="experience" className="feature-three-area py-120 position-relative z-1">
      <div className="container tw-container-1800-px">
        <div className="row">
          <div className="col-xl-12">
            <div className="feature-three-wrapper hover__widget">
              {TIMELINE_ROWS.map((item) => (
                <AwardRow key={item.number} {...item} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
