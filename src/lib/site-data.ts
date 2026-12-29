export const NAV_LINKS = [
  { label: "Services", href: "#services" },
  { label: "Solutions", href: "#solutions" },
  { label: "Locations", href: "#cta" },
] as const;

export const CLIENT_LOGOS = [
  "Ford",
  "Bridgestone",
  "Ferrara Pan",
  "SupportPRO",
  "iScripts",
  "Eatyn",
] as const;

export type IconName =
  | "workflow"
  | "bolt"
  | "leads"
  | "analytics"
  | "shield"
  | "globe"
  | "arrow";

export interface ServiceItem {
  icon: Exclude<IconName, "arrow">;
  title: string;
  description: string;
}

export const SERVICES: ServiceItem[] = [
  {
    icon: "workflow",
    title: "Custom Software & Web Apps",
    description:
      "Tailored enterprise platforms and modern web applications engineered for speed, reliability, and scale.",
  },
  {
    icon: "bolt",
    title: "Mobile App Development",
    description:
      "Native and cross-platform iOS, Android, and React Native experiences built for high retention and performance.",
  },
  {
    icon: "leads",
    title: "Dedicated Dev Teams",
    description:
      "Extend your capacity with vetted software engineers, UI/UX designers, and DevOps specialists aligned to your roadmap.",
  },
  {
    icon: "analytics",
    title: "Startup Consulting & MVPs",
    description:
      "Technical validation, architecture blueprints, and rapid MVP delivery to take your idea from concept to launch.",
  },
  {
    icon: "shield",
    title: "24/7 Cloud & Server Support",
    description:
      "Always-on infrastructure management, AWS & Azure ops, and hosting support powered by our SupportPRO division.",
  },
  {
    icon: "globe",
    title: "E-Commerce & Marketplaces",
    description:
      "Multi-vendor storefronts, recurring billing, and distributed commerce platforms ready to launch and grow.",
  },
];

export const DASH_BARS = [62, 88, 47, 95, 71, 80, 58] as const;

export const DASH_ROWS = [
  { label: "Marketplaces", width: "90%" },
  { label: "Web & Mobile", width: "72%" },
  { label: "Cloud & DevOps", width: "48%" },
  { label: "Fintech & Logi", width: "34%" },
] as const;

export const STATS = [
  { value: "15+", label: "Years of engineering experience" },
  { value: "90%", label: "Client return & retention rate" },
  { value: "180+", label: "Engineers & certified specialists" },
  { value: "24/7", label: "Global support & delivery" },
] as const;

export const FOOTER_COLS = [
  {
    heading: "Services",
    links: [
      { label: "Web & Mobile Apps", href: "#services" },
      { label: "Dedicated Teams", href: "#services" },
      { label: "Cloud & Server Support", href: "#services" },
    ],
  },
  {
    heading: "Solutions",
    links: [
      { label: "Marketplaces", href: "#solutions" },
      { label: "Whitelabel SaaS", href: "#solutions" },
      { label: "Startup Consulting", href: "#solutions" },
    ],
  },
  {
    heading: "Contact",
    links: [
      { label: "Deerfield, IL · (312) 423-6728", href: "tel:+13124236728" },
      { label: "Kochi, India · +91-484-2973123", href: "tel:+914842973123" },
      { label: "info@armia.com", href: "mailto:info@armia.com" },
    ],
  },
] as const;
