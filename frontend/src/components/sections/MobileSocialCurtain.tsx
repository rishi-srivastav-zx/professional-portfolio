import { PROFILE } from "@/lib";

const SOCIAL_ITEMS = [
  {
    id: "linkedin",
    label: "LinkedIn",
    href: PROFILE.contact.linkedinUrl,
    icon: "ph ph-linkedin-logo",
    external: true,
    ariaLabel: "LinkedIn Profile",
  },
  {
    id: "site",
    label: "3D Site",
    href: PROFILE.contact.portfolioUrl,
    icon: "ph ph-globe",
    external: true,
    ariaLabel: "3D Portfolio Website",
  },
  {
    id: "email",
    label: "Email",
    href: `mailto:${PROFILE.contact.email}`,
    icon: "ph ph-envelope-simple",
    external: false,
    ariaLabel: "Email Rishi Srivastav",
  },
  {
    id: "call",
    label: "Call",
    href: PROFILE.contact.phoneHref,
    icon: "ph ph-phone",
    external: false,
    ariaLabel: "Call Rishi Srivastav",
  },
];

export function MobileSocialCurtain() {
  return (
    <nav
      className="hero-mobile-socials d-md-none"
      aria-label="Social and contact actions"
    >
      <div className="hero-mobile-socials-row">
        {SOCIAL_ITEMS.map((item) => (
          <a
            key={item.id}
            data-action={item.id}
            href={item.href}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noreferrer" : undefined}
            aria-label={item.ariaLabel}
            className="hero-mobile-social-action"
          >
            <span className="hero-mobile-social-icon" aria-hidden="true">
              <i className={item.icon}></i>
            </span>
            <span className="hero-mobile-social-label">{item.label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
