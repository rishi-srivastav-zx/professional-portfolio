import { ServiceItem } from "./ServiceItem";
import type { ServiceItemProps } from "@/types";
import "./services.css";

const SERVICES: ServiceItemProps[] = [
  {
    number: "01",
    title: "Full Stack Web Development",
    description:
      "Building complete, scalable and responsive web applications with modern frontend and backend technologies.",
    tags: ["React.js", "Next.js", "TypeScript", "JavaScript"],
    thumb: "/assets/images/thumbs/service-fullstack-bright.jpg",
    thumbAlt:
      "Bright orange and coral 3D flowing architectural ribbon sculpture representing layered full stack web development",
  },
  {
    number: "02",
    title: "Backend Development & REST APIs",
    description:
      "Developing structured backend systems, REST APIs, database integrations and secure server-side functionality.",
    tags: ["Node.js", "Express.js", "REST APIs", "MongoDB", "PostgreSQL"],
    thumb: "/assets/images/thumbs/service-backend-api-bright.jpg",
    thumbAlt:
      "Warm cream, beige, and champagne 3D architectural columns connected by translucent glass conduits representing backend systems and REST APIs",
    alignRight: true,
  },
  {
    number: "03",
    title: "Admin Dashboards & Authentication",
    description:
      "Creating functional admin panels, user management systems, role-based access control and data-driven dashboards.",
    tags: [
      "React.js",
      "Next.js",
      "JWT Authentication",
      "Role-Based Access",
      "Database Integration",
    ],
    thumb: "/assets/images/thumbs/service-dashboards-auth-bright.jpg",
    thumbAlt:
      "Bright lavender, pastel pink, and sky-blue light-mode admin dashboard UI with analytics charts, user management table, and passkey security verification card",
  },
  {
    number: "04",
    title: "Responsive UI & Frontend Development",
    description:
      "Transforming designs into responsive, accessible and interactive web interfaces with smooth user experiences.",
    tags: ["HTML5", "CSS3", "Tailwind CSS", "JavaScript", "Framer Motion"],
    thumb: "/assets/images/thumbs/service-frontend-ui-bright.jpg",
    thumbAlt:
      "Sky blue, mint, and cream studio showcase of a responsive light-mode web interface across desktop browser and smartphone screens",
    alignRight: true,
  },
];

export function ServicesSection() {
  return (
    <section
      className="srv-section"
      aria-label="Development services offered"
    >
      <div className="container tw-container-1800-px">
        <div className="srv-list">
          {SERVICES.map((service) => (
            <ServiceItem key={service.number} {...service} />
          ))}
        </div>
      </div>
    </section>
  );
}
